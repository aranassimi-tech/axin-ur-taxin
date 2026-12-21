// Axin' ur Taxin' - the auditor's office, redrawn (Mira, Pixel Artist). Loaded by index.html after art.js; ui.js draws it.
// One scene at exactly 3x: 130 x 267 scene px fills 390 x 800 (the last scene row is cropped by 1 screen px).
// Rule of the layout: the wall owns y 0..103, the desk top owns y 104..249, and no two props share pixels,
// so no prop ever hides another or steals its tap. Props stand in three rows on a deep desk top:
//   sill  (feet at y 54, build 12): the boss's clues, desk lamp and plant, stand on the window sill so they stay in view
//         above an open return (its sheet covers scene y 72 and down, its grab tab x 5..29 from y 55)
//   back  (feet at y ~140, against the wall, centred): in-tray (envelope propped in front of it) and out-tray
//   middle(feet at y ~185): checklist clipboard lying flat on the left, the tax code book (decoration) on the right with the
//         biscuit tin on it on happy days
//   front (on the blotter, y 195..246): the open ledger, the APPROVE and RETURN stamps in their stand
//   Build 17: every desk prop is drawn here at one scale; only things the game uses sit on the desk. Bought items
//   (st.owned: heater, photo, cactus, adder, lens, mug) appear in reserved spots; their sprites are on AX.OFFICE2.sprites
//   (sprites.<id>(pen) at 1x; sizes in L.<id>). When fired, they go in the cardboard box.
// Needs js/art.js (reuses its palette, sky, walls and sprites).
// AX.OFFICE2.draw(ctx, st) draws at 1x (caller scales by 3); AX.OFFICE2.zones(st) lists tap zones in scene px.
// st: {tint, wall, mood: happy|normal|grim, plant, lamp, frame, time (min), day, files 0..3, out 0..3,
//      envelope, ref, fired, owned: [item ids], cold (frost on the window panes)}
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
  // Build 17: one desk, one scale. Every desk prop is drawn at the same 1x pixel and sized like the real thing at
  // about 0.65 cm a pixel (a mug ~16 px, a letter tray ~40 px, a stamp ~12 px, the open ledger ~64 px); the wall
  // sits further back at about 1.6 cm a pixel (window ~90 cm, clock ~33 cm), so it reads smaller, as it should.
  const L = {
    window: { x: 3, y: 16, w: 54, h: 37 },       // frame; glass inside, sill below to y 59
    clock: { x: 61, y: 13, w: 20, h: 20 },
    calendar: { x: 61, y: 39, w: 20, h: 24 },
    switch: { x: 68, y: 68, w: 6, h: 9 },
    door: { x: 85, y: 16, w: 48, h: 88 },        // door_* is 48x140; clipped at the desk edge (y 104); 3 px of hinge frame run off the right
    refcard: { x: 8, y: 82, w: 44, h: 21 },      // bad reference, pinned on the panelling under the window
    lamp: { x: 5, y: 25, w: 20, h: 30 },         // sill_lamp_* on the left of the sill
    plant: { x: 37, y: 27, w: 18, h: 28 },       // sill_plant_* on the right of the sill
    // only things the game uses sit on the desk; bought items (st.owned) go in the reserved spots at the end
    intray: { x: 25, y: 106, w: 40, h: 34 },
    outtray: { x: 69, y: 104, w: 40, h: 34 },
    envelope: { x: 32, y: 140, w: 26, h: 15 },   // propped against the in-tray's front
    clipboard: { x: 6, y: 159, w: 34, h: 26 },  // lying flat
    book: { x: 89, y: 167, w: 36, h: 18 },       // the tax code, lying flat (decoration only, no tap zone)
    biscuits: { x: 96, y: 148, w: 22, h: 20 },   // happy days only, standing on the tax code
    blotter: { x: 2, y: 195, w: 126, h: 52 },
    ledger: { x: 10, y: 204, w: 64, h: 34 },
    stand: { x: 78, y: 232, w: 34, h: 6 },
    stamps: { x: 76, y: 205, w: 36, h: 34 },
    approve: { x: 79, y: 212, w: 14, h: 22 },
    return: { x: 96, y: 212, w: 14, h: 22 },
    // reserved spots for shop items (st.owned), bare desk until bought
    heater: { x: 3, y: 118, w: 18, h: 20 },      // back left, by the in-tray (no tap zone)
    photo: { x: 112, y: 117, w: 16, h: 21 },     // back right corner, under the door (no tap zone)
    cactus: { x: 43, y: 165, w: 12, h: 20 },     // middle, between the clipboard and the adder (no tap zone)
    adder: { x: 58, y: 157, w: 28, h: 28 },      // middle, between the cactus and the tax code
    lens: { x: 96, y: 186, w: 22, h: 10 },       // lying in front of the tax code, on the blotter's edge
    mug: { x: 112, y: 213, w: 16, h: 17 },       // front right, by the stamps
    pens: { x: 114, y: 112, w: 12, h: 26 },      // (unused spot, sprite kept)
    phone: { x: 0, y: 118, w: 26, h: 22 },       // (unused spot, sprite kept)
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
  // frost on the glass (st.cold, the morning after skipping heat): crystals creep in from each pane's corners and
  // settle along its bottom edge, with a few fern spikes; the middle of every pane stays clear so the sky still reads
  const FROST = { night: ['#8a9ccc', '#5f6f9e', '#c8d4f4'], dusk: ['#c4c0e4', '#9890c0', '#f0ecff'], fired: ['#c4c8d0', '#9ea4ae', '#eef0f4'] };
  const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function frost(p, t) {
    const [c0, c1, c2] = FROST[t] || ['#e6f2fa', '#b4d2ea', '#ffffff']; // body, edge, sparkle
    const rects = [[G.x, G.y, MX - G.x, MY - G.y], [MX + 2, G.y, G.x + G.w - MX - 2, MY - G.y],
      [G.x, MY + 2, MX - G.x, G.y + G.h - MY - 2], [MX + 2, MY + 2, G.x + G.w - MX - 2, G.y + G.h - MY - 2]];
    rects.forEach(([x0, y0, w, h], k) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = Math.min(x, w - 1 - x), dy = Math.min(y, h - 1 - y), r = hash(x0 + x, y0 + y);
        const corner = dx + dy * 1.2 + r * 3, bottom = h - 1 - y + r * 2.2;
        const v = Math.min(corner - 3.5, bottom - 1);
        if (v < 1) p(x0 + x, y0 + y, c0);
        else if (v < 2.6 && ((x + y) & 1) === 0) p(x0 + x, y0 + y, c1);
        else if (v < 4 && r > .93) p(x0 + x, y0 + y, c1);
      }
      // fern spikes reaching in from two corners of each pane
      const sp = [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]];
      [sp[k & 3], sp[(k + 2) & 3]].forEach(([sx, sy, ux, uy], i) => {
        const n = 5 + ((k + i) % 2);
        for (let j = 2; j < n; j++) { const x = x0 + sx + ux * j, y = y0 + sy + uy * Math.round(j * .8); p(x, y, c0); if (j & 1) { p(x - ux, y + uy, c1); p(x + ux, y - uy, c1); } }
        p(x0 + sx + ux * (n - 1), y0 + sy + uy * Math.round((n - 1) * .8), c2);
      });
      p(x0 + (w >> 1) + (k & 1 ? 3 : -4), y0 + h - 2, c2); // a glint in the frost line
    });
  }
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

  // ---------- desk props (all at the desk scale, see the layout note) ----------
  // audit files in a wooden letter tray (40x34): n = 0..3 stack height; out = the "done" tray (darker wood, up arrow, green tick on top)
  const FOLD = [C.U1, C.kraft, C.N1, C.R1, C.kraft2, C.U1, C.N1, C.kraft];
  const JIT = [0, 1, -1, 1, 0, -1, 1, 0];
  const ROWS = [0, 2, 5, 8];
  function files(p, w, h, n, out) {
    const ty = h - 8, k = ROWS[Math.max(0, Math.min(3, n | 0))];
    // tray sides and back lip, seen over the files
    p(1, ty - 4, C.O, w - 2, 2); p(2, ty - 3, out ? C.B3 : C.B2, w - 4, 1);
    p(0, ty - 4, C.O, 2, 4); p(w - 2, ty - 4, C.O, 2, 4);
    for (let i = 0; i < k; i++) {
      const y = ty - 2 * (i + 1), j = JIT[i], c = FOLD[(i + (out ? 3 : 0)) % FOLD.length];
      p(2 + j, y, C.O, w - 4, 2); p(3 + j, y + 1, c, w - 6, 1);
      p(w - 9 + j, y + 1, C.P0, 3, 1); // a sheet peeking out of the folder
    }
    if (k) { // top folder's face, with a tab and a label
      const i = k - 1, y = ty - 2 * k - 5, j = JIT[i], c = FOLD[(i + (out ? 3 : 0)) % FOLD.length], tx = (k & 1) ? 6 : w - 16;
      p(tx + j, y - 2, C.O, 10, 3); p(tx + 1 + j, y - 1, shade(c, 1.15), 8, 2);
      p(2 + j, y, C.O, w - 4, 6); p(3 + j, y + 1, shade(c, 1.12), w - 6, 4); p(3 + j, y + 1, shade(c, 1.3), w - 6, 1);
      p(11 + j, y + 2, C.O, 16, 3); p(12 + j, y + 2, C.P0, 14, 2); p(14 + j, y + 3, C.P3, 8, 1);
      if (out) { p(w - 10 + j, y + 2, C.N0); p(w - 9 + j, y + 3, C.N0); p(w - 8 + j, y + 2, C.N0); p(w - 7 + j, y + 1, C.N0); }
    }
    // tray front
    p(0, ty, C.O, w, 8); p(1, ty + 1, out ? C.B2 : C.B1, w - 2, 6); p(1, ty + 1, out ? C.B1 : C.B0, w - 2, 1); p(1, ty + 6, out ? C.B3 : C.B2, w - 2, 1);
    const cx = w >> 1; p(cx - 5, ty + 2, C.O, 10, 5); p(cx - 4, ty + 3, C.P1, 8, 3);
    if (out) { p(cx - 1, ty + 3, C.O, 2, 1); p(cx - 2, ty + 4, C.O, 4, 1); p(cx - 3, ty + 5, C.O, 6, 1); p(cx - 3, ty + 5, C.P1, 0, 0); }
    else { p(cx - 3, ty + 3, C.O, 6, 1); p(cx - 2, ty + 4, C.O, 4, 1); p(cx - 1, ty + 5, C.O, 2, 1); }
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
  // leather desk blotter across the front of the desk: the ledger lies on its left, the stamp stand on its right
  function blotter(p, r) {
    const { w, h } = r;
    p(0, 0, C.O, w, h); p(1, 1, '#557a4e', w - 2, h - 2); p(1, 1, '#6a9060', w - 2, 1); p(1, h - 2, '#3f5e3a', w - 2, 1);
    p(1, 1, C.B2, 6, h - 2); p(w - 7, 1, C.B2, 6, h - 2); p(1, 1, C.B1, 6, 1); p(w - 7, 1, C.B1, 6, 1); p(6, 1, C.B3, 1, h - 2); p(w - 7, 1, C.B3, 1, h - 2);
    p(w - 44, h - 5, C.N2, 3, 1); p(w - 15, 6, C.R2, 2, 1); p(w - 40, 5, '#4c6e46', 5, 1); p(76, h - 4, '#4c6e46', 4, 1); // old ink dabs
  }
  // a rubber stamp (14x22): turned wooden knob, neck, wooden mount, rubber foot in its ink colour with the mark in white
  function stamp(p, ink, ink2, ret) {
    p(4, 0, C.O, 6, 5); p(5, 1, C.B1, 4, 3); p(5, 1, C.B0, 2, 1); p(8, 2, C.B2, 1, 2);             // knob
    p(6, 5, C.O, 2, 5); p(6, 5, C.B2, 1, 5);                                                       // neck
    p(1, 10, C.O, 12, 5); p(2, 11, C.B1, 10, 3); p(2, 11, C.B0, 10, 1); p(11, 12, C.B2, 1, 2);     // mount
    p(0, 14, C.O, 14, 8); p(1, 15, ink, 12, 6); p(1, 15, shade(ink, 1.2), 12, 1); p(1, 20, ink2, 12, 1);
    const w = (x, y, n) => p(x, y, '#fff', n || 1, 1);
    if (ret) { w(4, 16, 6); w(5, 15); w(5, 17); w(10, 16); w(10, 17); w(10, 18); w(6, 19, 5); }      // U-turn arrow
    else { w(9, 16, 2); w(3, 17); w(8, 17, 2); w(3, 18, 3); w(7, 18, 2); w(5, 19, 3); }              // tick
  }
  // the tax code, a fat blue book lying flat (36x18): gold scales on the cover, cream page block, a red bookmark
  function book(p) {
    p(0, 0, C.O, 36, 18); p(1, 1, C.U2, 34, 11); p(1, 1, C.U1, 34, 1); p(1, 1, '#24385e', 3, 11); p(4, 1, C.U1, 1, 11);
    p(14, 3, C.brass, 9, 1); p(18, 3, C.brass, 1, 5); p(13, 4, C.brass, 3, 2); p(21, 4, C.brass, 3, 2); p(16, 8, C.brass, 5, 1); p(14, 4, C.brass2); // the scales
    p(9, 10, C.brass, 19, 1);
    p(1, 12, C.P1, 34, 4); p(1, 13, C.P2, 34, 1); p(1, 15, C.P3, 34, 1); p(1, 12, '#24385e', 3, 4);   // page block, spine
    p(1, 16, C.U2, 34, 1);
    p(27, 12, C.O, 3, 6); p(28, 12, C.R1, 1, 5);                                                   // bookmark
  }
  // the stamps' wooden stand with a shallow ink tray between them (36x6)
  function stand(p, w) {
    p(0, 0, C.O, w, 6); p(1, 1, C.B1, w - 2, 4); p(1, 1, C.B0, w - 2, 1); p(1, 4, C.B3, w - 2, 1);
    p(15, 1, C.O, 4, 3); p(16, 2, C.U2, 2, 1); p(16, 1, C.U1, 2, 1);                                                     // ink well between the stamps
  }
  // paper-roll adding machine (28x28): cream body, 3 x 4 keys, red total key, side crank, a curl of tape off the roll
  function adder(p) {
    p(6, 8, C.O, 16, 6); p(7, 9, C.P0, 14, 4); p(7, 12, C.P2, 14, 1); p(12, 9, C.P2, 3, 1); p(6, 9, C.grey2, 1, 4); p(21, 9, C.grey2, 1, 4); // roll
    p(9, 1, C.O, 6, 9); p(10, 2, C.P0, 4, 8); p(13, 2, C.P2, 1, 8);                                // tape going up
    p(14, 0, C.O, 7, 1); p(15, 1, C.P1, 5, 1); p(14, 1, C.P0); p(20, 1, C.O, 2, 5); p(20, 2, C.P1, 1, 3); p(16, 3, C.O, 4, 1); p(16, 4, C.P2, 4, 1); p(16, 5, C.O, 5, 1); // the curl
    p(10, 3, C.ink, 2, 1); p(11, 5, C.ink, 2, 1); p(10, 7, C.R1, 2, 1);                            // printed figures, one in red
    p(1, 13, C.O, 25, 14); p(2, 14, C.W0, 23, 12); p(2, 14, C.P0, 23, 1); p(23, 15, C.W2, 2, 11); p(2, 24, C.W2, 21, 1); p(2, 25, C.W3, 23, 1);
    p(5, 15, C.O, 15, 1);                                                                          // tape slot
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 3 + k * 4, y = 17 + r * 3; p(x, y, C.O, 3, 2); p(x, y, C.P1, 3, 1); }
    p(19, 17, C.O, 4, 8); p(20, 18, C.R1, 2, 6); p(20, 18, C.R0, 2, 1);                            // total key
    p(25, 16, C.O, 2, 4); p(26, 17, C.grey); p(26, 10, C.O, 1, 6); p(25, 9, C.O, 2, 2); p(25, 9, C.R1);   // crank
    p(3, 27, C.O, 4, 1); p(19, 27, C.O, 4, 1);                                                     // feet
  }
  // the checklist clipboard lying flat (34x26): brown board, silver clip, a sheet with 5 tick-box lines
  function clipboard(p) {
    p(0, 2, C.O, 34, 24); p(1, 3, C.B1, 32, 21); p(1, 3, C.B0, 32, 1); p(1, 23, C.B2, 32, 1); p(1, 24, C.B3, 32, 1); // board + its edge
    p(2, 4, C.O, 30, 19); p(3, 5, C.P0, 28, 17); p(30, 5, C.P2, 1, 17); p(3, 21, C.P2, 28, 1);   // the sheet
    for (let i = 0; i < 5; i++) {
      const y = 7 + i * 3, done = i < 2;
      p(5, y, C.ink, 2, 2); if (done) { p(5, y, C.N2, 2, 2); p(5, y, C.N0); }                     // tick box
      p(9, y, C.grey2, [16, 12, 18, 10, 14][i], 1);                                                // the line
    }
    p(10, 0, C.O, 14, 6); p(11, 1, '#e8e4dc', 12, 4); p(11, 4, C.grey, 12, 1); p(15, 2, C.O, 4, 1); p(22, 1, C.grey, 1, 3); p(11, 1, C.P0, 3, 1); // silver clip
  }
  // a rotary desk telephone (26x22), bottle green bakelite, handset in its cradle, cream dial
  function phone(p) {
    const g0 = C.L0, g1 = C.L1, g2 = C.L2;
    p(1, 1, C.O, 6, 6); p(19, 1, C.O, 6, 6); p(5, 2, C.O, 16, 4);                                 // handset
    p(2, 2, g1, 4, 4); p(20, 2, g1, 4, 4); p(6, 3, g1, 14, 2); p(2, 2, g0, 4, 1); p(20, 2, g0, 4, 1); p(6, 3, g0, 14, 1);
    p(5, 6, C.O, 16, 2); p(6, 6, g2, 14, 1);                                                       // cradle
    p(4, 8, C.O, 18, 1); p(3, 9, C.O, 20, 1); p(2, 10, C.O, 22, 11); p(1, 20, C.O, 24, 2);        // body
    p(5, 9, g1, 16, 1); p(3, 10, g1, 20, 10); p(5, 9, g0, 16, 1); p(3, 10, g0, 1, 9); p(21, 11, g2, 2, 9); p(2, 20, g2, 22, 1);
    p(8, 11, C.O, 10, 8); p(7, 12, C.O, 12, 6); p(9, 12, C.P1, 8, 6); p(8, 13, C.P1, 10, 4);        // dial
    [[10, 13], [12, 12], [14, 12], [16, 13], [16, 15], [10, 16]].forEach(([x, y]) => p(x, y, C.P3));
    p(12, 14, C.O, 2, 2); p(15, 16, C.ink, 2, 1);                                                  // hub, finger stop
    p(0, 12, C.O, 2, 1); p(0, 13, C.ink, 1, 3); p(1, 16, C.ink, 1, 1); p(0, 17, C.ink, 1, 3);       // curly cord off the left
  }
  // standing photo frame (16x21, decoration only): a wooden frame, the auditor's ginger cat on the lawn
  function photo(p) {
    p(0, 0, C.O, 16, 20); p(1, 1, C.B1, 14, 18); p(1, 1, C.B0, 14, 1); p(1, 1, C.B0, 1, 17); p(14, 2, C.B2, 1, 17); p(1, 18, C.B2, 14, 1);
    p(2, 2, C.O, 12, 16); p(3, 3, C.U0, 10, 14); p(3, 13, '#9ac060', 10, 4);                        // the photo: sky, a lawn
    p(4, 7, C.O, 8, 8); p(4, 5, C.O, 2, 3); p(10, 5, C.O, 2, 3);                                   // the cat: head and ears
    p(5, 8, C.T0, 6, 6); p(5, 6, C.T0, 1, 2); p(10, 6, C.T0, 1, 2); p(5, 7, C.T0, 6, 1); p(6, 11, '#f2c89a', 4, 2);
    p(6, 8, C.T1, 1, 1); p(9, 8, C.T1, 1, 1);                                                      // stripes
    p(6, 10, C.O); p(9, 10, C.O); p(7, 11, C.mouth, 2, 1);                                         // eyes, nose
    p(4, 15, C.O, 8, 2); p(5, 15, C.T0, 6, 2);                                                     // shoulders
    p(3, 3, '#cfe6f0', 3, 1); p(3, 4, '#cfe6f0');                                                  // glint on the glass
    p(11, 20, C.O, 4, 1);                                                                          // the stand's foot behind
  }
  // pencil cup (12x26): a pencil, a red pen and a blue pen in a tin cup with a blue band
  function pens(p) {
    p(1, 2, C.O, 4, 12); p(2, 3, C.S1, 2, 11); p(2, 3, C.S0, 1, 11); p(2, 0, C.O, 2, 2); p(2, 1, C.P2, 2, 1); p(2, 0, C.ink, 1, 1); // yellow pencil
    p(5, 4, C.O, 3, 10); p(6, 5, C.R1, 1, 9); p(6, 4, C.P1);                                       // red pen
    p(8, 6, C.O, 3, 8); p(9, 6, C.U1, 1, 8);                                                       // blue pen
    p(0, 12, C.O, 12, 14); p(1, 13, C.grey, 10, 12); p(1, 13, '#e8e4dc', 10, 1); p(2, 14, '#e8e4dc', 1, 10); p(8, 14, C.grey2, 2, 11);
    p(1, 17, C.U1, 10, 3); p(1, 17, C.U0, 10, 1);                                                  // label band
  }
  // the auditor's mug (16x17): tea in the top, teal glaze, a white heart, handle on the right
  function mug(p) {
    p(10, 5, C.O, 6, 9); p(11, 6, '#4aa8a0', 4, 7); p(11, 7, C.O, 3, 5);                           // handle
    p(0, 1, C.O, 12, 16); p(1, 2, '#4aa8a0', 10, 14); p(1, 2, '#7ad0c8', 10, 1);
    p(1, 3, C.B3, 10, 3); p(2, 3, '#6a4028', 8, 1); p(3, 4, '#8a5a36', 3, 1);                      // the tea, seen from above
    p(1, 6, '#307a74', 10, 1); p(2, 7, '#7ad0c8', 1, 7); p(1, 15, '#307a74', 10, 1);
    p(4, 9, '#fff', 2, 1); p(7, 9, '#fff', 2, 1); p(4, 10, '#fff', 5, 1); p(5, 11, '#fff', 3, 1); p(6, 12, '#fff');  // heart
  }
  // a tin of biscuits with the lid off (22x20), happy days only
  function biscuits(p) {
    p(2, 0, C.O, 9, 7); p(3, 1, '#e0a860', 7, 6); p(4, 2, '#b8803a'); p(7, 4, '#b8803a'); p(8, 2, '#b8803a');       // a ginger nut
    p(11, 1, C.O, 9, 6); p(12, 2, '#6a3a20', 7, 5); p(13, 2, C.P1, 5, 1);                          // a bourbon
    p(0, 5, C.O, 22, 15); p(1, 6, C.U1, 20, 13); p(1, 6, C.brass, 20, 2); p(1, 6, C.brass2, 20, 1);
    for (let x = 3; x < 21; x += 5) p(x, 8, C.U2, 2, 11);
    p(1, 12, C.R1, 20, 1); p(1, 16, C.R1, 20, 1); p(1, 18, C.U2, 20, 1);
  }
  // the audit envelope propped against the in-tray's front (26x15): leaning back 2 px, seal side out
  function envLean(p) {
    const w = 24, off = y => 2 - (y >> 2), sh = 'rgba(59,36,24,0.35)';
    for (let y = 1; y < 10; y++) p(off(y) - 1, y, sh);
    p(1, 14, sh, w, 1);
    for (let y = 0; y < 14; y++) {
      const x = off(y);
      if (y === 0 || y === 13) { p(x, y, C.O, w, 1); continue; }
      p(x, y, C.O); p(x + w - 1, y, C.O); p(x + 1, y, y === 1 ? C.P0 : y === 12 ? C.P2 : C.P1, w - 2, 1);
    }
    [[1, 1], [2, 3], [3, 5], [4, 7], [5, 9], [6, 10]].forEach(([y, u]) => { p(off(y) + u, y, C.P3, 2, 1); p(off(y) + w - 2 - u, y, C.P3, 2, 1); });
    p(off(6) + 9, 5, C.O, 6, 5); p(off(6) + 10, 6, C.R1, 4, 3); p(off(6) + 10, 6, C.R0, 2, 1);       // wax seal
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
      envelope: !!st.envelope, ref: !!st.ref, fired: !!st.fired || st.tint === 'fired', wob: st.wob || {}, cold: !!st.cold, owned: Array.isArray(st.owned) ? st.owned : [],
    };
  }

  // electric bar heater (18x20): cream case, dark grille with three glowing bars, a knob and a dial, two feet
  function heater(p) {
    p(1, 0, C.O, 16, 1); p(0, 1, C.O, 18, 17); p(1, 1, C.W0, 16, 16); p(1, 1, C.P0, 16, 1); p(15, 2, C.W2, 2, 15); p(1, 16, C.W3, 16, 1);
    p(2, 3, C.O, 13, 10); p(3, 4, '#4a3020', 11, 8);
    [5, 7, 9].forEach(y => { p(3, y, '#e8703a', 11, 1); p(5, y, '#ffb050', 7, 1); p(7, y, '#ffe8a0', 3, 1); });
    p(3, 13, C.brass, 11, 1);                                                                      // brass trim
    p(3, 14, C.O, 3, 2); p(4, 14, C.grey, 1, 1); p(10, 14, C.O, 4, 2); p(11, 14, C.R1, 2, 1);      // knob, dial
    p(2, 18, C.O, 4, 2); p(12, 18, C.O, 4, 2); p(3, 18, C.grey2, 2, 1); p(13, 18, C.grey2, 2, 1);  // feet
  }
  // a small desk cactus (12x20) in a terracotta pot, two arms and a pink flower (not the sill plant)
  function cactus(p) {
    p(4, 2, C.O, 4, 11); p(5, 3, C.G1, 2, 10); p(5, 3, C.G0, 1, 10); p(5, 1, C.O, 2, 1);           // trunk
    p(5, 0, '#f08ab0', 2, 1); p(5, 1, '#f08ab0', 2, 1); p(4, 0, C.O); p(7, 0, C.O);                // flower
    p(1, 4, C.O, 3, 7); p(2, 5, C.G1, 1, 5); p(2, 9, C.G1, 3, 1); p(1, 10, C.O, 3, 1);             // left arm
    p(8, 2, C.O, 3, 6); p(9, 3, C.G1, 1, 4); p(7, 6, C.G1, 3, 1); p(8, 7, C.O, 3, 1); p(9, 3, C.G0); // right arm
    p(6, 5, C.P0); p(5, 8, C.P0); p(6, 11, C.P0); p(2, 6, C.P0); p(9, 4, C.P0);                    // spines
    p(0, 12, C.O, 12, 3); p(1, 13, C.T0, 10, 1);                                                   // pot rim
    p(1, 15, C.O, 10, 5); p(2, 15, C.T1, 8, 4); p(2, 15, C.T0, 2, 4); p(8, 15, C.T2, 1, 4);        // pot
  }
  // a magnifying glass lying flat (22x10): brass rim, pale glass with a glint, wooden handle to the right
  function lens(p) {
    const hw = [3, 5, 6, 6, 6, 6, 5, 3], cx = 6;
    hw.forEach((h, y) => p(cx - h, y + 1, C.O, h * 2 + 1, 1)); p(cx - 2, 0, C.O, 5, 1); p(cx - 2, 9, C.O, 5, 1);
    hw.forEach((h, y) => { if (y > 0 && y < 7) p(cx - h + 1, y + 1, C.brass, h * 2 - 1, 1); });
    [[2, 3], [3, 4], [4, 4], [5, 4], [6, 3]].forEach(([y, h]) => p(cx - h + 1, y, '#cfe6f0', h * 2 - 1, 1));
    p(cx - 2, 3, '#ffffff', 2, 1); p(cx - 3, 4, '#ffffff', 1, 1); p(cx + 1, 6, '#a8cce0', 3, 1);   // glint
    p(12, 4, C.O, 3, 3); p(13, 5, C.brass, 1, 1);                                                  // ferrule
    p(14, 4, C.O, 8, 4); p(15, 5, C.B1, 6, 2); p(15, 5, C.B0, 6, 1); p(21, 5, C.B2, 1, 2);         // handle
  }

  // shop items the desk can show (st.owned: ids), each in its reserved spot in L: [shadow width, shadow dx, sprite]
  const OWN = { heater: [16, 3, heater], photo: [13, 3, photo], cactus: [10, 2, cactus], adder: [24, 3, adder], lens: [20, 2, lens], mug: [12, 2, mug] };
  const ownedIn = st => Object.keys(OWN).filter(id => st.owned.includes(id));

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
      A.boxOwned = ownedIn(st); // the box sprite packs these (art.js box_packed reads it; desk.js redraws the box itself)
      foot(p, L.box, 50, 4); D('box_packed', L.box);
    } else {
      const at = (fn, r, ...a) => fn(pen(ctx, r.x, r.y), ...a);
      // the blotter lies flat under the front row, so it goes down first
      foot(p, L.blotter, L.blotter.w - 2, 3); blotter(pen(ctx, L.blotter.x, L.blotter.y), L.blotter);
      // back row: the letter trays; the envelope leans on the in-tray
      foot(p, L.intray); files(pen(ctx, L.intray.x, L.intray.y), L.intray.w, L.intray.h, st.files, 0);
      foot(p, L.outtray); files(pen(ctx, L.outtray.x, L.outtray.y), L.outtray.w, L.outtray.h, st.out, 1);
      if (st.envelope) at(envLean, L.envelope);
      // middle row
      foot(p, L.clipboard, 32, 2); at(clipboard, L.clipboard);
      foot(p, L.book, 34, 3); at(book, L.book);
      if (st.mood === 'happy') { p(L.biscuits.x + 3, L.biscuits.y + L.biscuits.h - 1, SHADOW, 20, 1); at(biscuits, L.biscuits); }
      // front row
      p(L.ledger.x + 2, L.ledger.y + L.ledger.h, SHADOW, L.ledger.w, 1); ledger(pen(ctx, L.ledger.x, L.ledger.y));
      p(L.stand.x + 2, L.stand.y + L.stand.h, SHADOW, L.stand.w, 1); at(stand, L.stand, L.stand.w);
      p(L.approve.x + 14, L.approve.y + 12, SHADOW, 1, 9); at(stamp, L.approve, C.N1, C.N2, 0);
      p(L.return.x + 14, L.return.y + 12, SHADOW, 1, 9); at(stamp, L.return, C.R1, C.R2, 1);
      // bought items in their reserved spots
      ownedIn(st).forEach(id => { const r = L[id], o = OWN[id]; foot(p, r, o[0], o[1]); at(o[2], r); });
    }
    // 3 time of day: one veil over the room, a fresh sky in the panes, then the lamp and its light on top
    const veil = A.veil(t);
    if (veil) {
      ctx.fillStyle = veil; ctx.fillRect(0, 0, W, H);
      if (t === 'night') { ctx.fillStyle = 'rgba(16,20,50,0.22)'; ctx.fillRect(0, 0, W, H); } // after hours the room sinks deeper, so the lamp carries it
      ctx.save(); panes(ctx); ctx.clip(); sky(p, t); ctx.restore();
    }
    if (st.cold) { ctx.save(); panes(ctx); ctx.clip(); frost(p, t); ctx.restore(); }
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
    add('clipboard', L.clipboard);
    add('intray', L.intray);
    if (st.envelope) add('envelope', { x: L.envelope.x - 1, y: L.envelope.y, w: L.envelope.w + 2, h: 17 });
    add('outtray', L.outtray);
    if (st.mood === 'happy') add('biscuits', { x: L.biscuits.x, y: L.biscuits.y - 1, w: L.biscuits.w + 1, h: L.biscuits.h + 1 });
    const own = ownedIn(st);
    if (own.includes('adder')) add('adder', L.adder);
    if (own.includes('lens')) add('lens', { x: L.lens.x - 3, y: L.lens.y - 2, w: L.lens.w + 6, h: 16 });
    if (own.includes('mug')) add('mug', { x: L.mug.x, y: L.mug.y - 1, w: W - L.mug.x, h: L.mug.h + 3 });
    add('ledger', L.ledger);
    add('approve', { x: L.stamps.x, y: L.stamps.y, w: L.stamps.w >> 1, h: L.stamps.h }); add('return', { x: L.stamps.x + (L.stamps.w >> 1), y: L.stamps.y, w: L.stamps.w >> 1, h: L.stamps.h });
    return z;
  }
  function zoneAt(st, x, y) { const z = zones(st); for (let i = z.length - 1; i >= 0; i--) { const r = z[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r; } return null; }

  // one shop item on its own, at 1x, top-left at (x, y): for the shop cards (size: L[id].w x L[id].h)
  function item(ctx, id, x, y) { const o = OWN[id]; if (!o || !ctx) return; ctx.save(); ctx.imageSmoothingEnabled = false; o[2](pen(ctx, x | 0, y | 0)); ctx.restore(); }
  AX.OFFICE2 = { W, H, SC, DESK, L, OWNED: Object.keys(OWN), item, draw, zones, zoneAt, sprites: { heater, cactus, lens, book, files, ledger, blotter, pens, stamp, stand, adder, clipboard, phone, photo, mug, biscuits, envLean } };
})();
