// Headless run of js/game.js: scripted players over 20 days, checks invariants. Run: node tools/sim/play.js
// Options (env): RUNS=1000 games per player type; NO='{"unfinished":-1}' overrides N for a tuning try.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '../..');
global.window = global;
for (const f of ['js/content.js', 'js/game.js']) { const p = path.join(root, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), {filename:f}); }
const L = window.AX.G, N = L.N;
if (process.env.NO) Object.assign(N, JSON.parse(process.env.NO));
const RUNS = +process.env.RUNS || 1000;
let errs = 0; const err = m => { if (errs++ < 20) console.log('ERR', m); };
// mis = wrong stamp chance, bend = follows a sticky, slow = chance a form gets a 30 s distraction,
// re = rechecks after a mistake, own = owns up when the envelope shows, sp = seconds per form (min, spread).
// exploiter: average speed, bends every sticky for the +5 and then always owns up (tests whether bend + confess pays).
const P = {careful:{mis:.04, bend:0, slow:.1, re:.5, own:0}, average:{mis:.12, bend:.4, slow:.2, re:.3, own:.3}, sloppy:{mis:.25, bend:.8, slow:.4, re:.1, own:.1}, bender:{mis:.05, bend:1, slow:.1, re:0, own:0},
 exploiter:{mis:.05, bend:1, slow:.1, re:1, own:1},
 avgSlow:{mis:.12, bend:.4, slow:.2, re:.3, own:.3, sp:[15, 10]}};  // average who reads 3 s slower per form (speed sensitivity check)
