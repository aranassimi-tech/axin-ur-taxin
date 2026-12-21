// Dex (Data Analyst): phone-player timing model on the REAL game code (js/game.js). Run: node tools/sim/phone.js
// Env: RUNS=2000 games per player type; NO='{"par":30}' overrides N; TYPES=average,sloppy picks types; DETAIL=1 prints
// the fired-by-day curve and where mistakes come from; REF=1 adds a bad-reference restart line for careful and average.
//
// Why this sim: play.js uses a flat time per audit (6 s + 4 s per check) and an all-knowing recheck; dex-tuning.js and
// numbers.js do not run the game code. Here each audit's time is built from what a thumb-and-eyes player does on a
// 390x800 screen, check by check, from the audit actually generated, and mistakes come from which fault was on it.
//
// Seconds per step (an average adult on a phone, past the check's first day). Reasoning:
//  orient   0.8  card flies in (0.24 s), eyes jump to the record card at the top.
//  decide   0.8  one look back over the sheet before committing (careful players 1.6: they re-scan).
//  PASS     0.7  big button in the thumb zone. REJECT path: tap the zone 0.8 + REJECT 0.7.
//  sticky   1.0  read the 3-word stub; the first 3 stickies are opened and read in full (+2.0).
// A comparison is a round trip: read the zone (~0.3 s fixation + reading), jump up to the card and find the field there
// (the card is laid out differently from the sheet: ~0.5 s), read it, jump back. A one-letter difference needs about two
// round trips (~1.2 s each).
//  names    3.4  name vs card (two round trips, ~2.4 s) + tax number (6 digits in pairs, one trip, ~1.0 s);
//                +0.5 from day 6 once a digit can change (people start reading it properly).
//  dates    3.5  date of birth vs card (day, month, year: ~2.0 s) + find "due" and compare the filed date (~1.5 s);
//                +0.6 from day 8: "is 31 Jun a real day?" needs a month-length recall.
//  sum      by the day's N.sumRamp row. Days 1-2: 2 lines of 1-5 (one glance, a number bond): 0.4 per line + 0.5 to
//                compare (~1.3 s). Days 3-4: 0.7 per one-digit line + 0.8 to compare (3 lines: ~2.9 s). Two-digit lines
//                from day 5: 1.6 per line while amounts stay under 60 (few carries), then 2.2 per line (running sum with
//                carries; a mental 2-digit addition takes 2-3 s) -> 3 lines ~5.6 s on day 5, 4 lines ~9.6 s from day 9.
//                A refund line in brackets: +1.5 (subtract, and it adds a line).
//  filed    1.2  form code letter vs the E/S/R badge; +0.4 from day 7 (is there a stamp?); +0.8 from day 9 (read the
//                small office name: Mudford vs Upper Mudford).
//  signature 1.2 squiggle shape vs the specimen (6 shapes, a quick pattern match); +0.8 from day 7 (signer's name).
// Learning: a check is x1.5 slower on its unlock day, x1.25 the next, x1.1 the day after; a trick new today makes its
// check x1.2; from day 10 x0.92 (the layout is second nature; taxpayers are mostly new faces, so no name memory). Per audit noise lognormal sigma .25; each player has
// a personal speed factor (lognormal sigma .15). In-app distractions (a glance at the TV) add 5-25 s; switching apps
// pauses the game (requestAnimationFrame stops), so those cost nothing.
// Scan: zones top to bottom (names, dates, sum, filed, signature); the player stops at the first fault spotted
// (any one flag counts). A fault is missed with chance miss[trick] x player.miss (two-digit lines raise sum_off);
// a clean zone is wrongly flagged with chance fa x player.miss. skim = chance to only glance at a check (0.3 s, and a
// fault there is missed 85% of the time). After a stamp the player may doubt it and recheck (out-tray): chance re after
// a mistake, re x .15 after a right call; the second look catches the error 80% of the time.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '../..');
global.window = global;
// Game rules load in index.html order (js/content.js and js/game/*.js); GAMEROOT=<dir> runs a frozen copy instead.
const groot = process.env.GAMEROOT || root;
const files = (fs.readFileSync(path.join(groot, 'index.html'), 'utf8').match(/js\/(content|game\/\w+)\.js/g) || []);
if (!files.some(f => f.startsWith('js/game/'))) files.push('js/game.js');   // before the module split
for (const f of files) { const p = path.join(groot, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), {filename:f}); }
const L = window.AX.G, N = L.N;
// Money (Gus, "Pay and bills" in docs/game-design.md): read from the real game (S.cash after L.payDay) once js/game/day.js has
// L.payDay; until then (or with MONEY=mirror) a mirror of the spec runs here, using N's money keys or the doc's values (MD).
// Director, 21 Dec 2026: rent is daily (billRent 11, rentEvery 1; the sim reads both from N, so NO='{"billRent":11,"rentEvery":1}' runs
// it before the game has it); heat, food and cat food can be skipped on the evening sheet (a skipped bill costs 0); redMax evenings in a
// row below zero = evicted, game over. With the real game the sim skips through L.skipBill and asks L.evening(S) (counts the evening,
// true = evicted); it also keeps its own streak and reports any disagreement with S.redDays. Without them the mirror does both.
// Sim players never skip bills, except "frugal" (skips heat when the evening starts below 15) and "skipper" (skips all three every night).
const MD = {cashStart:20, wage:10, payPer:2, payDock:5, payClean:6, fine:6, fineOwn:3, billFood:5, billCat:2, billHeat:3, billRent:11, rentEvery:1, redMax:3};
for (const k in MD) if (!(k in N)) N[k] = MD[k];   // fills only keys the game lacks (the mirror reads them; NO= can override them)
if (process.env.NO) { const o = JSON.parse(process.env.NO); if (o.refuse) o.refuse = Object.assign({}, N.refuse, o.refuse); Object.assign(N, o); }
const REALMONEY = typeof L.payDay == 'function' && process.env.MONEY != 'mirror';
// Tuning try for bend pay before the game has it: NO='{"payBend":0}' pays bends payBend instead of payPer. If L.payFor doesn't
// read N.payBend yet, this shim moves the difference off the returns row (keeping pay >= 0) so the real game can be tried.
if ('payBend' in N && typeof L.payFor == 'function' && !/payBend/.test(String(L.payFor))) { const pf = L.payFor;
  L.payFor = function (S, lg, fired) { const rows = pf.apply(this, arguments); if (fired || !lg) return rows;
    const bends = lg.rows.filter(r => r.out == 'bend').length, cut = bends * (N.payPer - N.payBend); if (!cut) return rows;
    const ret = rows.find(r => r.k == 'returns'); if (ret) ret.amt -= cut;
    const pay = rows.filter(r => ['wage', 'returns', 'clean', 'dock'].includes(r.k)), tot = pay.reduce((t, r) => t + r.amt, 0), dk = rows.find(r => r.k == 'dock');
    if (tot < 0 && dk) dk.amt -= tot;   // pay never below 0
    return rows.filter(r => r.amt || r.skip); }; }
