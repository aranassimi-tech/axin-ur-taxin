// Axin' ur Taxin' UI: the office scene (Mira's AX.OFFICE2): scene state, tap zones, render, desk taps. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- the office (Mira's AX.OFFICE2) ----------
const LV = q => q == 0 ? 0 : q <= 2 ? 1 : q <= 5 ? 2 : 3;
// fallback zones (scene px) when art.js / office2.js are missing
const FBZ = [{id:'door', x:85, y:16, w:45, h:88}, {id:'clock', x:61, y:13, w:20, h:20}, {id:'intray', x:25, y:106, w:40, h:34}, {id:'outtray', x:69, y:104, w:40, h:34}, {id:'envelope', x:31, y:140, w:28, h:17}, {id:'box', x:37, y:150, w:56, h:60}];
function stOf(now) {
  if (!X.S || X.S.phase == 'board') return {tint:'morning', mood:'normal', files:2, out:0, day:1, time:560};
  return {tint:tint(), wall:Math.max(0, (X.S.runs || 1) - 1), mood:X.S.mood, plant:X.S.clue.plant, lamp:X.S.clue.lamp, frame:Math.floor((now || performance.now()) / 220) % 2,
    time:X.S.clock, day:X.S.day, files:LV(X.S.queue.length + (X.S.cur && !ui.card ? 1 : 0)), out:LV(X.S.done.length), envelope:X.S.phase == 'work' && !!G.envelope(X.S), ref:!!(X.S.ref.on || X.S.ref.cleared), fired:X.S.phase == 'fired', cold:!!X.S.cold && X.S.phase != 'fired', owned:X.S.owned || [], wob:{plant:wobK('plant', now || performance.now()), lamp:wobK('lamp', now || performance.now())}};
}
// sill taps: the plant or lamp leans and springs back (a row skew the scene draws, 50 ms a step)
const WOB = [.1, -.08, .06, -.04, .02], wobAt = {plant:-1e9, lamp:-1e9};
const wobK = (id, now) => { const i = Math.floor((now - wobAt[id]) / 50); return i >= 0 && i < WOB.length ? WOB[i] : 0; };
const zones = () => O ? O.zones(stOf()) : FBZ.filter(z => X.S && (X.S.phase == 'fired') == (z.id == 'box') && (z.id != 'envelope' || (X.S.phase == 'work' && G.envelope(X.S))));
function hitAt(x, y) { if (O) return O.zoneAt(stOf(), x, y); return zones().find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null; }
function tint() {
  if (!X.S) return 'morning';
  if (X.S.phase == 'fired') return 'fired';
  if (X.S.phase == 'ledger') return 'night';
  const c = X.S.clock; return c < 660 ? 'morning' : c < 840 ? 'noon' : c < 960 ? 'afternoon' : 'dusk';
}
function render(now) {
  tally();
  cx.clearRect(0, 0, W, H);
  if (!O) { cx.fillStyle = '#d9a93a'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#7a4b22'; cx.fillRect(0, 104, W, H - 104); return; }
  const st = stOf(now);
  if (st.fired) {   // the box drops and settles: Mira's scene without it, then the box on top at the bounce offset
    const A = AX.ART, d0 = A.draw; A.draw = function (c, n) { if (n != 'box_packed') return d0.apply(A, arguments); };
    try { O.draw(cx, st); } finally { A.draw = d0; }
    draw(cx, 'box_packed', O.L.box.x, O.L.box.y + bumpDy('box', now), {tint:'fired'});
    return;
  }
  ui.boxAt = null;
  O.draw(cx, st);
  for (const id of ['intray', 'outtray']) { const dy = bumpDy(id, now); if (dy) { const r = O.L[id], img = cx.getImageData(r.x, r.y - 2, r.w, r.h + 2); cx.putImageData(img, r.x, r.y - 2 + dy); } }
}
// returns handled today (S.done): tally icon + number next to the pause button, at work only; pops when it goes up
let tallyN = -1;
function tally() {
  let el = document.getElementById('tly');
  const on = !!(X.S && X.S.phase == 'work' && !ui.title && !ui.board);
  if (!on) { if (el) el.remove(); tallyN = -1; return; }
  if (!el) { el = $('<span></span>', 'tly'); el.id = 'tly'; el.prepend(icoFit('tally', 32, 28)); ov.prepend(el); tallyN = -1; }
  const n = X.S.done.length;
  if (n != tallyN) { el.lastChild.textContent = n; if (tallyN >= 0 && n > tallyN && !RM()) replay(el, 'pop'); tallyN = n; }
}
const sceneRect = id => { const o = zones().find(x => x.id == id); return o && {x:o.x * SC, y:o.y * SC, w:o.w * SC, h:o.h * SC}; };

// ---------- desk taps ----------
cv.addEventListener('click', e => {
  if (!X.S || ui.title || ui.tour || ui.modal || ui.paused || ui.board) return;
  const p = pt(e), o = hitAt(p.x / SC, p.y / SC);
  if (!o) return;
  if (X.S.phase == 'fired' && o.id == 'box') { const b = ov.querySelector('.boxb'); b && b.click(); return; }
  if (o.id == 'refcard') return X.refCard();
  if (o.id == 'door') return bubble(pick(C().greet[X.S.mood]), 110, Math.min(560, (o.y + o.h * .55) * SC));
  if (o.id == 'biscuits') return bubble(pick(C().biscuits), 120, o.y * SC - 70);
  if (o.id == 'clipboard' || o.id == 'rulebook') return X.allChecks();
  if (o.id == 'adder' || o.id == 'lens') { sfx('tk'); return; }
  if (o.id == 'mug') { sfx(AX.SFX && AX.SFX.names && AX.SFX.names.includes('sip') ? 'sip' : 'tk'); return; }
  if (o.id == 'plant' || o.id == 'lamp') { if (!RM()) wobAt[o.id] = performance.now(); sfx(o.id == 'plant' ? 'flip' : 'tk'); return; }
  if (X.S.phase != 'work' || ui.card) return;
  if (o.id == 'envelope') { const l = G.ownUp(X.S); G.save(X.S); if (l) X.letter(l, X.S.fired ? X.fired : null); else if (X.S.fired) X.fired(); return; }
  if (['intray', 'ledger', 'approve', 'return'].includes(o.id)) { if (G.open(X.S)) X.openCard(); return; }
  if (o.id == 'outtray') { if (G.recheck(X.S)) { G.save(X.S); X.openCard('outtray'); } return; }
});

Object.assign(X, {stOf, zones, hitAt, render, sceneRect});
})();
