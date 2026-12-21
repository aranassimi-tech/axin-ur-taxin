// Axin' ur Taxin' UI: the shop (desk power-ups, G.SHOP / G.buy in js/game/shop.js), opened from the evening sheet; item and shop tours.
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- icons: Mira's sprites when drawn, else code fallbacks ----------
// item: `shop_<id>`, else the desk spot cut out of the scene (the scene with the item minus the scene without), else a coin
const cut = {};
function cutItem(id) {
  if (id in cut) return cut[id];
  cut[id] = null; if (!O) return null;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const a = mk(), b = mk(), st = o => ({tint:'morning', mood:'normal', files:0, out:0, plant:'perky', lamp:'steady', owned:o});
  try { O.draw(a.getContext('2d'), st([])); O.draw(b.getContext('2d'), st([id])); } catch (e) { return null; }
  const da = a.getContext('2d').getImageData(0, 0, W, H).data, db = b.getContext('2d').getImageData(0, 0, W, H), d = db.data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] == da[i] && d[i + 1] == da[i + 1] && d[i + 2] == da[i + 2]) { d[i + 3] = 0; continue; }
    const x = (i >> 2) % W, y = (i >> 2) / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  b.getContext('2d').putImageData(db, 0, 0);
  const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').drawImage(b, -x0, -y0);
  return cut[id] = c;
}
// Mira's AX.OFFICE2.item(ctx, id, x, y): the item on its own at its desk-spot size
function soloItem(id) {
  const l = O && O.item && O.L && O.L[id]; if (!l) return null;
  const c = document.createElement('canvas'); c.width = l.w; c.height = l.h;
  try { O.item(c.getContext('2d'), id, 0, 0); } catch (e) { return null; }
  return trim(c);
}
// cut a sprite canvas to its painted pixels, so every item fills its slot the same way
function trim(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % c.width, y = (i >> 2) / c.width | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const t = document.createElement('canvas'); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1; t.getContext('2d').drawImage(c, -x0, -y0); return t;
}
function itemIco(id, px) {
  if (has('shop_' + id)) return icoFit('shop_' + id, px, px);
  const s = soloItem(id) || cutItem(id); if (!s) return X.mIco('ico_coin', px);
  const m = Math.max(s.width, s.height), k = px <= 40 ? px / m : Math.max(1, Math.floor(px * 2 / m) / 2), c = document.createElement('canvas');   // small slots (evening rows) fill exactly
  c.width = s.width; c.height = s.height; c.className = 'ic'; c.style.width = s.width * k + 'px'; c.style.height = s.height * k + 'px';
  c.getContext('2d').drawImage(s, 0, 0); return c;
}
// effect glyphs, 10x10 (# ink, o fill, w light)
const EPIX = {
  bill:['....##....', '...#oo#...', '..#o##o#..', '..#o#.....', '...#oo#...', '.....#o#..', '..#o##o#..', '...#oo#...', '....##....', '..........'],
  clock:['...####...', '..#wwww#..', '.#ww#www#.', '#www#wwww#', '#www###ww#', '#wwwwwwww#', '.#wwwwww#.', '..#wwww#..', '...####...', '..........'],
  sec:['..##..##..', '.#oo##oo#.', '#oooooooo#', '#oooooooo#', '.#oooooo#.', '..#oooo#..', '...#oo#...', '....##....', '..........', '..........'],
  mood:['..######..', '.#wwwwww#.', '#ww#ww#ww#', '#wwwwwwww#', '#w#wwww#w#', '#ww####ww#', '.#wwwwww#.', '..######..', '..........', '..........'],
  eye:['..........', '...####...', '.##wwww##.', '#ww#oo#ww#', '#ww#oo#ww#', '.##wwww##.', '...####...', '..........', '..........', '..........'],
  sum:['..........', '..........', '.########.', '.#oooooo#.', '.########.', '..........', '.########.', '.#oooooo#.', '.########.', '..........'],
  cart:['#.........', '.#........', '.#########', '.#ooooooo#', '.#ooooooo#', '..#ooooo#.', '..#######.', '...#...#..', '..###.###.', '...#...#..']};
