// Axin' ur Taxin' rules, state, day loop, save/load. Theo (Programmer). No DOM here.
(function (G) {
const AX = G.AX = G.AX || {};
// Tuning. Keep in sync with tools/sim/numbers.js (N) and docs/game-design.md.
const N = {start:70, max:100, refStart:45, refBack:9, clean:2, mistake:-6, slowPer:-1, slowCap:-3, unfinished:-2, unfinishedCap:-9,
 dayBonus:4, refuse:{happy:0, normal:-2, grim:-4}, bendNow:5, audit:-15, happyAuditMult:1, ownUp:-9,
 par:60, slowStep:20, recheckCost:40, dayStart:540, dayEnd:1020, msPerMin:500, badP:.45, maxForms:10, refClean:3,
 refillAt:3, refillN:3};
// Endless tray: when the queue drops to refillAt forms, refillN more arrive (no sticky notes). Dex tunes these.
// Provisional (Director to confirm): mood weights happy/normal/grim, stickies per mood, clue thresholds.
const MOODS = ['happy', 'normal', 'grim'];
const MOOD_W = d => d <= 3 ? [20, 70, 10] : d <= 7 ? [15, 55, 30] : [10, 45, 45];
const NOTES = {happy:0, normal:1, grim:2}, EARLY_NOTES = 1, EARLY_DAYS = 3;
const RULES = ['pets', 'name', 'total', 'late', 'grace', 'snacks', 'address', 'car', 'morale', 'signature'];
const PLANT = [[70, 'perky'], [50, 'droopy'], [30, 'limp'], [-1e9, 'crispy']];
const LAMP = [[55, 'steady'], [40, 'wobble'], [20, 'flicker'], [-1e9, 'dim']];
const KR = {expense:['pets', 'snacks', 'car', 'morale'], address:['name', 'address'], sum:['total'], deadline:['late', 'grace']};
const STREETS = ['Gull Lane', 'Mint Row', 'Kettle Street', 'Ledger Way', 'Biscuit Close', 'Stamp Road', 'Quill Court', 'Mustard Hill'];

const FB = {rules:{}, taxpayers:[{id:'tuck', name:'Mr. Fennimore Tuck', face:'tuck', kinds:['expense']}, {id:'a', name:'Ann Example', face:'1', kinds:['expense', 'address', 'sum', 'deadline']}],
 items:{ok:['Printer ink', 'Ladder', 'Desk chair'], pets:['Pigeon (dependent)'], snacks:['Crisps'], car:['Car: estate', 'Car: spare'], morale:['Morale buns']},
 stickies:['Before lunch? P-H.'], greet:{happy:['Morning!'], normal:['Morning.'], grim:['Forms.']}, bye:{happy:['Off you pop.'], normal:['Goodnight.'], grim:['Go.']},
 biscuits:['Biscuit?'], refRead:['"{ref}"'], refs:{start:'Enthusiastic. About lunch.', mid:['Enthusiastic. About lunch.', 'Enthusiastic. About lunch.'], cleared:'Adequate. Still lunch.', spare:[]},
 letters:['Re {form}: "{rule}".'], tours:[], ui:{approve:'APPROVE', ret:'RETURN', total:'Total', filed:'Filed', deadline:'Due', grace:'Grace slip', signature:'Signed', name:'Name', address:'Address', days:['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}};
RULES.forEach(r => FB.rules[r] = {title:r, line:r});
const C = () => { const c = AX.CONTENT || {}; const o = {}; for (const k in FB) o[k] = c[k] || FB[k]; return o; };

const L = AX.G = {N, MOODS, MOOD_W, NOTES, RULES, PLANT, LAMP, KR, C};
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const rint = (a, b) => a + rnd(b - a + 1);
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
L.roll = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
L.rulesFor = d => RULES.slice(0, Math.min(RULES.length, d + 1));
L.stage = (t, s) => t.find(x => s >= x[0])[1];
L.clues = s => ({plant:L.stage(PLANT, s), lamp:L.stage(LAMP, s)});
L.fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);

// ---------- forms ----------
let FID = 0;
const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const homeOf = tp => (hash(tp.id) % 40 + 2) + ' ' + STREETS[hash(tp.name) % STREETS.length];
function mangle(nm) {
  const v = [], V = 'aeiou';
  for (let i = 1; i < nm.length; i++) if (V.includes(nm[i])) v.push(i);
  if (!v.length) return nm + 'e';
  const i = pick(v), c = pick(V.replace(nm[i], ''));
  return nm.slice(0, i) + c + nm.slice(i + 1);
}
function otherHome(h) {
  const m = h.match(/^(\d+) (.*)$/), n = +m[1];
  return Math.random() < .6 ? (n + pick([1, 2, 10, -1].filter(x => n + x > 0))) + ' ' + m[2] : n + ' ' + pick(STREETS.filter(s => s != m[2]));
}
const money = n => '£' + n;
L.kindsFor = rules => Object.keys(KR).filter(k => KR[k].some(r => rules.includes(r)));
L.tpFor = kind => { const t = C().taxpayers.filter(x => x.face != 'tuck' && x.id != 'tuck'); const k = t.filter(x => (x.kinds || []).includes(kind)); return pick(k.length ? k : t.length ? t : C().taxpayers); };
L.tuck = () => C().taxpayers.find(x => x.id == 'tuck' || x.face == 'tuck') || C().taxpayers[0];
// Which rules this kind of form can break today.
L.canBreak = (kind, rules) => KR[kind].filter(r => rules.includes(r) && !(r == 'grace' && !rules.includes('late'))).concat(rules.includes('signature') ? ['signature'] : []);

L.mkForm = function (S, kind, bad, tp) {
  const c = C(), u = c.ui, it = c.items, rules = S.rules, d = S.day;
  tp = tp || L.tpFor(kind);
  const f = {id:++FID + '_' + d, kind, tp:tp.id, face:tp.face, who:tp.name, bad:bad || null, rows:[], sticky:null};
  const row = (k, t, v, b) => f.rows.push({k, t, v, bad:!!b});
  if (kind == 'address') {
    const home = homeOf(tp);
    f.idc = {name:tp.name, address:home};
    row('name', u.name, bad == 'name' ? mangle(tp.name) : tp.name, bad == 'name');
    row('address', u.address, bad == 'address' ? otherHome(home) : home, bad == 'address');
  } else row('name', u.name, tp.name);
  if (kind == 'expense') {
    const n = rint(2, 4), ok = shuf(it.ok.slice()), lines = [];
    for (let i = 0; i < n; i++) lines.push({t:ok[i % ok.length]});
    if (rules.includes('car') && bad != 'car' && Math.random() < .3) lines[rnd(n)] = {t:pick(it.car)};
    if (bad == 'car') { const cs = shuf(it.car.slice()); lines[0] = {t:cs[0], b:1}; lines[1] = {t:cs[1 % cs.length], b:1}; }
    else if (['pets', 'snacks', 'morale'].includes(bad)) lines[rnd(n)] = {t:pick(it[bad]), b:1};
    shuf(lines).forEach(l => row('item', l.t, money(rint(d >= 5 ? 10 : 2, d >= 5 ? 99 : 40)), l.b));
  }
  if (kind == 'sum') {
    const n = rint(2, 3), big = d >= 5; let tot = 0;
    for (let i = 0; i < n; i++) { const v = big ? rint(10, 99) : rint(1, 9); tot += v; row('money', '', money(v)); }
    if (bad == 'total') tot += pick([-1, 1]) * rint(1, big ? 10 : 3);
    row('money', u.total, money(Math.max(1, tot)), bad == 'total');
  }
  if (kind == 'deadline') {
    const due = rint(10, 25), grace = rules.includes('grace');
    let filed = due - rint(0, 5), slip = false;
    if (bad == 'late') filed = due + (grace ? rint(1, 5) : rint(1, 5));
    if (bad == 'grace') { filed = due + rint(2, 4); slip = true; }
    if (!bad && grace && Math.random() < .3) { filed = due + 1; slip = true; }
    if (bad == 'late' && grace && filed == due + 1) slip = false;
    f.due = due; f.filed = filed;
    row('date', u.filed, filed, bad == 'late' || bad == 'grace');
    row('date', u.deadline, due);
    if (slip) row('item', u.grace, '✓', bad == 'grace');
  }
  row('signature', u.signature, bad == 'signature' ? '' : tp.name.replace(/^(Mr|Mrs|Ms)\. /, '').split(' ')[0], bad == 'signature');
  return f;
};

L.mkQueue = function (S) {
  const n = Math.min(3 + S.day, N.maxForms), kinds = L.kindsFor(S.rules), q = [];
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length], br = L.canBreak(kind, S.rules);
    q.push(L.mkForm(S, kind, br.length && Math.random() < N.badP ? pick(br) : null));
  }
  shuf(q);
  const tuck = L.tuck();
  if (S.day % 3 == 1 && S.rules.includes('pets')) {
    const f = L.mkForm(S, 'expense', 'pets', tuck);
    if (S.day == 1) { f.rows = f.rows.filter(r => r.k != 'item'); f.rows.splice(1, 0, {k:'item', t:C().items.pets[0], v:money(12), bad:true}, {k:'item', t:C().items.ok[0], v:money(8), bad:false}); f.tour = 1; q[0] = f; }
    else q[rnd(q.length)] = f;
  }
  let notes = NOTES[S.mood] || 0; if (S.day <= EARLY_DAYS) notes = Math.min(notes, EARLY_NOTES);
  const slots = shuf(q.map((f, i) => i).filter(i => !(S.day == 1 && i == 0))).slice(0, notes);
  for (const i of slots) {
    if (!q[i].bad) { const br = L.canBreak(q[i].kind, S.rules); q[i] = L.mkForm(S, q[i].kind, pick(br)); }
    q[i].sticky = pick(C().stickies);
  }
  return q;
};

// ---------- state ----------
L.fresh = function (old, ref) {
  const S = {v:1, day:0, sec:N.start, mood:'normal', clock:N.dayStart, phase:'morning', rules:[], newRule:null,
    queue:[], cur:null, done:[], audits:[], letters:[], rechecked:false, ledger:null,
    ref:{on:false, debt:0, clean:0, shown:false}, clue:L.clues(N.start), fired:false, firedDay:0,
    tours:{}, runs:1, best:0, seed:Date.now()};
  if (old) { S.tours = old.tours || {}; S.runs = (old.runs || 1) + 1; S.best = Math.max(old.best || 0, old.day || 0); }
  if (ref) { S.sec = N.refStart; S.ref = {on:true, debt:N.start - N.refStart, clean:0, shown:false}; S.clue = L.clues(S.sec); }
  L.nextDay(S);
  return S;
};
L.add = function (S, d) {
  const b = S.sec; S.sec = Math.max(0, Math.min(N.max, S.sec + d));
  if (S.sec <= 0 && !S.fired) L.fire(S);
  return S.sec - b;
};
L.fire = function (S) { S.fired = true; S.firedDay = S.day; S.phase = 'fired'; S.cur = null; S.best = Math.max(S.best, S.day); S.clue = L.clues(0); };
L.newJob = S => L.fresh(S, true);

L.nextDay = function (S) {
  S.day++; S.clock = N.dayStart; S.done = []; S.rechecked = false; S.ledger = null; S.cur = null; S.letters = [];
  S.mood = MOODS[L.roll(MOOD_W(S.day))];
  const before = S.rules.length; S.rules = L.rulesFor(S.day);
  S.newRule = S.day > 1 && S.rules.length > before ? S.rules[S.rules.length - 1] : null;
  for (const a of S.audits) if (!a.landed && a.due <= S.day) L.land(S, a, false);
  S.queue = L.mkQueue(S);
  if (!S.fired) S.phase = 'morning';
  return S;
};
L.formName = a => a.who.replace(/^(Mr|Mrs|Ms)\. /, '').split(' ').pop() + "'s " + ({expense:'expense claim', address:'address check', sum:'sum check', deadline:'late form'}[a.kind] || 'form');
L.land = function (S, a, own) {
  a.landed = S.day; a.own = !!own;
  const hit = own ? N.ownUp : S.mood == 'happy' ? Math.round(N.audit * N.happyAuditMult) : N.audit;
  a.hit = hit;
  const c = C(), rule = (c.rules[a.rule] || {}).title || a.rule;
  const L2 = {id:a.id, rule:a.rule, face:a.face, own:!!own, text:L.fill(pick(c.letters), {form:L.formName(a), rule})};
  S.letters.push(L2);
  L.add(S, hit); S.clue = L.clues(S.sec);
  return L2;
};
L.startWork = S => { if (S.phase == 'morning') S.phase = 'work'; };

// ---------- the desk ----------
L.refill = function (S) {
  if (S.phase != 'work' && S.phase != 'morning') return;
  if (S.queue.length > N.refillAt) return;
  const kinds = L.kindsFor(S.rules);
  for (let i = 0; i < N.refillN; i++) {
    const kind = pick(kinds), br = L.canBreak(kind, S.rules);
    S.queue.push(L.mkForm(S, kind, br.length && Math.random() < N.badP ? pick(br) : null));
  }
};
L.open = function (S) {
  if (S.phase == 'work') L.refill(S);
  if (S.phase != 'work' || S.cur || !S.queue.length) return S.cur;
  S.cur = S.queue.shift(); if (S.cur.open == null) S.cur.open = S.clock;
  return S.cur;
};
L.putBack = S => { if (S.cur) { S.queue.unshift(S.cur); S.cur = null; } };
L.judge = function (f, st, flag) {
  const fr = flag != null && f.rows[flag] && f.rows[flag].bad;
  if (st == 'A') return !f.bad ? 'ok' : f.sticky ? 'bend' : 'bad';
  return f.bad && fr ? (f.sticky ? 'refuse' : 'ok') : 'bad';
};
L.stamp = function (S, st, flag) {
  const f = S.cur; if (!f || S.phase != 'work') return null;
  const out = L.judge(f, st, flag);
  const over = S.clock - f.open - N.par, slow = f.rechk ? 0 : Math.min(-N.slowCap, Math.max(0, Math.floor(over / N.slowStep)));
  let d = out == 'ok' ? N.clean : out == 'bad' ? N.mistake : out == 'bend' ? N.bendNow : N.clean + N.refuse[S.mood];
  d += slow * N.slowPer;
  const r = {f, st, flag:flag == null ? null : flag, out, slow, audit:null};
  if (out == 'bend') {
    const a = {id:'a' + f.id, fid:f.id, who:f.who, face:f.face, kind:f.kind, rule:f.bad, made:S.day, due:S.day + rint(1, 3), landed:0};
    S.audits.push(a); r.audit = a.id;
  }
  S.cur = null; S.done.push(r);
  r.d = L.add(S, d);
  L.refill(S);
  return r;
};
L.canRecheck = S => S.phase == 'work' && !S.rechecked && S.done.length > 0 && !(() => { const r = S.done[S.done.length - 1], a = r.audit && S.audits.find(x => x.id == r.audit); return a && a.landed; })();
L.recheck = function (S) {
  if (!L.canRecheck(S)) return null;
  const r = S.done.pop(); S.rechecked = true;
  S.sec = Math.max(0, Math.min(N.max, S.sec - r.d));
  if (r.audit) S.audits = S.audits.filter(a => a.id != r.audit);
  L.putBack(S);
  r.f.rechk = true; S.cur = r.f;
  S.clock = Math.min(N.dayEnd, S.clock + N.recheckCost);
  if (S.sec <= 0) L.fire(S);
  return r.f;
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
  const rows = S.done.map(r => ({f:r.f, out:r.out, slow:r.slow, st:r.st, flag:r.flag}));
  left.forEach(f => rows.push({f, out:'unf', slow:0}));
  const mis = rows.filter(r => r.out == 'bad').length, bend = rows.filter(r => r.out == 'bend').length;
  // Clean day = no mistakes and no bends; the tray never runs dry, so leftovers only cost points (capped per day).
  const clean = !mis && !bend;
  let d = Math.max(N.unfinishedCap, left.length * N.unfinished), refPay = 0;
  if (clean) { d += N.dayBonus; if (S.ref.on) { refPay = Math.min(N.refBack, S.ref.debt); d += refPay; S.ref.debt -= refPay; S.ref.clean++; if (S.ref.clean >= N.refClean || S.ref.debt <= 0) { S.ref.on = false; S.ref.cleared = true; } } }
  S.ledger = {rows, clean, mis, bend, unf:left.length, sign:clean ? 'smile' : mis ? 'scowl' : 'neutral'};
  S.phase = 'ledger';
  L.add(S, d);
  S.clue = L.clues(S.sec);
  return S.ledger;
};
// Reference line stage: 0 start, 1-2 mid, 3 cleared.
L.refStage = S => S.ref.cleared ? 3 : Math.min(2, S.ref.clean);
L.refText = S => { const r = C().refs, s = L.refStage(S); return s == 0 ? r.start : s == 3 ? r.cleared : (r.mid[s - 1] || r.start); };

// ---------- save ----------
const KEY = 'axin_save';
L.save = S => { try { if (G.localStorage) G.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
L.load = function () {
  try {
    const raw = G.localStorage && G.localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw); if (!o || !o.day) return null;
    const S = Object.assign({v:1, sec:N.start, mood:'normal', clock:N.dayStart, phase:'morning', rules:L.rulesFor(o.day), newRule:null, queue:[], cur:null, done:[], audits:[], letters:[], rechecked:false, ledger:null, fired:false, firedDay:0, tours:{}, runs:1, best:0}, o);
    S.ref = Object.assign({on:false, debt:0, clean:0, shown:true}, o.ref || {});
    S.clue = S.clue || L.clues(S.sec);
    if (!isFinite(S.sec)) S.sec = N.start;
    if (S.phase == 'work' && !S.queue.length && !S.cur) S.phase = 'morning', S.queue = L.mkQueue(S);
    return S;
  } catch (e) { return null; }
};
L.wipe = () => { try { G.localStorage && G.localStorage.removeItem(KEY); } catch (e) {} };
})(typeof window != 'undefined' ? window : globalThis);
