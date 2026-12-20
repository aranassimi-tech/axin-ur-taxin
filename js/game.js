// Axin' ur Taxin' rules, state, day loop, save/load. Theo (Programmer). No DOM here.
// Rework (docs/rework-spec.md): you apply on a job board; the auditor checks companies' annual audits.
(function (G) {
const AX = G.AX = G.AX || {};
// Tuning. Keep in sync with tools/sim/numbers.js (N) and docs/rework-spec.md section 6.
// Build 7 numbers kept: start..ownUp (except unfinishedCap -9 -> -7 and dayBonus 4 -> 5: fewer, longer tasks earn fewer +2s), slowStep, recheckCost, day times, badP, refClean, refillAt, refillN.
// NEW for the rework (Dex to tune): par + parPer per active check, startAudits + day (max maxAudits),
// twoP (share of faulty audits with two faults from twoDay), revP (share of stickies asking to REJECT a clean audit from revDay),
// newTrickW (weight of a trick on the day it unlocks).
const N = {start:70, max:100, refStart:45, refBack:9, clean:2, mistake:-6, slowPer:-1, slowCap:-3, unfinished:-2, unfinishedCap:-7,
 dayBonus:5, refuse:{happy:0, normal:-2, grim:-4}, bendNow:5, audit:-15, happyAuditMult:1, ownUp:-9,
 par:30, parPer:8, slowStep:20, recheckCost:40, dayStart:540, dayEnd:1020, msPerMin:500, badP:.45, startAudits:3, maxAudits:10, refClean:3,
 refillAt:3, refillN:3, twoP:.2, twoDay:10, revP:.3, revDay:6, newTrickW:2};
const MOODS = ['happy', 'normal', 'grim'];
const MOOD_W = d => d <= 3 ? [20, 70, 10] : d <= 7 ? [15, 55, 30] : [10, 45, 45];
const NOTES = {happy:0, normal:1, grim:2}, EARLY_NOTES = 1, EARLY_DAYS = 3;
const PLANT = [[70, 'perky'], [50, 'droopy'], [30, 'limp'], [-1e9, 'crispy']];
const LAMP = [[55, 'steady'], [40, 'wobble'], [20, 'flicker'], [-1e9, 'dim']];
// The auditor's five checks (zone order on the sheet) and the day each unlocks.
const CHECKS = ['names', 'dates', 'sum', 'filed', 'signature'];
const UNLOCK = {names:1, sum:1, signature:2, dates:3, filed:4};
// [trick, check, day, modifier]: a modifier changes how audits look but is not a fault of its own.
const TRICKS = [['name_letter', 'names', 1], ['sum_off', 'sum', 1], ['sig_blank', 'signature', 2], ['date_yearend', 'dates', 3], ['file_code', 'filed', 4],
 ['sum_big', 'sum', 5, 1], ['date_late', 'dates', 5], ['sig_other', 'signature', 6], ['name_plc', 'names', 6], ['sig_nondir', 'signature', 7], ['file_nostamp', 'filed', 7],
 ['date_impossible', 'dates', 8], ['sum_refund', 'sum', 8], ['name_extra', 'names', 9], ['file_wrongreg', 'filed', 9], ['two_faults', null, 10, 1]];
// A job = {id, prof, open, checks, subject}. subject: 'person' (private tax returns) or 'company' (annual audits).
// Only the auditor is built (Axin' ur Taxin': private people's returns); the others are padlocked ads on the board.
const JOBS = {auditor:{id:'auditor', prof:'auditor', open:true, checks:CHECKS, subject:'person'}, stock:{id:'stock', prof:'stock', open:false}, expenses:{id:'expenses', prof:'expenses', open:false}, customs:{id:'customs', prof:'customs', open:false}};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SZ = {sole:'S', partnership:'M', limited:'L'}, CAT = {employed:'E', self:'S', retired:'R'};

const FB = {taxpayers:[{id:'tuck', name:'Mr. Fennimore Tuck', face:'tuck', cat:'retired'}, {id:'gord', name:'Gordy McNab', face:'7', cat:'self'}, {id:'juno', name:'Juno Patel', face:'6', cat:'employed'}],
 items:{ok:['Printer ink', 'Ladder', 'Desk chair'], pets:['Pigeon (dependent)'], snacks:['Crisps'], car:['Car: spare'], morale:['Morale buns']},
 returnForms:{employed:'TR-E', self:'TR-S', retired:'TR-R'}, offices:{right:'Mudford Tax Office', wrong:'Upper Mudford Tax Office'}, checksPerson:null, tricksPerson:{},
 companies:[{id:'tuck', name:'F. Tuck Tweed Repairs', directors:['Fennimore Tuck'], size:'sole'}, {id:'bloom', name:'Bloom & Bright', directors:['Margery Bloom', 'Ada Bright'], size:'partnership'}, {id:'tinker', name:'Tinkerbell Clocks Ltd', directors:['Ivor Tinkerbell'], size:'limited'}],
 strangers:['Barry Notonit'], ledger:{plain:['Printer ink', 'Shop rent', 'Ladder, one'], funny:['Morale buns'], refunds:['Refund: wrong ladder']},
 checks:{}, tricks:{}, forms:{sole:'AA-S', partnership:'AA-M', limited:'AA-L'}, registries:{right:'Mudford Registry', wrong:'Upper Mudford Registry'},
 jobs:[{id:'auditor', title:'Auditor', firm:"Axin' ur Taxin'", blurb:''}], hired:'HIRED', stickies:{pass:['Pass this? P-H.'], reject:['Reject this? P-H.']},
 letters:{passed:['Re {company}: {check}.'], rejected:['Re {company}: it was fine.']}, ownUp:['Noted.'], tours:[],
 refs:{auditor:{start:'Enthusiastic. About lunch.', clean:['Enthusiastic. About lunch.', 'Enthusiastic. About lunch.', 'Adequate. Still lunch.']}}, refRead:['"{ref}"'],
 daysheet:{smile:['Off you pop.'], neutral:['Goodnight.'], scowl:['Go.']}, greet:{happy:['Morning!'], normal:['Morning.'], grim:['Audits.']}, biscuits:['Biscuit?'],
 ui:{pass:'PASS', reject:'REJECT', apply:'Apply', yearEnd:'Year end', filed:'Filed', due:'Due', received:'RECEIVED', total:'Total', directors:'Directors', form:'Form', sizes:{sole:'S', partnership:'M', limited:'L'}, days:['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}};
CHECKS.forEach(c => FB.checks[c] = {title:c, line:c});
TRICKS.forEach(t => FB.tricks[t[0]] = {check:t[1], line:t[0]});
const C = () => { const c = AX.CONTENT || {}; const o = {}; for (const k in FB) o[k] = c[k] || FB[k]; return o; };

const L = AX.G = {N, MOODS, MOOD_W, NOTES, PLANT, LAMP, CHECKS, UNLOCK, TRICKS, JOBS, MON, SZ, CAT, C};
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const rint = (a, b) => a + rnd(b - a + 1);
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
L.roll = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
L.stage = (t, s) => t.find(x => s >= x[0])[1];
L.clues = s => ({plant:L.stage(PLANT, s), lamp:L.stage(LAMP, s)});
L.fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
L.checksFor = d => CHECKS.filter(c => UNLOCK[c] <= d);
L.tricksFor = d => TRICKS.filter(t => t[2] <= d).map(t => t[0]);
L.faultsFor = d => TRICKS.filter(t => t[2] <= d && !t[3]);
L.trickCheck = id => (TRICKS.find(t => t[0] == id) || [])[1];
L.par = S => N.par + N.parPer * (S.checks || []).length;
L.dstr = x => x.d + ' ' + MON[x.m] + (x.y ? ' ' + x.y : '');
L.job = S => JOBS[S.job] || JOBS.auditor;
L.person = S => L.job(S).subject == 'person';
// Words that depend on who is audited: check and trick lines for private people override the company ones.
L.checkText = (S, id) => { const c = C(); return (L.person(S) && c.checksPerson && c.checksPerson[id]) || c.checks[id] || {title:id, line:id}; };
L.trickText = (S, id) => { const c = C(); return (L.person(S) && c.tricksPerson && c.tricksPerson[id]) || c.tricks[id] || {line:id}; };

// ---------- audits ----------
let AID = 0;
const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function mangle(nm) {
  const v = [], V = 'aeiou';
  for (let i = 1; i < nm.length; i++) if (V.includes(nm[i])) v.push(i);
  if (!v.length) return nm + 'e';
  const i = pick(v), c = pick(V.replace(nm[i], ''));
  return nm.slice(0, i) + c + nm.slice(i + 1);
}
L.mangle = mangle;
L.companies = () => C().companies.filter(c => c.directors && c.directors.length);
L.people = () => C().taxpayers.filter(t => t.cat && !t.cameo);
L.subjects = S => L.person(S) ? L.people() : L.companies();
// The subject's record card (registry card for a company, tax office record for a person): fixed per subject,
// so a regular reads the same every time. ids: directors (company) or the tax number (person); d1: year end or date of birth;
// code: the right form; signers: who may sign; mark: size or category badge.
L.regOf = function (co, person) {
  const c = C(), h = hash(co.id), m = h % 4, dm = m + 7, reg = {id:co.id, name:co.name, due:{d:MDAYS[dm], m:dm}, sig:(h >> 3) % 6, person:!!person};
  if (person) {
    const bm = (h >> 5) % 12, tn = String(100000 + h % 900000);
    return Object.assign(reg, {ids:['AX ' + tn.slice(0, 2) + ' ' + tn.slice(2, 4) + ' ' + tn.slice(4)], d1:{d:1 + (h >> 9) % MDAYS[bm], m:bm, y:co.cat == 'retired' ? 1938 + (h >> 13) % 22 : 1962 + (h >> 13) % 40},
      code:c.returnForms[co.cat], cat:co.cat, mark:CAT[co.cat] || 'E', signers:[co.name.replace(/^(Mr|Mrs|Ms)\. /, '')], registry:c.offices.right, face:co.face});
  }
  return Object.assign(reg, {ids:co.directors.slice(), d1:{d:MDAYS[m], m}, code:c.forms[co.size], size:co.size, mark:SZ[co.size] || 'S', signers:co.directors.slice(), registry:c.registries.right});
};
const lineLabel = person => { const l = C().ledger, it = C().items;
  if (person) { const fun = it.pets.concat(it.snacks, it.morale, it.car); return Math.random() < .3 ? pick(fun) : pick(it.ok); }
  return Math.random() < .3 && l.funny.length ? pick(l.funny) : pick(l.plain); };
const digit = s => { const i = [...s].map((ch, k) => /\d/.test(ch) ? k : -1).filter(k => k >= 0), k = pick(i), d = +s[k]; return s.slice(0, k) + ((d + rint(1, 8)) % 10) + s.slice(k + 1); };

// faults: list of trick ids. Returns {id, co, logo, reg, zones[5], faults[{t, c}], sticky}.
L.mkAudit = function (S, faults, co) {
  const c = C(), d = S.day, tr = S.tricks || L.tricksFor(d), P = L.person(S);
  co = co || pick(L.subjects(S));
  faults = (faults || []).filter(t => L.trickCheck(t));
  const reg = L.regOf(co, P), F = {}; faults.forEach(t => F[L.trickCheck(t)] = t);
  const a = {id:++AID + '_' + d, co:co.name, logo:P ? 'tp_' + co.face : co.id, reg, zones:[], faults:faults.map(t => ({t, c:L.trickCheck(t)})), sticky:null};
  // names: name + directors (company) or name + tax number (person)
  const nz = {c:'names', name:co.name, ids:reg.ids.slice()};
  if (F.names == 'name_letter') nz.name = mangle(co.name);
  if (F.names == 'name_plc') { if (P) nz.ids = [digit(reg.ids[0])]; else nz.name = / Ltd$/.test(co.name) ? co.name.replace(/ Ltd$/, ' Plc') : co.name + ' Ltd'; }
  if (F.names == 'name_extra') { const x = pick(c.strangers.filter(y => !reg.ids.includes(y))); if (P) nz.name = co.name + ' & ' + x; else nz.ids.push(x); }
  // dates: year end or date of birth, and the date filed (between two months after year end and the due date)
  const ye = P ? 0 : reg.d1.m, fm = rint(ye + 2, reg.due.m), dz = {c:'dates', d1:Object.assign({}, reg.d1), filed:{d:rint(1, fm == reg.due.m ? reg.due.d : MDAYS[fm]), m:fm}};
  if (F.dates == 'date_yearend') { if (P) { const x = Object.assign({}, reg.d1); if (Math.random() < .5) x.y += pick([-1, 1, 10, -10]); else x.d = x.d > 14 ? x.d - rint(1, 9) : x.d + rint(1, 9); dz.d1 = x; } else { const m = pick([0, 1, 2, 3, 4, 5].filter(x => x != reg.d1.m)); dz.d1 = {d:MDAYS[m], m}; } }
  if (F.dates == 'date_late') dz.filed = {d:rint(1, 20), m:reg.due.m + 1};
  if (F.dates == 'date_impossible') { const o = [[31, 3], [31, 5], [31, 8], [31, 10]].filter(x => x[1] > ye + 1 && x[1] <= reg.due.m); const p = pick(o); dz.filed = {d:p[0], m:p[1]}; }
  // sum: 3-4 lines and a total; 2-digit lines from sum_big; refund lines (in brackets, taken off) once sum_refund is on
  const big = tr.includes('sum_big'), n = rint(3, 4), lines = [];
  for (let i = 0; i < n; i++) lines.push({t:lineLabel(P), v:big ? rint(10, 99) : rint(1, 9)});
  const refund = F.sum == 'sum_refund' || (tr.includes('sum_refund') && Math.random() < .35);
  if (refund) { const pos = lines.reduce((s, l) => s + l.v, 0), v = big ? rint(5, Math.min(40, pos - 5)) : rint(1, Math.min(6, pos - 2)); lines.splice(rint(1, n), 0, {t:pick(c.ledger.refunds), v, r:1}); }
  let tot = lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0);
  if (F.sum == 'sum_off') { const o = rint(1, 3); tot += tot - o >= 1 && Math.random() < .5 ? -o : o; }
  if (F.sum == 'sum_refund') tot = lines.reduce((s, l) => s + l.v, 0);
  const sz = {c:'sum', lines, total:tot};
  // filed: the form for the size or category, and the received stamp
  const forms = P ? c.returnForms : c.forms, fz = {c:'filed', code:reg.code, stamp:'right'};
  if (F.filed == 'file_code') fz.code = pick(Object.values(forms).filter(x => x != reg.code));
  if (F.filed == 'file_nostamp') fz.stamp = null;
  if (F.filed == 'file_wrongreg') fz.stamp = 'wrong';
  // signature: squiggle and the signer's name; the card holds the specimen squiggle
  const gz = {c:'signature', sig:reg.sig, who:pick(reg.signers)};
  if (F.signature == 'sig_blank') { gz.sig = null; gz.who = ''; }
  if (F.signature == 'sig_other') gz.sig = (reg.sig + rint(1, 5)) % 6;
  if (F.signature == 'sig_nondir') gz.who = pick(c.strangers);
  a.zones = [nz, dz, sz, fz, gz];
  a.zones.forEach(z => z.bad = !!F[z.c]);
  return a;
};
// Pick today's fault(s) for a faulty audit: any unlocked fault, the ones new today weigh more; two faults from twoDay.
L.pickFaults = function (S) {
  const fs = L.faultsFor(S.day), w = fs.map(t => t[2] == S.day && S.day > 1 ? N.newTrickW : 1);
  const f1 = fs[L.roll(w)], out = [f1[0]];
  if (S.day >= N.twoDay && Math.random() < N.twoP) { const o = fs.filter(t => t[1] != f1[1]); if (o.length) out.push(pick(o)[0]); }
  return out;
};
const one = S => L.mkAudit(S, Math.random() < N.badP ? L.pickFaults(S) : []);
L.stickyText = k => pick(C().stickies[k] || FB.stickies[k]);

L.mkQueue = function (S) {
  const n = Math.min(N.startAudits + S.day, N.maxAudits), q = [];
  for (let i = 0; i < n; i++) q.push(one(S));
  shuf(q);
  if (S.day == 1) {   // scripted first two sheets for the desk tour: one clean, then one with a wrong total
    const cs = L.subjects(S), t = cs.find(x => x.id == 'tuck') || cs[0], o = cs.find(x => x.id == 'gord') || cs.find(x => x.id != t.id) || t;
    q[0] = L.mkAudit(S, [], t); q[0].tour = 1;
    q[1] = L.mkAudit(S, ['sum_off'], o); q[1].tour = 2;
  }
  let notes = NOTES[S.mood] || 0; if (S.day <= EARLY_DAYS) notes = Math.min(notes, EARLY_NOTES);
  const slots = shuf(q.map((a, i) => i).filter(i => !q[i].tour)).slice(0, notes);
  for (const i of slots) {
    const rev = S.day >= N.revDay && Math.random() < N.revP;
    if (rev && q[i].faults.length) q[i] = L.mkAudit(S, []);
    if (!rev && !q[i].faults.length) q[i] = L.mkAudit(S, L.pickFaults(S));
    q[i].sticky = {k:rev ? 'reject' : 'pass', t:L.stickyText(rev ? 'reject' : 'pass')};
  }
  return q;
};

// ---------- state ----------
// A fresh run sits on the job board. Tours, runs, best day and bad references carry over.
L.fresh = function (old) {
  const S = {v:2, phase:'board', job:null, day:0, sec:N.start, mood:'normal', clock:N.dayStart, checks:[], tricks:[], news:[],
    queue:[], cur:null, done:[], audits:[], letters:[], rechecked:false, ledger:null,
    ref:{on:false, debt:0, clean:0, shown:false, cleared:false}, badRef:{}, clue:L.clues(N.start), fired:false, firedDay:0,
    tours:{}, runs:0, best:0, seed:Date.now()};
  if (old) { S.tours = old.tours || {}; S.runs = old.runs || 0; S.best = Math.max(old.best || 0, old.day || 0); S.badRef = Object.assign({}, old.badRef || {}); }
  return S;
};
L.hire = function (S, id) {
  const j = JOBS[id]; if (!j || !j.open || S.phase != 'board') return false;
  S.job = id; S.runs++; S.day = 0; S.fired = false; S.firedDay = 0; S.audits = []; S.letters = [];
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
L.fire = function (S) { S.fired = true; S.firedDay = S.day; S.phase = 'fired'; S.cur = null; S.best = Math.max(S.best, S.day); S.clue = L.clues(0); S.badRef[L.job(S).prof] = 1; };
L.toBoard = S => L.fresh(S);

L.nextDay = function (S) {
  S.day++; S.clock = N.dayStart; S.done = []; S.rechecked = false; S.ledger = null; S.cur = null; S.letters = [];
  S.mood = MOODS[L.roll(MOOD_W(S.day))];
  S.checks = L.checksFor(S.day); S.tricks = L.tricksFor(S.day);
  S.news = S.day < 2 ? [] : CHECKS.filter(c => UNLOCK[c] == S.day).map(id => ({k:'check', id})).concat(TRICKS.filter(t => t[2] == S.day).map(t => ({k:'trick', id:t[0]})));
  for (const a of S.audits) if (!a.landed && a.due <= S.day) L.land(S, a, false);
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
  for (let i = 0; i < N.refillN; i++) S.queue.push(one(S));
};
L.open = function (S) {
  if (S.phase == 'work') L.refill(S);
  if (S.phase != 'work' || S.cur || !S.queue.length) return S.cur;
  S.cur = S.queue.shift(); if (S.cur.open == null) S.cur.open = S.clock;
  return S.cur;
};
L.putBack = S => { if (S.cur) { S.queue.unshift(S.cur); S.cur = null; } };
// st: 'P' pass, 'R' reject; flag: the check id of the zone circled (REJECT needs one).
L.judge = function (a, st, flag) {
  const bad = a.faults.length > 0, k = a.sticky && a.sticky.k;
  if (st == 'P') return !bad ? (k == 'reject' ? 'refuse' : 'ok') : (k == 'pass' ? 'bend' : 'bad');
  if (flag != null && a.faults.some(f => f.c == flag)) return k == 'pass' ? 'refuse' : 'ok';
  return !bad && k == 'reject' && flag != null ? 'bend' : 'bad';
};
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
  S.ledger = {rows, clean, mis, bend, unf:left.length, sign:clean ? 'smile' : mis ? 'scowl' : 'neutral'};
  S.phase = 'ledger';
  L.add(S, d);
  S.clue = L.clues(S.sec);
  return S.ledger;
};
// Reference: refs[profession] = {start, clean[3]}; stage 0 start, 1-2 a clean line, 3 cleared (last clean line).
L.refs = S => { const r = C().refs || {}; return r[L.job(S).prof] || r.auditor || FB.refs.auditor; };
L.refStage = S => S.ref.cleared ? 3 : Math.min(2, S.ref.clean);
L.refText = S => { const r = L.refs(S), s = L.refStage(S); return s == 0 ? r.start : r.clean[s - 1] || r.start; };

// ---------- save ----------
const KEY = 'axin_save';
const KEEP_TOURS = ['sticky', 'envelope', 'recheck'];   // tours whose meaning survived the rework
L.save = S => { try { if (G.localStorage) G.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
L.load = function () {
  try {
    const raw = G.localStorage && G.localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw); if (!o || typeof o != 'object') return null;
    // build 7 and older (v1): the tax clerk is gone; start fresh on the job board, keeping the tours that still mean the same
    if (o.v !== 2) { const t = {}; KEEP_TOURS.forEach(k => { if (o.tours && o.tours[k]) t[k] = 1; }); return L.fresh({tours:t, runs:o.runs || 0, best:o.best || 0}); }
    const S = Object.assign(L.fresh(null), o);
    S.ref = Object.assign({on:false, debt:0, clean:0, shown:true, cleared:false}, o.ref || {});
    S.badRef = o.badRef || {}; S.tours = o.tours || {};
    if (!isFinite(S.sec)) S.sec = N.start;
    if (S.phase != 'board' && (!JOBS[S.job] || !S.day)) return L.fresh(S);
    S.checks = L.checksFor(S.day); S.tricks = L.tricksFor(S.day); S.news = S.news || [];
    S.clue = S.clue || L.clues(S.sec);
    if (S.phase == 'work' && !S.queue.length && !S.cur) S.phase = 'morning', S.queue = L.mkQueue(S);
    return S;
  } catch (e) { return null; }
};
L.wipe = () => { try { G.localStorage && G.localStorage.removeItem(KEY); } catch (e) {} };
})(typeof window != 'undefined' ? window : globalThis);
