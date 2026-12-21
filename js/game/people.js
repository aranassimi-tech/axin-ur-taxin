// Axin' ur Taxin' private taxpayers: a pool of generated people plus Wren's named regulars, none seen twice inside N.seenDays. Theo (Programmer). No DOM.
// A generated person is fixed by its seed: {id:'g'+seed, seed, name, sign, look, cat, quirk}; words from AX.CONTENT.people, faces from AX.FACES (ui).
(function (G) {
const AX = G.AX, L = AX.G, {N, C} = L;
const PFB = {first:{m:['Alan', 'Derek', 'Nigel', 'Omar', 'Tomas'], f:['Brenda', 'Ines', 'Maud', 'Priya', 'Wendy'], n:['Robin', 'Sam', 'Alex']},
 last:['Bramble', 'Cobb', 'Dunmore', 'Figg', 'Hollis', 'Kettle', 'Mossop', 'Pratt', 'Quill', 'Wetherby'],
 titles:{m:['Mr.'], f:['Mrs.', 'Ms.'], n:['Mx.']}, quirks:{employed:[''], self:[''], retired:['']}};
const LOOKS = ['m', 'f', 'n'], LOOK_W = [45, 45, 10], CATS = ['employed', 'self', 'retired'], CAT_W = [45, 30, 25];
const rng = s => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const wpick = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return w.length - 1; };
const rp = (r, a) => a && a.length ? a[Math.floor(r() * a.length)] : '';
const words = () => { const p = (AX.CONTENT || {}).people || {}, o = {}; for (const k in PFB) o[k] = p[k] || PFB[k]; return o; };
// every name (first + last) is unique: the pool is built once in seed order, each one rerolling a name already taken (regulars included)
const cache = {}, taken = new Set(); let built = 0;
L.genPerson = function (seed) {
  if (cache[seed]) return cache[seed];
  if (!built) { built = 1; L.people().forEach(p => taken.add(p.name.replace(/^(Mr|Mrs|Ms|Mx)\. /, ''))); for (let s = 1; s <= N.pool; s++) L.genPerson(s); if (cache[seed]) return cache[seed]; }
  const w = words(), r = rng(seed);
  let look = LOOKS[wpick(r, LOOK_W)]; if (!(w.first[look] || []).length) look = r() < .5 ? 'm' : 'f';
  const cat = CATS[wpick(r, CAT_W)], ti = r() < (look == 'n' ? 1 / 6 : 1 / 3) ? rp(r, (w.titles || {})[look]) : '';
  let first = rp(r, w.first[look]), last = rp(r, w.last);
  for (let k = 0; k < 40 && ((first + ' ' + last).length > 22 || taken.has(first + ' ' + last)); k++) { first = rp(r, w.first[look]); last = rp(r, w.last); }
  const sign = first + ' ' + last; taken.add(sign); const name = ti && (ti + ' ' + sign).length <= 22 ? ti + ' ' + sign : sign;
  return cache[seed] = {id:'g' + seed, seed, name, sign, look, cat, quirk:rp(r, (w.quirks || {})[cat])};
};
// a recent sighting blocks a person (by id and by name) until N.seenDays have passed
const old = (S, day) => S.day - day >= N.seenDays;
// names seen inside the window (a Map name -> day), rebuilt once a day per seenPeople object and kept up to date by seePerson
const NC = new WeakMap();
L.recentNames = function (S) {
  const sp = S.seenPeople = S.seenPeople || {}; let c = NC.get(sp);
  if (!c || c.day != S.day) { const regs = L.people(); c = {day:S.day, m:new Map()}; NC.set(sp, c);
    for (const id in sp) if (!old(S, sp[id])) { const p = /^g\d+$/.test(id) ? L.genPerson(+id.slice(1)) : regs.find(x => x.id == id); if (p) c.m.set(p.name, sp[id]); } }
  return c.m;
};
L.canSee = (S, p, names) => { const d = (S.seenPeople || {})[p.id]; return (d == null || old(S, d)) && !(names || L.recentNames(S)).has(p.name); };
L.seePerson = (S, p) => { const sp = S.seenPeople = S.seenPeople || {}, c = NC.get(sp); sp[p.id] = S.day; if (c && c.day == S.day) c.m.set(p.name, S.day); };
// next private taxpayer: a named regular now and then (at most N.regPerDay a day), else someone from the generated pool
L.pickPerson = function (S, noReg) {
  const sp = S.seenPeople || {}, names = L.recentNames(S), regs = L.people();
  const today = Object.keys(sp).filter(id => !/^g\d+$/.test(id) && sp[id] == S.day).length;
  if (!noReg && today < N.regPerDay && Math.random() < N.regP) { const ok = regs.filter(p => L.canSee(S, p, names)); if (ok.length) return ok[Math.floor(Math.random() * ok.length)]; }
  for (let k = 0; k < 60; k++) { const p = L.genPerson(1 + Math.floor(Math.random() * N.pool)); if (L.canSee(S, p, names)) return p; }
  for (let s = 1; s <= N.pool; s++) { const p = L.genPerson(s); if (L.canSee(S, p, names)) return p; }
  return L.genPerson(N.pool + 1 + Math.floor(Math.random() * 1e6));   // pool used up: someone new
};
// forget sightings older than the window (keeps the save small)
L.prunePeople = S => { const sp = S.seenPeople || {}; for (const id in sp) if (old(S, sp[id])) delete sp[id]; };
})(typeof window != 'undefined' ? window : globalThis);
