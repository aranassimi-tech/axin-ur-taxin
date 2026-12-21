// Axin' ur Taxin' - face kit for generated taxpayers (Mira, Pixel Artist)
// Mix-and-match 32x32 portraits in the same style as the hand-drawn tp_* busts in art.js.
//
// Interface (window.AX.FACES), load after js/art.js:
//   AX.FACES.draw(p, seed, look)          paint a portrait with a pixel pen p(x, y, color, w, h) at 1x (32x32).
//                                         look: 'm' | 'f' | 'n'. Same integer seed + look = same face, always.
//   AX.FACES.spec(seed, look)             the parts chosen for that seed: {skin, hair, hairStyle, eyes, brows,
//                                         mouth, nose, beard, glasses, ears, hat, top, topColor, age, ...}.
//   AX.FACES.paint(ctx, seed, look, x, y) convenience: builds its own pen on a 2D context and draws at (x, y).
//   AX.FACES.SIZE = 32; AX.FACES.PARTS lists every option per slot (for tests).
// Never throws: a bad seed/look still draws someone.
(function () {
  const AX = window.AX = window.AX || {};
  const ART = AX.ART || {};
  const C = Object.assign({
    O: '#3b2418', P0: '#fffaf0', P1: '#f7f0dc', P2: '#e3d7b8', brass: '#e0b850', brass2: '#fff3b0',
    grey: '#a8a49a', grey2: '#77736a', mouth: '#7a2e2a', blush: '#f08a7a', R0: '#ec6a5a', R1: '#d2463c', R2: '#99302b',
    U0: '#7aa6d8', U1: '#3c6fb0', U2: '#2f4a7a', G0: '#8fcf6a', N1: '#3f8f4a', S1: '#f6d84a',
  }, ART.PAL || {});
  const shade = ART.shade || ((hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f))); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); });
  const mix = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); const ch = s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t); return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1); };

  // ---------- seeded random ----------
  function rng(seed) {
    let a = Math.imul((seed | 0) ^ 0x5bd1e995, 0x9e3779b1) ^ 0x2545f491;
    a = Math.imul(a ^ (a >>> 15), 0x85ebca6b); a ^= a >>> 13;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const LI = { m: 1, f: 2, n: 3 };
  // list: [[value, weight m, weight f, weight n], ...]
  function pick(r, list, look) {
    const i = LI[look] || 3; let tot = 0; for (const it of list) tot += it[i];
    let x = r() * tot; for (const it of list) { x -= it[i]; if (x < 0) return it[0]; } return list[0][0];
  }
  const one = (r, arr) => arr[Math.floor(r() * arr.length)];

  // ---------- parts ----------
  const SKINS = ['#f8dcc6', '#f2c9a8', '#ecb88e', '#dca070', '#c98a5e', '#b07850', '#8e5a3a', '#6e4630', '#563424'];
  const HAIRS = { // colour, highlight
    black: ['#1e1a20', '#3e3846'], darkbrown: ['#3e2618', '#62402a'], brown: ['#6e4428', '#94643e'], chestnut: ['#8a4a26', '#b06a3a'],
    auburn: ['#a03a26', '#c85a3a'], ginger: ['#d0702e', '#eea050'], blonde: ['#dcb460', '#f4d890'], platinum: ['#eee0b8', '#fff6dc'],
    grey: ['#a8a49a', '#cfcbc2'], white: ['#eeeae4', '#ffffff'], blue: ['#4a7ad8', '#7aa6f0'], pink: ['#e07a9a', '#f6a8c0'], purple: ['#7a4ab0', '#a07ad0'],
  };
  const STYLES = [ // [style, m, f, n]
    ['bald', 7, 0.6, 2], ['receding', 6, 0.4, 1.5], ['crop', 8, 2, 5], ['short', 9, 3, 6], ['sidepart', 8, 3, 5], ['quiff', 5, 2, 4],
    ['spiky', 3, 1, 4], ['curls', 5, 6, 6], ['afro', 4, 4, 4], ['long', 1.5, 9, 4], ['bob', 0.5, 7, 4], ['bun', 0.8, 6, 3],
    ['spacebuns', 0.2, 3, 3], ['ponytail', 1, 7, 3], ['braids', 0.8, 5, 3], ['locs', 2, 3, 3], ['hijab', 0, 5, 1.5], ['cap', 4, 1.5, 3],
  ];
  const BANGS = { bob: 1, crop: 0 };
  const EARS_HIDDEN = { long: 1, bob: 1, braids: 1, locs: 1, hijab: 1 };
  const HATTABLE = { bald: 1, receding: 1, crop: 1, short: 1, sidepart: 1, curls: 1, long: 1, bob: 1, ponytail: 1, braids: 1, locs: 1 };
  const HATS = [['beanie', 3, 3, 3], ['flatcap', 3, 1, 2], ['beret', 1, 3, 2], ['bucket', 2, 2, 3], ['fedora', 2, 1, 2]];
  const EYES = [['dot', 6, 6, 6], ['tired', 2, 2, 2], ['happy', 2, 2, 2], ['wide', 2, 2, 2], ['narrow', 2, 1, 2], ['side', 1.5, 1.5, 1.5], ['lashes', 0.3, 4, 1.5]];
  const BROWS = [['flat', 5, 4, 4], ['up', 2, 3, 2], ['angry', 2, 1, 2], ['worried', 2, 2, 2], ['raised', 2, 2, 2], ['thick', 3, 1, 2]];
  const MOUTHS = [['flat', 3, 3, 3], ['smile', 4, 4, 4], ['grin', 2, 2, 2], ['frown', 2, 2, 2], ['open', 1, 1, 1], ['smirk', 3, 3, 3], ['small', 2, 3, 2], ['wavy', 1.5, 1.5, 1.5], ['teeth', 1, 1, 1], ['o', 1, 1, 1]];
  const NOSES = [['button', 4, 4, 4], ['long', 2, 1, 2], ['wide', 2, 2, 2], ['pointy', 2, 2, 2], ['small', 1, 3, 2], ['red', 1, 0.5, 1], ['hook', 1.5, 1, 1.5]];
  const BEARDS = [['none', 10, 1, 8], ['stubble', 3, 0, 1], ['moustache', 3, 0, 1], ['handlebar', 1.5, 0, 0.5], ['walrus', 1.2, 0, 0.3], ['goatee', 2, 0, 1], ['full', 3, 0, 1], ['chinstrap', 1.5, 0, 0.5]];
  const GLASSES = [['none', 24, 24, 24], ['round', 2, 2, 2], ['square', 2, 2, 2], ['halfmoon', 1, 1, 1], ['cateye', 0.3, 2, 1], ['shades', 1.2, 1.2, 1.2], ['tiny', 1, 1, 1], ['thick', 1.5, 1.5, 1.5]];
  const EARRINGS = [['none', 12, 5, 7], ['stud', 2, 3, 3], ['hoop', 0.5, 3, 2], ['drop', 0, 2, 1]];
  const TOPS = [['tee', 3, 3, 3], ['vneck', 2, 2, 2], ['shirttie', 4, 1.5, 2], ['polo', 3, 2, 2], ['turtleneck', 2, 2, 2], ['hoodie', 2, 2, 3],
    ['cardigan', 1.5, 3, 2], ['blazer', 3, 2.5, 2], ['sweater', 2, 2, 2], ['dungarees', 1.5, 1.5, 2], ['scarf', 1.5, 2, 2], ['waistcoat', 2, 1, 1.5],
    ['breton', 1.5, 2, 2], ['hivis', 1.2, 0.5, 1], ['bowtie', 1.5, 0.5, 1.5], ['blouse', 0, 3, 1], ['scrubs', 1, 1.5, 1], ['apron', 1, 1, 1]];
  const TOP_COLS = ['#6e4a34', '#5e6a3c', '#2f7a7a', '#3c6fb0', '#2f4a7a', '#8a5ab0', '#b0409a', '#d2463c', '#99302b', '#c8643c', '#e8b44a', '#7aa070', '#3f8f4a', '#2b2a3a', '#77736a', '#e8e4d8', '#e87a9a', '#4a5a8a', '#a8742e', '#5a8ac0'];
  const SCARF_COLS = ['#d2463c', '#3c6fb0', '#2f7a7a', '#8a5ab0', '#e8b44a', '#3f8f4a', '#e87a9a', '#2b2a3a', '#c8643c', '#f2ead8', '#7a4a8a'];
  const TIE_COLS = ['#d2463c', '#3c6fb0', '#2f4a7a', '#3f8f4a', '#8a5ab0', '#e8b44a', '#99302b', '#2b2a3a'];
  const FRAME_COLS = [C.O, '#2b2a3a', C.U2, '#8a3040', '#7a4a2a', '#b0409a', '#2f7a7a', C.brass];
  const LENS_COLS = ['#7ac0e8', '#2b2a3a', '#e8a040', '#d06a9a', '#6a8a50'];
  const LIPS = ['#b04a5a', '#c83a4a', '#8a3040', '#d06a7a', '#a0405a'];
  const EXTRAS = [['none', 10, 10, 10], ['pencil', 1, 1, 1], ['pearls', 0, 1.5, 0.5], ['lanyard', 1, 1, 1], ['pin', 1, 1, 1.5], ['mole', 1, 1, 1], ['freckles', 1.5, 1.5, 1.5]];
  const PARTS = { skins: SKINS, hairColours: Object.keys(HAIRS), hairStyles: STYLES.map(s => s[0]), hats: HATS.map(s => s[0]), eyes: EYES.map(s => s[0]),
    brows: BROWS.map(s => s[0]), mouths: MOUTHS.map(s => s[0]), noses: NOSES.map(s => s[0]), beards: BEARDS.map(s => s[0]), glasses: GLASSES.map(s => s[0]),
    earrings: EARRINGS.map(s => s[0]), tops: TOPS.map(s => s[0]), extras: EXTRAS.map(s => s[0]) };

  function spec(seed, look) {
    look = LI[look] ? look : 'n';
    const r = rng(seed);
    const age = pick(r, [['young', 3, 3, 3], ['mid', 4, 4, 4], ['old', 3, 3, 3]], look);
    const skin = one(r, SKINS);
    let hairStyle = pick(r, STYLES, look);
    if (age === 'old' && hairStyle === 'spacebuns') hairStyle = 'bun';
    if (age === 'young' && (hairStyle === 'bald' || hairStyle === 'receding') && r() < .6) hairStyle = 'crop';
    let hair;
    if (age === 'old') hair = r() < .65 ? one(r, ['grey', 'white', 'grey', 'white', 'platinum']) : one(r, ['black', 'darkbrown', 'brown', 'auburn']);
    else if (r() < .07) hair = one(r, ['blue', 'pink', 'purple']);
    else hair = pick(r, [['black', 5, 5, 5], ['darkbrown', 5, 5, 5], ['brown', 4, 4, 4], ['chestnut', 2, 2, 2], ['auburn', 1.5, 1.5, 1.5], ['ginger', 1.5, 1.5, 1.5], ['blonde', 2.5, 2.5, 2.5], ['platinum', 0.6, 0.6, 0.6]], look);
    // keep hair readable against skin: a mid-brown on a mid-brown face goes darker
    const lum = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
    if (Math.abs(lum(HAIRS[hair][0]) - lum(skin)) < 28) hair = lum(skin) > 120 ? 'darkbrown' : 'black';
    const hat = HATTABLE[hairStyle] && r() < .16 ? pick(r, HATS, look) : 'none';
    let eyes = pick(r, EYES, look), brows = pick(r, BROWS, look);
    if ((BANGS[hairStyle] || hat !== 'none' || hairStyle === 'cap') && (brows === 'raised' || brows === 'up')) brows = 'flat';
    const nose = pick(r, NOSES, look);
    let beard = pick(r, BEARDS, look);
    if (age === 'young' && (beard === 'walrus' || beard === 'handlebar')) beard = 'stubble';
    let mouth = pick(r, MOUTHS, look);
    if ((beard === 'walrus') && (mouth === 'o' || mouth === 'teeth')) mouth = 'flat';
    let glasses = pick(r, GLASSES, look);
    if (age === 'old' && glasses === 'none' && r() < .22) glasses = one(r, ['round', 'halfmoon', 'square', 'thick']);
    if (glasses === 'shades') eyes = 'dot';
    const ears = EARS_HIDDEN[hairStyle] ? 'none' : pick(r, EARRINGS, look);
    const top = pick(r, TOPS, look);
    let topColor = one(r, TOP_COLS);
    const accent = one(r, SCARF_COLS), tie = one(r, TIE_COLS);
    const frame = one(r, FRAME_COLS), lens = one(r, LENS_COLS);
    const lips = look === 'f' && r() < .5 ? one(r, LIPS) : look === 'n' && r() < .2 ? one(r, LIPS) : null;
    const extra = pick(r, EXTRAS, look);
    const blush = r() < .4, wrinkles = age === 'old';
    const hatColor = one(r, SCARF_COLS.concat(['#8a7650', '#6a5838', '#4a5430']));
    const scarf = hairStyle === 'hijab' ? one(r, SCARF_COLS) : null;
    if (hairStyle === 'hijab' && scarf === topColor) topColor = shade(topColor, .7);
    const bobble = r() < .5;
    return { seed: seed | 0, look, age, skin, hair, hairStyle, hat, hatColor, bobble, eyes, brows, nose, mouth, beard, glasses, frame, lens, ears,
      top, topColor, accent, tie, lips, extra, blush, wrinkles, scarf };
  }

  // ---------- painters ----------
  // mask painter: fill where f is true, outline (C.O) on pixels touching the outside
  function mask(p, f, fill, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!f(x, y)) continue;
      const edge = !f(x - 1, y) || !f(x + 1, y) || !f(x, y - 1) || !f(x, y + 1);
      p(x, y, edge ? C.O : (typeof fill === 'function' ? fill(x, y) : fill));
    }
  }
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) <= 1;

  // the bust from art.js (copied: it is private there), with extra eyes / brows / mouths / noses
  function bust(p, o) {
    const p0 = p, sk = o.skin, sk2 = shade(sk, .84), hc = o.brow || C.O;
    p(2, 25, C.O, 28, 7); p(4, 24, C.O, 24, 1);
    p(3, 26, o.top, 26, 6); p(5, 25, o.top, 22, 1); p(3, 31, shade(o.top, .78), 26, 1);
    p(12, 21, C.O, 8, 5); p(13, 21, sk2, 6, 4);
    if (!o.noV) { p(13, 25, sk2, 6, 1); p(14, 26, sk2, 4, 1); p(15, 27, sk2, 2, 1); }
    p(6, 12, C.O, 3, 6); p(7, 13, sk, 1, 4); p(23, 12, C.O, 3, 6); p(24, 13, sk, 1, 4);
    p(9, 5, C.O, 14, 18); p(8, 7, C.O, 16, 14);
    p(10, 6, sk, 12, 16); p(9, 8, sk, 14, 12);
    p(10, 21, sk2, 12, 1); p(9, 19, sk2, 1, 1); p(22, 19, sk2, 1, 1);
    const e = o.eyes || 'dot', W = '#fff', EO = o.eyeC || C.O;
    { const P = p; p = (x, y, c, w, h) => P(x, y, c === C.O ? EO : c, w, h); }
    if (e === 'dot') { p(12, 13, C.O, 2, 2); p(18, 13, C.O, 2, 2); p(12, 13, W); p(18, 13, W); }
    else if (e === 'tired') { p(12, 14, C.O, 2, 1); p(18, 14, C.O, 2, 1); p(12, 13, sk2, 2, 1); p(18, 13, sk2, 2, 1); p(12, 15, shade(sk, .76), 2, 1); p(18, 15, shade(sk, .76), 2, 1); }
    else if (e === 'happy') { p(12, 13, C.O, 2, 1); p(11, 14, C.O); p(14, 14, C.O); p(18, 13, C.O, 2, 1); p(17, 14, C.O); p(20, 14, C.O); }
    else if (e === 'wide') { p(11, 12, C.O, 4, 4); p(17, 12, C.O, 4, 4); p(12, 13, W, 2, 2); p(18, 13, W, 2, 2); p(13, 14, C.O); p(19, 14, C.O); }
    else if (e === 'narrow') { p(11, 14, C.O, 3, 1); p(18, 14, C.O, 3, 1); }
    else if (e === 'side') { p(12, 13, W, 2, 2); p(18, 13, W, 2, 2); p(13, 13, C.O, 1, 2); p(19, 13, C.O, 1, 2); p(12, 15, sk2, 2, 1); p(18, 15, sk2, 2, 1); }
    else if (e === 'lashes') { p(12, 13, C.O, 2, 2); p(18, 13, C.O, 2, 2); p(12, 13, W); p(18, 13, W); p(11, 12, C.O); p(20, 12, C.O); p(11, 13, C.O); p(20, 13, C.O); }
    p = p0;
    const b = o.brows || 'flat';
    if (b === 'flat') { p(11, 11, hc, 4, 1); p(17, 11, hc, 4, 1); }
    else if (b === 'up') { p(11, 10, hc, 4, 1); p(17, 10, hc, 4, 1); }
    else if (b === 'angry') { p(11, 10, hc, 2, 1); p(13, 11, hc, 2, 1); p(17, 11, hc, 2, 1); p(19, 10, hc, 2, 1); }
    else if (b === 'worried') { p(11, 11, hc, 2, 1); p(13, 10, hc, 2, 1); p(17, 10, hc, 2, 1); p(19, 11, hc, 2, 1); }
    else if (b === 'raised') { p(11, 11, hc, 4, 1); p(17, 9, hc, 3, 1); p(20, 10, hc); }
    else if (b === 'thick') { p(11, 10, hc, 4, 2); p(17, 10, hc, 4, 2); }
    // nose
    const n = o.nose || 'button';
    if (n === 'button') { p(15, 14, sk2, 2, 3); p(14, 17, sk2, 4, 1); }
    else if (n === 'long') { p(15, 14, sk2, 2, 4); p(14, 18, sk2, 4, 1); p(15, 18, shade(sk, .7), 2, 1); }
    else if (n === 'wide') { p(15, 14, sk2, 2, 2); p(14, 16, sk2, 4, 1); p(13, 17, sk2, 6, 1); p(13, 17, shade(sk, .72)); p(18, 17, shade(sk, .72)); }
    else if (n === 'pointy') { p(15, 14, sk2, 1, 2); p(16, 15, sk2, 1, 2); p(17, 17, sk2, 1, 1); p(14, 17, sk2, 3, 1); }
    else if (n === 'small') { p(15, 15, sk2, 2, 2); }
    else if (n === 'red') { p(15, 14, sk2, 2, 2); p(14, 16, C.O, 4, 2); p(15, 16, '#e8908a', 2, 1); p(15, 17, '#d06a64', 2, 1); }
    else if (n === 'hook') { p(15, 13, sk2, 1, 3); p(16, 15, sk2, 1, 2); p(14, 17, sk2, 4, 1); p(16, 17, shade(sk, .7), 1, 1); }
    // mouth
    const m = o.mouth || 'flat', mc = o.lips || C.mouth, my = o.my || 19;
    if (m === 'flat') p(14, my, mc, 4, 1);
    else if (m === 'smile') { p(13, my - 1, mc); p(14, my, mc, 4, 1); p(18, my - 1, mc); }
    else if (m === 'grin') { p(13, my - 1, mc, 6, 2); p(14, my - 1, W, 4, 1); p(14, my + 1, mc, 4, 1); }
    else if (m === 'frown') { p(13, my + 1, mc); p(14, my, mc, 4, 1); p(18, my + 1, mc); }
    else if (m === 'open') { p(14, my - 1, mc, 4, 3); p(13, my, mc, 1, 1); p(18, my, mc, 1, 1); p(15, my + 1, C.R1, 2, 1); }
    else if (m === 'smirk') { p(14, my, mc, 3, 1); p(17, my - 1, mc); }
    else if (m === 'small') p(15, my, mc, 2, 1);
    else if (m === 'wavy') { p(13, my, mc); p(14, my - 1, mc); p(15, my, mc, 2, 1); p(17, my - 1, mc); p(18, my, mc); }
    else if (m === 'teeth') { p(13, my, mc, 6, 1); p(13, my - 1, mc); p(18, my - 1, mc); p(15, my + 1, W, 2, 1); p(15, my + 2, C.O, 2, 1); }
    else if (m === 'o') { p(15, my - 1, mc, 2, 3); p(14, my, mc); p(17, my, mc); p(15, my, C.R2, 2, 1); }
    if (o.blush) { p(10, 16, C.blush, 2, 1); p(20, 16, C.blush, 2, 1); }
  }

  // ---------- hair (back layer: before the bust) ----------
  function hairBack(p, s, h, hl, hd) {
    const st = s.hairStyle;
    if (st === 'afro') {
      mask(p, ell(15.5, 10.5, 12, 10.5), (x, y) => ((x * 3 + y * 5) % 7 === 0 ? hl : ((x + y * 2) % 5 === 0 ? hd : h)), 2, 0, 29, 22);
    } else if (st === 'long' || st === 'braids') {
      p(6, 5, C.O, 20, 21); p(7, 6, st === 'braids' ? hd : h, 18, 19);
    } else if (st === 'locs') {
      p(5, 5, C.O, 22, 21); p(6, 6, h, 20, 19);
      for (let x = 7; x < 26; x += 2) p(x, 8, hd, 1, 17);
    } else if (st === 'bob') {
      p(6, 5, C.O, 20, 17); p(7, 6, h, 18, 15);
    } else if (st === 'bun') {
      p(12, 0, C.O, 8, 5); p(13, 1, h, 6, 3); p(14, 1, hl, 2, 1); p(15, 2, hd, 1, 1);
    } else if (st === 'spacebuns') {
      mask(p, ell(9, 4, 3.6, 3.6), (x, y) => (x + y) % 4 === 0 ? hd : h, 4, 0, 14, 9);
      mask(p, ell(22, 4, 3.6, 3.6), (x, y) => (x + y) % 4 === 0 ? hd : h, 17, 0, 27, 9);
      p(8, 2, hl); p(21, 2, hl);
    } else if (st === 'ponytail') {
      p(22, 6, C.O, 6, 15); p(23, 7, h, 4, 13); p(24, 8, hl, 1, 9); p(25, 18, hd, 1, 2);
    } else if (st === 'hijab') {
      // drape behind the shoulders so the scarf reads as one piece
      const c = s.scarf; p(3, 22, C.O, 26, 6); p(4, 23, shade(c, .8), 24, 4);
    }
  }

  // ---------- hair (front layer: after the bust) ----------
  function hairFront(p, s, h, hl, hd) {
    const st = s.hairStyle, sk = s.skin;
    const cap = (top) => { p(10, top, C.O, 12, 1); p(9, top + 1, C.O, 14, 7 - top); p(10, top + 1, h, 12, 6 - top); p(9, 6, h, 1, 4); p(22, 6, h, 1, 4); };
    if (st === 'bald') {
      const sh = mix(sk, '#ffffff', .35); p(12, 6, sh, 4, 1); p(11, 7, sh, 1, 1);
    } else if (st === 'receding') {
      const sh = mix(sk, '#ffffff', .35); p(12, 6, sh, 3, 1); p(11, 7, sh, 1, 1);
      p(6, 8, C.O, 4, 7); p(7, 9, h, 3, 5); p(6, 9, h, 1, 2); p(22, 8, C.O, 4, 7); p(22, 9, h, 3, 5); p(25, 9, h, 1, 2);
      p(7, 13, hd, 2, 1); p(23, 13, hd, 2, 1);
      p(15, 5, C.O, 3, 2); p(16, 6, h, 1, 1); // the brave last tuft
    } else if (st === 'crop') {
      p(10, 4, C.O, 12, 1); p(9, 5, C.O, 14, 3); p(10, 5, h, 12, 2); p(9, 7, h, 1, 3); p(22, 7, h, 1, 3);
      for (let x = 10; x < 22; x += 2) p(x + ((x >> 1) & 1), 5, hl);
    } else if (st === 'short') {
      cap(2); p(12, 3, hl, 6, 1);
    } else if (st === 'sidepart') {
      p(10, 1, C.O, 12, 1); p(9, 2, C.O, 14, 7); p(10, 2, h, 12, 5); p(14, 7, h, 8, 1); p(9, 6, h, 1, 4); p(22, 6, h, 1, 5);
      p(13, 2, hd, 1, 4); p(15, 3, hl, 5, 1); p(18, 6, hd, 3, 1);
    } else if (st === 'quiff') {
      cap(3); p(11, 0, C.O, 10, 4); p(12, 1, h, 8, 3); p(10, 2, C.O, 1, 2); p(21, 1, C.O, 1, 3); p(13, 1, hl, 5, 1); p(12, 4, h, 9, 1); p(16, 3, hd, 3, 1);
    } else if (st === 'spiky') {
      cap(3);
      [10, 13, 16, 19].forEach((x, k) => { const t = k & 1 ? 1 : 0; p(x, t + 1, C.O, 3, 3 - t); p(x + 1, t, C.O, 1, 1); p(x + 1, t + 1, h, 1, 3 - t); });
      p(10, 4, h, 12, 1); p(12, 4, hl, 2, 1); p(18, 4, hl, 2, 1);
    } else if (st === 'curls') {
      const f = (x, y) => (ell(10, 5.5, 3.2, 3.2)(x, y) || ell(15.5, 4, 3.4, 3.2)(x, y) || ell(21, 5.5, 3.2, 3.2)(x, y) || ell(8, 9, 2.6, 3)(x, y) || ell(23, 9, 2.6, 3)(x, y) || (x >= 9 && x <= 22 && y >= 4 && y <= 7));
      mask(p, f, (x, y) => ((x * 2 + y * 3) % 5 === 0 ? hd : h), 4, 0, 27, 13);
      [[9, 4], [14, 2], [20, 4], [7, 8], [23, 8]].forEach(([x, y]) => p(x, y, hl));
      [[11, 6], [17, 5], [21, 7]].forEach(([x, y]) => { p(x, y, hd); p(x + 1, y + 1, hd); });
    } else if (st === 'afro') {
      p(9, 5, h, 14, 2); p(9, 7, h, 1, 2); p(22, 7, h, 1, 2); p(10, 7, C.O, 12, 1); p(12, 5, hl); p(17, 6, hl); p(20, 5, hd);
    } else if (st === 'long' || st === 'locs') {
      cap(2);
      p(6, 6, C.O, 4, 18); p(7, 7, h, 3, 16); p(22, 6, C.O, 4, 18); p(22, 7, h, 3, 16);
      p(15, 3, hd, 1, 4); p(11, 3, hl, 3, 1); p(17, 3, hl, 3, 1);
      if (st === 'locs') { for (let y = 8; y < 23; y += 3) { p(8, y, hd); p(23, y + 1, hd); } p(7, 23, hl, 3, 1); p(22, 23, hl, 3, 1); }
      else { p(8, 9, hl, 1, 8); p(23, 9, hd, 1, 10); }
    } else if (st === 'bob') {
      p(9, 3, C.O, 14, 7); p(10, 4, h, 12, 5); p(10, 3, C.O, 12, 1);
      p(6, 6, C.O, 4, 15); p(7, 7, h, 3, 13); p(22, 6, C.O, 4, 15); p(22, 7, h, 3, 13);
      p(5, 19, C.O, 2, 2); p(25, 19, C.O, 2, 2); p(6, 19, h, 1, 1); p(25, 19, h, 1, 1);
      p(11, 4, hl, 6, 1); p(12, 8, hd, 1, 1); p(16, 8, hd, 1, 1); p(20, 8, hd, 1, 1);
    } else if (st === 'bun' || st === 'spacebuns' || st === 'ponytail') {
      p(8, 4, C.O, 16, 5); p(9, 5, h, 14, 4); p(7, 7, C.O, 3, 6); p(8, 8, h, 2, 4); p(22, 7, C.O, 3, 6); p(22, 8, h, 2, 4);
      p(11, 6, hl, 4, 1); p(17, 7, hd, 4, 1);
      if (st === 'ponytail') { p(21, 6, C.R1, 2, 2); }
    } else if (st === 'braids') {
      cap(2); p(15, 3, hd, 1, 4); p(11, 3, hl, 3, 1); p(17, 3, hl, 3, 1);
      p(7, 6, C.O, 3, 8); p(8, 7, h, 2, 6); p(22, 6, C.O, 3, 8); p(22, 7, h, 2, 6);
      [7, 22].forEach(x => {
        p(x, 13, C.O, 4, 17);
        p(x + 1, 14, h, 2, 14);
        for (let y = 14; y < 28; y++) p(x + 1 + ((y >> 1) & 1), y, (y & 1) ? hd : mix(h, hd, .4));
        p(x + 1, 14, hl, 1, 1); p(x, 28, s.accent, 4, 1);
      });
    } else if (st === 'cap') {
      p(9, 6, C.O, 14, 2); p(9, 7, h, 1, 4); p(22, 7, h, 1, 4); p(7, 10, C.O, 2, 4); p(23, 10, C.O, 2, 4); p(8, 11, h, 1, 2); p(23, 11, h, 1, 2);
      const c = s.hatColor, c2 = shade(c, .78);
      p(9, 1, C.O, 14, 8); p(8, 3, C.O, 16, 6); p(10, 2, c, 12, 6); p(9, 4, c, 14, 4); p(11, 2, mix(c, '#ffffff', .2), 6, 1);
      p(15, 0, C.O, 2, 2); p(15, 2, c2, 2, 1); p(13, 4, c2, 1, 4); p(18, 4, c2, 1, 4);
      p(13, 5, C.P0, 6, 2); p(14, 5, s.accent, 2, 1); // patch
      p(7, 8, C.O, 18, 3); p(8, 9, c2, 16, 1); p(9, 8, c, 14, 1);
    } else if (st === 'hijab') {
      const c = s.scarf, c2 = shade(c, .8), c0 = mix(c, '#ffffff', .2);
      const face = ell(15.5, 14.6, 6.6, 8.2);
      const outer = (x, y) => (ell(15.5, 13, 10.6, 11.2)(x, y) || (y >= 20 && y <= 27 && x >= 6 && x <= 25)) && !face(x, y);
      mask(p, outer, (x, y) => (x === 7 || x === 24 || (y > 21 && (x === 11 || x === 20)) ? c2 : (y < 6 && x > 10 && x < 18 ? c0 : c)), 3, 0, 28, 28);
      p(10, 24, c2, 12, 1); p(19, 22, C.O, 3, 3); p(20, 23, C.brass, 1, 1);
    }
  }

  function hat(p, s) {
    const c = s.hatColor, c2 = shade(c, .78), c0 = mix(c, '#ffffff', .18);
    if (s.hat === 'beanie') {
      p(8, 2, C.O, 16, 9); p(9, 3, c, 14, 6); p(9, 3, c0, 14, 1); p(7, 8, C.O, 18, 3); p(8, 9, c2, 16, 1);
      for (let x = 10; x < 23; x += 3) p(x, 4, c2, 1, 4);
      if (s.bobble) { p(13, 0, C.O, 6, 4); p(14, 0, s.accent, 4, 3); p(14, 0, mix(s.accent, '#ffffff', .3), 2, 1); }
    } else if (s.hat === 'flatcap') {
      p(8, 2, C.O, 16, 8); p(9, 3, c, 14, 6); p(9, 3, c0, 14, 1);
      p(6, 8, C.O, 20, 3); p(7, 9, c2, 18, 1); p(16, 4, c2, 1, 4); p(11, 5, c2); p(20, 6, c2); p(13, 7, c2);
    } else if (s.hat === 'beret') {
      mask(p, ell(14, 5, 9.6, 3.8), (x, y) => y < 4 ? c0 : c, 3, 0, 25, 10);
      p(14, 0, C.O, 1, 2); p(10, 8, c2, 10, 1);
    } else if (s.hat === 'bucket') {
      p(10, 1, C.O, 12, 1); p(9, 2, C.O, 14, 6); p(10, 2, c, 12, 5); p(10, 2, c0, 12, 1); p(10, 6, c2, 12, 1);
      p(6, 7, C.O, 20, 1); p(5, 8, C.O, 22, 3); p(6, 8, c, 20, 2); p(6, 9, c2, 20, 1);
    } else if (s.hat === 'fedora') {
      p(10, 0, C.O, 12, 8); p(11, 1, c, 10, 6); p(11, 1, c0, 10, 1); p(15, 1, c2, 2, 2);
      p(11, 5, s.accent, 10, 2); p(11, 6, shade(s.accent, .7), 10, 1);
      p(5, 7, C.O, 22, 3); p(6, 8, c, 20, 1); p(4, 8, C.O, 1, 2); p(27, 8, C.O, 1, 2);
    }
  }

  function beard(p, s, h, hl, hd) {
    const b = s.beard, sk = s.skin;
    const dark = mix(sk, h, .55);
    if (b === 'stubble') {
      const sc = mix(sk, h, .45);
      for (let y = 17; y <= 21; y++) for (let x = 9; x <= 22; x++) if ((x * 3 + y * 2) % 4 === 0 && !(y >= 18 && y <= 20 && x >= 13 && x <= 18)) p(x, y, sc);
    } else if (b === 'moustache') {
      p(13, 18, C.O, 6, 1); p(12, 17, C.O, 8, 1); p(13, 17, h, 6, 1); p(14, 17, hl, 1, 1);
    } else if (b === 'handlebar') {
      p(12, 17, C.O, 8, 2); p(13, 17, h, 6, 1); p(11, 16, C.O, 1, 2); p(20, 16, C.O, 1, 2); p(10, 15, C.O); p(21, 15, C.O);
    } else if (b === 'walrus') {
      p(11, 17, C.O, 10, 3); p(12, 17, h, 8, 2); p(15, 17, hd, 2, 1); p(10, 18, C.O, 1, 2); p(21, 18, C.O, 1, 2); p(11, 19, h); p(20, 19, h);
    } else if (b === 'goatee') {
      p(13, 17, C.O, 6, 1); p(14, 17, h, 4, 1);
      p(13, 20, C.O, 6, 3); p(14, 20, h, 4, 2); p(15, 22, h, 2, 1); p(14, 20, hl, 1, 1);
    } else if (b === 'full') {
      p(8, 15, C.O, 16, 9); p(9, 16, h, 14, 7); p(9, 13, h, 1, 3); p(22, 13, h, 1, 3); p(11, 22, hd, 10, 1);
      p(13, 17, sk, 6, 1); p(14, 18, s.lips || C.mouth, 4, 1); p(10, 19, hd); p(20, 20, hd); p(15, 21, hd); p(12, 17, hl);
    } else if (b === 'chinstrap') {
      p(9, 15, h, 1, 5); p(22, 15, h, 1, 5); p(10, 19, h, 1, 2); p(21, 19, h, 1, 2); p(11, 21, h, 10, 1); p(10, 20, hd); p(21, 20, hd);
    }
  }

  function glasses(p, s) {
    const g = s.glasses, c = s.frame;
    if (g === 'round') {
      [11, 17].forEach(x => { p(x, 12, c, 4, 1); p(x, 15, c, 4, 1); p(x - 1, 13, c, 1, 2); p(x + 4, 13, c, 1, 2); }); p(15, 13, c, 2, 1);
    } else if (g === 'square') {
      [10, 17].forEach(x => { p(x, 12, c, 5, 1); p(x, 15, c, 5, 1); p(x, 13, c, 1, 2); p(x + 4, 13, c, 1, 2); }); p(15, 13, c, 2, 1);
      p(9, 13, c); p(22, 13, c);
    } else if (g === 'thick') {
      [10, 17].forEach(x => { p(x, 11, c, 5, 2); p(x, 15, c, 5, 1); p(x, 13, c, 1, 2); p(x + 4, 13, c, 1, 2); }); p(15, 12, c, 2, 2);
      p(9, 12, c); p(22, 12, c);
    } else if (g === 'halfmoon') {
      [11, 17].forEach(x => { p(x, 14, c, 4, 1); p(x, 15, c, 1, 1); p(x + 3, 15, c, 1, 1); p(x + 1, 16, c, 2, 1); }); p(15, 14, c, 2, 1);
    } else if (g === 'cateye') {
      [11, 17].forEach(x => { p(x, 12, c, 4, 1); p(x, 15, c, 4, 1); p(x - 1, 13, c, 1, 2); p(x + 4, 13, c, 1, 2); }); p(15, 13, c, 2, 1);
      p(9, 11, c, 2, 1); p(9, 12, c); p(21, 11, c, 2, 1); p(22, 12, c);
    } else if (g === 'shades') {
      const l = s.lens, l0 = mix(l, '#ffffff', .55);
      p(10, 12, C.O, 12, 4); p(11, 13, l, 4, 2); p(17, 13, l, 4, 2); p(11, 13, l0, 2, 1); p(17, 13, l0, 2, 1); p(15, 13, C.O, 2, 1);
    } else if (g === 'tiny') {
      [12, 18].forEach(x => { p(x - 1, 12, c, 4, 1); p(x - 1, 15, c, 4, 1); }); p(15, 13, c, 2, 1);
    }
  }

  function earrings(p, s) {
    const e = s.ears, gold = s.seed & 1 ? C.brass : '#d8d8e0';
    if (e === 'stud') { p(7, 17, gold); p(24, 17, gold); }
    else if (e === 'hoop') { [6, 23].forEach(x => { p(x, 18, gold); p(x + 2, 18, gold); p(x + 1, 20, gold); p(x, 19, gold); p(x + 2, 19, gold); }); }
    else if (e === 'drop') { [7, 24].forEach(x => { p(x, 18, gold); p(x, 19, gold); p(x - 1, 20, C.O, 3, 2); p(x, 20, s.accent, 1, 1); }); }
  }

  function wrinkles(p, s) {
    const w = shade(s.skin, .74);
    p(10, 15, w); p(21, 15, w); p(12, 18, w); p(19, 18, w); p(13, 8, w, 6, 1);
  }

  // clothing details on top of the bust's plain top
  function top(p, s) {
    const t = s.top, c = s.topColor, c2 = shade(c, .75), c0 = mix(c, '#ffffff', .25), sk2 = shade(s.skin, .84);
    if (t === 'tee') { p(12, 24, c2, 8, 1); p(11, 25, c2, 1, 1); p(20, 25, c2, 1, 1); }
    else if (t === 'vneck') { p(12, 25, c2, 1, 1); p(19, 25, c2, 1, 1); p(13, 26, c2, 1, 1); p(18, 26, c2, 1, 1); p(14, 27, c2, 1, 1); p(17, 27, c2, 1, 1); }
    else if (t === 'shirttie') {
      const sh = c === '#e8e4d8' ? C.P0 : '#e8e4d8';
      p(11, 24, C.O, 10, 3); p(12, 24, sh, 8, 2); p(11, 26, sh, 3, 1); p(18, 26, sh, 3, 1);
      p(15, 25, C.O, 2, 1); p(14, 26, C.O, 4, 6); p(15, 26, s.tie, 2, 6); p(15, 26, shade(s.tie, 1.2), 1, 1);
      p(8, 26, c2, 1, 6); p(23, 26, c2, 1, 6);
    }
    else if (t === 'polo') { p(11, 24, c0, 3, 2); p(18, 24, c0, 3, 2); p(15, 25, c2, 2, 4); p(15, 26, C.P1); p(15, 28, C.P1); }
    else if (t === 'turtleneck') { p(12, 21, C.O, 8, 4); p(13, 21, c, 6, 3); p(13, 22, c2, 6, 1); p(12, 24, c, 8, 1); p(14, 26, c2, 1, 6); p(17, 26, c2, 1, 6); }
    else if (t === 'hoodie') { p(4, 24, c2, 6, 3); p(22, 24, c2, 6, 3); p(13, 26, C.P0, 1, 4); p(18, 26, C.P0, 1, 4); p(11, 30, c2, 10, 1); }
    else if (t === 'cardigan') { p(13, 25, s.accent, 6, 7); p(12, 25, c2, 1, 7); p(19, 25, c2, 1, 7); p(16, 27, C.brass); p(16, 30, C.brass); p(15, 26, mix(s.accent, '#ffffff', .3), 2, 1); }
    else if (t === 'blazer') {
      const sh = c === '#e8e4d8' ? s.accent : C.P0;
      p(12, 24, sh, 8, 8); p(11, 25, c2, 2, 2); p(19, 25, c2, 2, 2); p(12, 27, c2, 2, 2); p(18, 27, c2, 2, 2); p(13, 29, c2, 1, 3); p(18, 29, c2, 1, 3);
      if (s.seed % 3) { p(15, 25, C.O, 2, 1); p(15, 26, s.tie, 2, 5); } else { p(15, 25, sk2, 2, 1); }
      p(22, 27, s.accent, 2, 1);
    }
    else if (t === 'sweater') { p(12, 24, c2, 8, 1); p(3, 28, s.accent, 26, 2); for (let x = 4; x < 29; x += 3) p(x, 28, mix(s.accent, '#ffffff', .4)); }
    else if (t === 'dungarees') { const d = c === C.U1 ? C.U2 : C.U1; p(12, 24, c2, 8, 1); p(9, 26, d, 2, 6); p(21, 26, d, 2, 6); p(11, 29, d, 10, 3); p(9, 29, C.brass); p(22, 29, C.brass); p(14, 30, shade(d, .8), 4, 1); }
    else if (t === 'scarf') {
      const a = s.accent, a2 = shade(a, .75);
      p(10, 23, C.O, 12, 4); p(11, 24, a, 10, 2); p(11, 25, a2, 10, 1); p(17, 26, C.O, 5, 6); p(18, 26, a, 3, 5); p(19, 26, a2, 1, 5); p(18, 31, a2, 3, 1);
    }
    else if (t === 'waistcoat') {
      p(12, 25, C.P0, 8, 7); p(15, 25, s.tie, 2, 2); p(10, 26, s.accent, 3, 6); p(19, 26, s.accent, 3, 6); p(12, 27, shade(s.accent, .8), 1, 5); p(19, 27, shade(s.accent, .8), 1, 5);
      p(16, 29, C.brass); p(16, 31, C.brass);
    }
    else if (t === 'breton') { for (let y = 26; y < 31; y += 2) p(3, y, c === '#e8e4d8' ? C.U2 : C.P0, 26, 1); p(12, 24, c2, 8, 1); }
    else if (t === 'hivis') {
      const v = s.seed & 2 ? '#f0a030' : '#d8e040';
      p(6, 26, v, 6, 6); p(20, 26, v, 6, 6); p(5, 25, v, 6, 1); p(21, 25, v, 6, 1); p(6, 29, '#e8e8e8', 6, 1); p(20, 29, '#e8e8e8', 6, 1);
    }
    else if (t === 'bowtie') {
      p(12, 24, C.P1, 8, 3); p(11, 25, C.P1, 1, 2); p(20, 25, C.P1, 1, 2); p(16, 27, C.P0, 1, 5);
      p(11, 25, C.O, 4, 4); p(17, 25, C.O, 4, 4); p(12, 26, s.tie, 2, 2); p(18, 26, s.tie, 2, 2); p(14, 26, C.O, 4, 3); p(15, 27, shade(s.tie, .75), 2, 1);
    }
    else if (t === 'blouse') {
      p(12, 24, C.O, 8, 3); p(13, 24, C.P0, 6, 2); p(12, 26, C.P0, 3, 1); p(17, 26, C.P0, 3, 1);
      [[5, 27], [9, 29], [21, 28], [25, 30], [7, 31], [24, 26], [13, 30], [18, 29]].forEach(([x, y]) => p(x, y, c0));
    }
    else if (t === 'scrubs') { p(13, 24, c2, 6, 1); p(14, 25, c2, 4, 1); p(15, 26, c2, 2, 1); p(20, 28, C.O, 5, 4); p(21, 29, c, 3, 2); p(22, 27, C.grey, 1, 2); }
    else if (t === 'apron') {
      const a = s.accent;
      p(12, 24, c2, 8, 1); p(10, 26, a, 1, 2); p(21, 26, a, 1, 2); p(10, 27, C.O, 12, 5); p(11, 28, a, 10, 4); p(11, 28, mix(a, '#ffffff', .3), 10, 1); p(14, 30, shade(a, .75), 4, 1);
    }
  }

  function extra(p, s) {
    const x = s.extra, sk = s.skin;
    if (x === 'pencil' && !EARS_HIDDEN[s.hairStyle]) { p(22, 10, C.O, 6, 3); p(23, 11, C.S1, 4, 1); p(27, 11, '#f0a0a0'); p(22, 11, '#3b2418'); }
    else if (x === 'pearls') { for (let i = 0; i < 6; i++) p(11 + i * 2 - (i === 0 || i === 5 ? 0 : 0), 24 + (i === 0 || i === 5 ? 0 : 1) + (i === 2 || i === 3 ? 1 : 0), '#fffaf0'); }
    else if (x === 'lanyard') { p(6, 27, s.accent, 1, 5); p(25, 27, s.accent, 1, 5); }
    else if (x === 'pin') { p(7, 27, C.O, 3, 3); p(8, 28, s.accent, 1, 1); }
    else if (x === 'mole') { p(19, 18, shade(sk, .55)); }
    else if (x === 'freckles') { const f = shade(sk, .8); [[10, 15], [12, 16], [11, 17], [20, 15], [19, 16], [21, 17]].forEach(([a, b]) => p(a, b, f)); }
  }

  function draw(p, seed, look) {
    try {
      const s = spec(seed, look);
      const H = HAIRS[s.hair] || HAIRS.brown, h = H[0], hl = H[1], hd = shade(h, .72);
      const pale = s.hair === 'white' || s.hair === 'platinum' || s.hair === 'blonde' || s.hair === 'grey';
      const brow = s.hairStyle === 'bald' && s.age !== 'old' ? shade(s.skin, .45) : pale ? shade(h, .62) : h;
      const noV = { tee: 1, shirttie: 1, turtleneck: 1, bowtie: 1, blouse: 1, sweater: 1, breton: 1, apron: 1, dungarees: 1, scarf: 1 }[s.top] || s.hairStyle === 'hijab';
      let lips = s.lips;
      if (!lips && s.skin === SKINS[SKINS.length - 1] || !lips && s.skin === SKINS[SKINS.length - 2]) lips = '#3a1c18';
      hairBack(p, s, h, hl, hd);
      bust(p, { eyeC: SKINS.indexOf(s.skin) >= 6 ? '#1a0e0a' : null, skin: s.skin, top: s.topColor, brow, eyes: s.eyes, brows: s.brows, mouth: s.beard === 'full' ? 'none' : s.mouth, nose: s.nose, lips, blush: s.blush, noV,
        my: s.beard === 'walrus' ? 20 : 19 });
      if (s.wrinkles) wrinkles(p, s);
      top(p, s);
      beard(p, s, h, hl, hd);
      hairFront(p, s, h, hl, hd);
      if (s.hat !== 'none') hat(p, s);
      if (s.ears !== 'none') earrings(p, s);
      extra(p, s);
      glasses(p, s);
    } catch (e) { /* never throw from art */ }
  }

  function paint(ctx, seed, look, x, y) {
    if (!ctx) return;
    const ox = Math.round(x || 0), oy = Math.round(y || 0);
    const p = (px, py, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + px, oy + py, w || 1, h || 1); };
    ctx.save(); try { draw(p, seed, look); } finally { ctx.restore(); }
  }

  AX.FACES = { draw, spec, paint, SIZE: 32, PARTS };
})();
