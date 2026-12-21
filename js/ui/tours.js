// Axin' ur Taxin' UI: tours: spotlight, hand and caption over a target. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- tours ----------
const HAND = ['..##......', '.#..#.....', '.#..#.....', '.#..###...', '.#..#..##.', '##..#..#.#', '#...#..#.#', '#........#', '#........#', '.#......#.', '..######..'];
function handCv() {
  const c = document.createElement('canvas'); c.width = 10; c.height = 11; c.className = 'ic'; c.style.width = '40px'; c.style.height = '44px';
  const g = c.getContext('2d');
  HAND.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '#') { g.fillStyle = '#2b1d10'; g.fillRect(x, y, 1, 1); } }));
  HAND.forEach((r, y) => { const a = r.indexOf('#'), b = r.lastIndexOf('#'); for (let x = a + 1; x < b; x++) if (r[x] == '.') { g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); } });
  return c;
}
function elRect(el) { if (!el) return null; const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), k = a.width / 390; return r.width ? {x:(r.left - a.left) / k, y:(r.top - a.top) / k, w:r.width / k, h:r.height / k} : null; }
const CARDT = ['regcard', 'z_names', 'z_sum', 'z_faulty', 'z_new', 'reg_new', 'pass', 'reject', 'strip', 'sticky'];
const DOMT = CARDT.concat(['ad', 'apply', 'letter', 'daysheet', 'row', 'm_returns', 'm_rent', 'm_heat', 'm_bal', 'shop_btn', 'shop_card']);
function target(t) {
  if (CARDT.includes(t) && !ui.card && X.S.phase == 'work') { if (G.open(X.S)) X.openCard(); }
  const q = s => elRect(ov.querySelector(s)), c = s => ui.card && elRect(ui.card.querySelector(s));
  const a = X.S.cur, nc = X.newChk();
  if (t == 'ad') return q('.board .ad:not(.locked)');
  if (t == 'apply') { if (!ov.querySelector('.apply')) { const j = (C().jobs || []).find(x => (G.JOBS[x.id] || {}).open); if (j) X.adView(j); } return q('.apply'); }
  if (t == 'regcard') return c('.reg');
  if (t == 'z_names' || t == 'z_sum') return c(`.z[data-c="${t.slice(2)}"]`);
  if (t == 'z_faulty') return a && a.faults.length ? c(`.z[data-c="${a.faults[0].c}"]`) : null;
  if (t == 'z_new') return nc ? c(`.z[data-c="${nc}"]`) : null;
  if (t == 'reg_new') return nc ? c(`.reg .f[data-c="${nc}"]`) : null;
  if (t == 'pass') return c('.stamp.p');
  if (t == 'reject') return c('.stamp.r');
  if (t == 'strip') return c('.strip');
  if (t == 'sticky') return c('.sticky');
  if (t == 'clipboard' && ui.card) return c('.strip .cb');
  if (t == 'letter') return q('.letter');
  if (t == 'daysheet') return q('.ledger');
  if (t == 'row') return q('.lrow');
  if (t == 'm_returns' || t == 'm_rent' || t == 'm_heat') return q(`.eve .mrow[data-k="${t.slice(2)}"]`);
  if (t == 'm_bal') return q('.eve .mbal');
  if (t == 'shop_btn') return q('.eve .shopb');
  if (t == 'shop_card') { const sb = ov.querySelector('.eve .shopb'); if (!ov.querySelector('.shop') && sb) sb.open(true); return q('.shop .scard'); }
  if (t.startsWith('own_')) return X.ownRect(t.slice(4));
  return X.sceneRect({tray:'intray'}[t] || t);
}
// key: where a once-only tour is remembered (the unlock tour runs once per new check)
function tour(id, key) {
  key = key || id;
  if (!X.S || X.S.tours[key] || ui.tour) return;
  const T = (C().tours || []).find(x => x.id == id); X.S.tours[key] = 1; G.save(X.S);
  if (!T || !T.steps.length) return;
  const el = $('', 'tour'), spot = $('', 'spot'), cap = $('', 'cap'), hand = handCv(); hand.classList.add('hand');
  el.appendChild(spot); el.appendChild(hand); el.appendChild(cap); ov.appendChild(el); ui.tour = el;
  let i = 0;
  const show = () => {
    let r = null;
    while (i < T.steps.length) { r = target(T.steps[i].target); if (r) break; i++; }
    const tg = T.steps[i] && T.steps[i].target, desk = !DOMT.includes(tg);
    if (ui.modal && !(tg == 'apply')) ui.modal.style.visibility = desk && i < T.steps.length ? 'hidden' : '';
    if (i >= T.steps.length) { if (ui.modal) ui.modal.style.visibility = ''; el.remove(); ui.tour = null; return; }
    setTimeout(() => {
      r = target(T.steps[i].target) || r;
      const p = 6; spot.style.cssText = `left:${r.x - p}px;top:${r.y - p}px;width:${r.w + p * 2}px;height:${r.h + p * 2}px`;
      hand.style.left = Math.min(340, r.x + r.w * .6) + 'px'; hand.style.top = Math.min(750, r.y + r.h * .6) + 'px';
      cap.textContent = T.steps[i].text; cap.style.top = '';
      // caption: below the target, else above it, else in the free wall area over the scene
      const ch = cap.offsetHeight, cand = [r.y + r.h + 54, r.y - ch - 16, 130, 60, 10];
      const fits = y => y >= 8 && y + ch <= 792 && (y + ch < r.y - 8 || y > r.y + r.h + 8) && (!ui.card || y + ch < 214 || !CARDT.includes(T.steps[i].target) || y > r.y + r.h + 8);
      cap.style.top = (cand.find(fits) != null ? cand.find(fits) : 10) + 'px';
    }, ui.card && !ui.card.classList.contains('in') ? 300 : 0);
  };
  el.onclick = e => { e.stopPropagation(); i++; show(); };
  show();
}

Object.assign(X, {elRect, target, tour, CARDT, DOMT});
})();
