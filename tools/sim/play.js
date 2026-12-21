// Headless run of js/game/*.js (auditor rework): scripted players over 20 days, checks invariants. Run: node tools/sim/play.js
// Options (env): RUNS=1000 games per player type; NO='{"badP":0.4}' overrides N for a tuning try.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '../..');
global.window = global;
// same order as index.html; content.js is optional (the rules fall back to their own words)
for (const f of ['js/content.js', 'js/game/rules.js', 'js/game/audit.js', 'js/game/people.js', 'js/game/day.js', 'js/game/save.js']) { const p = path.join(root, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), {filename:f}); else if (f != 'js/content.js') throw new Error('missing ' + f); }
const L = window.AX.G, N = L.N;
if (process.env.NO) Object.assign(N, JSON.parse(process.env.NO));
const RUNS = +process.env.RUNS || 1000;
let errs = 0; const err = m => { if (errs++ < 20) console.log('ERR', m); };
// mis = wrong call chance (per audit, +misChk per active check over 2), bend = follows a sticky, slow = chance an audit gets a 30 s distraction,
// re = rechecks after a mistake, own = owns up when the envelope shows, sp = real seconds per audit: base + per active check + spread.
// exploiter: bends every sticky for the +5 and then always owns up (tests whether bend + confess pays).
const SP = [6, 4, 8];
const P = {careful:{mis:.03, misChk:.004, bend:0, slow:.1, re:.5, own:0}, average:{mis:.08, misChk:.01, bend:.4, slow:.2, re:.3, own:.3},
 sloppy:{mis:.18, misChk:.015, bend:.8, slow:.4, re:.1, own:.1}, bender:{mis:.04, misChk:.004, bend:1, slow:.1, re:0, own:0},
 exploiter:{mis:.04, misChk:.004, bend:1, slow:.1, re:1, own:1},
 avgSlow:{mis:.08, misChk:.01, bend:.4, slow:.2, re:.3, own:.3, sp:[9, 4, 8]}};  // average who reads 3 s slower per audit (speed sensitivity check)
