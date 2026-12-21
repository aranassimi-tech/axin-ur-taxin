// Axin' ur Taxin' audits: record cards, tax returns with their faults, the day's queue, judging a stamp. Theo (Programmer). No DOM.
(function (G) {
const AX = G.AX, L = AX.G, {N, MOODS, MOOD_W, NOTES, CHECKS, UNLOCK, TRICKS, JOBS, MDAYS, SZ, CAT, FB, EARLY_NOTES, EARLY_DAYS, C, rnd, pick, rint, shuf} = L;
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
      code:c.returnForms[co.cat], cat:co.cat, mark:CAT[co.cat] || 'E', signers:[co.sign || co.name.replace(/^(Mr|Mrs|Ms|Mx)\. /, '')], registry:c.offices.right, face:co.face});
  }
  return Object.assign(reg, {ids:co.directors.slice(), d1:{d:MDAYS[m], m}, code:c.forms[co.size], size:co.size, mark:SZ[co.size] || 'S', signers:co.directors.slice(), registry:c.registries.right});
};
// private returns: 3 in 10 lines funny; of the plain ones 7 in 10 fit the person's category (items[cat]) when Wren has them
// one label at most once per return: reroll a label already on it (used = labels so far)
const lineLabel = (person, cat, used) => { let t; for (let k = 0; k < 20 && (t == null || used.includes(t)); k++) t = label1(person, cat); return t; };
const label1 = (person, cat) => { const l = C().ledger, it = C().items;
  if (person) { const fun = it.pets.concat(it.snacks, it.morale, it.car); if (Math.random() < .3) return pick(fun); return it[cat] && it[cat].length && Math.random() < .7 ? pick(it[cat]) : pick(it.ok); }
  return Math.random() < .3 && l.funny.length ? pick(l.funny) : pick(l.plain); };
const digit = s => { const i = [...s].map((ch, k) => /\d/.test(ch) ? k : -1).filter(k => k >= 0), k = pick(i), d = +s[k]; return s.slice(0, k) + ((d + rint(1, 8)) % 10) + s.slice(k + 1); };

// faults: list of trick ids. Returns {id, co, logo, reg, zones[5], faults[{t, c}], sticky}.
L.mkAudit = function (S, faults, co) {
  const c = C(), d = S.day, tr = S.tricks || L.tricksFor(d), P = L.person(S);
  co = co || (P ? L.pickPerson(S) : pick(L.companies()));
  if (P) L.seePerson(S, co);
  faults = (faults || []).filter(t => L.trickCheck(t));
  const reg = L.regOf(co, P), F = {}; faults.forEach(t => F[L.trickCheck(t)] = t);
  const a = {id:++AID + '_' + d, co:co.name, logo:!P ? co.id : co.seed != null ? 'face:' + co.seed + ':' + co.look : 'tp_' + co.face, reg, zones:[], faults:faults.map(t => ({t, c:L.trickCheck(t)})), sticky:null};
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
  // sum: lines and a total, sized by the day's row in N.sumRamp (2 small lines on day 1 .. 4 two-digit ones); refund lines (in brackets, taken off) once sum_refund is on
  const [, n0, n1, lo, hi, mx, off] = L.sumRow(d), big = lo >= 10, n = rint(n0, n1), lines = [];
  for (let i = 0; i < n; i++) lines.push({t:lineLabel(P, co.cat, lines.map(l => l.t)), v:rint(lo, hi)});
  for (let k = 0; mx && k < 50 && lines.reduce((s, l) => s + l.v, 0) > mx; k++) { const l = pick(lines); if (l.v > lo) l.v--; }
  const refund = F.sum == 'sum_refund' || (tr.includes('sum_refund') && Math.random() < .35);
  if (refund) { const pos = lines.reduce((s, l) => s + l.v, 0), v = big ? rint(5, Math.min(40, pos - 5)) : rint(1, Math.min(6, pos - 2)); lines.splice(rint(1, n), 0, {t:pick(c.ledger.refunds), v, r:1}); }
  let tot = lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0);
  if (F.sum == 'sum_off') { const o = rint(Math.min(N.sumOffMin, off), off); tot += tot - o >= 1 && Math.random() < .5 ? -o : o; }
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
  const fs = L.faultsFor(S.day), w = fs.map(t => (t[2] == S.day && S.day > 1 ? N.newTrickW : 1) * (t[0] == 'sum_off' ? N.sumW : 1));
  const f1 = fs[L.roll(w)], out = [f1[0]];
  if (S.day >= N.twoDay && Math.random() < N.twoP) { const o = fs.filter(t => t[1] != f1[1]); if (o.length) out.push(pick(o)[0]); }
  return out;
};
const one = L.one = S => L.mkAudit(S, Math.random() < N.badP ? L.pickFaults(S) : []);
L.stickyText = k => pick(C().stickies[k] || FB.stickies[k]);

L.mkQueue = function (S) {
  const n = Math.min(N.startAudits + S.day, N.maxAudits), q = [], P = L.person(S), cs = L.subjects(S), tk = cs.find(x => x.id == 'tuck') || cs[0];
  // Mr. Tuck opens day 1 (he is that day's regular) unless a past job showed him in the last N.seenDays; then a newcomer does
  const t = S.day == 1 && (!P ? tk : L.canSee(S, tk) ? tk : L.pickPerson(S, true));
  if (t && P) L.seePerson(S, t);
  for (let i = 0; i < n; i++) q.push(one(S));
  shuf(q);
  if (S.day == 1) {   // scripted first two sheets for the desk tour: one clean (Mr. Tuck), then one with a wrong total (a newcomer)
    const o = P ? L.pickPerson(S, true) : cs.find(x => x.id == 'gord') || cs.find(x => x.id != t.id) || t;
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

// st: 'P' pass, 'R' reject; flag: the check id of the zone circled (REJECT needs one).
L.judge = function (a, st, flag) {
  const bad = a.faults.length > 0, k = a.sticky && a.sticky.k;
  if (st == 'P') return !bad ? (k == 'reject' ? 'refuse' : 'ok') : (k == 'pass' ? 'bend' : 'bad');
  if (flag != null && a.faults.some(f => f.c == flag)) return k == 'pass' ? 'refuse' : 'ok';
  return !bad && k == 'reject' && flag != null ? 'bend' : 'bad';
};
})(typeof window != 'undefined' ? window : globalThis);
