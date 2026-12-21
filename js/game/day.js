// Axin' ur Taxin' run and day flow: new run, hire, security, days, letters, the desk (open, stamp, recheck, own up), day end, reference. Theo (Programmer). No DOM.
(function (G) {
const AX = G.AX, L = AX.G, {N, MOODS, MOOD_W, NOTES, CHECKS, UNLOCK, TRICKS, JOBS, MDAYS, SZ, CAT, FB, EARLY_NOTES, EARLY_DAYS, C, rnd, pick, rint, shuf} = L;
// ---------- state ----------
// A fresh run sits on the job board. Tours, runs, best day and bad references carry over.
L.fresh = function (old) {
  const S = {v:2, phase:'board', job:null, day:0, sec:N.start, mood:'normal', clock:N.dayStart, checks:[], tricks:[], news:[],
    queue:[], cur:null, done:[], audits:[], letters:[], rechecked:false, ledger:null,
    ref:{on:false, debt:0, clean:0, shown:false, cleared:false}, badRef:{}, clue:L.clues(N.start), fired:false, firedDay:0,
    tours:{}, runs:0, best:0, seed:Date.now(), seenPeople:{}, cash:N.cashStart, purse:null, redDays:0, cold:false, hungry:false, catSad:false, evicted:false};
  if (old) { S.seenPeople = {}; for (const id in old.seenPeople || {}) S.seenPeople[id] = old.seenPeople[id] - (old.day || 0);   // days carry over: the next job's day 1 is the day after
    S.tours = old.tours || {}; S.runs = old.runs || 0; S.best = Math.max(old.best || 0, old.day || 0); S.badRef = Object.assign({}, old.badRef || {}); if (old.evicted) S.cash = N.cashAfterEvict; else if (L.num(old.cash)) { S.cash = old.cash; S.redDays = old.redDays || 0; } }   // evicted: nothing left, streak over
  return S;
};
L.hire = function (S, id) {
  const j = JOBS[id]; if (!j || !j.open || S.phase != 'board') return false;
  S.job = id; S.runs++; S.day = 0; S.purse = null; S.fired = false; S.firedDay = 0; S.audits = []; S.letters = [];
  S.sec = N.start; S.ref = {on:false, debt:0, clean:0, shown:false, cleared:false};
  if (S.badRef[j.prof]) { S.sec = N.refStart; S.ref = {on:true, debt:N.start - N.refStart, clean:0, shown:false, cleared:false}; }
  S.clue = L.clues(S.sec);
  L.nextDay(S);
  return true;
};
L.add = function (S, d) {
  const b = S.sec; S.sec = Math.max(0, Math.min(N.max, S.sec + d));
  if (S.sec <= 0 && !S.fired) L.fire(S);
  return S.sec - b;
};
L.fire = function (S) { S.fired = true; S.firedDay = S.day; S.phase = 'fired'; S.cur = null; S.best = Math.max(S.best, S.day); S.clue = L.clues(0); S.badRef[L.job(S).prof] = 1; if (!landing) { L.payDay(S, true); L.evening(S); } };
let landing = false;   // morning letters: a firing pays once every letter of the day has landed
L.toBoard = S => L.fresh(S);

L.nextDay = function (S) {
  if (L.evening(S)) return S;   // the evening just shown is counted first: the third red one in a row evicts
  const p = S.purse && S.purse.day == S.day && S.purse.run == S.runs ? S.purse : null, sk = k => !!(p && p.rows.some(r => r.k == k && r.skip));
  S.cold = sk('heat'); S.hungry = sk('food'); S.catSad = sk('cat');   // knock-ons last one day
  S.day++; L.prunePeople(S); S.clock = N.dayStart; S.done = []; S.rechecked = false; S.ledger = null; S.cur = null; S.letters = [];
  S.mood = MOODS[L.roll(L.moodW ? L.moodW(S) : MOOD_W(S.day))];   // the cactus (js/game/shop.js) tips the odds
  S.checks = L.checksFor(S.day); S.tricks = L.tricksFor(S.day);
  S.news = S.day < 2 ? [] : CHECKS.filter(c => UNLOCK[c] == S.day).map(id => ({k:'check', id})).concat(TRICKS.filter(t => t[2] == S.day).map(t => ({k:'trick', id:t[0]})));
  landing = true; try { for (const a of S.audits) if (!a.landed && a.due <= S.day) L.land(S, a, false);
    // knock-ons from last night's skipped bills, after the morning letters (hidden, like every security change)
    if (!S.fired && S.hungry) L.add(S, N.hungrySec);
    if (!S.fired && S.catSad) L.add(S, N.catSadSec);
    if (!S.fired && !S.catSad && L.owns && L.owns(S, 'photo')) L.add(S, N.photoSec);   // the cat photo cheers you up, unless the cat went hungry
    S.clue = L.clues(S.sec);
  } finally { landing = false; }
  if (S.fired) { L.payDay(S, true); L.evening(S); }
  S.queue = L.mkQueue(S);
  if (!S.fired) S.phase = 'morning';
  return S;
};
L.land = function (S, a, own) {
  a.landed = S.day; a.own = !!own;
  const hit = own ? N.ownUp : S.mood == 'happy' ? Math.round(N.audit * N.happyAuditMult) : N.audit;
  a.hit = hit;
  const c = C(), check = a.check ? L.checkText(S, a.check).title : '';
  const l = {id:a.id, kind:a.kind, check:a.check, logo:a.logo, own:!!own, text:L.fill(pick(c.letters[a.kind] || c.letters.passed), {company:a.co, check})};
  if (own) l.note = pick(c.ownUp);
  S.letters.push(l);
  L.add(S, hit); S.clue = L.clues(S.sec);
  return l;
};
L.startWork = S => { if (S.phase == 'morning') S.phase = 'work'; };

// ---------- the desk ----------
L.refill = function (S) {
  if (S.phase != 'work' && S.phase != 'morning') return;
  if (S.queue.length > N.refillAt) return;
  for (let i = 0; i < N.refillN; i++) S.queue.push(L.one(S));
};
L.open = function (S) {
  if (S.phase == 'work') L.refill(S);
  if (S.phase != 'work' || S.cur || !S.queue.length) return S.cur;
  S.cur = S.queue.shift(); if (S.cur.open == null) S.cur.open = S.clock;
  return S.cur;
};
L.putBack = S => { if (S.cur) { S.queue.unshift(S.cur); S.cur = null; } };
L.stamp = function (S, st, flag) {
  const a = S.cur; if (!a || S.phase != 'work') return null;
  if (st == 'R' && flag == null) return null;
  const out = L.judge(a, st, flag);
  const over = S.clock - a.open - L.par(S), slow = a.rechk ? 0 : Math.min(-N.slowCap, Math.max(0, Math.floor(over / N.slowStep)));
  let d = out == 'ok' ? N.clean : out == 'bad' ? N.mistake : out == 'bend' ? N.bendNow : N.clean + N.refuse[S.mood];
  d += slow * N.slowPer;
  const r = {a, st, flag:st == 'R' ? flag : null, out, slow, audit:null};
  if (out == 'bend') {
    const rej = st == 'R', x = {id:'x' + a.id, aid:a.id, co:a.co, logo:a.logo, kind:rej ? 'rejected' : 'passed', check:rej ? null : a.faults[0].c, made:S.day, due:S.day + rint(1, 3), landed:0};
    S.audits.push(x); r.audit = x.id;
  }
  S.cur = null; S.done.push(r);
  r.d = L.add(S, d);
  L.refill(S);
  return r;
};
L.canRecheck = S => S.phase == 'work' && !S.rechecked && S.done.length > 0 && !(() => { const r = S.done[S.done.length - 1], x = r.audit && S.audits.find(y => y.id == r.audit); return x && x.landed; })();
L.recheck = function (S) {
  if (!L.canRecheck(S)) return null;
  const r = S.done.pop(); S.rechecked = true;
  S.sec = Math.max(0, Math.min(N.max, S.sec - r.d));
  if (r.audit) S.audits = S.audits.filter(x => x.id != r.audit);
  L.putBack(S);
  r.a.rechk = true; S.cur = r.a;
  S.clock = Math.min(N.dayEnd, S.clock + N.recheckCost);
  if (S.sec <= 0) L.fire(S);
  return r.a;
};
L.envelope = S => S.audits.find(a => !a.landed && a.due == S.day + 1) || null;
L.ownUp = function (S) {
  const a = L.envelope(S); if (!a || S.phase != 'work') return null;
  S.letters = [];
  return L.land(S, a, true);
};
L.tick = function (S, ms) {
  if (S.phase != 'work') return;
  S.clock = Math.min(N.dayEnd, S.clock + ms / N.msPerMin);
  if (S.clock >= N.dayEnd) L.endDay(S);
};
L.endDay = function (S) {
  if (S.phase != 'work') return S.ledger;
  S.clock = Math.max(S.clock, N.dayStart);
  const left = (S.cur ? [S.cur] : []).concat(S.queue);
  S.cur = null; S.queue = [];
  const rows = S.done.map(r => ({a:r.a, out:r.out, slow:r.slow, st:r.st, flag:r.flag}));
  left.forEach(a => rows.push({a, out:'unf', slow:0}));
  const mis = rows.filter(r => r.out == 'bad').length, bend = rows.filter(r => r.out == 'bend').length;
  // Clean day = no mistakes and no bends; the tray never runs dry, so leftovers only cost points (capped per day).
  const clean = !mis && !bend;
  let d = Math.max(N.unfinishedCap, left.length * N.unfinished), refPay = 0;
  if (clean) { d += N.dayBonus; if (S.ref.on) { refPay = Math.min(N.refBack, S.ref.debt); d += refPay; S.ref.debt -= refPay; S.ref.clean++; if (S.ref.clean >= N.refClean || S.ref.debt <= 0) { S.ref.on = false; S.ref.cleared = true; delete S.badRef[L.job(S).prof]; } } }
  // the boss signs by the share right (ok, refuse, bend count as right, like the pay); no returns at all: neutral
  const good = rows.filter(r => r.out == 'ok' || r.out == 'refuse' || r.out == 'bend').length, sh = good + mis ? good / (good + mis) : -1;
  S.ledger = {rows, clean, mis, bend, unf:left.length, sign:sh < 0 ? 'neutral' : sh >= N.signSmile ? 'smile' : sh >= N.signOk ? 'neutral' : 'scowl'};
  S.phase = 'ledger';
  L.add(S, d);
  S.clue = L.clues(S.sec);
  L.payDay(S, S.fired);
  return S.ledger;
};
// ---------- pay and bills ----------
// A row = {k, n, amt}; k: wage, returns, clean, dock, fine, rent, heat, food, cat. Rows with amt 0 are left out,
// except a skipped bill: {k, n, amt:0, skip:true, cost} (L.skipBill toggles heat, food and cat food on the evening sheet).
L.num = v => typeof v == 'number' && isFinite(v);
L.rentDay = S => S.day > 0 && S.day % N.rentEvery == 0;
const BILL = {heat:'billHeat', food:'billFood', cat:'billCat'};
// a bill skipped yesterday (same run) comes back N.skipBack times and can't be skipped again
L.billsFor = S => {
  const q = S.purse && S.purse.run == S.runs && S.purse.day == S.day - 1 ? S.purse : null, back = k => !!(q && q.rows.some(r => r.k == k && r.skip));
  return [L.rentDay(S) && {k:'rent', n:1, amt:-N.billRent}].concat(L.SKIP.map(k => back(k) ? {k, n:N.skipBack, amt:-N.skipBack * N[BILL[k]], locked:true} : {k, n:1, amt:-N[BILL[k]]})).filter(r => r && r.amt);
};
L.payFor = function (S, lg, fired) {
  const rows = [], rs = (lg && lg.rows) || [];
  if (!fired) {
    const good = rs.filter(r => r.out == 'ok' || r.out == 'refuse' || r.out == 'bend').length, mis = rs.filter(r => r.out == 'bad').length;
    const plus = N.wage + good * N.payPer + (lg && lg.clean ? N.payClean : 0);
    rows.push({k:'wage', n:1, amt:N.wage}, {k:'returns', n:good, amt:good * N.payPer}, {k:'clean', n:1, amt:lg && lg.clean ? N.payClean : 0});
    rows.push({k:'dock', n:mis, amt:-Math.min(plus, mis * N.payDock)});   // pay never goes below 0
  }
  const f = S.audits.filter(a => a.landed == S.day);
  rows.push({k:'fine', n:f.length, amt:-f.reduce((t, a) => t + (a.own ? N.fineOwn : N.fine), 0)});
  return rows.filter(r => r.amt);
};
L.payDay = function (S, fired) {
  const p = S.purse; if (p && p.run == S.runs && p.day == S.day) return p;
  if (!L.num(S.cash)) S.cash = N.cashStart;
  const rows = L.payFor(S, fired ? null : S.ledger, fired).concat(L.billsFor(S)), before = S.cash;
  S.cash = before + rows.reduce((t, r) => t + r.amt, 0);
  return S.purse = {run:S.runs, day:S.day, fired:!!fired, rows, before, after:S.cash};
};
L.SKIP = ['heat', 'food', 'cat'];
L.skipBill = function (S, k) {
  const p = S.purse; if (!p || p.counted || p.fired || !L.SKIP.includes(k)) return null;
  const r = p.rows.find(x => x.k == k); if (!r || r.locked) return null;
  if (r.skip) { r.amt = r.cost; delete r.skip; delete r.cost; } else { r.cost = r.amt; r.amt = 0; r.skip = true; }
  p.after = p.before + p.rows.reduce((t, x) => t + x.amt, 0); S.cash = p.after;
  return r;
};
// the red streak this purse would make (shown as warning dots before it counts)
L.redNext = S => { const p = S.purse, n = S.redDays || 0; return !p || p.counted ? n : p.after < 0 ? n + 1 : 0; };
// counts the day's evening once (its skips are final); returns true when it evicts
L.evening = function (S) {
  const p = S.purse; if (!p || p.counted || p.run != S.runs || p.day != S.day) return false;
  S.redDays = L.redNext(S); p.counted = true;
  if (S.redDays < N.redMax || S.fired) return false;   // fired that day: a plain firing, the red streak carries into the next job
  S.evicted = true; S.redDays = 0;
  if (!S.fired) { S.fired = true; S.firedDay = S.day; S.phase = 'fired'; S.cur = null; S.best = Math.max(S.best, S.day); }
  return true;
};
// Reference: refs[profession] = {start, clean[3]}; stage 0 start, 1-2 a clean line, 3 cleared (last clean line).
L.refs = S => { const r = C().refs || {}; return r[L.job(S).prof] || r.auditor || FB.refs.auditor; };
L.refStage = S => S.ref.cleared ? 3 : Math.min(2, S.ref.clean);
L.refText = S => { const r = L.refs(S), s = L.refStage(S); return s == 0 ? r.start : r.clean[s - 1] || r.start; };

})(typeof window != 'undefined' ? window : globalThis);