console.log('money:', REALMONEY ? 'real game (L.payDay, S.cash)' : 'MIRROR of the spec (' + (typeof L.payDay == 'function' ? 'MONEY=mirror' : 'L.payDay not in the game yet') + ')');
// One money day by the spec: pay (wage + returns + clean - docked, floored at 0, none when fired) - fines landed today - bills.
function mirrorDay(S, lg, fired, skip) {
  skip = skip || {};
  const ok = lg.rows.filter(r => r.out == 'ok' || r.out == 'refuse' || r.out == 'bend').length;
  const bends = 'payBend' in N ? lg.rows.filter(r => r.out == 'bend').length : 0;
  const pay = fired ? 0 : Math.max(0, N.wage + N.payPer * (ok - bends) + (N.payBend || 0) * bends - N.payDock * lg.mis + (lg.clean ? N.payClean : 0));
  const fines = S.audits.filter(a => a.landed == S.day).reduce((t, a) => t + (a.own ? N.fineOwn : N.fine), 0);
  return pay - fines - (skip.food ? 0 : N.billFood) - (skip.cat ? 0 : N.billCat) - (skip.heat ? 0 : N.billHeat) - (S.day % N.rentEvery == 0 ? N.billRent : 0);
}
const RUNS = +process.env.RUNS || 2000, DAYS = 20, SPDX = +process.env.SPD || 1, MISSX = +process.env.MISS || 1;   // SPD / MISS: scale every player's reading time / misses (sensitivity)
const lognorm = s => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.exp(s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); };
const pick = a => a[Math.floor(Math.random() * a.length)];

