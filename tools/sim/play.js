// Headless run of js/game.js: scripted players over 20 days, checks invariants. Run: node tools/sim/play.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '../..');
global.window = global;
for (const f of ['js/content.js', 'js/game.js']) { const p = path.join(root, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), {filename:f}); }
const L = window.AX.G, N = L.N;
let errs = 0; const err = m => { if (errs++ < 20) console.log('ERR', m); };
const P = {careful:{mis:.04, bend:0, slow:.1, re:.5, own:0}, average:{mis:.12, bend:.4, slow:.2, re:.3, own:.3}, sloppy:{mis:.25, bend:.8, slow:.4, re:.1, own:.1}, bender:{mis:.05, bend:1, slow:.1, re:0, own:0}};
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
  let S = L.fresh(null, false), fired = 0, firstFire = 0, played = 0, lands = 0, owns = 0;
  while (played < days) {
    chk(S, 'morning d' + S.day);
    if (S.fired) { fired++; firstFire = firstFire || played; S = L.newJob(S); if (!S.ref.on) err('ref flag not set'); if (S.sec !== N.refStart) err('ref start'); continue; }
    L.startWork(S);
    for (let g = 0; g < 50 && S.phase === 'work'; g++) {
      if (L.envelope(S) && Math.random() < p.own) { L.ownUp(S); owns++; if (S.fired) break; }
      const f = L.open(S); if (!f) break;
      L.tick(S, (12 + Math.random() * 10 + (Math.random() < p.slow ? 30 : 0)) * 1000);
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
    lands += S.letters.length;
    L.nextDay(S); lands += S.letters.length;
    const js = JSON.stringify(S); if (js.includes('NaN') || js.includes('null,"sec"')) err('NaN in save');
    const S2 = JSON.parse(js); if (S2.day !== S.day) err('save roundtrip');
  }
  return {fired, firstFire};
}
for (const k in P) {
  let f = 0, ff = [], R = 300;
  for (let i = 0; i < R; i++) { const r = run(P[k], 20); if (r.fired) { f++; ff.push(r.firstFire); } }
  ff.sort((a, b) => a - b);
  console.log(k.padEnd(8), 'fired at least once', (f / R * 100).toFixed(0) + '%', 'median first firing day', ff.length ? ff[ff.length >> 1] + 1 : '-');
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
