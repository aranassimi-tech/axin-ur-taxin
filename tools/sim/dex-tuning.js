// Dex (Data Analyst) tuning sim for Axin' ur Taxin'. Run: node tools/sim/dex-tuning.js [runs] ['{"N overrides as JSON"}'] [model]
// BASE.mistake -12 mirrors N (21 Dec 2026); twoP is not modelled here. For the full rules use tools/sim/phone.js (Dex), which runs the real game code.
// Auditor rework (Theo): forms -> tax returns, rules -> checks (2 on day 1 .. 5 from day 4), par grows with the checks.
// Mirrors the rules in js/game/*.js (stickies sit on returns in the queue, refusal = correct stamp + mood cost,
// slowness = floor((time - par) / step) per form, capped; unfinished at 17:00; instant firing at 0).
// Time is modelled in real seconds: the day lasts (dayEnd - dayStart) * msPerMin / 1000 = 120 s.
// model = "dex" (default, phone-player models below) or "gus" (numbers.js's original player models, for comparison).
// BASE mirrors N in js/game/rules.js (build 5 + Dex's leftover cap). Endless tray: when the queue drops to refillAt, refillN more arrive.
const BASE = {start:70, max:100, refStart:45, refBack:9, clean:2, mistake:-12, slowPer:-1, slowCap:-3, unfinished:-2, unfinishedCap:-7,
 dayBonus:5, refuse:{happy:0, normal:-2, grim:-4}, bendNow:5, audit:-15, happyAuditMult:1, ownUp:-9,
 par:60, parPer:16, slowStep:40, recheckCost:40, dayStart:540, dayEnd:1020, msPerMin:250, badP:.45, startAudits:3, maxAudits:10, refClean:3, refillAt:3, refillN:3,
 // Pay and bills (mirrors N, 21 Dec 2026: daily rent, evicted after redMax red evenings; not modelled here: tools/sim/phone.js runs the real money code)
 cashStart:20, wage:10, payPer:2, payDock:5, payClean:6, fine:6, fineOwn:3, billFood:5, billCat:2, billHeat:3, billRent:10, rentEvery:1, redMax:3, cashAfterEvict:0};