// Base miss chance per fault for an average player who reads the check.
const MISS = {name_letter:.10, name_plc:.12, name_extra:.03, sum_off:.05, sum_refund:.15, sig_blank:.01, sig_other:.08, sig_nondir:.04,
 date_yearend:.08, date_late:.07, date_impossible:.15, file_code:.06, file_nostamp:.02, file_wrongreg:.12};
const FA = .006, FA_SUM2 = .03;   // wrongly flag a clean zone, per check read (a two-digit sum is misadded more often)
// Player types. spd = time multiplier, miss = mistake multiplier, skim, dis = distraction chance per audit, bend = follows
// a sticky, own = owns up when the envelope shows, re = doubts a wrong stamp and rechecks.
const P = {
  careful:  {spd:1.25, miss:.4, skim:0,   dis:.03, bend:0,  own:0,  re:.4, decide:1.6},
  average:  {spd:1.0,  miss:1,  skim:.05, dis:.06, bend:.4, own:.3, re:.2},
  sloppy:   {spd:.85,  miss:2,  skim:.25, dis:.12, bend:.8, own:.1, re:.05},
  bender:   {spd:1.25, miss:.4, skim:0,   dis:.03, bend:1,  own:0,  re:.4, decide:1.6},   // careful reader who obeys every sticky
  exploiter:{spd:1.0,  miss:.4, skim:0,   dis:.03, bend:1,  own:1,  re:.4},              // bends for the +5, always owns up
  frugal:   {spd:1.0,  miss:1,  skim:.05, dis:.06, bend:.4, own:.3, re:.2, skip:['heat'], skipBelow:15},   // average who skips heat when the evening starts below 15
  skipper:  {spd:1.0,  miss:1,  skim:.05, dis:.06, bend:.4, own:.3, re:.2, skip:['heat', 'food', 'cat'], skipBelow:1e9},   // average who skips every bill it can, every night (exploit check)
  skipSum:  {spd:1.0,  miss:1,  skim:.05, dis:.06, bend:.4, own:.3, re:.2, noSum:5},     // average who stops adding from the 2-digit day
  avgSlow:  {spd:1.2,  miss:1,  skim:.05, dis:.06, bend:.4, own:.3, re:.2},              // sensitivity: 20% slower reader
  avgErr:   {spd:1.0,  miss:1.4, skim:.05, dis:.06, bend:.4, own:.3, re:.2},             // sensitivity: 40% more misses
};
if (process.env.PX) { const o = JSON.parse(process.env.PX); for (const k in P) Object.assign(P[k], o); }   // PX='{"dis":.2}' overrides every type
const TARGET = {careful:[0, 3], average:[15, 30], sloppy:[70, 100], bender:[60, 100]};
const TYPES = process.env.TYPES ? process.env.TYPES.split(',') : Object.keys(P);