const TARGET = {careful:[0, 3], average:[15, 30], sloppy:[70, 100], bender:[60, 100]};
const pick = a => a[Math.floor(Math.random() * a.length)];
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
// The audit's own truth, read against the record card (independent of the generator's fault list).
function truth(a) {
  const r = a.reg, z = {}; a.zones.forEach(x => z[x.c] = x);
  const dv = x => x.m * 40 + x.d, MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], same = (x, y) => x.d === y.d && x.m === y.m && x.y === y.y;
  const bad = {
    names: z.names.name !== r.name || z.names.ids.length !== r.ids.length || z.names.ids.some(d => !r.ids.includes(d)),
    dates: !same(z.dates.d1, r.d1) || dv(z.dates.filed) > dv(r.due) || z.dates.filed.d > MD[z.dates.filed.m],
    sum: z.sum.lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0) !== z.sum.total,
    filed: z.filed.code !== r.code || z.filed.stamp !== 'right',
    signature: z.signature.sig !== r.sig || !r.signers.includes(z.signature.who),
  };
  return L.CHECKS.filter(c => bad[c]);
}
function run(p, days) {
  let S = L.fresh(null); L.hire(S, 'auditor');
  // private people: nobody comes back inside N.seenDays, across firings too (gd = days since the first hire)
  let off = 0; const seen = {}, regs = {};
  let fired = 0, firstFire = 0, played = 0, cleanN = 0, left = 0, handled = 0, secs = [], taps = 0;
  while (played < days) {
    chk(S, 'morning d' + S.day);
    if (S.fired) {
      fired++; firstFire = firstFire || played; off += S.day; S = L.toBoard(S);
      if (S.phase !== 'board' || !S.badRef.auditor) err('board / bad reference after firing');
      L.hire(S, 'auditor'); if (!S.ref.on) err('ref flag not set'); if (S.sec !== N.refStart) err('ref start'); continue;
    }
    L.startWork(S);
    for (let g = 0; g < 60 && S.phase === 'work'; g++) {
      if (L.envelope(S) && Math.random() < p.own) { L.ownUp(S); if (S.fired) break; }
      const a = L.open(S); if (!a) break;
      const sp = p.sp || SP, n = S.checks.length;
      L.tick(S, (sp[0] + sp[1] * n + Math.random() * sp[2] + (Math.random() < p.slow ? 30 : 0)) * 1000);
      if (S.phase !== 'work') break;
      if (L.person(S)) { const nm = a.reg.name, gd = off + S.day, o = seen[nm];
        if (o && o.id !== a.id && gd - o.d < N.seenDays) err('person ' + nm + ' back after ' + (gd - o.d) + ' days');
        seen[nm] = {d:gd, id:a.id}; if (!/^face:/.test(a.logo)) { regs[gd] = (regs[gd] || new Set()).add(nm); if (regs[gd].size > N.regPerDay) err('regulars on day ' + gd + ': ' + [...regs[gd]]); } }
      const tf = truth(a), ff = a.faults.map(f => f.c);
      if (tf.length !== ff.length || tf.some(c => !ff.includes(c))) err('faults ' + JSON.stringify(ff) + ' vs truth ' + JSON.stringify(tf) + ' ' + JSON.stringify(a.faults));
      if (ff.some(c => !S.checks.includes(c))) err('fault on a check not active yet d' + S.day + ' ' + ff);
      if (a.sticky && a.sticky.k === 'pass' && !ff.length) err('pass sticky on clean audit');
      if (a.sticky && a.sticky.k === 'reject' && ff.length) err('reject sticky on faulty audit');
      if (a.sticky && a.sticky.k === 'reject' && S.day < N.revDay) err('reverse sticky too early');
      if (ff.length > 1 && S.day < N.twoDay) err('two faults too early');
      if (/Crumbsworth/.test(a.co)) err('Crumbsworth audited');
      { const ts = a.zones[2].lines.map(l => l.t); if (new Set(ts).size !== ts.length) err('ledger label twice on one return: ' + ts); }
      let st, flag = null;
      if (a.sticky && Math.random() < p.bend) { st = a.sticky.k === 'pass' ? 'P' : 'R'; flag = st === 'R' ? pick(S.checks) : null; }
      else if (Math.random() < p.mis + p.misChk * Math.max(0, n - 2)) { if (ff.length) { st = Math.random() < .5 ? 'P' : 'R'; flag = st === 'R' ? pick(S.checks.filter(c => !ff.includes(c))) : null; if (st === 'R' && !flag) st = 'P'; } else { st = 'R'; flag = pick(S.checks); } }
      else { st = ff.length ? 'R' : 'P'; flag = ff.length ? pick(ff) : null; }
      taps += st === 'R' ? 2 : 1;
      const r = L.stamp(S, st, flag); handled++;
      if (!r) err('stamp refused ' + st + ' ' + flag);
      if (S.fired) break;
      if (r && r.out === 'bad' && Math.random() < p.re && L.canRecheck(S)) { const g2 = L.recheck(S); if (g2) { const f2 = g2.faults.map(f => f.c); L.stamp(S, f2.length ? 'R' : 'P', f2.length ? f2[0] : null); } }
      chk(S, 'work d' + S.day);
    }
    if (S.phase === 'work') L.tick(S, 1e9);
    if (S.fired) continue;
    if (S.phase !== 'ledger') err('no ledger, phase ' + S.phase);
    played++;
    if (S.ledger.clean) cleanN++; left += S.ledger.unf; secs.push(S.sec);
    L.nextDay(S);
    const js = JSON.stringify(S); if (js.includes('NaN')) err('NaN in save');
    const S2 = JSON.parse(js); if (S2.day !== S.day) err('save roundtrip');
  }
  return {fired, firstFire, cleanN, left, played, handled, taps, sec10:secs[9], sec20:secs[19]};
}
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : '-'; };
const q = (a, f) => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : '-'; };
console.log(RUNS + ' games of 20 days per player type');
for (const k in P) {
  let f = 0, ff = [], R = RUNS, cl = 0, lf = 0, pd = 0, hd = 0, tp = 0, s10 = [], s20 = [];
  for (let i = 0; i < R; i++) { const r = run(P[k], 20); if (r.fired) { f++; ff.push(r.firstFire); } cl += r.cleanN; lf += r.left; pd += r.played; hd += r.handled; tp += r.taps; s10.push(r.sec10); s20.push(r.sec20); }
  ff.sort((a, b) => a - b);
  const pc = f / R * 100, t = TARGET[k], band = t ? (pc >= t[0] && pc <= t[1] ? ' in band' : ' OUT of band ' + t[0] + '-' + t[1] + '%') : '';
  console.log(k.padEnd(9), 'fired', (pc.toFixed(0) + '%').padStart(4) + band.padEnd(20), 'median first firing day', String(ff.length ? ff[ff.length >> 1] + 1 : '-').padStart(2),
    '| clean days', (cl / pd * 100).toFixed(0) + '%', 'audits/day', (hd / pd).toFixed(1), 'taps/audit', (tp / hd).toFixed(2), 'leftovers/day', (lf / pd).toFixed(1), '| security d10 p10/med/p90', q(s10, .1), med(s10), q(s10, .9), 'd20 med', med(s20));
}
// Mood weights sanity
const cnt = [0, 0, 0]; for (let i = 0; i < 30000; i++) cnt[L.roll(L.MOOD_W(9))]++;
if (Math.abs(cnt[2] / 30000 - .45) > .02) err('mood weights off ' + cnt);
// Audits: every trick on every subject (private people now, companies for later workplaces) builds, matches the truth and judges right
const S = L.fresh(null); L.hire(S, 'auditor'); S.day = 12; S.checks = L.checksFor(12); S.tricks = L.tricksFor(12);
for (const subj of ['person', 'company']) {
  L.JOBS.auditor.subject = subj;
  for (const co of L.subjects(S)) for (const t of [null, ...L.faultsFor(12).map(x => x[0])]) for (let i = 0; i < 20; i++) {
    const a = L.mkAudit(S, t ? [t] : [], co), tf = truth(a);
    if (tf.length !== (t ? 1 : 0) || (t && tf[0] !== L.trickCheck(t))) err(subj + ' audit ' + co.id + ' ' + t + ' truth ' + tf);
    if (L.judge(a, t ? 'R' : 'P', t ? L.trickCheck(t) : null) !== 'ok') err('judge ' + co.id + ' ' + t);
    if (t && L.judge(a, 'P') !== 'bad') err('pass on faulty not bad ' + t);
    if (a.zones.length !== 5 || a.zones.map(z => z.c).join() !== L.CHECKS.join()) err('zones');
    if (a.zones.find(z => z.c === 'sum').total < 1) err('sum total < 1 ' + t);
  }
}
L.JOBS.auditor.subject = 'person';
// the generated pool: every name (first + last) once, and none the same as a named regular
{ const ns = new Set(L.people().map(p => p.name.replace(/^(Mr|Mrs|Ms|Mx)\. /, ''))), n0 = ns.size; for (let s = 1; s <= N.pool; s++) ns.add(L.genPerson(s).sign);
  if (ns.size !== n0 + N.pool) err('pool names not unique: ' + (n0 + N.pool - ns.size) + ' clashes'); }