const CHECKS = d => d >= 4 ? 5 : d >= 3 ? 4 : d >= 2 ? 3 : 2;
const RUNS = +process.argv[2] || 4000;
const N = Object.assign({}, BASE, JSON.parse(process.argv[3] || '{}'));
if (N.refuse !== BASE.refuse) N.refuse = Object.assign({}, BASE.refuse, N.refuse);
const MODEL = process.argv[4] || 'dex';
const MOOD_W = d => d <= 3 ? [20, 70, 10] : d <= 7 ? [15, 55, 30] : [10, 45, 45];
const NOTES = [0, 1, 2];
const roll = w => { let r = Math.random() * w.reduce((a, b) => a + b), i = 0; for (; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
const lognorm = (med, sig) => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return med * Math.exp(sig * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); };
const sec = gm => gm * N.msPerMin / 1000;               // game minutes -> real seconds
const DAY = sec(N.dayEnd - N.dayStart), PAR = c => sec(N.par + N.parPer * c), STEP = sec(N.slowStep);

// Phone-player models. med = median seconds to read+stamp a return with 2 checks; +perRule s per extra check (5 checks from day 4).
// mis = mistake chance with 2 rules, +misRule per extra rule. gap = seconds between forms (tap tray, card slides).
// dis = chance a form gets a distraction (notification, glance away) adding 15-45 s. bend = chance to follow a sticky.
// own = owns up when the envelope shows. stopAfterAudit = bend chance after the first audit lands (learner).
const DEX = {
  careful:  {med:23, perRule:4.0, sig:.30, gap:2.5, dis:.03, mis:.03, misRule:.004, bend:0},
  average:  {med:20, perRule:4.0, sig:.35, gap:2.5, dis:.07, mis:.06, misRule:.008, bend:.4},
  sloppy:   {med:19, perRule:4.0, sig:.45, gap:2.5, dis:.14, mis:.12, misRule:.012, bend:.8},
  bender:   {med:23, perRule:4.0, sig:.30, gap:2.5, dis:.03, mis:.03, misRule:.004, bend:1},
  benderOwn:{med:23, perRule:4.0, sig:.30, gap:2.5, dis:.03, mis:.03, misRule:.004, bend:1, own:true},
  avgSlow:  {med:20, perRule:4.0, sig:.35, gap:2.5, dis:.07, mis:.06, misRule:.008, bend:.4, scale:1.15},
  avgErr:   {med:20, perRule:4.0, sig:.35, gap:2.5, dis:.07, mis:.06, misRule:.008, bend:.4, scale:1, mscale:1.3},
  learner:  {med:20, perRule:4.0, sig:.35, gap:2.5, dis:.07, mis:.06, misRule:.008, bend:.8, stopAfterAudit:.1},
};

const dayStats = [];
function game(p, ref, cap = 20) {
  if (p.scale) p = Object.assign({}, p, {med: p.med * p.scale, mis: p.mis * (p.mscale || 1), misRule: p.misRule * (p.mscale || 1)});
  let s = ref ? N.refStart : N.start, debt = ref ? N.start - N.refStart : 0, refClean = 0, audits = [], seenAudit = false;
  const trace = [];
  const add = d => { s = Math.max(0, Math.min(N.max, s + d)); return s <= 0; };
  for (let d = 1; d <= cap; d++) {
    const m = roll(MOOD_W(d)), rules = CHECKS(d), forms = Math.min(N.startAudits + d, N.maxAudits);
    for (const a of audits) if (!a.landed && a.due <= d) { a.landed = 1; seenAudit = true; if (add(m == 0 ? Math.round(N.audit * N.happyAuditMult) : N.audit)) return {day: d, trace}; }
    let notes = NOTES[m]; if (d <= 3) notes = Math.min(notes, 1);
    const q = []; for (let i = 0; i < forms; i++) q.push({sticky: i < notes});
    q.sort(() => Math.random() - .5);
    let t = 0, mis = 0, bends = 0, left = 0, slowSum = 0;
    const bendP = p.stopAfterAudit != null && seenAudit ? p.stopAfterAudit : p.bend;
    // own up: envelope = audit due tomorrow; owning up lands it now at ownUp
    if (p.own) for (const a of audits) if (!a.landed && a.due == d + 1) { a.landed = 1; seenAudit = true; if (add(N.ownUp)) return {day: d, trace}; }
    for (let i = 0; ; i++) {
      if (q.length - i <= N.refillAt) for (let k = 0; k < N.refillN; k++) q.push({sticky: false});
      let ft = lognorm(p.med + p.perRule * (rules - 2), p.sig); if (Math.random() < p.dis) ft += 15 + Math.random() * 30;
      t += p.gap; if (t + ft > DAY) { left = q.length - i; break; }
      t += ft;
      const slow = Math.min(-N.slowCap, Math.max(0, Math.floor((ft - PAR(rules)) / STEP)));
      let dd;
      if (q[i].sticky && Math.random() < bendP) { dd = N.bendNow; bends++; audits.push({due: d + 1 + Math.floor(Math.random() * 3), landed: 0}); }
      else if (Math.random() < p.mis + p.misRule * (rules - 2)) { dd = N.mistake; mis++; }
      else dd = N.clean + (q[i].sticky ? N.refuse[['happy', 'normal', 'grim'][m]] : 0);
      slowSum += slow;
      if (add(dd + slow * N.slowPer)) return {day: d, trace};
    }
    dayStats.push({d, left, mis, slowSum});
    let dd = Math.max(N.unfinishedCap, left * N.unfinished); const clean = !mis && !bends;
    if (clean) { dd += N.dayBonus; if (debt > 0) { const b = Math.min(N.refBack, debt); dd += b; debt -= b; if (++refClean >= N.refClean) debt = 0; } }
    if (add(dd)) return {day: d, trace};
    trace.push({s, clean, left});
  }
  return {day: cap + 1, trace};
}

// Gus's original model (numbers.js), with the same N, for the before column.
function gusGame(p, ref, cap = 20) {
  let s = ref ? N.refStart : N.start, refDebt = ref ? N.start - N.refStart : 0, pend = [];
  for (let d = 1; d <= cap; d++) { const m = roll(MOOD_W(d)); const tasks = Math.min(N.startAudits + d, N.maxAudits);
    pend = pend.map(x => x - 1); const due = pend.filter(x => x <= 0).length; pend = pend.filter(x => x > 0);
    s += due * N.audit * (m == 0 ? N.happyAuditMult : 1); let clean = true; const mp = p.mis * (1 + 0.08 * (d - 1));
    for (let t = 0; t < tasks; t++) { if (Math.random() < p.unf * (d / 5)) { s += N.unfinished; clean = false; continue; }
      if (Math.random() < mp) { s += N.mistake; clean = false; } else s += N.clean;
      if (Math.random() < p.slow) s += -1 - Math.floor(Math.random() * 3); }
    let nn = NOTES[m]; if (d <= 3 && nn > 1) nn = 1;
    for (let k = 0; k < nn; k++) { if (Math.random() < p.bend) { s += N.bendNow; clean = false; pend.push(1 + Math.floor(Math.random() * 3)); } else s += N.refuse[['happy', 'normal', 'grim'][m]]; }
    if (clean) { s += N.dayBonus; if (refDebt > 0) { const b = Math.min(N.refBack, refDebt); s += b; refDebt -= b; } }
    s = Math.min(N.max, s); if (s <= 0) return {day: d, trace: []}; }
  return {day: cap + 1, trace: []};
}
const GUS = {careful:{mis:.05,slow:.1,unf:.02,bend:0},average:{mis:.12,slow:.2,unf:.05,bend:.4},sloppy:{mis:.22,slow:.35,unf:.1,bend:.8},bender:{mis:.06,slow:.1,unf:.02,bend:1}};

const P = MODEL == 'gus' ? GUS : DEX, run = MODEL == 'gus' ? gusGame : game;
const pct = x => (x * 100).toFixed(0).padStart(3) + '%';
const out = {};
for (const ref of [false, true]) for (const k in P) {
  if (ref && !['careful', 'average'].includes(k)) continue;
  const r = [], s7 = [], s14 = [], cleanD = [];
  for (let i = 0; i < RUNS; i++) { const g = run(P[k], ref); r.push(g.day);
    if (g.trace[6]) s7.push(g.trace[6].s); if (g.trace[13]) s14.push(g.trace[13].s);
    for (const x of g.trace) cleanD.push(x.clean ? 1 : 0); }
  const late = dayStats.splice(0).filter(x => x.d >= 7), av = f => late.length ? (late.reduce((a, x) => a + f(x), 0) / late.length).toFixed(2) : '-';
  r.sort((a, b) => a - b); s7.sort((a, b) => a - b); s14.sort((a, b) => a - b);
  const q = f => { const v = r[Math.floor(f * (r.length - 1))]; return v > 20 ? '>20' : String(v); };
  const med = a => a.length ? a[a.length >> 1] : '-';
  const f7 = r.filter(x => x <= 7).length / r.length, f20 = r.filter(x => x <= 20).length / r.length;
  out[(ref ? 'REF ' : '') + k] = {f7, f20};
  out[(ref ? 'REF ' : '') + k].med = q(.5); out[(ref ? 'REF ' : '') + k].p10 = q(.1);
  if (!process.env.QUIET) console.log((ref ? 'REF ' : '    ') + k.padEnd(9), 'fired d7', pct(f7), ' d20', pct(f20), ' fire day p10/med/p90', q(.1).padStart(3), q(.5).padStart(3), q(.9).padStart(3),
    ' sec d7', String(med(s7)).padStart(3), ' d14', String(med(s14)).padStart(3), ' clean days', pct(cleanD.reduce((a, b) => a + b, 0) / Math.max(1, cleanD.length)), ' d7+ per day: unf', av(x => x.left), 'mis', av(x => x.mis), 'slowpts', av(x => x.slowSum));
}
if (process.env.QUIET) console.log(JSON.stringify(out));