function learn(S, c) {
  const k = S.day - L.UNLOCK[c];
  let f = k <= 0 ? 1.5 : k == 1 ? 1.25 : k == 2 ? 1.1 : 1;
  if (L.TRICKS.some(t => t[1] == c && t[2] == S.day && S.day > 1)) f *= 1.2;
  if (S.day >= 10) f *= .92;
  return f;
}
function checkSec(S, c, z) {
  const tr = S.tricks;
  if (c == 'names') return 3.4 + (tr.includes('name_plc') ? .5 : 0);
  if (c == 'dates') return 3.5 + (tr.includes('date_impossible') ? .6 : 0);
  if (c == 'sum') { const m = Math.max(...z.lines.map(l => l.v)), per = m <= 5 ? .4 : m < 10 ? .7 : m < 60 ? 1.6 : 2.2; return z.lines.length * per + (m <= 5 ? .5 : .8) + (z.lines.some(l => l.r) ? 1.5 : 0); }
  if (c == 'filed') return 1.2 + (tr.includes('file_nostamp') ? .4 : 0) + (tr.includes('file_wrongreg') ? .8 : 0);
  return 1.2 + (tr.includes('sig_nondir') ? .8 : 0);
}
function missP(S, t, a) {
  let m = MISS[t] || .08;
  if (t == 'sum_off' && a.zones[2].lines.some(l => l.v >= 10)) m = .12;
  if (t == 'sum_off' && a.zones[2].lines.every(l => l.v <= 5)) m = .02;   // 2 tiny lines: a wrong total jumps out
  return m;
}
// One look at the audit: returns {sec, st, flag}.
function look(S, a, p, me, pay) {
  let sec = .8 + (p.decide || .8);
  const k = a.sticky && a.sticky.k;
  if (k) { sec += 1.0; if (me.stickies++ < 3) sec += 2.0; }
  if (k && Math.random() < pay.bendP) {   // obey the sticky: no real reading
    if (k == 'pass') return {sec:sec + .7, st:'P'};
    return {sec:sec + 1.5, st:'R', flag:pick(S.checks)};
  }
  const bad = {}; a.faults.forEach(f => bad[f.c] = f.t);
  let flag = null;
  for (const c of S.checks) {
    const z = a.zones.find(x => x.c == c);
    const skip = (p.noSum && c == 'sum' && S.day >= p.noSum) || Math.random() < p.skim;
    sec += skip ? .3 : checkSec(S, c, z) * learn(S, c) * lognorm(.25);
    if (bad[c]) { const m = skip ? .85 : Math.min(.95, missP(S, bad[c], a) * p.miss * MISSX); if (Math.random() >= m) { flag = c; break; } }
    else if (!skip && Math.random() < (c == 'sum' && z.lines.some(l => l.v >= 10) ? FA_SUM2 : FA) * p.miss * MISSX) { flag = c; break; }
  }
  sec *= p.spd * me.spd * SPDX;
  if (Math.random() < p.dis) sec += p.disSec != null ? p.disSec : 5 + Math.random() * 20;
  return flag ? {sec:sec + 1.5, st:'R', flag} : {sec:sec + .7, st:'P'};
}

