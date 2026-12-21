// Axin' ur Taxin' UI: shared state (X.S, X.ui), DOM refs, small helpers, juice (bump, thud), fit to screen, overlays (modal, bubble, pause button). Theo (Programmer).
(function () {
const AX = window.AX, G = AX.G, N = G.N, C = G.C;
const O = AX.OFFICE2, W = 130, H = 267, SC = 3;
const app = document.getElementById('app'), cv = document.getElementById('scene'), cx = cv.getContext('2d'), ov = document.getElementById('ov');
cv.width = W; cv.height = H; cv.style.height = H * SC + 'px'; cx.imageSmoothingEnabled = false;
const ui = {card:null, modal:null, tour:null, paused:false, title:true, flag:null, bubble:null, t:0};
const X = AX.UI = {S:null, ui, O, W, H, SC, app, cv, cx, ov};
const $ = (h, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = h || ''; return d; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const pick = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : '';
const U = () => C().ui;
const sfx = n => { if (AX.SFX) AX.SFX.play(AX.SFX.names && !AX.SFX.names.includes(n) ? ({pin:'paper'}[n] || n) : n); };
const btn = (cls, h) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = h || ''; return b; };

// ---------- juice (Kai, Animator): real-time UI motion only; game time is untouched ----------
const RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const RM = () => !!(RMQ && RMQ.matches);
// canvas nudges in whole scene pixels, one step per 40 ms: tray lift when an audit is taken, tray dip when one lands
const BUMP = {intray:[-1, -1, 0], outtray:[1, 1, -1, 0]}, bumpAt = {intray:-1e9, outtray:-1e9};
const BOX = [-8, -4, 0, -2, -1, 0];   // fired box: drop and settle, 50 ms a step
const bump = id => { if (!RM()) bumpAt[id] = performance.now(); };
function bumpDy(id, now) {
  if (id == 'box') { if (ui.boxAt == null) ui.boxAt = RM() ? -1e9 : now; const i = Math.floor((now - ui.boxAt) / 50); return i >= 0 && i < BOX.length ? BOX[i] : 0; }
  const b = BUMP[id]; if (!b) return 0;
  const i = Math.floor((now - bumpAt[id]) / 40); return i >= 0 && i < b.length ? b[i] : 0;
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function thud(el) { if (!el || RM()) return; replay(el, 'thud'); }
// point the card's transform-origin at a desk object, so it scales out of / into that tray
function aimAt(el, id) {
  const r = X.sceneRect(id); if (!r) return;
  el.style.transformOrigin = `${Math.round(r.x + r.w / 2 - 6)}px ${Math.round(r.y + r.h / 2 - 216)}px`;
}

// ---------- fit to screen ----------
function fit() { const k = Math.min(innerWidth / 390, innerHeight / 800); app.style.transform = `translate(-50%,-50%) scale(${k})`; ui.k = k; }
addEventListener('resize', fit); fit();
function pt(e) { const r = app.getBoundingClientRect(), k = r.width / 390; return {x:(e.clientX - r.left) / k, y:(e.clientY - r.top) / k}; }

// ---------- overlays ----------
function clearOv(keep) { [...ov.children].forEach(c => { if (!keep || !keep.includes(c)) c.remove(); }); }
function modal(el, close) {
  noBubble(); const d = $('', 'dim'); d.appendChild(el); ov.appendChild(d); ui.modal = d;
  d.onclick = e => { if (e.target == d && close !== false) { closeModal(); close && close(); } };
  return d;
}
function noBubble() { if (ui.bubble) { ui.bubble.remove(); ui.bubble = null; } }
function closeModal() { if (ui.modal) ui.modal.remove(); ui.modal = null; }
function bubble(text, x, y, ms) {
  if (ui.bubble) ui.bubble.remove();
  document.querySelectorAll('.sticky.open:not(.rp)').forEach(s => s.click());
  const b = $(esc(text), 'bubble'); b.style.left = x + 'px'; b.style.top = y + 'px'; ov.appendChild(b); ui.bubble = b;
  // at work the audit sheet covers the desk from y 216: sit on the door (x 248+), clear of the clock, calendar, lamp and plant, above the sheet
  if (X.S && X.S.phase == 'work') { b.classList.add('up'); const h = b.offsetHeight, w = b.offsetWidth; b.style.top = Math.max(52, Math.min(y, 210 - h)) + 'px'; b.style.left = Math.max(248, 384 - w) + 'px'; }
  b.onclick = () => { b.remove(); ui.bubble = null; };
  setTimeout(() => { if (ui.bubble == b) { b.remove(); ui.bubble = null; } }, ms || 2600);
}
function pzBtn() {
  if (document.getElementById('pz')) return;
  const b = btn('ibtn', '&#10074;&#10074;'); b.id = 'pz'; b.onclick = X.pauseMenu; ov.appendChild(b);
}

Object.assign(X, {$, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn});
})();
