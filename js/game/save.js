// Axin' ur Taxin' save and load (localStorage axin_save, v:2). Theo (Programmer). No DOM.
(function (G) {
const AX = G.AX, L = AX.G, {N, MOODS, MOOD_W, NOTES, CHECKS, UNLOCK, TRICKS, JOBS, MDAYS, SZ, CAT, FB, EARLY_NOTES, EARLY_DAYS, C, rnd, pick, rint, shuf} = L;
// ---------- save ----------
const KEY = 'axin_save';
const KEEP_TOURS = ['sticky', 'envelope', 'recheck'];   // tours whose meaning survived the rework
L.save = S => { try { if (G.localStorage) G.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
L.load = function () {
  try {
    const raw = G.localStorage && G.localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw); if (!o || typeof o != 'object') return null;
    // build 7 and older (v1): the tax clerk is gone; start fresh on the job board, keeping the tours that still mean the same
    if (o.v !== 2) { const t = {}; KEEP_TOURS.forEach(k => { if (o.tours && o.tours[k]) t[k] = 1; }); return L.fresh({tours:t, runs:o.runs || 0, best:o.best || 0}); }
    const S = Object.assign(L.fresh(null), o);
    S.ref = Object.assign({on:false, debt:0, clean:0, shown:true, cleared:false}, o.ref || {});
    S.badRef = o.badRef || {}; S.tours = o.tours || {};
    if (!isFinite(S.sec)) S.sec = N.start;
    if (!L.num(S.cash)) S.cash = N.cashStart;
    if (!S.purse || typeof S.purse != 'object' || !Array.isArray(S.purse.rows)) S.purse = null;
    if (!L.num(S.redDays)) S.redDays = 0;
    // shop (js/game/shop.js): known ids only, once each; older saves have none
    const ids = a => Array.isArray(a) ? L.SHOP.map(x => x.id).filter(id => a.includes(id)) : [];
    S.owned = ids(o.owned); S.pending = ids(o.pending).filter(id => !S.owned.includes(id)); if (!L.num(S.lensDay)) S.lensDay = 0; if (!S.lensHit || typeof S.lensHit != 'object') S.lensHit = null;
    if (S.phase != 'board' && (!JOBS[S.job] || !S.day)) return L.fresh(S);
    S.checks = L.checksFor(S.day); S.tricks = L.tricksFor(S.day); S.news = S.news || [];
    S.clue = S.clue || L.clues(S.sec);
    if (S.phase == 'work' && !S.queue.length && !S.cur) S.phase = 'morning', S.queue = L.mkQueue(S);
    return S;
  } catch (e) { return null; }
};
L.wipe = () => { try { G.localStorage && G.localStorage.removeItem(KEY); } catch (e) {} };
})(typeof window != 'undefined' ? window : globalThis);