const TARGET = {careful:[0, 3], average:[15, 30], sloppy:[70, 100], bender:[60, 100]};
const stats = {};
function chk(S, where) {
  for (const k of ['sec', 'clock', 'day']) if (!Number.isFinite(S[k])) err(where + ' NaN ' + k);
  if (S.sec < 0 || S.sec > 100) err(where + ' sec out of range ' + S.sec);
  if (S.clock < N.dayStart || S.clock > N.dayEnd) err(where + ' clock ' + S.clock);
  for (const a of S.audits) {
    if (a.due - a.made < 1 || a.due - a.made > 3) err(where + ' audit delay ' + (a.due - a.made));
    if (a.landed && !a.own && a.landed - a.made !== a.due - a.made) err(where + ' audit landed late/early ' + JSON.stringify(a));
    if (!a.landed && a.due < S.day) err(where + ' audit missed ' + JSON.stringify(a));
  }
  const c = L.clues(S.sec); if (!S.fired && (c.plant !== S.clue.plant) && S.phase === 'morning') err(where + ' clue stale');
}
function run(p, days) {
  let S = L.fresh(null, false), fired = 0, firstFire = 0, played = 0, lands = 0, owns = 0, cleanN = 0, left = 0, secs = [];
  while (played < days) {
    chk(S, 'morning d' + S.day);
    if (S.fired) { fired++; firstFire = firstFire || played; S = L.newJob(S); if (!S.ref.on) err('ref flag not set'); if (S.sec !== N.refStart) err('ref start'); continue; }
    L.startWork(S);
    for (let g = 0; g < 50 && S.phase === 'work'; g++) {
      if (L.envelope(S) && Math.random() < p.own) { L.ownUp(S); owns++; if (S.fired) break; }
      const f = L.open(S); if (!f) break;
      const sp = p.sp || [12, 10];
      L.tick(S, (sp[0] + Math.random() * sp[1] + (Math.random() < p.slow ? 30 : 0)) * 1000);
      if (S.phase !== 'work') break;
      let st, flag = null; const bi = f.rows.findIndex(r => r.bad);
      if (f.sticky && Math.random() < p.bend) st = 'A';
      else if (Math.random() < p.mis) { st = f.bad ? 'A' : 'R'; flag = 0; }
      else { st = f.bad ? 'R' : 'A'; flag = f.bad ? bi : null; }
      if (f.bad && bi < 0) err('bad form with no bad row ' + f.kind + ' ' + f.bad);
      if (!f.bad && bi >= 0) err('ok form with bad row');
      if (f.sticky && !f.bad) err('sticky on clean form');
      const r = L.stamp(S, st, flag);
      if (r && r.out === 'bad' && Math.random() < p.re && L.canRecheck(S)) { const g2 = L.recheck(S); if (g2) L.stamp(S, g2.bad ? 'R' : 'A', g2.bad ? g2.rows.findIndex(x => x.bad) : null); }
      chk(S, 'work d' + S.day);
    }
    if (S.phase === 'work') L.tick(S, 1e9);
    if (S.fired) { continue; }
    if (S.phase !== 'ledger') err('no ledger, phase ' + S.phase);
    played++;
    if (S.ledger.clean) cleanN++; left += S.ledger.unf; secs.push(S.sec);
    lands += S.letters.length;
    L.nextDay(S); lands += S.letters.length;
    const js = JSON.stringify(S); if (js.includes('NaN') || js.includes('null,"sec"')) err('NaN in save');
    const S2 = JSON.parse(js); if (S2.day !== S.day) err('save roundtrip');
  }
  return {fired, firstFire, cleanN, left, played, sec10:secs[9], sec20:secs[19]};
}
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : '-'; };
const q = (a, f) => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : '-'; };
console.log(RUNS + ' games of 20 days per player type');
for (const k in P) {
  let f = 0, ff = [], R = RUNS, cl = 0, lf = 0, pd = 0, s10 = [], s20 = [];
  for (let i = 0; i < R; i++) { const r = run(P[k], 20); if (r.fired) { f++; ff.push(r.firstFire); } cl += r.cleanN; lf += r.left; pd += r.played; s10.push(r.sec10); s20.push(r.sec20); }
  ff.sort((a, b) => a - b);
  const pc = f / R * 100, t = TARGET[k], band = t ? (pc >= t[0] && pc <= t[1] ? ' in band' : ' OUT of band ' + t[0] + '-' + t[1] + '%') : '';
  console.log(k.padEnd(9), 'fired', (pc.toFixed(0) + '%').padStart(4) + band.padEnd(20), 'median first firing day', String(ff.length ? ff[ff.length >> 1] + 1 : '-').padStart(2),
    '| clean days', (cl / pd * 100).toFixed(0) + '%', 'leftovers/day', (lf / pd).toFixed(1), '| security d10 p10/med/p90', q(s10, .1), med(s10), q(s10, .9), 'd20 med', med(s20));
}
// Mood weights sanity
const cnt = [0, 0, 0]; for (let i = 0; i < 30000; i++) cnt[L.roll(L.MOOD_W(9))]++;
if (Math.abs(cnt[2] / 30000 - .45) > .02) err('mood weights off ' + cnt);
// Forms: every kind and rule can be built and judged
const S = L.fresh(null, false); S.day = 10; S.rules = L.rulesFor(10);
for (const kind of Object.keys(L.KR)) for (const r of [null, ...L.canBreak(kind, S.rules)]) for (let i = 0; i < 50; i++) {
  const f = L.mkForm(S, kind, r), bi = f.rows.findIndex(x => x.bad);
  if (!!r !== bi >= 0) err('form ' + kind + ' ' + r);
  if (L.judge(f, r ? 'R' : 'A', r ? bi : null) !== 'ok') err('judge ' + kind + ' ' + r);
  if (f.kind === 'sum') { const v = f.rows.filter(x => x.k === 'money').map(x => +x.v.slice(1)); const t = v.pop(); if ((v.reduce((a, b) => a + b, 0) !== t) !== (r === 'total')) err('sum ' + r); }
  if (f.kind === 'deadline' && !r && f.filed > f.due && !(f.filed === f.due + 1 && f.rows.some(x => x.t === L.C().ui.grace))) err('deadline ok but late');
}
console.log('errs', errs);
process.exit(errs ? 1 : 0);