// sum ramp (N.sumRamp): line count, amounts and total cap by day; sum_off off by at most the row's step; two-digit lines start on sum_big's day
{ const bigDay = L.TRICKS.find(t => t[0] === 'sum_big')[2], first2 = N.sumRamp.find(r => r[3] >= 10)[0];
  if (bigDay !== first2) err('sum_big unlocks day ' + bigDay + ' but two-digit sums start day ' + first2);
  for (let d = 1; d <= 20; d++) { const T = L.fresh(null); L.hire(T, 'auditor'); T.day = d; T.checks = L.checksFor(d); T.tricks = L.tricksFor(d); const [, n0, n1, lo, hi, mx, off] = L.sumRow(d);
    for (let i = 0; i < 200; i++) { const f = i % 2 ? ['sum_off'] : [], a = L.mkAudit(T, f), z = a.zones[2], pl = z.lines.filter(l => !l.r), real = z.lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0);
      if (pl.length < n0 || pl.length > n1) err('sum lines d' + d + ' ' + pl.length);
      if (pl.some(l => l.v < lo || l.v > hi)) err('sum amounts d' + d + ' ' + pl.map(l => l.v));
      if (mx && pl.reduce((s, l) => s + l.v, 0) > mx) err('sum total cap d' + d);
      if (f.length && (Math.abs(z.total - real) < 1 || Math.abs(z.total - real) > off)) err('sum_off step d' + d + ' ' + (z.total - real));
      if (z.lines.some(l => l.r) && d < L.TRICKS.find(t => t[0] === 'sum_refund')[2]) err('refund too early d' + d); } } }
// two faults: flagging either one is enough
{ const a = L.mkAudit(S, ['sum_off', 'sig_blank']); if (L.judge(a, 'R', 'sum') !== 'ok' || L.judge(a, 'R', 'signature') !== 'ok' || L.judge(a, 'R', 'names') !== 'bad') err('two faults judge'); }
// reverse sticky: obeying (REJECT a clean audit) is a bend, PASS refuses
{ const a = L.mkAudit(S, []); a.sticky = {k:'reject', t:''}; if (L.judge(a, 'R', 'names') !== 'bend' || L.judge(a, 'P') !== 'refuse') err('reverse sticky judge'); }
// old v1 save loads onto the job board
{ const store = {}; global.localStorage = {getItem:k => store[k], setItem:(k, v) => store[k] = v, removeItem:k => delete store[k]};
  store.axin_save = JSON.stringify({v:1, day:6, sec:40, phase:'work', rules:['pets'], queue:[{kind:'expense'}], tours:{desk:1, sticky:1}, runs:2, best:6});
  const o = L.load(); if (!o || o.phase !== 'board' || o.v !== 2 || o.tours.desk || !o.tours.sticky) err('v1 save load ' + JSON.stringify(o && {phase:o.phase, tours:o.tours}));
  L.hire(o, 'auditor'); L.save(o); const o2 = L.load(); if (!o2 || o2.day !== 1 || o2.phase !== 'morning') err('v2 roundtrip');
  store.axin_save = '{bad json'; if (L.load() !== null) err('bad json load'); delete global.localStorage; }
console.log('errs', errs);
process.exit(errs ? 1 : 0);
