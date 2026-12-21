// Axin' ur Taxin' UI: title screen, resume, pause menu, What's new. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- title ----------
function title() {
  ui.title = true; clearOv();
  const d = $(`<h1>${esc(U().title || "Axin' ur Taxin'")}</h1>`, 'dim title');
  const sv = G.load();
  const go = fn => { d.remove(); ui.title = false; fn(); pzBtn(); };
  if (sv) { const b = btn('big', esc(U().cont || 'Continue')); b.onclick = () => go(() => { X.S = sv; G.save(X.S); resume(); }); d.appendChild(b); }
  const n = btn('big' + (sv ? ' alt' : ''), esc(sv ? U().newGame || 'New job' : U().start || 'Clock in'));
  n.onclick = () => go(() => { const t = sv ? sv.tours : ui.keepTours; X.S = G.fresh(t ? {tours:t, best:sv ? sv.best : 0} : null); G.save(X.S); X.board(); });
  d.appendChild(n);
  ov.appendChild(d);
}
function resume() {
  if (X.S.phase == 'board') return X.board();
  if (X.S.phase == 'fired') return X.fired(true);
  if (X.S.phase == 'ledger') return X.ledger();
  if (X.S.phase == 'morning') return X.morning();
  if (X.S.cur) X.openCard();
}

// ---------- pause / what's new ----------
function pauseMenu() {
  if (ui.tour || ui.title) return;
  ui.paused = true;
  const el = $('', 'sheet menu');
  const ver = (AX.CHANGES && AX.CHANGES[0]) ? 'v0.2 · build ' + AX.CHANGES[0].b : 'v0.2';
  el.innerHTML = `<h2>${esc(U().pause || '')}</h2><div class="row2"><button class="sq rs">&#9654;</button><button class="sq tr${X.S && Object.keys(X.S.tours).length ? '' : ' on'}">&#8634;</button><button class="sq ng">&#10006;</button><button class="sq snd"></button></div><button class="ver">${esc(ver)}</button>`;
  const done = () => { closeModal(); ui.paused = false; };
  el.querySelector('.rs').onclick = done;
  el.querySelector('.tr').onclick = e => { if (X.S) { X.S.tours = {}; G.save(X.S); } e.currentTarget.classList.add('on'); };
  el.querySelector('.ng').onclick = () => {
    el.innerHTML = `<div class="row2"><button class="sq y">&#10004;</button><button class="sq n">&#10006;</button></div>`;
    el.querySelector('.y').onclick = () => { const t = X.S && X.S.tours; G.wipe(); closeModal(); ui.paused = false; clearOv(); X.S = null; ui.keepTours = t; title(); };
    el.querySelector('.n').onclick = done;
  };
  const sb = el.querySelector('.snd'), spk = () => { const on = !!(AX.SFX && AX.SFX.on); sb.classList.toggle('on', on); sb.innerHTML = SPK(on); };
  sb.onclick = e => { e.stopPropagation(); if (AX.SFX) AX.SFX.setOn(!AX.SFX.on); spk(); sfx('tk'); }; spk();
  el.querySelector('.ver').onclick = whatsNew;
  modal(el, done);
}
const SPK = on => `<svg width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="none"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#2b1d10"/>${on ? '<path d="M11 6v4M13 4v8" stroke="#2b1d10" stroke-width="1.6"/>' : '<path d="M11 6l4 4M15 6l-4 4" stroke="#c0392b" stroke-width="1.6"/>'}</svg>`;
function whatsNew() {
  const L = AX.CHANGES || [];
  const el = $(`<h2>${esc(U().whatsNew || "What's new")}</h2><div class="chg">${L.map((g, k) => `${!k || L[k - 1].d != g.d ? `<h3>${esc(g.d)}</h3>` : ''}<h4>Build ${g.b}</h4>${g.items.map(t => `<div>${esc(t)}</div>`).join('')}`).join('')}</div>`, 'sheet');
  closeModal(); modal(el, () => { ui.paused = false; });
}

Object.assign(X, {title, resume, pauseMenu, whatsNew});
})();