const EPC = {bill:['#e0b030', '#fff'], clock:['#999', '#fff'], sec:['#c0392b', '#fff'], mood:['#999', '#f6ecd2'], eye:['#3a6aa8', '#fff'], sum:['#3f8a3a', '#fff'], cart:['#e8e2d4', '#fff']};
function pixIco(n, px) {
  const c = document.createElement('canvas'); c.width = c.height = 10; c.className = 'ic'; c.style.width = c.style.height = px + 'px';
  const g = c.getContext('2d'), m = EPIX[n] || [], f = EPC[n] || ['#999', '#fff'];
  m.forEach((r, y) => [...r].forEach((ch, x) => { const col = ch == '#' ? '#2b1d10' : ch == 'o' ? f[0] : ch == 'w' ? f[1] : null; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }));
  return c;
}
// effect glyph: eff_<eff>, else Mira's ico_<item id>, else code
const effIco = (it, px) => has('eff_' + it.eff) ? icoFit('eff_' + it.eff, px, px) : has('ico_' + it.id) ? icoFit('ico_' + it.id, px, px) : pixIco(it.eff, px);
const cartIco = px => has('ico_cart') ? icoFit('ico_cart', px, px) : pixIco('cart', px);
// the shop catalogue icon (evening sheet button): ico_shop, else a little book
const SPIX = ['.########.', '.#oooooo##', '.#owwwwo##', '.#owwwwo##', '.#oooooo##', '.#ow##wo##', '.#oooooo##', '.#ow##wo##', '.#oooooo#.', '.########.'];
function shopIco(px) {
  if (has('ico_shop')) return icoFit('ico_shop', px, px);
  EPIX.shop = SPIX; EPC.shop = ['#c0392b', '#f6ecd2']; return pixIco('shop', px);
}

// ---------- the shop sheet (over the evening sheet; onBuy(row) adds the bought row there and recounts) ----------
function shop(onBuy, still) {
  const host = ui.modal; if (!host || host.querySelector('.shop')) return;
  const el = $('<div class="sg"></div>', 'shop' + (still ? '' : ' drop')), sg = el.querySelector('.sg');
  const back = btn('go back', '&#8617;'); el.appendChild(back);
  const cards = G.SHOP.map(it => {
    const d = $(`<span class="si"></span><span class="se"></span><span class="sp"><b>${it.price}</b></span>`, 'scard'); d.dataset.id = it.id;
    d.querySelector('.si').appendChild(itemIco(it.id, 52)); d.querySelector('.se').appendChild(effIco(it, 22)); d.querySelector('.sp').prepend(X.mIco('ico_coin', 18));
    d.onclick = () => { if (!ui.tour) zoom(it); }; sg.appendChild(d); return d;
  });
  const mark = () => cards.forEach(d => { const id = d.dataset.id, got = G.has(X.S, id); d.classList.toggle('got', got); d.classList.toggle('off', !got && !G.canBuy(X.S, id)); });
  // tap a card: it grows (item, glyph, price, Buy)
  let zm = null;
  function zoom(it) {
    if (zm) zm.remove();
    const got = G.has(X.S, it.id), ok = G.canBuy(X.S, it.id);
    zm = $(`<span class="si"></span><span class="se"></span><span class="sp"><b>${it.price}</b></span>`, 'szoom' + (got ? ' got' : ok ? '' : ' off'));
    zm.querySelector('.si').appendChild(itemIco(it.id, 112)); zm.querySelector('.se').appendChild(effIco(it, 36)); zm.querySelector('.sp').prepend(X.mIco('ico_coin', 28));
    if (!got) {
      const b = btn('sbuy', ''); b.appendChild(cartIco(40)); b.disabled = !ok; zm.appendChild(b);
      b.onclick = e => { e.stopPropagation(); if (ui.tour || !G.buy(X.S, it.id)) return; sfx(AX.SFX && AX.SFX.names && AX.SFX.names.includes('buy') ? 'buy' : 'coin'); G.save(X.S); mark(); onBuy && onBuy(X.S.purse.rows[X.S.purse.rows.length - 1]); zm.remove(); zm = null; };
    }
    zm.onclick = () => { if (ui.tour) return; zm.remove(); zm = null; };
    el.appendChild(zm); if (!RM()) replay(zm, 'pop');
  }
  const eve = host.querySelector('.eve');
  back.onclick = () => { if (!ui.tour) { el.remove(); if (eve) eve.style.visibility = ''; sfx('paper'); } };
  mark(); host.appendChild(el); if (eve) eve.style.visibility = 'hidden'; sfx('paper');
}