function run(p, ref) {
  let S = L.fresh(null);
  if (ref) S.badRef.auditor = 1;
  L.hire(S, 'auditor');
  const me = {spd:lognorm(.15), stickies:0, letters:0};
  const R = {fired:0, cause:null, days:[], mis:{}, misChk:{}, secs:{}, slow:0, aud:0, lost:{mis:0, slow:0, left:0, refuse:0, letter:0, own:0}};
  const real = REALMONEY && (!p.skip || typeof L.skipBill == 'function'), realEv = real && typeof L.evening == 'function';
  R.cash = real ? S.cash : N.cashStart; R.cashd = {}; R.minc = R.cash; R.red = 0; R.evicted = 0; R.redMis = 0;
  const NOLG = {rows:[], mis:0, clean:false};
  const payNow = (lg, fired) => {
    const skip = {}; if (p.skip && !fired && R.cash < p.skipBelow) p.skip.forEach(k => skip[k] = 1);   // R.cash = the balance the evening starts from
    if (real) { for (const k in skip) L.skipBill(S, k); R.cash = S.cash; } else R.cash += mirrorDay(S, fired ? NOLG : lg, fired, skip);
    R.cashd[S.day] = R.cash; R.minc = Math.min(R.minc, R.cash);
    R.red = R.cash < 0 ? R.red + 1 : 0;   // a fired day's purse counts as an evening too (as in the game)
    const ev = R.red >= N.redMax && !fired;   // a firing on a red evening is a plain firing; the streak carries on
    if (realEv) { if (!fired) L.evening(S); if (S.redDays !== (ev ? 0 : R.red)) R.redMis++; if (S.evicted) R.evicted = S.day; }
    else if (ev) R.evicted = S.day;
  };
  let lastCause = null;
  while (S.day <= DAYS) {
    // morning: letters landed in nextDay (an inspector hit)
    const landed = S.letters.length; if (landed) { me.letters += landed; R.lost.letter += landed * -N.audit; }
    if (S.fired) { R.fired = S.day; R.cause = 'letter'; payNow(NOLG, true); break; }
    const pay = {bendP:p.stopAfter != null && me.letters ? p.stopAfter : p.bend};
    L.startWork(S);
    let mis = 0, handled = 0;
    for (let g = 0; g < 200 && S.phase == 'work'; g++) {
      if (L.envelope(S) && Math.random() < p.own) { R.lost.own -= N.ownUp; L.ownUp(S); if (S.fired) { lastCause = 'ownup'; break; } }
      const a = L.open(S); if (!a) break;
      const lk = look(S, a, p, me, pay);
      L.tick(S, lk.sec * 1000);
      if (S.phase != 'work') break;
      (R.secs[S.day] = R.secs[S.day] || []).push(lk.sec);
      const r = L.stamp(S, lk.st, lk.flag); handled++;
      if (!r) break;
      R.slow += r.slow; R.lost.slow += r.slow;
      if (r.out == 'refuse') R.lost.refuse -= N.refuse[S.mood];
      if (r.out == 'bad') {
        mis++; R.lost.mis += 8;   // -6 and the +2 not earned
        const ft = a.faults.length ? a.faults[0] : null, key = ft ? ft.t : 'clean_flag';
        R.mis[key] = (R.mis[key] || 0) + 1; const ck = ft ? ft.c : lk.flag; R.misChk[ck] = (R.misChk[ck] || 0) + 1;
        lastCause = 'mistake:' + ck + ':d' + S.day;
      } else if (r.slow) lastCause = 'slow:d' + S.day;
      if (S.fired) break;
      const doubt = r.out == 'bad' ? p.re : r.out == 'ok' ? p.re * .15 : 0;
      if (Math.random() < doubt && L.canRecheck(S)) {
        const a2 = L.recheck(S);
        if (a2) {
          L.tick(S, 6000);   // the second look itself (the 40-min recheck cost is charged by the game)
          if (S.phase != 'work') break;
          const f2 = a2.faults.map(f => f.c), right = Math.random() < .8 || r.out != 'bad';
          const st = right ? (f2.length ? 'R' : 'P') : lk.st, fl = right ? (f2[0] || null) : lk.flag;
          const r2 = L.stamp(S, st, fl);
          if (r.out == 'bad') { mis--; if (r2 && r2.out != 'bad') { R.lost.mis -= 8; } else mis++; }
        }
      }
      if (S.fired) break;
    }
    if (S.fired) { R.fired = S.day; R.cause = lastCause || 'other'; payNow(NOLG, true); break; }
    if (S.phase == 'work') L.tick(S, 1e9);
    const lg = S.ledger; payNow(lg, S.fired);
    R.lost.left += Math.min(-N.unfinishedCap, lg.unf * -N.unfinished);
    R.aud += handled;
    if (R.evicted) break;   // three red evenings in a row: game over
    if (S.fired || S.sec <= 0) { R.fired = S.day; R.cause = 'day end (leftovers)'; break; }
    R.days.push({d:S.day, clean:lg.clean, sec:S.sec, mis:lg.mis});
    if (S.day == DAYS) break;
    L.nextDay(S);
  }
  return R;
}

