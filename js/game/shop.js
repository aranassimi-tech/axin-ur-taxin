// Axin' ur Taxin' shop and desk power-ups (docs/game-design.md "Shop and desk power-ups", Gus). Theo (Programmer). No DOM.
// ---- interface (the UI, art and sim files build against this) ----
// L.SHOP            [{id, price, eff}] in shelf order: heater 15, mug 25, photo 30, cactus 40, lens 50, adder 60 (price reads N.shop live).
//                   eff = the effect glyph key: heater 'bill', mug 'clock', photo 'sec', cactus 'mood', lens 'eye', adder 'sum'.
//                   Sprite names (Mira, js/art.js): item `shop_<id>`, glyph `eff_<eff>`, shop icon `ico_shop`, buy button `ico_cart`.
// L.item(id)        the SHOP entry or null.
// L.owns(S, id)     true when the item is on the desk (in S.owned): its effect works. Bought tonight = not yet.
// L.has(S, id)      owned or bought tonight (pending): the shop card shows a tick.
// L.canBuy(S, id)   known, not had, the evening sheet is open (today's purse, not counted, not a fired day) and S.cash >= price.
// L.buy(S, id)      true/false. Pays: adds {k:'buy', id, n:1, amt:-price} to S.purse.rows, recounts purse.after and S.cash
//                   (never below 0 from a buy), pushes id onto S.pending. Skips still toggle after a buy and the other way round.
// L.place(S)        pending -> owned; nextDay calls it each morning (the item is on the desk the next day).
// L.moodW(S)        boss mood weights [happy, normal, grim] for S.day; the cactus moves N.cactusMood from grim to happy (never below 0).
// L.canLens(S)      lens owned, not used today (S.lensDay != S.day), a card open in work time.
// L.lens(S, zone)   zone = check id ('sum') or zone index 0-4 of S.cur; returns 'ok' | 'bad' (null when canLens is false);
//                   uses today's charge and keeps the answer in S.lensHit = {id: audit id, c: check id, r: 'ok'|'bad'} (light it while S.cur.id == id).
// L.tape(S, a)      the true total of a's sum zone (a defaults to S.cur; refund lines taken off); null without the adder or a card.
// Effects (hooks, all numbers in N): heater -> L.billsFor heat N.heaterBill; mug -> L.tick runs ms / N.mugSlow; photo -> +N.photoSec security
//   each morning after the letters, not after a catSad night (js/game/day.js); cactus -> L.moodW in nextDay.
// Save fields (v:2, js/game/save.js defaults for old saves): S.owned [] (ids on the desk, unique, shelf order), S.pending [] (bought tonight),
//   S.lensDay 0, S.lensHit null. A firing keeps owned + pending (L.fresh carries them; the box shows them); an eviction clears both.
// The desk: pass S.owned to AX.OFFICE2.draw as st.owned.
(function (G) {
const AX = G.AX, L = AX.G, {N, MOOD_W} = L;
const EFF = {heater:'bill', mug:'clock', photo:'sec', cactus:'mood', lens:'eye', adder:'sum'};
L.SHOP = Object.keys(EFF).map(id => ({id, eff:EFF[id], get price() { return N.shop[id]; }}));
L.item = id => L.SHOP.find(x => x.id == id) || null;
L.owns = (S, id) => !!(S && S.owned && S.owned.includes(id));
L.has = (S, id) => L.owns(S, id) || !!(S && S.pending && S.pending.includes(id));
const open = S => { const p = S.purse; return !!(p && !p.counted && !p.fired && p.run == S.runs && p.day == S.day && !S.fired); };
L.canBuy = (S, id) => { const it = L.item(id); return !!(it && !L.has(S, id) && open(S) && L.num(S.cash) && S.cash >= it.price); };
L.buy = function (S, id) {
  if (!L.canBuy(S, id)) return false;
  const p = S.purse, pr = L.item(id).price;
  p.rows.push({k:'buy', id, n:1, amt:-pr});
  p.after = p.before + p.rows.reduce((t, x) => t + x.amt, 0); S.cash = p.after;
  (S.pending = S.pending || []).push(id);
  return true;
};
const order = a => L.SHOP.map(x => x.id).filter(id => a.includes(id));
L.place = S => { S.owned = order((S.owned || []).concat(S.pending || [])); S.pending = []; };
L.moodW = S => { const w = MOOD_W(S.day).slice(); if (L.owns(S, 'cactus')) { const m = Math.min(N.cactusMood, w[2]); w[0] += N.cactusMood; w[2] -= m; } return w.map(x => Math.max(0, x)); };
L.canLens = S => !!(S && L.owns(S, 'lens') && S.lensDay != S.day && S.cur && S.phase == 'work');
L.lens = function (S, zone) {
  if (!L.canLens(S)) return null;
  const a = S.cur, z = typeof zone == 'number' ? a.zones[zone] : a.zones.find(x => x.c == zone); if (!z) return null;
  const r = a.faults.some(f => f.c == z.c) ? 'bad' : 'ok';
  S.lensDay = S.day; S.lensHit = {id:a.id, c:z.c, r};
  return r;
};
L.tape = (S, a) => { a = a || (S && S.cur); const z = a && a.zones && a.zones.find(x => x.c == 'sum'); return z && L.owns(S, 'adder') ? z.lines.reduce((t, l) => t + (l.r ? -l.v : l.v), 0) : null; };

// ---------- hooks ----------
const bills = L.billsFor;
L.billsFor = S => { const rs = bills(S); if (L.owns(S, 'heater')) rs.forEach(r => { if (r.k == 'heat') r.amt = -r.n * N.heaterBill; }); return rs.filter(r => r.amt); };
const tick = L.tick;
L.tick = (S, ms) => tick(S, L.owns(S, 'mug') ? ms / N.mugSlow : ms);
// bought last night -> on the desk this morning; an eviction (third red evening, in L.evening) loses everything
const next = L.nextDay;
L.nextDay = function (S) { L.place(S); S.lensHit = null; return next.apply(this, arguments); };
const eve = L.evening;
L.evening = function (S) { const r = eve.apply(this, arguments); if (r) { S.owned = []; S.pending = []; } return r; };
const fresh = L.fresh;
L.fresh = function (old) {
  const S = fresh.apply(this, arguments);
  S.owned = old && !old.evicted ? order((old.owned || []).concat(old.pending || [])) : []; S.pending = []; S.lensDay = 0; S.lensHit = null;
  return S;
};
})(typeof window != 'undefined' ? window : globalThis);