// the evening sheet's shop button: every evening (not on a fired day); the `shop` tour the first time
function shopBtn(p, onBuy) {
  if (!G.SHOP || p.fired) return null;
  const b = btn('shopb', ''); b.appendChild(shopIco(34));
  b.open = still => shop(onBuy, still); b.onclick = () => { if (!ui.tour) b.open(); };
  if (!X.S.tours.shop) { const go = () => { if (!b.isConnected) return; if (ui.tour || !X.S.tours.evening) return setTimeout(go, 300); X.tour('shop'); }; setTimeout(go, 900); }
  return b;
}

// ---------- item tours: the first morning an item is on the desk, one step each, one after another ----------
function itemTours() {
  if (!X.S || X.S.phase != 'work' || !X.S.tours.desk) return;
  const id = (X.S.owned || []).find(i => !X.S.tours['item_' + i]); if (!id) return;
  if (ui.tour || ui.modal || ui.card) return setTimeout(itemTours, 300);
  X.tour('item_' + id); setTimeout(itemTours, 300);
}
// a bought item's desk spot: Mira's zone (own_<id> or <id>), else its reserved spot in AX.OFFICE2.L
function ownRect(id) {
  if (!X.S || !G.owns(X.S, id)) return null;
  const r = X.sceneRect('own_' + id) || X.sceneRect(id); if (r) return r;
  const l = O && O.L && (O.L[id] || (id == 'lens' && O.L.pens)); return l ? {x:l.x * SC, y:l.y * SC, w:l.w * SC, h:l.h * SC} : null;
}

// ---------- evicted: keep one item (G.keepOne); the owned items as cards, tap one, then the tick ----------
function keepPick(done) {
  if (ov.querySelector('.keep')) return;
  const el = $('<div class="sg"></div>', 'shop keep drop'), sg = el.querySelector('.sg'), ok = btn('sbuy kok', ''); ok.appendChild(X.mIco('ico_tick', 40)); ok.disabled = true;
  let pk = null;
  (X.S.owned || []).forEach(id => {
    const it = G.item(id); if (!it) return;
    const d = $('<span class="si"></span><span class="se"></span>', 'scard'); d.dataset.id = id;
    d.querySelector('.si').appendChild(itemIco(id, 52)); d.querySelector('.se').appendChild(effIco(it, 22));
    d.onclick = () => { if (ui.tour) return; pk = id; sg.querySelectorAll('.scard').forEach(c => c.classList.toggle('got', c == d)); ok.disabled = false; sfx('tk'); };
    sg.appendChild(d);
  });
  ok.onclick = () => { if (!pk || !G.keepOne(X.S, pk)) return; sfx('coin'); G.save(X.S); dm.remove(); done(); };
  el.appendChild(ok);
  const dm = $('', 'dim'); dm.appendChild(el); ov.appendChild(dm); sfx('paper');
}

Object.assign(X, {keepPick, shop, shopBtn, itemIco, effIco, itemTours, ownRect});
})();