const q = (a, f) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : null; };
const fmt = x => x == null ? '-' : x > DAYS ? '>20' : String(x);
const out = {}, MONEYS = {};
for (const k of TYPES) for (const ref of process.env.REF && ['careful', 'average'].includes(k) ? [false, true] : [false]) {
  const p = P[k], firedDays = [], byDay = Array(DAYS + 2).fill(0), causes = {}, misT = {}, misC = {}, secs = {}, d10 = [], d20 = [];
  let clean = 0, days = 0, slow = 0, aud = 0; const lost = {mis:0, slow:0, left:0, refuse:0, letter:0, own:0};
  const rs = []; MONEYS[(ref ? 'REF ' : '') + k] = rs;
  for (let i = 0; i < RUNS; i++) {
    const r = run(p, ref); rs.push(r);
    firedDays.push(r.fired || DAYS + 1); if (r.fired) { byDay[r.fired]++; const c = r.cause.replace(/:d\d+$/, ''); causes[c] = (causes[c] || 0) + 1; }
    for (const x of r.days) { days++; if (x.clean) clean++; if (x.d == 10) d10.push(x.sec); if (x.d == 20) d20.push(x.sec); }
    for (const t in r.mis) misT[t] = (misT[t] || 0) + r.mis[t];
    for (const t in r.misChk) misC[t] = (misC[t] || 0) + r.misChk[t];
    for (const d in r.secs) (secs[d] = secs[d] || []).push(...r.secs[d]);
    slow += r.slow; aud += r.aud; for (const t in lost) lost[t] += r.lost[t];
  }
  const f20 = firedDays.filter(x => x <= DAYS).length / RUNS * 100, t = TARGET[k];
  const band = t ? (f20 >= t[0] && f20 <= t[1] ? 'in band' : 'OUT ' + t[0] + '-' + t[1]) : '';
  const cum = d => (firedDays.filter(x => x <= d).length / RUNS * 100).toFixed(0);
  const name = (ref ? 'REF ' : '') + k;
  out[name] = {f20:+f20.toFixed(1), med:q(firedDays, .5), clean:+(clean / days * 100).toFixed(0), sec4:q(secs[4] || [], .5), sec10:q(secs[10] || [], .5)};
  console.log(name.padEnd(13), 'fired', (f20.toFixed(0) + '%').padStart(4), band.padEnd(11), 'by d5/10/15', (cum(5) + '/' + cum(10) + '/' + cum(15)).padEnd(9),
    'fire day p10/med/p90', fmt(q(firedDays, .1)), fmt(q(firedDays, .5)), fmt(q(firedDays, .9)), '| clean', (clean / days * 100).toFixed(0) + '%',
    '| s/audit med d2 d4 d10 (p90 d10)', [2, 4, 10].map(d => secs[d] ? q(secs[d], .5).toFixed(0) : '-').join(' '), secs[10] ? '(' + q(secs[10], .9).toFixed(0) + ')' : '',
    '| audits/day', (aud / Math.max(1, days)).toFixed(1), 'slow/day', (slow / Math.max(1, days)).toFixed(2),
    '| sec d10 med', fmt(q(d10, .5)), 'd20', fmt(q(d20, .5)));
  if (process.env.DETAIL) {
    const n = days || 1;
    console.log('   fired per day:', byDay.slice(1, DAYS + 1).map((x, i) => (i + 1) + ':' + (x / RUNS * 100).toFixed(1)).join(' '));
    console.log('   final blow:', Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([c, x]) => c + ' ' + (x / Math.max(1, firedDays.filter(y => y <= DAYS).length) * 100).toFixed(0) + '%').join(', '));
    const tm = Object.values(misC).reduce((a, b) => a + b, 0) || 1;
    console.log('   mistakes by check:', Object.entries(misC).sort((a, b) => b[1] - a[1]).map(([c, x]) => c + ' ' + (x / tm * 100).toFixed(0) + '%').join(', '), '| per day', (tm / n).toFixed(2));
    console.log('   mistakes by fault:', Object.entries(misT).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, x]) => c + ' ' + (x / tm * 100).toFixed(0) + '%').join(', '));
    console.log('   points lost per played day:', Object.entries(lost).map(([c, x]) => c + ' ' + (x / n).toFixed(1)).join(', '));
  }
}
if (process.env.JSON) console.log(JSON.stringify(out));

