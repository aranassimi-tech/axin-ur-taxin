// Axin' ur Taxin' UI: sprites from AX.ART with code fallbacks: icons, check icons, logos, signature squiggles, job icons. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;

// ---------- sprites (art.js), with code fallbacks for the rework's new pieces until Mira draws them ----------
const hasArt = () => AX.ART && typeof AX.ART.draw == 'function';
const has = n => !!(AX.ART && AX.ART.SIZES && AX.ART.SIZES[n]);
function sz(n) { if (has(n)) return AX.ART.size(n); return {w:16, h:16}; }
function draw(c, n, x, y, o) { if (hasArt()) { try { AX.ART.draw(c, n, Math.round(x), Math.round(y), o || {}); } catch (e) {} } }
const icoFit = (n, mw, mh) => { const s = sz(n); return ico(n, Math.max(.5, Math.min(mw / (s.w || 1), mh / (s.h || 1)))); };
function ico(n, k, o) {
  const s = o && o.w ? o : sz(n), c = document.createElement('canvas');
  c.width = s.w; c.height = s.h; c.className = 'ic'; c.style.width = s.w * k + 'px'; c.style.height = s.h * k + 'px';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (has(n)) draw(g, n, 0, 0, o || {}); else if (PIX[n]) pix(g, PIX[n]);
  return c;
}
// 10x10 pixel glyphs: fallback check icons (until chk_* exist) and a padlock
const PIX = {
  chk_names:['..####....', '.#....#...', '.#....#...', '..####....', '..........', '.######...', '#......#..', '#......#..', '..........', '..........'],
  chk_sum:['##########', '#........#', '#.##..##.#', '#........#', '#.##..##.#', '#........#', '#.######.#', '#........#', '##########', '..........'],
  chk_signature:['........#.', '.......#.#', '......#.#.', '.##..#.#..', '#..##.#...', '#....#....', '.#..#.#...', '..##...##.', '##########', '..........'],
  chk_dates:['.#....#...', '########..', '#......#..', '########..', '#.#.#..#..', '#......#..', '#.#.#..#..', '#......#..', '########..', '..........'],
  chk_filed:['..####....', '..####....', '...##.....', '.######...', '########..', '..........', '#......#..', '#.####.#..', '########..', '..........'],
  tally:['..........', '#.#.#.#...', '#.#.#.##..', '#.#.##.#..', '#.##.#.#..', '##.#.#.#..', '#.#.#.#...', '#.#.#.#...', '..........', '..........'],
  lock:['...####...', '..#....#..', '..#....#..', '.########.', '.#......#.', '.#..##..#.', '.#..##..#.', '.#......#.', '.########.', '..........'],
};
const PIXC = {chk_names:'#3a5a8a', chk_sum:'#2f6a35', chk_signature:'#5a3a7a', chk_dates:'#9a3a2a', chk_filed:'#8a5a1a', lock:'#2b1d10'};
function pix(g, m) { const n = Object.keys(PIX).find(k => PIX[k] == m); g.canvas.width = 10; g.canvas.height = 10; g.fillStyle = PIXC[n] || '#2b1d10'; m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '#') g.fillRect(x, y, 1, 1); })); }
const chkIco = (c, k) => { const n = 'chk_' + c; const el = ico(n, k, has(n) ? null : {w:10, h:10}); return el; };
// company logos: logo_<id> from Mira when drawn; meanwhile build 7 portraits where they fit, else an initials badge
const TPF = {tuck:'tp_tuck', vance:'tp_2', pip:'tp_3', bloom:'tp_4', rex:'tp_5', gord:'tp_7'};
// generated people (logo 'face:<seed>:<look>'): Mira's AX.FACES, 32x32; until it loads, a plain head in code from the seed
function faceEl(seed, look, px) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; c.className = 'ic logo'; c.style.width = c.style.height = px + 'px';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (AX.FACES && AX.FACES.paint) { try { AX.FACES.paint(g, seed, look, 0, 0); } catch (e) {} return c; }
  const sk = ['#f2c9a8', '#d9a27a', '#a8714a', '#7a4b2e'][seed % 4], hr = ['#2b1d10', '#7a4b22', '#d9a93a', '#a8a49a', '#9a3a2a'][(seed >> 2) % 5];
  g.fillStyle = '#2b1d10'; g.fillRect(8, 5, 16, 20); g.fillRect(4, 25, 24, 7);
  g.fillStyle = sk; g.fillRect(9, 7, 14, 17); g.fillStyle = hr; g.fillRect(9, 6, 14, look == 'f' ? 6 : 3); if (look == 'f') g.fillRect(8, 8, 2, 12), g.fillRect(22, 8, 2, 12);
  g.fillStyle = '#2b1d10'; g.fillRect(12, 14, 2, 2); g.fillRect(18, 14, 2, 2); g.fillRect(14, 20, 4, 1);
  g.fillStyle = ['#3a5a8a', '#2f6a35', '#8a5a1a', '#5a3a7a'][(seed >> 4) % 4]; g.fillRect(5, 26, 22, 6);
  return c;
}
function logoEl(id, px) {
  const fm = /^face:(\d+):(\w)$/.exec(id); if (fm) return faceEl(+fm[1], fm[2], px);
  const n = /^tp_/.test(id) && has(id) ? id : has('logo_' + id) ? 'logo_' + id : TPF[id] && has(TPF[id]) ? TPF[id] : null;
  if (n) { const c = icoFit(n, px, px); c.classList.add('logo'); return c; }
  const co = C().companies.find(x => x.id == id) || {name:id}, h = [...String(id)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);
  const d = $(esc(co.name.replace(/[^A-Za-z ]/g, '').split(' ').filter(w => w && w != 'Ltd' && w != 'Co').slice(0, 2).map(w => w[0]).join('')), 'logo lb');
  d.style.cssText = `width:${px}px;height:${px}px;background:hsl(${h % 360},45%,62%);font-size:${Math.round(px * .42)}px`;
  return d;
}
// signature squiggles: sig_0..5 from Mira when drawn; meanwhile six squiggles drawn in code (48x16)
const SQ = [
  t => [2 + 44 * t, 8 + 5 * Math.sin(t * 14)],
  t => [2 + 42 * t + 4 * Math.cos(t * 30), 8 + 5 * Math.sin(t * 30) * (1 - t * .5)],
  t => [2 + 44 * t, 8 + 6 * Math.sin(t * 6) * Math.cos(t * 21)],
  t => [4 + 40 * t + 3 * Math.sin(t * 40), 12 - 9 * Math.abs(Math.sin(t * 9))],
  t => [2 + 44 * t, 8 + 6 * (2 * Math.abs((t * 6) % 1 - .5) - .5) * (t < .55 ? 1 : -1.4)],
  t => [4 + 40 * t + 5 * Math.sin(t * 22), 8 + 4 * Math.cos(t * 11) + 3 * Math.sin(t * 33)]];
function sigEl(i, k) {
  if (i == null) { const d = $('', 'sigc'); d.style.cssText = `width:${48 * k}px;height:${16 * k}px`; return d; }
  if (has('sig_' + i)) return icoFit('sig_' + i, 48 * k, 16 * k);
  const c = document.createElement('canvas'); c.width = 48; c.height = 16; c.className = 'ic sigc'; c.style.width = 48 * k + 'px'; c.style.height = 16 * k + 'px';
  const g = c.getContext('2d'), f = SQ[i % SQ.length]; g.fillStyle = '#1c2a6a';
  for (let s = 0; s <= 300; s++) { const [x, y] = f(s / 300); g.fillRect(Math.round(x), Math.max(0, Math.min(15, Math.round(y))), 1, 1); }
  return c;
}
const PROF = {auditor:'ledger', stock:'box', expenses:'receipt', customs:'stamp_approve'};
const profIco = (id, px) => has('prof_' + id) ? icoFit('prof_' + id, px, px) : icoFit(PROF[id] || 'letter', px, px);

Object.assign(X, {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco});
})();
