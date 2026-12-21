// Axin' ur Taxin' - the auditor's office, redrawn (Mira, Pixel Artist). Loaded by index.html after art.js; ui.js draws it.
// One scene at exactly 3x: 130 x 267 scene px fills 390 x 800 (the last scene row is cropped by 1 screen px).
// Rule of the layout: the wall owns y 0..103, the desk top owns y 104..249, and no two props share pixels,
// so no prop ever hides another or steals its tap. Props stand in three rows on a deep desk top:
//   sill  (feet at y 54, build 12): the boss's clues, desk lamp and plant, stand on the window sill so they stay in view
//         above an open return (its sheet covers scene y 72 and down, its grab tab x 5..29 from y 55)
//   back  (feet at y 148): clipboard checklist, adding machine, mug, a photo frame (decoration, no tap zone)
//   happy days only: a biscuit tin in the free corner in front of the plant, above the pencil cup (feet at y 168)
//   middle(feet at y 194): audit files (in-tray), envelope in front of it, done files (out-tray), pencil cup
//   front (feet at y 248): leather blotter with the ledger lying on it and the APPROVE and RETURN stamps standing on it
// Needs js/art.js (reuses its palette, sky, walls and sprites).
// AX.OFFICE2.draw(ctx, st) draws at 1x (caller scales by 3); AX.OFFICE2.zones(st) lists tap zones in scene px.
// st: {tint, wall, mood: happy|normal|grim, plant, lamp, frame, time (min), day, files 0..3, out 0..3,
//      envelope, ref, fired}
(function () {
  const AX = window.AX = window.AX || {};
  const A = AX.ART; if (!A) return;
  const C = A.PAL, shade = A.shade;
  const W = 130, H = 267, SC = 3, DESK = 104, LIP = 250;
  const SHADOW = 'rgba(59,36,24,0.22)';

  // ---------- pixel pen (same as art.js) ----------
  function pen(ctx, ox, oy) {
    const p = (x, y, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w || 1, h || 1); };
    p.line = (x0, y0, x1, y1, c, b) => {
      b = b || 1; x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
      for (let i = 0; i < 400; i++) { p(x0, y0, c, b, b); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    };
    p.disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * .6)); p(cx - w, cy + y, c, w * 2 + 1, 1); } };
    return p;
  }

  // ---------- layout (scene px, top-left) ----------
  const L = {
    window: { x: 3, y: 16, w: 54, h: 37 },       // frame; glass inside, sill below to y 59
    clock: { x: 61, y: 13, w: 20, h: 20 },
    calendar: { x: 61, y: 39, w: 20, h: 24 },
    switch: { x: 68, y: 68, w: 6, h: 9 },
    door: { x: 85, y: 16, w: 48, h: 88 },        // door_* is 48x140; clipped at the desk edge (y 104); 3 px of hinge frame run off the right
    refcard: { x: 8, y: 82, w: 44, h: 21 },      // bad reference, pinned on the panelling under the window
    lamp: { x: 5, y: 25, w: 20, h: 30 },         // sill_lamp_* on the left of the sill
    plant: { x: 37, y: 27, w: 18, h: 28 },       // sill_plant_* on the right of the sill
    clipboard: { x: 19, y: 122, w: 18, h: 26 },
    adder: { x: 56, y: 124, w: 22, h: 24 },
    mug: { x: 97, y: 136, w: 14, h: 12 },
    photo: { x: 114, y: 130, w: 14, h: 18 },     // decoration only, no tap zone
    biscuits: { x: 106, y: 152, w: 22, h: 16 },
    intray: { x: 4, y: 154, w: 48, h: 40 },
    envelope: { x: 30, y: 195, w: 18, h: 13 },
    outtray: { x: 58, y: 160, w: 48, h: 34 },
    pens: { x: 111, y: 172, w: 16, h: 22 },
    ledger: { x: 4, y: 214, w: 64, h: 34 },
    blotter: { x: 1, y: 222, w: 128, h: 27 },
    stamps: { x: 72, y: 214, w: 56, h: 34 },
    approve: { x: 75, y: 216, w: 24, h: 28 },
    return: { x: 101, y: 216, w: 24, h: 28 },
    box: { x: 37, y: 150, w: 56, h: 60 },
  };

  // ---------- wall (WALLS palette from art.js, laid out for this room) ----------
  const RAIL = 78, SILL = 53; // SILL = L.window.y + L.window.h, the sill's top edge
  function wall(p, w) {
    p(0, 0, w.b, W, DESK);
    if (w.pat === 'stripe') for (let x = 6; x < W; x += 12) p(x, 4, w.pc, 2, RAIL - 4);
    else if (w.pat === 'diamond') for (let y = 10, r = 0; y < RAIL - 2; y += 10, r++) for (let x = (r & 1) ? 11 : 5; x < W; x += 12) { p(x, y - 1, w.pc); p(x - 1, y, w.pc, 3, 1); p(x, y + 1, w.pc); p(x, y, w.pc2); }
    else if (w.pat === 'sprig') for (let y = 12, r = 0; y < RAIL - 4; y += 14, r++) for (let x = (r & 1) ? 13 : 4; x < W; x += 18) { p(x, y, w.pc, 2, 2); p(x - 1, y + 2, w.pc2, 1, 2); p(x + 2, y + 2, w.pc2, 1, 1); p(x + 1, y + 2, w.pc2, 1, 3); }
    else if (w.pat === 'grid') { for (let y = 12; y < RAIL; y += 12) p(0, y, w.pc, W, 1); for (let x = 6; x < W; x += 12) for (let y = 5; y < RAIL; y += 2) p(x, y, w.pc); }
    p(0, 0, w.top[0], W, 3); p(0, 3, w.top[1], W, 1); p(0, 4, w.top[2], W, 1);
    p(0, RAIL, w.rail[0], W, 1); p(0, RAIL + 1, w.rail[1], W, 2); p(0, RAIL + 3, w.rail[2], W, 1);
    const y0 = RAIL + 4, ph = DESK - y0;
    p(0, y0, w.pan, W, ph);
    if (w.style === 'frame') for (let x = 4; x < W; x += 30) { p(x, y0 + 4, w.pl, 24, 1); p(x, y0 + 4, w.pl, 1, ph - 4); p(x + 1, y0 + 5, w.ph, 23, 1); p(x + 23, y0 + 5, w.pl, 1, ph - 5); }
    else if (w.style === 'bead') for (let x = 3; x < W; x += 7) { p(x, y0, w.pl, 1, ph); p(x + 1, y0, w.ph, 1, ph); }
    else if (w.style === 'tile') { for (let y = y0; y < DESK; y += 7) { p(0, y, w.pl, W, 1); p(0, y + 1, w.ph, W, 1); } for (let y = y0, r = 0; y < DESK; y += 7, r++) for (let x = (r & 1) ? 4 : 0; x < W; x += 8) p(x, y, w.pl, 1, 7); }
  }

  // ---------- window + sky (SKY colours from art.js, scaled to this pane) ----------
  const G = { x: L.window.x + 4, y: L.window.y + 4, w: L.window.w - 8, h: L.window.h - 8 }; // glass 46 x 45
  function sky(p, t) {
    const s = A.sky(t), sx = G.w / 78, sy = G.h / 80, X = v => Math.round(v * sx), Y = v => Math.round(v * sy);
    const e = [Math.round(G.h * .42), Math.round(G.h * .72)];
    for (let y = 0; y < G.h; y++) {
      const i = y < e[0] ? 0 : y < e[1] ? 1 : 2; p(G.x, G.y + y, s.b[i], G.w, 1);
      if (y === e[0] - 1 || y === e[1] - 1) for (let x = (y & 1); x < G.w; x += 2) p(G.x + x, G.y + y, s.b[i + 1]);
    }
    if (s.stars) [[6, 6], [20, 14], [33, 4], [48, 20], [70, 6], [12, 26], [58, 34], [28, 30], [74, 26], [42, 10]].forEach(([x, y], k) => p(G.x + X(x), G.y + Y(y), k % 3 ? '#c8d0f0' : '#fff6d0'));
    if (s.moon) { p.disc(G.x + X(60), G.y + Y(14), 5, '#f4ecd0'); p.disc(G.x + X(60) + 3, G.y + Y(14) - 2, 4, s.b[0]); }
    if (s.sun) { const [x, y, r, c] = s.sun; p.disc(G.x + X(x), G.y + Y(y), r + 1, c); p.disc(G.x + X(x), G.y + Y(y), r - 1, c); p.disc(G.x + X(x) - 1, G.y + Y(y) - 1, Math.max(1, r - 3), '#fffbe8'); }
    if (s.cloud) { const cl = (x, y) => { p(G.x + x + 2, G.y + y, '#ffffff', 8, 2); p(G.x + x, G.y + y + 2, '#ffffff', 12, 2); p(G.x + x + 1, G.y + y + 4, '#dfe8f2', 10, 1); }; cl(3, 7); cl(28, 25); }
    const bl = [[0, 10, 14], [10, 8, 22], [18, 12, 10], [30, 9, 27], [39, 14, 16], [53, 8, 31], [61, 10, 12], [71, 7, 20]];
    bl.forEach(([x, w, h], k) => {
      const bx = G.x + X(x), bw = Math.max(3, X(x + w) - X(x)), bh = Y(h);
      p(bx, G.y + G.h - bh, s.city, bw, bh);
      if (k === 3 || k === 5) p(bx + (bw >> 1), G.y + G.h - bh - 3, s.city, 1, 3);
      if (s.lit) for (let yy = G.y + G.h - bh + 3; yy < G.y + G.h - 2; yy += 4) for (let xx = 1; xx < bw - 1; xx += 3) if ((xx * 7 + yy * 3 + k) % 5 < 2) p(bx + xx, yy, s.lit);
    });
    if (s.rain) for (let k = 0; k < 18; k++) { const x = (k * 29) % G.w, y = (k * 17) % (G.h - 6); p.line(G.x + x, G.y + y, G.x + Math.max(0, x - 2), G.y + y + 4, '#c4c8cc'); }
  }
  const MX = G.x + (G.w >> 1) - 1, MY = G.y + (G.h >> 1) - 1; // mullion cross
  function panes(ctx) { ctx.beginPath(); ctx.rect(G.x, G.y, MX - G.x, MY - G.y); ctx.rect(MX + 2, G.y, G.x + G.w - MX - 2, MY - G.y); ctx.rect(G.x, MY + 2, MX - G.x, G.y + G.h - MY - 2); ctx.rect(MX + 2, MY + 2, G.x + G.w - MX - 2, G.y + G.h - MY - 2); }
  function windowFrame(p, t) {
    const { x, y, w, h } = L.window;
    p(x, y, C.O, w, h); p(x + 1, y + 1, C.P1, w - 2, h - 2); p(x + 2, y + 2, C.P0, w - 4, 1); p(x + 2, y + h - 3, C.P2, w - 4, 1);
    p(G.x - 1, G.y - 1, C.P3, G.w + 2, G.h + 2);
    sky(p, t);
    p(MX, G.y, C.P1, 2, G.h); p(MX, G.y, C.P0, 1, G.h); p(G.x, MY, C.P1, G.w, 2); p(G.x, MY + 1, C.P2, G.w, 1);
    // sill
    p(x - 3, y + h, C.O, w + 6, 6); p(x - 2, y + h + 1, C.P1, w + 4, 3); p(x - 2, y + h + 1, C.P0, w + 4, 1); p(x - 2, y + h + 4, C.P3, w + 4, 1); p(x - 1, y + h + 6, shade(C.W3, .95), w + 2, 1);
  }

  // ---------- desk top: deep, seen from above, mustard ----------
  function desk(p) {
    p(0, DESK, C.O, W, 1);
    p(0, DESK + 1, C.M1, W, LIP - DESK - 1);
    p(0, DESK + 1, C.M3, W, 1); p(0, DESK + 2, C.M2, W, 1);                // back edge falls away into shade
    [[6, 112, 26], [44, 118, 30], [98, 114, 22], [70, 126, 18], [16, 140, 30], [60, 152, 34], [108, 158, 18], [30, 168, 22],
      [80, 200, 30], [8, 206, 20], [52, 210, 16], [104, 252, 0], [100, 206, 24], [36, 244, 0]].forEach(([x, y, w]) => w && p(x, y, C.M2, w, 1));
    // front lip + drawer front (cut by the screen edge)
    p(0, LIP, C.O, W, 1); p(0, LIP + 1, C.M0, W, 1); p(0, LIP + 2, C.M2, W, 2); p(0, LIP + 4, C.O, W, 1);
    p(0, LIP + 5, C.M2, W, H - LIP - 5);
    const drawer = (x, w) => { p(x, LIP + 7, C.M3, w, 11); p(x + 1, LIP + 8, C.M2, w - 2, 10); p(x + 1, LIP + 8, C.M1, w - 2, 1); const cx = x + (w >> 1); p(cx - 6, LIP + 11, C.O, 12, 5); p(cx - 5, LIP + 12, C.brass, 10, 3); p(cx - 5, LIP + 12, C.brass2, 10, 1); };
    drawer(4, 56); drawer(70, 56); p(64, LIP + 5, C.M3, 2, H - LIP - 5);
  }
  // soft contact shadow under a prop (light comes from the window, top-left, so it falls right)
  const foot = (p, r, w, dx) => { p(r.x + (dx == null ? 2 : dx), r.y + r.h - 1, SHADOW, w || r.w, 2); };

  // ---------- new props ----------
  // audit files in a wooden tray: n = 0..3 stack height; out = the "done" tray (darker wood, up arrow, green tick on top)
  const FOLD = [C.U1, C.kraft, C.N1, C.R1, C.kraft2, C.U1, C.N1, C.kraft];
  const JIT = [0, 1, -1, 1, 0, -1, 1, 0];
  const ROWS = [0, 2, 5, 8];
  function files(p, w, h, n, out) {
    const ty = h - 11, k = ROWS[Math.max(0, Math.min(3, n | 0))];
    // tray back lip, seen over the files
    p(1, ty - 3, C.O, w - 2, 3); p(2, ty - 2, out ? C.B3 : C.B2, w - 4, 2);
    for (let i = 0; i < k; i++) {
      const y = ty - 3 * (i + 1), j = JIT[i], c = FOLD[(i + (out ? 3 : 0)) % FOLD.length];
      p(3 + j, y, C.O, w - 6, 3); p(4 + j, y + 1, c, w - 8, 1); p(4 + j, y + 2, shade(c, .78), w - 8, 1);
      p(w - 10 + j, y + 1, C.P0, 4, 1); // a sheet peeking out of the folder
    }
    if (k) { // top folder's face, with a tab and a label
      const i = k - 1, y = ty - 3 * k - 5, j = JIT[i], c = FOLD[(i + (out ? 3 : 0)) % FOLD.length], tx = (k & 1) ? 8 : w - 20;
      p(tx + j, y - 2, C.O, 12, 3); p(tx + 1 + j, y - 1, shade(c, 1.15), 10, 2);
      p(3 + j, y, C.O, w - 6, 6); p(4 + j, y + 1, shade(c, 1.12), w - 8, 4); p(4 + j, y + 1, shade(c, 1.3), w - 8, 1);
      p(14 + j, y + 2, C.O, 20, 3); p(15 + j, y + 2, C.P0, 18, 2); p(17 + j, y + 3, C.P3, 10, 1);
      if (out) { p(w - 13 + j, y + 1, C.N0, 1, 1); p(w - 12 + j, y + 2, C.N0, 1, 1); p(w - 11 + j, y + 3, C.N0, 1, 1); p(w - 10 + j, y + 2, C.N0, 1, 1); p(w - 9 + j, y + 1, C.N0, 1, 1); }
    }
    // tray front
    p(0, ty, C.O, w, 11); p(1, ty + 1, out ? C.B2 : C.B1, w - 2, 9); p(1, ty + 1, out ? C.B1 : C.B0, w - 2, 1); p(1, ty + 9, out ? C.B3 : C.B2, w - 2, 1);
    const cx = w >> 1; p(cx - 6, ty + 3, C.O, 12, 6); p(cx - 5, ty + 4, C.P1, 10, 4);
    if (out) { p(cx - 1, ty + 4, C.O, 2, 1); p(cx - 2, ty + 5, C.O, 4, 1); p(cx - 3, ty + 6, C.O, 6, 1); }
    else { p(cx - 3, ty + 4, C.O, 6, 1); p(cx - 2, ty + 5, C.O, 4, 1); p(cx - 1, ty + 6, C.O, 2, 1); }
  }
  // the company ledger, lying open (64x34): two ruled pages, figure columns, a double-ruled total, ribbon
  function ledger(p) {
    const w = 64, h = 34;
    p(0, 3, C.O, w, h - 3); p(1, 4, C.N2, w - 2, h - 5); p(1, h - 3, shade(C.N2, .75), w - 2, 1);  // cover + thickness
    p(2, 1, C.O, 29, h - 4); p(33, 1, C.O, 29, h - 4);                                               // page blocks
    p(3, 2, '#f2f4e0', 28, h - 7); p(33, 2, '#f2f4e0', 28, h - 7);
    p(3, h - 6, C.P2, 28, 1); p(33, h - 6, C.P2, 28, 1); p(3, h - 5, C.P3, 28, 1); p(33, h - 5, C.P3, 28, 1); // page edges
    p(29, 2, C.P2, 2, h - 7); p(33, 2, C.P2, 2, h - 7); p(31, 1, C.O, 2, h - 4);                      // gutter
    p(3, 2, C.N1, 28, 2); p(35, 2, C.N1, 26, 2); p(3, 2, C.N0, 28, 1); p(35, 2, C.N0, 26, 1);       // green heading rule
    for (let y = 7; y < h - 7; y += 3) { p(4, y, '#b8d4b0', 25, 1); p(35, y, '#b8d4b0', 25, 1); }
    p(8, 4, C.R0, 1, h - 10); p(39, 4, C.R0, 1, h - 10); p(22, 4, '#b8d4b0', 1, h - 10); p(53, 4, '#b8d4b0', 1, h - 10);
    // pretend entries: words left of the column, figures right of it
    [[6, 10], [9, 8], [12, 11], [15, 7], [18, 9], [21, 10]].forEach(([y, l]) => { p(10, y, C.grey2, l, 1); p(24, y, C.ink, 4, 1); });
    [[6, 9], [9, 12], [12, 7], [15, 10], [18, 8]].forEach(([y, l]) => { p(41, y, C.grey2, l, 1); p(55, y, C.ink, 4, 1); });
    p(54, 21, C.ink, 6, 1); p(54, 23, C.ink, 6, 1); p(55, 24, C.R1, 4, 1); p(55, 25, C.R1, 4, 1);    // the total, ruled twice
    // ribbon out of the gutter
    p(31, h - 3, C.O, 3, 4); p(32, h - 3, C.R1, 1, 3);
    // a pencil laid across the left page
    p(7, h - 11, C.O, 19, 4); p(8, h - 10, C.S1, 15, 2); p(8, h - 10, C.S0, 15, 1); p(23, h - 10, C.R0, 2, 2); p(5, h - 10, C.P2, 2, 2); p(4, h - 10, C.ink, 1, 2);
  }
  // leather desk blotter across the front of the desk: the ledger lies on its left, the stamps stand on its right
  function blotter(p, r) {
    const { w, h } = r;
    p(0, 0, C.O, w, h); p(1, 1, '#557a4e', w - 2, h - 2); p(1, 1, '#6a9060', w - 2, 1); p(1, h - 2, '#3f5e3a', w - 2, 1);
    p(1, 1, C.B2, 6, h - 2); p(w - 7, 1, C.B2, 6, h - 2); p(1, 1, C.B1, 6, 1); p(w - 7, 1, C.B1, 6, 1); p(6, 1, C.B3, 1, h - 2); p(w - 7, 1, C.B3, 1, h - 2);
    p(w - 46, h - 5, C.N2, 3, 1); p(w - 20, h - 6, C.R2, 2, 1); p(w - 40, 8, '#4c6e46', 5, 1); // old ink dabs
  }
  // pencil cup (16x22)
  function pens(p) {
    p(3, 1, C.O, 4, 9); p(4, 2, C.S1, 2, 8); p(4, 2, C.S0, 1, 8); p(4, 0, C.O, 2, 1); p(4, 1, C.P2, 2, 1);  // yellow pencil
    p(9, 2, C.O, 3, 9); p(10, 3, C.R1, 1, 7); p(10, 2, C.P1, 1, 1);                 // red pen
    p(12, 4, C.O, 3, 7); p(13, 4, C.U1, 1, 6);                                      // blue pen
    p(1, 9, C.O, 14, 13); p(2, 10, C.grey, 12, 11); p(2, 10, '#e8e4dc', 12, 1); p(3, 11, '#e8e4dc', 1, 9); p(11, 11, C.grey2, 2, 10);
    p(2, 14, C.U1, 12, 2); p(2, 14, C.U0, 12, 1);                                  // label band
  }
  // light switch plate (6x9)
  function lightSwitch(p, on) { p(0, 0, C.O, 6, 9); p(1, 1, C.P0, 4, 7); p(2, on ? 2 : 4, C.O, 2, 3); p(2, on ? 2 : 4, C.grey, 2, 1); }

  // daylight from the window, lying across the back-left of the desk (sparse dither, under the props)
  function daylight(p, t) {
    const k = { morning: 2, noon: 3, afternoon: 2 }[t]; if (!k) return;
    for (let y = DESK + 3; y < DESK + 40; y++) {
      const s = Math.round((y - DESK) * .55), x0 = L.window.x + 2 + s, x1 = L.window.x + L.window.w - 2 + s;
      for (let x = x0; x < x1; x++) if (((x + y) & 1) === 0 && ((x >> 1) + (y >> 1)) % k === 0) p(x, y, C.M0);
    }
  }
  // the sill lamp's warm glow after dark: on the glass and wall round the shade and on the sill under it (dithered)
  function pool(p, strength) {
    const cx = L.lamp.x + 10, cy = L.lamp.y + 18, rx = 17, ry = 14;
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry), X = cx + x, Y = cy + y;
      if (d > 1 || X < 0 || Y < 0 || Y > SILL + 4) continue;
      const inner = d < .4;
      if (((x + y) & 1) === 0 && (inner || ((x >> 1) + (y >> 1)) % 2 === 0)) p(X, Y, `rgba(255,236,150,${(inner ? .3 : .16) * strength})`);
    }
  }

  // ---------- state helpers ----------
  const LIT = { steady: 1, wobble: 1, flicker: .6, dim: 0 };
  function norm(st) {
    st = st || {};
    return {
      tint: ['morning', 'noon', 'afternoon', 'dusk', 'night', 'fired'].includes(st.tint) ? st.tint : 'noon',
      wall: st.wall | 0, mood: st.mood || 'normal', plant: st.plant || 'perky', lamp: st.lamp || 'steady', frame: st.frame | 0,
      time: st.time == null ? 600 : st.time, day: st.day == null ? 1 : st.day,
      files: st.files == null ? 2 : st.files, out: st.out == null ? 1 : st.out,
      envelope: !!st.envelope, ref: !!st.ref, fired: !!st.fired || st.tint === 'fired', wob: st.wob || {},
    };
  }

  function draw(ctx, st0) {
    const st = norm(st0), t = st.fired ? 'fired' : st.tint, p = pen(ctx, 0, 0), D = (n, r, o) => A.draw(ctx, n, r.x, r.y, o || {});
    ctx.save(); ctx.imageSmoothingEnabled = false;
    // 1 wall, window, wall things
    wall(p, A.wallDef(st.wall));
    windowFrame(p, t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, DESK); ctx.clip();
    D('door_' + ({ happy: 'open', normal: 'half', grim: 'shut' }[st.mood] || 'half'), L.door);
    ctx.restore();
    D('clock', L.clock, { time: st.time });
    D('calendar', L.calendar, { n: st.day });
    lightSwitch(pen(ctx, L.switch.x, L.switch.y), t !== 'night');
    if (st.ref) D('refcard', L.refcard, { w: L.refcard.w, h: L.refcard.h });
    // sill shadows (the plant and lamp stand in front of the glass, so they go on after the veil and the fresh sky)
    const lampName = 'sill_lamp_' + st.lamp, lit = st.fired ? 0 : (LIT[st.lamp] == null ? 1 : LIT[st.lamp]) * (st.lamp === 'flicker' && (st.frame & 1) ? 0 : 1);
    if (!st.fired) { p(L.lamp.x + 4, SILL + 2, SHADOW, 14, 1); p(L.plant.x + 4, SILL + 2, SHADOW, 12, 1); }
    // 2 desk
    desk(p);
    daylight(p, t);
    if (st.fired) {
      foot(p, L.box, 50, 4); D('box_packed', L.box);
    } else {
      // back row
      foot(p, L.clipboard, 16); D('clipboard', L.clipboard);
      foot(p, { x: L.adder.x + 1, y: L.adder.y, w: 20, h: L.adder.h }); D('adder', L.adder);
      foot(p, L.mug, 12); D('mug', L.mug);
      foot(p, L.photo, 12); D('photo_frame', L.photo);
      // middle row
      foot(p, L.intray); files(pen(ctx, L.intray.x, L.intray.y), L.intray.w, L.intray.h, st.files, 0);
      if (st.envelope) D('envelope_lean', L.envelope);
      foot(p, L.outtray); files(pen(ctx, L.outtray.x, L.outtray.y), L.outtray.w, L.outtray.h, st.out, 1);
      foot(p, L.pens, 14); pens(pen(ctx, L.pens.x, L.pens.y));
      if (st.mood === 'happy') { foot(p, L.biscuits, 20); D('biscuits', L.biscuits); }
      // front row
      foot(p, L.blotter, 124, 3); blotter(pen(ctx, L.blotter.x, L.blotter.y), L.blotter);
      ledger(pen(ctx, L.ledger.x, L.ledger.y));
      D('stamp_approve', L.approve); D('stamp_return', L.return);
    }
    // 3 time of day: one veil over the room, a fresh sky in the panes, then the lamp and its light on top
    const veil = A.veil(t);
    if (veil) {
      ctx.fillStyle = veil; ctx.fillRect(0, 0, W, H);
      if (t === 'night') { ctx.fillStyle = 'rgba(16,20,50,0.22)'; ctx.fillRect(0, 0, W, H); } // after hours the room sinks deeper, so the lamp carries it
      ctx.save(); panes(ctx); ctx.clip(); sky(p, t); ctx.restore();
    }
    if (!st.fired) {
      // st.wob.plant / .lamp (ui, on a tap): lean the sprite by a row skew anchored at its feet on the sill
      const lean = (k, f) => { if (!k) return f(); ctx.save(); ctx.transform(1, 0, -k, 1, k * (SILL + 2), 0); f(); ctx.restore(); };
      lean(st.wob.plant, () => D('sill_plant_' + st.plant, L.plant, { tint: veil ? t : undefined }));
      if (veil && (t === 'night' || t === 'dusk') && lit) pool(p, (t === 'night' ? 1 : .55) * lit);
      lean(st.wob.lamp, () => D(lampName, L.lamp, { frame: st.frame, tint: veil ? t : undefined }));
    }
    ctx.restore();
  }

  // tap zones in scene px: every one is at least 15 x 15 scene px (45 x 45 on screen)
  function zones(st0) {
    const st = norm(st0), z = [], add = (id, r, pad) => { pad = pad || 0; z.push({ id, x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 }); };
    add('door', { x: L.door.x, y: L.door.y, w: W - L.door.x, h: DESK - L.door.y });
    add('clock', L.clock); add('calendar', L.calendar);
    if (st.ref) add('refcard', L.refcard);
    if (st.fired) { add('box', L.box); return z; }
    add('lamp', { x: L.lamp.x - 1, y: L.lamp.y - 1, w: L.lamp.w + 2, h: SILL + 1 - L.lamp.y }); add('plant', { x: L.plant.x - 1, y: L.plant.y - 1, w: L.plant.w + 2, h: SILL + 1 - L.plant.y });
    add('clipboard', L.clipboard); add('adder', L.adder);
    if (st.mood === 'happy') add('biscuits', L.biscuits);
    add('mug', { x: L.mug.x - 1, y: L.mug.y - 4, w: 16, h: 16 });
    add('intray', L.intray);
    if (st.envelope) add('envelope', { x: L.envelope.x - 2, y: L.envelope.y, w: 22, h: 16 });
    add('outtray', L.outtray);
    add('ledger', L.ledger);
    add('approve', L.approve); add('return', L.return);
    return z;
  }
  function zoneAt(st, x, y) { const z = zones(st); for (let i = z.length - 1; i >= 0; i--) { const r = z[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r; } return null; }

  AX.OFFICE2 = { W, H, SC, DESK, L, draw, zones, zoneAt, sprites: { files, ledger, blotter, pens } };
})();