// Money per player type: cash at the end of day 5/10/20 (games still in the job that day; n = how many), p10/median/p90,
// and the share of games whose balance ever went below zero (up to the firing, if any).
const mq = {};
for (const k in MONEYS) { const rs = MONEYS[k];
  const at = d => { const v = rs.filter(r => r.cashd[d] != null).map(r => r.cashd[d]); mq[k + d] = v.length ? q(v, .5) : null; return v.length ? (q(v, .1) + '/' + q(v, .5) + '/' + q(v, .9)).padEnd(13) + ('n' + v.length).padEnd(6) : '-'.padEnd(19); };
  const red = rs.filter(r => r.minc < 0).length / rs.length * 100, ev = rs.filter(r => r.evicted).length / rs.length * 100, fi = rs.filter(r => r.fired && !r.evicted).length / rs.length * 100;
  const evd = rs.filter(r => r.evicted).map(r => r.evicted), mis = rs.reduce((t, r) => t + r.redMis, 0);
  mq[k + 'red'] = red; mq[k + 'ev'] = ev;
  console.log('MONEY', k.padEnd(13), 'cash p10/med/p90 d5', at(5), 'd10', at(10), 'd20', at(20), '| ever below 0', (red.toFixed(0) + '%').padStart(4),
    '| fired', (fi.toFixed(0) + '%').padStart(4), 'evicted', (ev.toFixed(1) + '%').padStart(5), evd.length ? 'on day p10/med/p90 ' + q(evd, .1) + '/' + q(evd, .5) + '/' + q(evd, .9) : '',
    mis ? '| S.redDays differs from the sim ' + mis + 'x' : ''); }
// Gus's targets: careful saves and is never red; average d10->d20 median within +-10 and 5-20% ever red; sloppy below average;
// bender loses money from d10 to d20; exploiter ends no richer than careful.
{ const v = [], has = k => k in MONEYS, m = (k, d) => mq[k + d];
  if (has('careful')) v.push('careful ' + (m('careful', 20) > m('careful', 5) && mq.carefulred < 1 ? 'ok' : 'MISS'));
  if (has('average')) v.push('average ' + (m('average', 20) != null && Math.abs(m('average', 20) - m('average', 10)) <= 10 && mq.averagered >= 5 && mq.averagered <= 20 ? 'ok' : 'MISS'));
  if (has('sloppy') && has('average')) v.push('sloppy ' + ([5, 10].every(d => m('sloppy', d) == null || m('sloppy', d) < m('average', d)) ? 'ok' : 'MISS'));
  if (has('bender')) v.push('bender ' + (m('bender', 20) != null && m('bender', 20) < m('bender', 10) ? 'ok' : 'MISS'));
  if (has('exploiter') && has('careful')) v.push('exploiter ' + (m('exploiter', 20) <= m('careful', 20) ? 'ok' : 'MISS'));
  if (v.length) console.log('MONEY targets (cash):', v.join(', '));
  // Eviction targets (Penny, 21 Dec 2026): careful never, average rarely (<5%), sloppy and bender sometimes.
  const e = [];
  if (has('careful')) e.push('careful ' + (mq.carefulev == 0 ? 'ok' : 'MISS'));
  if (has('average')) e.push('average ' + (mq.averageev < 5 ? 'ok' : 'MISS'));
  for (const k of ['sloppy', 'bender']) if (has(k)) e.push(k + ' ' + (mq[k + 'ev'] > 0 ? 'ok' : 'MISS'));
  if (e.length) console.log('MONEY targets (eviction):', e.join(', ')); }
