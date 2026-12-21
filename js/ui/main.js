// Axin' ur Taxin' UI: the main loop (game clock, day end, autosave), debug hook window.__ax, start on the title. Loads last. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, ui = X.ui, {sfx, closeModal} = X;

let last = performance.now(), saveT = 0;
function loop(now) {
  const dt = Math.min(200, now - last), S = X.S; last = now;
  if (S && !ui.title && !ui.paused && !ui.tour && S.phase == 'work' && !(ui.modal && !ui.modal.dataset.book) && !(ui.card && ui.card.dataset.busy)) {
    G.tick(S, dt);
    const k = Math.floor(S.clock / 10); if (S.phase == 'work' && S.clock >= 960 && k != ui.tk) { ui.tk = k; sfx('tick'); }
    if (S.phase == 'ledger') { X.closeCard(false); closeModal(); X.bell(); X.ledger(); G.save(S); }
    else if ((saveT += dt) > 3000) { saveT = 0; G.save(S); }
    if (S.phase == 'work' && !ui.card && G.envelope(S) && !S.tours.envelope) X.tour('envelope');
  }
  X.render(now);
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && X.S) G.save(X.S); });
window.__ax = {get S() { return X.S; }, set S(v) { X.S = v; }, ui, G, ledger:X.ledger, fired:X.fired, morning:X.morning, board:X.board, openCard:X.openCard, sceneRect:X.sceneRect, tour:X.tour};
X.title();
requestAnimationFrame(loop);
})();
