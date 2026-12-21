// Axin' ur Taxin' UI: the job board and the job ad (Apply, HIRED). Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- job board ----------
function board() {
  clearOv([document.getElementById('pz')]); ui.card = null;
  const el = $('', 'board'), jobs = C().jobs || [];
  const grid = $('', 'ads'); el.appendChild(grid);
  jobs.forEach((j, i) => {
    const J = G.JOBS[j.id] || {open:false}, a = btn('ad' + (J.open ? '' : ' locked'));
    a.dataset.id = j.id; a.style.rotate = [-2, 1.5, 2, -1.5][i % 4] + 'deg';
    a.innerHTML = `<i class="pin"></i><div class="ai"></div><b>${esc(j.title)}</b><span>${esc(j.firm)}</span>`;
    a.querySelector('.ai').appendChild(profIco(j.id, 52));
    if (!J.open) a.appendChild(ico('lock', 3, {w:10, h:10}));
    a.onclick = () => { if (ui.tour) return; if (!J.open) { replay(a, 'shake'); sfx('tk'); return; } adView(j); };
    grid.appendChild(a);
  });
  const bad = Object.keys(X.S.badRef || {}).filter(k => X.S.badRef[k]);
  if (bad.length) {
    const r = (C().refs || {})[bad[0]] || G.refs(X.S), rc = $(`<i class="pin"></i>${esc(r.start)}`, 'refc pinned');
    grid.appendChild(rc);
  }
  const cash = G.num(X.S.cash) ? X.S.cash : N.cashStart, cc = $(`<span class="cv">${cash < 0 ? '\u2212' : ''}${Math.abs(Math.round(cash))}</span>`, 'cchip' + (cash < 0 ? ' neg' : ''));
  cc.insertBefore(X.mIco('ico_coin', 30), cc.firstChild); el.appendChild(cc);
  ov.appendChild(el); ui.board = el; sfx('pin');
  const pz = document.getElementById('pz'); if (pz) ov.appendChild(pz);   // keep the pause button above the board
  if (!X.S.tours.board) setTimeout(() => X.tour('board'), 300);
}
function adView(j) {
  if (ui.modal) closeModal();
  const el = $(`<i class="pin"></i><div class="ai"></div><h2>${esc(j.title)}</h2><div class="firm">${esc(j.firm)}</div><p>${esc(j.blurb || '')}</p>`, 'ad adbig');
  el.querySelector('.ai').appendChild(profIco(j.id, 72));
  const ap = btn('big apply', esc(U().apply || 'Apply')); el.appendChild(ap);
  ap.onclick = e => {
    e.stopPropagation(); if (ap.disabled || ui.tour) return; ap.disabled = true;
    const h = $(esc(C().hired || 'HIRED'), 'hired'); el.appendChild(h); sfx('stamp_ok'); thud(el);
    setTimeout(() => { closeModal(); if (ui.board) { ui.board.remove(); ui.board = null; } G.hire(X.S, j.id); G.save(X.S); X.morning(); }, RM() ? 300 : 900);
  };
  modal(el); sfx('paper');
}

Object.assign(X, {board, adView});
})();
