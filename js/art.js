// Axin' ur Taxin' - pixel art, drawn in code (Mira, Pixel Artist)
// Every sprite is fillRect pixel art at 1x; the caller scales the canvas.
// AX.ART.draw(ctx, name, x, y, opts) / AX.ART.size(name) / AX.ART.names
// Extras: AX.ART.SIZES, AX.ART.POS (where props sit on desk_bg), AX.ART.PAL.
(function () {
  const AX = window.AX = window.AX || {};

  // ---------- palette: one small cosy set ----------
  const PAL = {
    O: '#3b2418',            // outline (warm dark brown, never black)
    ink: '#2b2a3a',
    W0: '#f2e0b8', W1: '#ead6ab', W2: '#dcc597', W3: '#c4a674', // wall cream
    P0: '#fffaf0', P1: '#f7f0dc', P2: '#e3d7b8', P3: '#c2b48e', // paper
    M0: '#f6cd6a', M1: '#e8b44a', M2: '#d49a2e', M3: '#a8731e', M4: '#6e4914', // mustard desk
    B0: '#c08658', B1: '#9a6440', B2: '#74472b', B3: '#4f2e1c', // wood
    D0: '#cf9464', D1: '#b5764a', D2: '#8f5634',               // door wood
    G0: '#8fcf6a', G1: '#5fa04a', G2: '#3d7a35', G3: '#255227', // leaf green
    Y0: '#d8cf5a', Y1: '#a8b040', Y2: '#7a8a30',               // sickly green
    K0: '#c89a50', K1: '#a8742e', K2: '#7a5020',               // crispy brown
    T0: '#e0845a', T1: '#c8643c', T2: '#94442a',               // terracotta
    L0: '#6fb08a', L1: '#3d7a5a', L2: '#28563e',               // lamp shade green
    R0: '#ec6a5a', R1: '#d2463c', R2: '#99302b',               // red
    N0: '#7ac070', N1: '#3f8f4a', N2: '#2a6634',               // stamp green
    U0: '#7aa6d8', U1: '#3c6fb0', U2: '#2f4a7a',               // blue
    S0: '#fff07a', S1: '#f6d84a', S2: '#d8b030',               // sticky yellow
    brass: '#e0b850', brass2: '#fff3b0', grey: '#a8a49a', grey2: '#77736a',
    kraft: '#c8955a', kraft2: '#a07040', kraft3: '#7a5230',
    mouth: '#7a2e2a', blush: '#f08a7a',
  };
  const C = PAL;

  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f))); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };

  // pixel pen bound to an origin
  function pen(ctx, ox, oy) {
    const p = (x, y, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w || 1, h || 1); };
    p.line = (x0, y0, x1, y1, c, b) => {
      b = b || 1; x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
      for (let i = 0; i < 400; i++) { p(x0, y0, c, b, b); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    };
    p.curve = (x0, y0, cx, cy, x1, y1, c, b) => {
      b = b || 1; const o = Math.floor(b / 2);
      for (let i = 0; i <= 28; i++) { const t = i / 28, u = 1 - t; p(Math.round(u * u * x0 + 2 * u * t * cx + t * t * x1) - o, Math.round(u * u * y0 + 2 * u * t * cy + t * t * y1) - o, c, b, b); }
    };
    p.disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * .6)); p(cx - w, cy + y, c, w * 2 + 1, 1); } };
    p.ring = (x, y, w, h, c, b) => { // ellipse outline inside w x h
      b = b || 2; const rx = w / 2, ry = h / 2, cx = x + rx, cy = y + ry;
      for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; p(Math.floor(cx + Math.cos(a) * (rx - b / 2) - b / 2), Math.floor(cy + Math.sin(a) * (ry - b / 2) - b / 2), c, b, b); }
    };
    p.box = (x, y, w, h, fill, out) => { p(x, y, out || C.O, w, h); p(x + 1, y + 1, fill, w - 2, h - 2); };
    p.dither = (x, y, w, h, c, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (((i + j) & 1) === 0 && (!k || ((i >> 1) + (j >> 1)) % k === 0)) p(x + i, y + j, c); };
    return p;
  }

  // 3x5 digits for calendar / tally
  const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
  function digits(p, x, y, str, c, s) {
    s = s || 1; str = String(str);
    for (let k = 0; k < str.length; k++) { const d = DIG[+str[k]]; if (!d) continue; for (let i = 0; i < 15; i++) if (d[i] === '1') p(x + k * 4 * s + (i % 3) * s, y + Math.floor(i / 3) * s, c, s, s); }
  }

  // ---------- sizes (w x h at 1x) ----------
  const SIZES = {
    desk_bg: [180, 320],
    door_open: [48, 140], door_half: [48, 140], door_shut: [48, 140],
    boss_smile: [32, 32], boss_neutral: [32, 32], boss_scowl: [32, 32], newboss: [32, 32],
    plant_perky: [24, 40], plant_droopy: [24, 40], plant_limp: [24, 40], plant_crispy: [24, 40],
    lamp_steady: [32, 48], lamp_wobble: [32, 48], lamp_flicker: [32, 48], lamp_dim: [32, 48],
    clock: [20, 20], calendar: [20, 24],
    intray_0: [36, 30], intray_1: [36, 30], intray_2: [36, 30], intray_3: [36, 30], outtray: [36, 30],
    envelope: [16, 11], envelope_lean: [18, 13], letter: [16, 14],
    rulebook: [20, 26], rulebook_open: [120, 80], ribbon: [6, 22],
    form: [120, 150], idcard: [48, 30], receipt: [30, 44],
    row_name: [10, 10], row_address: [10, 10], row_money: [10, 10], row_date: [10, 10], row_item: [10, 10], row_signature: [10, 10],
    stamp_approve: [24, 28], stamp_return: [24, 28], mark_approve: [40, 20], mark_return: [40, 20],
    flag: [28, 16], sticky: [28, 28], biscuits: [22, 16], mug: [14, 12], clipboard: [18, 26], adder: [22, 24],
    rule_pets: [16, 16], rule_snacks: [16, 16], rule_car: [16, 16], rule_name: [16, 16], rule_address: [16, 16],
    rule_total: [16, 16], rule_late: [16, 16], rule_grace: [16, 16], rule_morale: [16, 16], rule_signature: [16, 16],
    ledger: [120, 150],
    ico_tick: [10, 10], ico_cross: [10, 10], ico_sticky: [10, 10], ico_clock: [10, 10], ico_drawer: [10, 10],
    ico_wage: [10, 10], ico_star: [10, 10], ico_rent: [10, 10], ico_heat: [10, 10], ico_food: [10, 10], ico_catfood: [10, 10], ico_coin: [10, 10], ico_lock: [10, 10], ico_shop: [10, 10], ico_cart: [10, 10], ico_heater: [10, 10], ico_mug: [10, 10], ico_photo: [10, 10], ico_cactus: [10, 10], ico_lens: [10, 10], ico_adder: [10, 10],
    box: [56, 40], box_packed: [56, 60], refcard: [64, 40], strike: [40, 6], tally: [16, 14],
    tp_tuck: [32, 32], tp_1: [32, 32], tp_2: [32, 32], tp_3: [32, 32], tp_4: [32, 32], tp_5: [32, 32], tp_6: [32, 32], tp_7: [32, 32],
    // build 12: the boss's clues on the window sill (seen above an open return), check icons, signatures, job board icons
    sill_plant_perky: [18, 28], sill_plant_droopy: [18, 28], sill_plant_limp: [18, 28], sill_plant_crispy: [18, 28],
    sill_lamp_steady: [20, 30], sill_lamp_wobble: [20, 30], sill_lamp_flicker: [20, 30], sill_lamp_dim: [20, 30],
    chk_names: [10, 10], chk_sum: [10, 10], chk_signature: [10, 10], chk_dates: [10, 10], chk_filed: [10, 10],
    sig_0: [48, 16], sig_1: [48, 16], sig_2: [48, 16], sig_3: [48, 16], sig_4: [48, 16], sig_5: [48, 16],
    photo_frame: [14, 18],
    prof_auditor: [26, 26], prof_stock: [26, 26], prof_expenses: [26, 26], prof_customs: [26, 26],
  };
  // Stretchable sprites honour opts.w / opts.h: form, ledger, rulebook_open, sticky, refcard, flag, strike (w only).
  const STRETCH = { form: 1, ledger: 1, rulebook_open: 1, sticky: 1, refcard: 1, flag: 1, strike: 1 };

  // Where props sit on desk_bg (top-left at 1x). Desk top runs y 176..204; prop bases rest on y ~200.
  const POS = {
    window: { x: 10, y: 22, w: 86, h: 90 },
    door: { x: 126, y: 36 },        // door_* (48x140), bottom tucks behind the desk edge at y 176
    clock: { x: 101, y: 22 },       // 20x20, face centre (111,32)
    calendar: { x: 101, y: 50 },    // 20x24
    refcard: { x: 22, y: 116 },     // 64x40 pinned on the wall under the window (bad reference)
    plant: { x: 4, y: 160 },        // 24x40
    intray: { x: 30, y: 170 },      // 36x30
    outtray: { x: 68, y: 170 },     // 36x30
    envelope: { x: 40, y: 0 },      // y depends on stack: sits on the top sheet (see AX.ART.stackTop)
    rulebook: { x: 108, y: 174 },   // 20x26 standing
    mug: { x: 130, y: 188 },        // 14x12
    biscuits: { x: 54, y: 190 },    // 22x16, in front of the trays
    lamp: { x: 146, y: 152 },       // 32x48
    box: { x: 62, y: 162 },         // 56x40 (fired)
    box_packed: { x: 62, y: 142 },  // 56x60, same footprint as box: its bottom 40 rows are the box
    clockCentre: { x: 111, y: 32 },
  };
  const STACK_ROWS = [0, 4, 10, 18];

  const art = {};

  // ================= desk scene =================
  const SKY = {
    morning: { b: ['#9cc6e8', '#cfe0e4', '#f8d0a8'], sun: [10, 50, 5, '#fff0b0'], city: '#8a9ab0', veil: 'rgba(255,200,150,0.06)' },
    noon: { b: ['#5aa0e0', '#7ab8ec', '#a8d4f4'], sun: [62, 9, 5, '#fff6c0'], cloud: 1, city: '#6f86a6', veil: null },
    afternoon: { b: ['#6aa4d8', '#b0c8d4', '#f0d098'], sun: [58, 28, 5, '#ffe080'], cloud: 1, city: '#7a7c96', veil: 'rgba(255,170,70,0.08)' },
    dusk: { b: ['#4a4a8a', '#c0608a', '#f8a050'], sun: [38, 60, 7, '#ffb040'], city: '#3e3456', lit: '#ffd070', veil: 'rgba(110,50,90,0.24)' },
    night: { b: ['#141a3a', '#1e2650', '#2e3466'], moon: 1, stars: 1, city: '#0e1026', lit: '#ffd070', veil: 'rgba(16,20,50,0.5)' },
    fired: { b: ['#7e8084', '#8e9094', '#9c9ea2'], rain: 1, city: '#64666c', veil: 'rgba(80,84,96,0.4)' },
  };
  const GX = 14, GY = 26, GW = 78, GH = 80;

  // Office walls, one per job. Desk stays mustard in all of them.
  // b wall, top cornice [dark, mid, light], pat + pc/pc2 wallpaper, rail [cap, rail, shadow], pan/pl/ph panelling, style of panelling.
  const WALLS = [
    { b: C.W1, top: [C.W3, C.W2, C.W0], pat: 'stripe', pc: '#e2cc9c', rail: [C.W0, C.B0, C.B2], pan: '#b98a5a', pl: '#a87848', ph: '#c89a68', style: 'frame' },      // 0 cream stripes, oak frames
    { b: '#b4c49c', top: ['#7e9070', '#98aa86', '#c8d6b0'], pat: 'diamond', pc: '#a2b48a', pc2: '#c4d2ac', rail: ['#f4eedc', '#e0d8bc', '#a8a088'], pan: '#ebe4cc', pl: '#cbc2a2', ph: '#fbf6e6', style: 'bead' }, // 1 sage, cream beadboard
    { b: '#d6aca4', top: ['#a0706c', '#bc8c86', '#e6c4bc'], pat: 'sprig', pc: '#b8807c', pc2: '#8fa878', rail: ['#ecd0c8', '#8a5a40', '#5a3624'], pan: '#7a4c34', pl: '#5e3826', ph: '#946048', style: 'frame' }, // 2 dusty rose, walnut
    { b: '#a9bccb', top: ['#6e8296', '#8a9eb2', '#c4d2de'], pat: 'grid', pc: '#9aaebe', rail: ['#d0dce6', '#5a6a7a', '#3e4a58'], pan: '#e4e0d0', pl: '#b4ae98', ph: '#f6f2e6', style: 'tile' },  // 3 ministry blue, cream tiles
  ];
  function drawWall(p, w) {
    p(0, 0, w.b, 180, 176);
    if (w.pat === 'stripe') for (let x = 6; x < 180; x += 12) p(x, 4, w.pc, 2, 133);
    else if (w.pat === 'diamond') for (let y = 10, r = 0; y < 134; y += 10, r++) for (let x = (r & 1) ? 11 : 5; x < 180; x += 12) { p(x, y - 1, w.pc); p(x - 1, y, w.pc, 3, 1); p(x, y + 1, w.pc); p(x, y, w.pc2); }
    else if (w.pat === 'sprig') for (let y = 12, r = 0; y < 132; y += 14, r++) for (let x = (r & 1) ? 13 : 4; x < 180; x += 18) { p(x, y, w.pc, 2, 2); p(x - 1, y + 2, w.pc2, 1, 2); p(x + 2, y + 2, w.pc2, 1, 1); p(x + 1, y + 2, w.pc2, 1, 3); }
    else if (w.pat === 'grid') { for (let y = 12; y < 136; y += 12) p(0, y, w.pc, 180, 1); for (let x = 6; x < 180; x += 12) for (let y = 5; y < 136; y += 2) p(x, y, w.pc); }
    p(0, 0, w.top[0], 180, 3); p(0, 3, w.top[1], 180, 1); p(0, 4, w.top[2], 180, 1);
    // dado rail + panelling
    p(0, 136, w.rail[0], 180, 1); p(0, 137, w.rail[1], 180, 2); p(0, 139, w.rail[2], 180, 1);
    p(0, 140, w.pan, 180, 36);
    if (w.style === 'frame') for (let x = 4; x < 180; x += 30) { p(x, 144, w.pl, 24, 1); p(x, 144, w.pl, 1, 32); p(x + 1, 145, w.ph, 23, 1); p(x + 23, 145, w.pl, 1, 31); }
    else if (w.style === 'bead') for (let x = 3; x < 180; x += 7) { p(x, 140, w.pl, 1, 36); p(x + 1, 140, w.ph, 1, 36); }
    else if (w.style === 'tile') { for (let y = 140; y < 176; y += 7) { p(0, y, w.pl, 180, 1); p(0, y + 1, w.ph, 180, 1); } for (let y = 140, r = 0; y < 176; y += 7, r++) for (let x = (r & 1) ? 4 : 0; x < 180; x += 8) p(x, y, w.pl, 1, 7); }
  }

  function drawSky(p, t) {
    const s = SKY[t] || SKY.noon;
    for (let y = 0; y < GH; y++) {
      const f = y / GH; const i = f < .42 ? 0 : f < .72 ? 1 : 2; p(GX, GY + y, s.b[i], GW, 1);
      // dither the band edges
      const e = [Math.round(GH * .42), Math.round(GH * .72)];
      if (y === e[0] - 1 || y === e[1] - 1) for (let x = (y & 1); x < GW; x += 2) p(GX + x, GY + y, s.b[i + 1]);
    }
    if (s.stars) [[6, 6], [20, 14], [33, 4], [48, 20], [70, 6], [12, 26], [58, 34], [28, 30], [74, 26], [42, 10]].forEach(([x, y], k) => p(GX + x, GY + y, k % 3 ? '#c8d0f0' : '#fff6d0'));
    if (s.moon) { p.disc(GX + 60, GY + 13, 6, '#f4ecd0'); p.disc(GX + 63, GY + 11, 5, s.b[0]); }
    if (s.sun) { const [x, y, r, c] = s.sun; p.disc(GX + x, GY + y, r + 2, shade(c, .97) + ''); p.disc(GX + x, GY + y, r, c); p.disc(GX + x - 1, GY + y - 1, Math.max(1, r - 3), '#fffbe8'); }
    if (s.cloud) { const cl = (x, y) => { p(GX + x + 2, GY + y, '#ffffff', 10, 3); p(GX + x, GY + y + 2, '#ffffff', 16, 3); p(GX + x + 1, GY + y + 5, '#dfe8f2', 14, 1); }; cl(6, 10); cl(48, 40); }
    // rooftops
    const bl = [[0, 10, 14], [10, 8, 22], [18, 12, 10], [30, 9, 27], [39, 14, 16], [53, 8, 31], [61, 10, 12], [71, 7, 20]];
    bl.forEach(([x, w, h], k) => {
      p(GX + x, GY + GH - h, s.city, w, h);
      if (k === 3 || k === 5) p(GX + x + (w >> 1), GY + GH - h - 4, s.city, 1, 4);
      if (s.lit) for (let yy = GY + GH - h + 3; yy < GY + GH - 2; yy += 4) for (let xx = 2; xx < w - 1; xx += 3) if ((xx * 7 + yy * 3 + k) % 5 < 2) p(GX + x + xx, yy, s.lit);
    });
    if (s.rain) for (let k = 0; k < 26; k++) { const x = (k * 29) % GW, y = (k * 17) % (GH - 6); p.line(GX + x, GY + y, GX + Math.max(0, x - 2), GY + y + 4, '#c4c8cc'); }
  }

  art.desk_bg = function (p, o, ctx, ox, oy) {
    const t = SKY[o.tint] ? o.tint : 'noon';
    // wall: a different office for each job (opts.wall, modulo WALLS)
    const wl = WALLS[(((o.wall | 0) % WALLS.length) + WALLS.length) % WALLS.length];
    drawWall(p, wl);
    // window: frame, sill
    p(10, 22, C.O, 86, 86); p(11, 23, C.P1, 84, 84); p(12, 24, C.P0, 82, 1); p(12, 105, C.P2, 82, 1);
    p(GX - 1, GY - 1, C.P3, GW + 2, GH + 2);
    drawSky(p, t);
    const mull = () => { p(GX + 38, GY, C.P1, 2, GH); p(GX + 38, GY, C.P0, 1, GH); p(GX, GY + 38, C.P1, GW, 2); p(GX, GY + 39, C.P2, GW, 1); };
    mull();
    p(6, 107, C.O, 94, 6); p(7, 108, C.P1, 92, 3); p(7, 108, C.P0, 92, 1); p(7, 111, C.P3, 92, 1); p(8, 113, C.W3, 90, 1);
    // desk top (mustard)
    p(0, 175, C.O, 180, 1); p(0, 176, C.M1, 180, 28); p(0, 176, C.M0, 180, 1);
    [[8, 180, 22], [60, 183, 30], [120, 181, 18], [150, 186, 20], [24, 192, 26], [96, 196, 34], [140, 199, 24], [4, 200, 14]].forEach(([x, y, w]) => p(x, y, C.M2, w, 1));
    // leather blotter
    p(40, 185, C.O, 100, 15); p(41, 186, '#557a4e', 98, 13); p(41, 186, '#6a9060', 98, 1);
    p(41, 186, C.B2, 6, 13); p(133, 186, C.B2, 6, 13); p(41, 186, C.B1, 6, 1); p(133, 186, C.B1, 6, 1);
    // lip
    p(0, 204, C.O, 180, 1); p(0, 205, C.M0, 180, 1); p(0, 206, C.M2, 180, 2); p(0, 208, C.O, 180, 1);
    // front: pedestals + kneehole
    p(0, 209, C.M2, 180, 111);
    p(62, 209, C.O, 56, 111); p(63, 209, C.B3, 54, 111); p(63, 209, '#2e1a10', 54, 6);
    p(63, 300, C.B2, 54, 20); for (let y = 304; y < 320; y += 5) p(63, y, C.B3, 54, 1); p(80, 300, C.B3, 1, 4); p(100, 305, C.B3, 1, 4); p(70, 310, C.B3, 1, 4);
    p(61, 209, C.M3, 1, 111); p(118, 209, C.M3, 1, 111);
    const drawer = (x, y, w, h, key) => {
      p(x, y, C.M3, w, h); p(x + 1, y + 1, C.M2, w - 2, h - 2); p(x + 1, y + 1, C.M1, w - 2, 1); p(x + 1, y + h - 2, shade(C.M2, .9), w - 2, 1);
      const cx = x + (w >> 1); p(cx - 6, y + 10, C.O, 12, 5); p(cx - 5, y + 11, C.brass, 10, 3); p(cx - 5, y + 11, C.brass2, 10, 1);
      if (key) { p(cx - 1, y + 19, C.O, 2, 3); }
    };
    [4, 122].forEach(x => { drawer(x, 213, 54, 30, 1); drawer(x, 247, 54, 30); drawer(x, 281, 54, 30); p(x, 314, C.M3, 54, 6); });
    // time-of-day veil, then fresh sky in the panes
    const sv = SKY[t];
    if (sv.veil) {
      ctx.fillStyle = sv.veil; ctx.fillRect(ox, oy, 180, 320);
      ctx.save(); ctx.beginPath();
      ctx.rect(ox + GX, oy + GY, 38, 38); ctx.rect(ox + GX + 40, oy + GY, GW - 40, 38); ctx.rect(ox + GX, oy + GY + 40, 38, GH - 40); ctx.rect(ox + GX + 40, oy + GY + 40, GW - 40, GH - 40);
      ctx.clip(); drawSky(p, t); ctx.restore();
    }
  };

  // ================= door with blinds =================
  function door(p, mode) {
    p(0, 0, C.O, 48, 140); p(1, 1, C.B1, 46, 139); p(1, 1, C.B0, 46, 1); p(1, 1, C.B0, 1, 139);
    p(4, 4, C.O, 40, 136); p(5, 5, C.D1, 38, 135); p(5, 5, C.D0, 38, 1); p(5, 5, C.D0, 1, 135); p(42, 5, C.D2, 1, 135);
    // glass
    const gx = 10, gy = 12, gw = 28, gh = 44;
    p(gx - 1, gy - 1, C.O, gw + 2, gh + 2);
    p(gx, gy, '#fbe9b0', gw, gh);
    // the boss's room behind: window glow + silhouette
    p(gx + 3, gy + 6, '#fff6d6', 9, 12); p(gx + 7, gy + 6, '#f0dca0', 1, 12);
    p(gx + 16, gy + 26, '#d8b880', 8, 18); p(gx + 17, gy + 19, '#d8b880', 6, 7); p(gx + 18, gy + 18, '#d8b880', 4, 1);
    p(gx, gy + gh - 6, '#e8cf90', gw, 6);
    const slat = (y, a, b) => { p(gx, y, a, gw, 1); p(gx, y + 1, b, gw, 1); };
    p(gx, gy, '#8f8670', gw, 2);
    let n = 0, a = '#f2ead8', b = '#c0b49a';
    if (mode === 'open') n = 2;
    else if (mode === 'half') { n = 10; a = '#ddd3bc'; b = '#a89c84'; }
    else { a = '#a89e88'; b = '#7e7562'; }
    if (mode === 'shut') { for (let y = gy + 2; y < gy + gh; y += 2) slat(y, a, b); p(gx, gy + gh - 1, '#6a6252', gw, 1); }
    else { for (let i = 0; i < n; i++) slat(gy + 2 + i * 2.5 | 0, a, b); p(gx, (gy + 2 + n * 2.5) | 0, '#8f8670', gw, 2); }
    // cord
    const cl = mode === 'shut' ? gh - 6 : mode === 'half' ? 30 : 18;
    p(gx + gw - 3, gy + 2, '#e8e0c8', 1, cl); p(gx + gw - 4, gy + 2 + cl, C.O, 3, 3); p(gx + gw - 3, gy + 3 + cl, C.brass, 1, 1);
    // nameplate
    p(15, 60, C.O, 18, 5); p(16, 61, C.brass, 16, 3); p(16, 61, C.brass2, 16, 1); p(18, 62, C.M4, 3, 1); p(22, 62, C.M4, 1, 1); p(24, 62, C.M4, 5, 1);
    // panels
    const panel = (y, h) => { p(10, y, C.D2, 28, h); p(11, y + 1, C.D1, 26, h - 2); p(11, y + h - 2, C.D0, 26, 1); p(36, y + 1, C.D0, 1, h - 2); };
    panel(70, 30); panel(106, 34);
    // knob
    p(34, 80, C.O, 6, 6); p(35, 81, C.brass, 4, 4); p(35, 81, C.brass2, 2, 1); p(36, 87, C.O, 2, 4); p(37, 88, C.brass, 1, 2);
  }
  // hung hinge-right, so the knob and blind cord sit on the left, in view of the zoomed desk crop
  const mirror = p => (x, y, c, w, h) => p(48 - x - (w || 1), y, c, w, h);
  art.door_open = p => door(mirror(p), 'open');
  art.door_half = p => door(mirror(p), 'half');
  art.door_shut = p => door(mirror(p), 'shut');

  // ================= portraits (32x32) =================
  function bust(p, o) {
    const sk = o.skin, sk2 = shade(sk, .84), hc = o.brow || o.hair || C.O;
    // body
    p(2, 25, C.O, 28, 7); p(4, 24, C.O, 24, 1);
    p(3, 26, o.top, 26, 6); p(5, 25, o.top, 22, 1); p(3, 31, shade(o.top, .78), 26, 1);
    // neck
    p(12, 21, C.O, 8, 5); p(13, 21, sk2, 6, 4);
    if (!o.noV) { p(13, 25, sk2, 6, 1); p(14, 26, sk2, 4, 1); p(15, 27, sk2, 2, 1); }
    // ears
    p(6, 12, C.O, 3, 6); p(7, 13, sk, 1, 4); p(23, 12, C.O, 3, 6); p(24, 13, sk, 1, 4);
    // head
    p(9, 5, C.O, 14, 18); p(8, 7, C.O, 16, 14);
    p(10, 6, sk, 12, 16); p(9, 8, sk, 14, 12);
    p(10, 21, sk2, 12, 1); p(9, 19, sk2, 1, 1); p(22, 19, sk2, 1, 1);
    // eyes
    const e = o.eyes || 'dot';
    if (e === 'dot') { p(12, 13, C.O, 2, 2); p(18, 13, C.O, 2, 2); p(12, 13, '#fff'); p(18, 13, '#fff'); }
    else if (e === 'tired') { p(12, 14, C.O, 2, 1); p(18, 14, C.O, 2, 1); p(12, 13, sk2, 2, 1); p(18, 13, sk2, 2, 1); p(12, 15, shade(sk, .76), 2, 1); p(18, 15, shade(sk, .76), 2, 1); }
    else if (e === 'happy') { p(12, 13, C.O, 2, 1); p(11, 14, C.O); p(14, 14, C.O); p(18, 13, C.O, 2, 1); p(17, 14, C.O); p(20, 14, C.O); }
    // brows
    const b = o.brows || 'flat';
    if (b === 'flat') { p(11, 11, hc, 4, 1); p(17, 11, hc, 4, 1); }
    else if (b === 'up') { p(11, 10, hc, 4, 1); p(17, 10, hc, 4, 1); }
    else if (b === 'angry') { p(11, 10, hc, 2, 1); p(13, 11, hc, 2, 1); p(17, 11, hc, 2, 1); p(19, 10, hc, 2, 1); }
    else if (b === 'worried') { p(11, 11, hc, 2, 1); p(13, 10, hc, 2, 1); p(17, 10, hc, 2, 1); p(19, 11, hc, 2, 1); }
    else if (b === 'raised') { p(11, 11, hc, 4, 1); p(17, 9, hc, 3, 1); p(20, 10, hc); }
    // nose
    p(15, 14, sk2, 2, 3); p(14, 17, sk2, 4, 1);
    if (o.nose) p(15, 16, o.nose, 2, 1);
    // mouth
    const m = o.mouth || 'flat', mc = o.lips || C.mouth, my = o.my || 19;
    if (m === 'flat') p(14, my, mc, 4, 1);
    else if (m === 'smile') { p(13, my - 1, mc); p(14, my, mc, 4, 1); p(18, my - 1, mc); }
    else if (m === 'grin') { p(13, my - 1, mc, 6, 2); p(14, my - 1, '#fff', 4, 1); p(14, my + 1, mc, 4, 1); }
    else if (m === 'frown') { p(13, my + 1, mc); p(14, my, mc, 4, 1); p(18, my + 1, mc); }
    else if (m === 'open') { p(14, my - 1, mc, 4, 3); p(13, my, mc, 1, 1); p(18, my, mc, 1, 1); p(15, my + 1, C.R1, 2, 1); }
    else if (m === 'smirk') { p(14, my, mc, 3, 1); p(17, my - 1, mc); }
    else if (m === 'small') p(15, my, mc, 2, 1);
    if (o.blush) { p(10, 16, C.blush, 2, 1); p(20, 16, C.blush, 2, 1); }
  }

  // Mr. Pemberton-Hale: bald, grey tufts, walrus moustache, round specs, red bow tie, brown tweed
  function boss(p, mood) {
    const sk = mood === 'scowl' ? '#eea488' : '#f2c4a0', gr = '#e2ded6', gr2 = '#a8a49a', bc = '#6a665e';
    bust(p, { skin: sk, top: '#6e4a34', brow: bc, eyes: mood === 'smile' ? 'happy' : 'dot', brows: 'none', mouth: 'none', blush: mood === 'smile', my: 20, noV: 1 });
    // shine + tufts
    p(12, 6, '#fde0c8', 4, 1); p(11, 7, '#fde0c8', 1, 1);
    p(6, 8, C.O, 4, 8); p(7, 9, gr, 3, 6); p(6, 9, gr, 1, 2); p(22, 8, C.O, 4, 8); p(22, 9, gr, 3, 6); p(25, 9, gr, 1, 2);
    p(7, 14, gr2, 2, 1); p(23, 14, gr2, 2, 1);
    // specs
    const s = C.O;
    [11, 17].forEach(x => { p(x, 12, s, 4, 1); p(x, 15, s, 4, 1); p(x - 1, 13, s, 1, 2); p(x + 4, 13, s, 1, 2); });
    p(15, 13, s, 2, 1);
    // bushy brows: the mood lives here
    if (mood === 'smile') { p(10, 9, bc, 5, 1); p(17, 9, bc, 5, 1); p(10, 10, bc, 1, 1); p(21, 10, bc, 1, 1); }
    else if (mood === 'scowl') { p(10, 9, bc, 2, 1); p(11, 10, bc, 3, 1); p(13, 11, bc, 2, 1); p(17, 11, bc, 2, 1); p(18, 10, bc, 3, 1); p(20, 9, bc, 2, 1);
      p(15, 7, '#d86a5a', 2, 1); p(14, 8, '#d86a5a', 1, 1); p(17, 8, '#d86a5a', 1, 1); p(3, 5, C.R1, 2, 1); p(2, 7, C.R1, 2, 1); p(27, 5, C.R1, 2, 1); p(28, 7, C.R1, 2, 1); }
    else { p(10, 10, bc, 5, 1); p(17, 10, bc, 5, 1); }
    // moustache: tips curl up (happy), flat, or droop (grim)
    p(11, 17, C.O, 10, 3); p(12, 17, gr, 8, 2); p(15, 17, gr2, 2, 1);
    if (mood === 'smile') { p(9, 15, C.O, 3, 2); p(20, 15, C.O, 3, 2); p(10, 16, gr, 2, 1); p(20, 16, gr, 2, 1); }
    else if (mood === 'scowl') { p(9, 18, C.O, 2, 4); p(21, 18, C.O, 2, 4); p(10, 19, gr, 1, 2); p(21, 19, gr, 1, 2); }
    else { p(10, 18, C.O, 1, 2); p(21, 18, C.O, 1, 2); p(11, 19, gr, 1, 1); p(20, 19, gr, 1, 1); }
    // mouth under moustache
    if (mood === 'smile') { p(12, 20, C.mouth, 8, 2); p(13, 20, '#fff', 6, 1); p(13, 22, C.mouth, 6, 1); }
    else if (mood === 'scowl') { p(13, 21, C.mouth, 6, 1); p(12, 22, C.mouth); p(19, 22, C.mouth); }
    else p(14, 21, C.mouth, 4, 1);
    // collar + bow tie
    p(12, 24, C.P1, 8, 3); p(11, 25, C.P1, 1, 2); p(20, 25, C.P1, 1, 2);
    p(11, 25, C.O, 4, 4); p(17, 25, C.O, 4, 4); p(12, 26, C.R1, 2, 2); p(18, 26, C.R1, 2, 2); p(14, 26, C.O, 4, 3); p(15, 27, C.R2, 2, 1);
    // tweed flecks + lapels
    p(8, 26, '#5a3a28', 1, 6); p(23, 26, '#5a3a28', 1, 6); p(5, 28, '#8a6448'); p(26, 29, '#8a6448'); p(9, 30, '#8a6448');
  }
  art.boss_smile = p => boss(p, 'smile');
  art.boss_neutral = p => boss(p, 'neutral');
  art.boss_scowl = p => boss(p, 'scowl');

  // the new boss (bad-reference intro): tight dark bun, half-moon glasses, teal suit, one brow up
  art.newboss = p => {
    const h = '#2a2030', h2 = '#4a3a50';
    p(13, 0, C.O, 8, 6); p(14, 1, h, 6, 4); p(15, 1, h2, 2, 1);
    bust(p, { skin: '#c98a5e', top: '#2f7a7a', brow: h, brows: 'raised', mouth: 'flat', lips: '#8a3040' });
    p(9, 4, C.O, 14, 3); p(10, 5, h, 12, 3); p(9, 7, h, 2, 4); p(21, 7, h, 2, 4); p(10, 8, h, 2, 1); p(20, 8, h, 2, 1); p(12, 5, h2, 5, 1);
    // half-moon specs
    [11, 17].forEach(x => { p(x, 14, C.brass, 4, 1); p(x, 15, C.brass, 1, 1); p(x + 3, 15, C.brass, 1, 1); p(x + 1, 16, C.brass, 2, 1); });
    p(15, 14, C.brass, 2, 1);
    // blouse + brooch
    p(13, 25, C.P0, 6, 3); p(14, 28, C.P0, 4, 1); p(9, 27, C.brass, 2, 2);
    p(11, 26, shade('#2f7a7a', .75), 1, 6); p(20, 26, shade('#2f7a7a', .75), 1, 6);
  };

  // Mr. Fennimore Tuck: small, round, tweed flat cap, grey tufts, very cross
  art.tp_tuck = p => {
    const sk = '#f2c9a8', gr = '#d0ccc4', cap = '#8a7650', cap2 = '#6a5838';
    bust(p, { skin: sk, top: '#5e6a3c', brow: '#a8a49a', brows: 'angry', mouth: 'open', blush: 1, nose: '#e8908a', my: 19 });
    // rounder cheeks
    p(8, 16, C.O, 1, 4); p(23, 16, C.O, 1, 4); p(9, 16, sk, 1, 4); p(22, 16, sk, 1, 4);
    // grey tufts
    p(5, 9, C.O, 4, 7); p(6, 10, gr, 3, 5); p(23, 9, C.O, 4, 7); p(23, 10, gr, 3, 5); p(5, 15, gr, 1, 1); p(26, 15, gr, 1, 1);
    // flat cap
    p(8, 2, C.O, 16, 8); p(9, 3, cap, 14, 6); p(9, 3, shade(cap, 1.12), 14, 1);
    p(6, 8, C.O, 20, 3); p(7, 9, cap2, 18, 1); p(16, 4, cap2, 1, 4); p(11, 5, cap2); p(20, 6, cap2); p(13, 7, cap2);
    // cross puff lines
    p(3, 4, C.R1, 2, 1); p(2, 6, C.R1, 2, 1); p(27, 4, C.R1, 2, 1); p(28, 6, C.R1, 2, 1);
    // tweed coat + scarf
    p(11, 24, '#c8643c', 10, 2); p(17, 26, '#c8643c', 3, 4); p(18, 26, '#94442a', 1, 4);
    p(5, 28, '#4a5430'); p(25, 27, '#4a5430'); p(8, 30, '#4a5430');
  };

  // 1 Crumbsworth Bakery: just a bakery. Shop-front badge: pink striped awning, sign, a loaf in the window.
  art.tp_1 = p => {
    const pk = '#e87a9a', pk2 = '#c0587a', crust = '#e0a860', crust0 = '#f2c47a', crust2 = '#b8803a';
    // chimney with a wisp of oven steam
    p(23, 0, C.O, 5, 5); p(24, 1, C.T1, 3, 4); p(24, 1, C.T0, 3, 1);
    p(20, 0, '#fffaf0'); p(19, 1, '#fffaf0'); p(20, 2, '#fffaf0');
    // shop body
    p(1, 4, C.O, 30, 28); p(2, 12, C.P1, 28, 19); p(2, 12, C.P0, 28, 1);
    // awning: pink + cream stripes, scalloped hem
    p(0, 3, C.O, 32, 1); p(0, 4, C.O, 1, 8); p(31, 4, C.O, 1, 8);
    for (let i = 0; i < 10; i++) { const c = i & 1 ? C.P0 : pk, x = 1 + i * 3; p(x, 4, c, 3, 7); p(x, 10, i & 1 ? C.P2 : pk2, 3, 1); p(x, 11, c, 3, 1); p(x + 1, 12, c); p(x, 12, C.O); p(x + 2, 12, C.O); p(x + 1, 13, C.O); }
    p(1, 4, '#fff', 30, 1); for (let i = 0; i < 10; i += 2) p(1 + i * 3, 4, '#f4a8bc', 3, 1);
    // sign board with pretend lettering
    p(6, 14, C.O, 20, 5); p(7, 15, pk2, 18, 3); p(7, 15, pk, 18, 1);
    [9, 12, 14, 17, 19, 22].forEach((x, k) => p(x, 16, C.P0, k & 1 ? 1 : 2, 1));
    // window with the loaf
    p(4, 19, C.O, 24, 11); p(5, 20, '#fbe9b0', 22, 9); p(6, 21, '#ffffff', 1, 3); p(7, 21, '#ffffff', 1, 1);
    p(9, 22, C.O, 14, 6); p(8, 23, C.O, 16, 4);
    p(10, 23, crust, 12, 4); p(9, 24, crust, 14, 2); p(10, 23, crust0, 11, 1);
    [[12, 24], [13, 23], [16, 24], [17, 23], [20, 24], [21, 23]].forEach(([x, y]) => p(x, y, crust2));
    p(9, 26, crust2, 14, 1);
    p(5, 28, pk2, 22, 1); // shelf
    // kick plate
    p(2, 30, pk2, 28, 1);
  };

  // 2 Vance Oduya, driving instructor: tall, neat moustache, mirrored shades
  art.tp_2 = p => {
    const h = '#1e1a20';
    bust(p, { skin: '#6e4630', top: '#e8e4d8', brow: h, mouth: 'smirk', lips: '#3a1c18', my: 20 });
    p(9, 2, C.O, 14, 6); p(10, 3, h, 12, 4); p(9, 6, h, 1, 4); p(22, 6, h, 1, 4); p(12, 3, '#3a3440', 6, 1);
    // mirrored shades
    p(10, 12, C.O, 12, 4); p(11, 13, '#7ac0e8', 4, 2); p(17, 13, '#7ac0e8', 4, 2); p(11, 13, '#e8f6ff', 2, 1); p(17, 13, '#e8f6ff', 2, 1); p(15, 13, C.O, 2, 1);
    // moustache
    p(13, 18, C.O, 6, 1);
    // polo collar + tie + lanyard
    p(11, 24, '#fff', 3, 2); p(18, 24, '#fff', 3, 2); p(15, 25, C.U1, 2, 6); p(15, 31, C.U2, 2, 1);
    p(6, 27, C.R1, 1, 5); p(25, 27, C.R1, 1, 5);
  };

  // 3 Pip Lindqvist, student: messy blue hair, huge headphones, hoodie
  art.tp_3 = p => {
    const h = '#4a7ad8', h2 = '#2f56a8';
    bust(p, { skin: '#f0d0b0', top: '#8a5ab0', brow: h2, brows: 'worried', mouth: 'small', blush: 1 });
    p(8, 2, C.O, 16, 8); p(9, 3, h, 14, 6); p(7, 5, C.O, 3, 4); p(22, 4, C.O, 4, 4); p(8, 6, h, 2, 2); p(23, 5, h, 2, 2);
    p(11, 1, C.O, 3, 2); p(12, 1, h, 1, 2); p(18, 0, C.O, 3, 3); p(19, 1, h, 1, 2);
    p(10, 9, h, 3, 2); p(15, 9, h, 2, 2); p(19, 9, h, 2, 1); p(11, 4, h2, 3, 1); p(17, 6, h2, 3, 1);
    // headphones
    p(7, 2, C.O, 18, 2); p(5, 3, C.O, 2, 4); p(25, 3, C.O, 2, 4);
    p(3, 10, C.O, 6, 9); p(4, 11, '#e85a5a', 4, 7); p(4, 11, '#ff8a7a', 1, 4);
    p(23, 10, C.O, 6, 9); p(24, 11, '#e85a5a', 4, 7); p(24, 11, '#ff8a7a', 1, 4);
    // hood + strings
    p(4, 24, '#6e4494', 6, 3); p(22, 24, '#6e4494', 6, 3); p(13, 26, '#fff', 1, 4); p(18, 26, '#fff', 1, 4);
  };

  // 4 Margery Bloom, retired teacher: white bun, round glasses on a chain, cardigan
  art.tp_4 = p => {
    const h = '#eeeae4', h2 = '#bcb8b0';
    p(12, 0, C.O, 8, 5); p(13, 1, h, 6, 3); p(14, 1, '#fff', 2, 1);
    bust(p, { skin: '#f2d0b4', top: '#7aa070', brow: h2, mouth: 'smile', lips: '#b04a5a', blush: 1 });
    p(8, 4, C.O, 16, 5); p(9, 5, h, 14, 4); p(7, 7, C.O, 3, 6); p(22, 7, C.O, 3, 6); p(8, 8, h, 2, 4); p(22, 8, h, 2, 4); p(11, 6, h2, 4, 1); p(17, 7, h2, 4, 1);
    // round glasses + chain
    [11, 17].forEach(x => { p(x, 12, C.U2, 4, 1); p(x, 15, C.U2, 4, 1); p(x - 1, 13, C.U2, 1, 2); p(x + 4, 13, C.U2, 1, 2); });
    p(15, 13, C.U2, 2, 1);
    for (let i = 0; i < 5; i++) { p(9 - (i >> 1), 15 + i * 2, C.brass); p(22 + (i >> 1), 15 + i * 2, C.brass); }
    // cardigan buttons + blouse
    p(13, 25, C.P0, 6, 2); p(16, 27, C.P0, 1, 5); p(15, 28, C.brass); p(15, 30, C.brass);
    p(19, 29, '#3f8f4a', 1, 3); // green pen
  };

  // 5 Rex Harlowe, street magician: slicked black hair, top hat, sparkly waistcoat
  art.tp_5 = p => {
    const h = '#1a1622';
    bust(p, { skin: '#e8b890', top: '#2b2a3a', brow: h, brows: 'raised', mouth: 'smirk', eyes: 'dot' });
    p(9, 9, h, 14, 2); p(9, 11, h, 1, 3); p(22, 11, h, 1, 3); p(14, 10, '#4a4660', 4, 1);
    // top hat
    p(10, 0, C.O, 12, 9); p(11, 0, '#2b2a3a', 10, 8); p(11, 6, C.R1, 10, 2); p(12, 1, '#4a4a5e', 1, 5);
    p(6, 8, C.O, 20, 2); p(7, 8, '#2b2a3a', 18, 1);
    // pointy moustache
    p(12, 18, h, 8, 1); p(11, 17, h); p(20, 17, h);
    // sparkly waistcoat over white shirt
    p(12, 25, C.P0, 8, 7); p(15, 25, C.R1, 2, 2);
    p(10, 26, '#b0409a', 3, 6); p(19, 26, '#b0409a', 3, 6);
    [[10, 27], [12, 29], [11, 31], [20, 27], [19, 30], [21, 29]].forEach(([x, y]) => p(x, y, '#fff0a0'));
    p(27, 22, '#fff0a0'); p(26, 21, '#fff0a0', 3, 1); p(27, 20, '#fff0a0', 1, 3); // sparkle
  };

  // 6 Juno Patel, busy nurse: dark ponytail, teal scrubs, tired eyes, kind face
  art.tp_6 = p => {
    const h = '#2a1c18', h2 = '#4a3228';
    p(22, 6, C.O, 6, 14); p(23, 7, h, 4, 12); p(24, 8, h2, 1, 8); // ponytail
    bust(p, { skin: '#b07850', top: '#3aa8a0', brow: h, eyes: 'tired', mouth: 'smile', blush: 0 });
    p(9, 3, C.O, 14, 6); p(10, 4, h, 12, 5); p(8, 6, C.O, 2, 6); p(9, 7, h, 1, 4); p(22, 6, C.O, 1, 6);
    p(12, 4, h2, 6, 1); p(21, 6, C.R1, 2, 2); // hair tie
    p(13, 24, shade('#3aa8a0', .75), 6, 1); p(14, 25, shade('#3aa8a0', .75), 4, 1); p(15, 26, shade('#3aa8a0', .75), 2, 1);
    p(6, 28, '#fff', 3, 2); p(22, 27, C.grey, 1, 5); p(22, 26, C.grey2, 1, 1); // badge + pen
  };

  // 7 Gordy McNab, gardener: ginger beard, bobble hat, muddy cheek
  art.tp_7 = p => {
    const be = '#c8642a', be2 = '#9a4a20', hat = '#3f8f4a';
    bust(p, { skin: '#f0b890', top: '#9a7a4a', brow: be, mouth: 'smile', eyes: 'dot', blush: 1, my: 18 });
    // beard
    p(8, 15, C.O, 16, 9); p(9, 16, be, 14, 7); p(9, 13, be, 1, 3); p(22, 13, be, 1, 3); p(11, 22, be2, 10, 1);
    p(13, 17, '#f0b890', 6, 1); p(14, 18, C.mouth, 4, 1); p(10, 19, be2); p(20, 20, be2); p(15, 21, be2);
    // bobble hat
    p(8, 2, C.O, 16, 9); p(9, 3, hat, 14, 6); p(7, 8, C.O, 18, 3); p(8, 9, C.R1, 16, 1);
    for (let x = 10; x < 23; x += 3) p(x, 4, C.G0, 1, 4);
    p(13, 0, C.O, 6, 4); p(14, 0, '#f2ead8', 4, 3);
    p(19, 12, '#8a6440', 2, 1); p(20, 13, '#8a6440'); // muddy cheek (above beard)
    // dungaree straps
    p(9, 26, '#3c6fb0', 2, 6); p(21, 26, '#3c6fb0', 2, 6); p(9, 29, C.brass); p(22, 29, C.brass);
  };

  // ================= plant (24x40) =================
  function pot(p, dry) {
    p(3, 28, C.O, 18, 4); p(4, 29, C.T0, 16, 2); p(4, 28, dry ? '#8a6a48' : '#5a3a20', 16, 1);
    p(5, 31, C.O, 14, 9); p(6, 31, C.T1, 12, 8); p(6, 31, C.T2, 12, 1); p(16, 32, C.T2, 2, 7); p(7, 32, C.T0, 1, 6);
    if (dry) { p(8, 28, '#6a4a30', 1, 1); p(13, 28, '#6a4a30', 2, 1); }
  }
  function leaf(p, x0, y0, cx, cy, x1, y1, c, b) { p.curve(x0, y0, cx, cy, x1, y1, C.O, b + 2); p.curve(x0, y0, cx, cy, x1, y1, c, b); }
  art.plant_perky = p => {
    leaf(p, 12, 28, 6, 22, 3, 9, C.G1, 2); leaf(p, 12, 28, 18, 22, 21, 9, C.G1, 2);
    leaf(p, 12, 28, 8, 24, 5, 18, C.G2, 2); leaf(p, 12, 28, 16, 24, 19, 18, C.G2, 2);
    leaf(p, 12, 28, 12, 16, 12, 3, C.G1, 2);
    p(11, 6, C.G0, 1, 6); p(4, 11, C.G0); p(20, 11, C.G0); p(5, 13, C.G0); p(19, 13, C.G0);
    p(11, 1, C.O, 4, 4); p(12, 2, '#f08ab0', 2, 2); p(12, 2, '#ffd0e0'); // a little flower
    pot(p);
  };
  art.plant_droopy = p => {
    leaf(p, 12, 28, 4, 14, 1, 20, C.G1, 2); leaf(p, 12, 28, 20, 14, 23, 20, C.G1, 2);
    leaf(p, 12, 28, 8, 22, 4, 26, C.G2, 2); leaf(p, 12, 28, 16, 22, 20, 26, C.G2, 2);
    leaf(p, 12, 28, 12, 10, 7, 9, '#7aa848', 2);
    p(5, 14, '#9ac060'); p(19, 14, '#9ac060'); p(9, 9, '#9ac060', 2, 1);
    pot(p);
  };
  art.plant_limp = p => {
    leaf(p, 12, 28, 5, 18, 1, 33, C.Y1, 2); leaf(p, 12, 28, 19, 18, 22, 33, C.Y1, 2);
    leaf(p, 12, 28, 12, 15, 4, 24, C.Y2, 2);
    leaf(p, 12, 28, 14, 20, 18, 27, C.Y2, 2);
    p(4, 20, C.Y0); p(19, 20, C.Y0); p(8, 17, C.Y0);
    pot(p);
    p(0, 38, C.O, 4, 2); p(1, 38, C.Y1, 2, 1); // fallen leaf
  };
  art.plant_crispy = p => {
    const sl = (x0, y0, cx, cy, x1, y1, c) => { p.curve(x0, y0, cx, cy, x1, y1, C.O, 3); p.curve(x0, y0, cx, cy, x1, y1, c, 1); };
    sl(12, 28, 6, 20, 2, 30, C.K1); sl(12, 28, 18, 18, 22, 29, C.K1); sl(12, 28, 12, 14, 6, 18, C.K0); sl(12, 28, 15, 22, 17, 23, C.K2);
    p(1, 30, C.K2, 2, 1); p(21, 29, C.K2, 2, 1); p(5, 18, C.K2, 2, 1); // curled tips
    pot(p, 1);
    p(0, 39, C.K1, 2, 1); p(20, 39, C.K2, 3, 1); p(22, 38, C.K1); // crumbs
  };

  // ================= lamp (32x48) =================
  // light cone: cone 1 = even checker, n = sparse; skew leans it with a tipped shade; band = broken rows (flicker).
  // o.light: draw only the lit pixels (cone + bulb) so a tinted scene can lay the light back on top untinted.
  function lampCone(p, o) {
    if (!o.cone) return;
    const sk = o.skew || 0, c = o.coneC || '#fff3a0';
    for (let y = 20; y < 44; y++) {
      if (o.band && ((y - 20) % 5) >= 3) continue;
      const hw = 4 + Math.floor((y - 20) * .5), cx = 16 + Math.round((y - 20) * sk);
      for (let x = cx - hw; x < cx + hw; x++) {
        if (x < 0 || x > 31) continue;
        if (o.light && (y >= 42 || (x >= 15 && x <= 17))) continue; // keep stem + base under the veil
        if (((x + y) & 1) === 0 && (o.cone === 1 || (x + y * 3) % o.cone === 0)) p(x, y, c);
      }
    }
  }
  function lampBulb(p, o) { p(13, 16, o.bulb, 6, 2); if (o.glow) p(14, 16, '#ffffff', 2, 1); if (o.sparks) o.sparks(p); }
  function lamp(p, o) {
    if (o.light) { lampCone(p, o); lampBulb(p, o); return; }
    lampCone(p, o);
    // base + stem
    p(7, 42, C.O, 18, 6); p(8, 43, '#2b2a3a', 16, 4); p(8, 43, '#4a4a5e', 16, 1); p(9, 44, C.brass, 14, 1);
    const tilt = o.tilt || 0;
    p(15, 18, C.O, 3, 25); p(16, 18, C.brass, 1, 24);
    // shade (dome), optionally tilted
    const sh = o.shade || C.L1, sh0 = o.shade0 || C.L0, sh2 = shade(sh, .7);
    const ty = x => tilt ? Math.round((x - 16) * tilt * 0.18) : 0; // per-column lift for a tipped shade
    const col = (x, y, c, h) => p(x, y + ty(x), c, 1, h || 1);
    const rows = [[10, 4, 12], [8, 5, 16], [6, 6, 20], [5, 7, 22], [4, 8, 24], [4, 9, 24], [3, 10, 26], [3, 11, 26], [3, 12, 26], [2, 13, 28]];
    const pix = []; rows.forEach(([a, y, w]) => { for (let x = a; x < a + w; x++) pix.push([x, y]); });
    pix.forEach(([x, y]) => { col(x - 1, y, C.O); col(x + 1, y, C.O); col(x, y - 1, C.O); });
    pix.forEach(([x, y]) => col(x, y, sh));
    for (let x = 1; x < 31; x++) { col(x, 14, x === 1 || x === 30 ? C.O : C.brass); col(x, 15, C.O); }
    [[10, 4, 4], [8, 5, 3], [6, 6, 2], [6, 7, 2], [5, 8, 1], [5, 9, 1]].forEach(([x, y, w]) => { for (let i = 0; i < w; i++) col(x + i, y, sh0); });
    for (let x = 3; x < 29; x++) col(x, 13, sh2);
    // bulb
    p(12, 16, C.O, 8, 3); lampBulb(p, o);
    p(15, 3 + ty(15), C.O, 2, 2); // finial
    if (o.web) { p(3, 15, '#e8e4dc'); p(4, 16, '#e8e4dc'); p(5, 17, '#e8e4dc'); p(3, 17, '#e8e4dc', 1, 1); p(4, 18, '#e8e4dc'); p(2, 16, '#e8e4dc'); }
    if (o.after) o.after(p);
  }
  // each lamp state as options, so the same look can be drawn whole or as light only
  const LAMP = {
    lamp_steady: () => ({ bulb: '#fff6c8', glow: 1, cone: 1 }),
    // wobble: fully lit, even cone that swings with the tipped shade ("tilting but lit")
    lamp_wobble: o => {
      const f = (o.frame | 0) & 1, t = f ? 0.6 : -0.6;
      return { bulb: '#fff6c8', glow: 1, cone: 1, tilt: t, skew: t * 0.4,
        after: p => { const x = f ? 0 : 30; p(x, 6, C.grey2, 1, 2); p(x, 10, C.grey2, 1, 2); p(f ? 30 : 0, 44, C.grey2, 2, 1); } };
    },
    // flicker: frame 0 a thin, broken cone with sparks; frame 1 dead bulb, no cone ("blinking")
    lamp_flicker: o => ((o.frame | 0) & 1)
      ? { bulb: '#8a8070', sparks: p => { p(23, 18, C.S1); p(24, 19, C.S1); p(23, 20, C.S1); p(24, 21, C.S1); p(8, 18, C.S1); p(7, 19, C.S1); p(8, 20, C.S1); } }
      : { bulb: '#fff6c8', glow: 1, cone: 3, band: 1, sparks: p => { p(9, 19, '#fff3a0'); p(22, 19, '#fff3a0'); p(8, 21, '#fff3a0'); p(23, 21, '#fff3a0'); } },
    lamp_dim: () => ({ bulb: '#b87838', shade: '#3a6a50', shade0: '#4f8064', web: 1, sparks: p => { p(14, 19, '#c89850', 4, 1); p(15, 20, '#c89850', 2, 1); } }),
  };
  Object.keys(LAMP).forEach(n => { art[n] = (p, o) => lamp(p, LAMP[n](o || {})); });

  // ================= wall clock + calendar =================
  art.clock = (p, o) => {
    p(6, 0, C.O, 8, 20); p(0, 6, C.O, 20, 8); p(2, 2, C.O, 16, 16); p(4, 1, C.O, 12, 18); p(1, 4, C.O, 18, 12);
    p(3, 3, C.M2, 14, 14); p(5, 2, C.M2, 10, 16); p(2, 5, C.M2, 16, 10);
    p(4, 4, C.P0, 12, 12); p(6, 3, C.P0, 8, 14); p(3, 6, C.P0, 14, 8);
    p(9, 3, C.O, 2, 2); p(9, 15, C.O, 2, 2); p(3, 9, C.O, 2, 2); p(15, 9, C.O, 2, 2);
    [[13, 4], [15, 6], [15, 13], [13, 15], [6, 15], [4, 13], [4, 6], [6, 4]].forEach(([x, y]) => p(x, y, C.P3));
    p(5, 2, C.M0, 3, 1); p(3, 4, C.M0, 1, 2);
    if (o.time != null) { // minutes since midnight
      const m = o.time % 60, h = (o.time / 60) % 12, cx = 10, cy = 10;
      const ah = (h / 12) * Math.PI * 2 - Math.PI / 2, am = (m / 60) * Math.PI * 2 - Math.PI / 2;
      p.line(cx, cy, Math.round(cx + Math.cos(ah) * 3.5), Math.round(cy + Math.sin(ah) * 3.5), C.O);
      p.line(cx, cy, Math.round(cx + Math.cos(am) * 5.5), Math.round(cy + Math.sin(am) * 5.5), C.R1);
    }
    p(9, 9, C.O, 2, 2);
  };
  art.calendar = (p, o) => {
    p(9, 0, C.O, 2, 2);
    p(1, 3, C.O, 18, 21); p(2, 4, C.P0, 16, 19); p(2, 4, C.R1, 16, 6); p(2, 4, C.R0, 16, 1); p(2, 9, C.R2, 16, 1);
    p(5, 2, C.O, 2, 4); p(13, 2, C.O, 2, 4); p(5, 3, C.grey, 1, 2); p(13, 3, C.grey, 1, 2);
    p(2, 22, C.P2, 16, 1); p(17, 10, C.P2, 1, 12);
    if (o.n != null) { const s = String(o.n).slice(0, 2); digits(p, 10 - (s.length * 4 - 1), 12, s, C.O, 2); }
    else for (let y = 12; y < 21; y += 3) for (let x = 4; x < 17; x += 3) p(x, y, C.P3);
  };

  // ================= trays, mail =================
  function tray(p, rows, out) {
    const jit = [0, 1, 0, -1, 1, 0, 0, 2, -1, 0, 1, 0, -1, 0, 1, 1, 0, -1];
    for (let r = 0; r < rows; r++) {
      const y = 19 - r, j = jit[r] || 0;
      p(3 + j, y, C.O, 30, 1); p(4 + j, y, r & 1 ? C.P2 : C.P1, 28, 1);
    }
    if (rows) { const y = 19 - rows, j = jit[rows - 1] || 0; p(3 + j, y, C.O, 30, 1); p(4 + j, y + 1, C.P0, 28, 1); if (out) { p(24 + j, y + 1, C.N1, 4, 1); } }
    // tray
    p(0, 19, C.O, 36, 11); p(1, 20, out ? C.B2 : C.B1, 34, 9); p(1, 20, out ? C.B1 : C.B0, 34, 1); p(1, 28, out ? C.B3 : C.B2, 34, 1);
    p(13, 22, C.O, 10, 6); p(14, 23, C.P1, 8, 4);
    if (out) { p(17, 23, C.O, 2, 1); p(16, 24, C.O, 4, 1); p(15, 25, C.O, 6, 1); }
    else { p(15, 23, C.O, 6, 1); p(16, 24, C.O, 4, 1); p(17, 25, C.O, 2, 1); }
  }
  art.intray_0 = p => tray(p, 0);
  art.intray_1 = p => tray(p, STACK_ROWS[1]);
  art.intray_2 = p => tray(p, STACK_ROWS[2]);
  art.intray_3 = p => tray(p, STACK_ROWS[3]);
  art.outtray = p => tray(p, 3, 1);

  art.envelope = p => {
    p(0, 0, C.O, 16, 11); p(1, 1, C.P1, 14, 9); p(1, 9, C.P2, 14, 1);
    p.line(1, 1, 7, 6, C.P3); p.line(14, 1, 8, 6, C.P3);
    p(6, 5, C.O, 4, 4); p(7, 6, C.R1, 2, 2); p(7, 6, C.R0);
  };
  // the audit envelope propped against the in-tray's front: sheared 2px so the top leans back onto the tray,
  // seal side out, a thin shadow on the tray to its left and a contact shadow on the desk (18x13; rows 0..11 paper, row 12 shadow)
  art.envelope_lean = p => {
    const off = y => 2 - (y >> 2), sh = 'rgba(59,36,24,0.35)';
    for (let y = 1; y < 9; y++) p(off(y) - 1, y, sh);                 // shade on the tray front behind the left edge
    p(1, 12, sh, 16, 1);                                                // contact shadow on the desk
    for (let y = 0; y < 12; y++) {
      const x = off(y);
      if (y === 0 || y === 11) { p(x, y, C.O, 16, 1); continue; }
      p(x, y, C.O); p(x + 15, y, C.O);
      p(x + 1, y, y === 1 ? C.P0 : y === 10 ? C.P2 : C.P1, 14, 1);
    }
    // flap V, following the lean
    [[1, 1], [2, 2], [3, 3], [4, 5], [5, 6], [6, 7]].forEach(([y, u]) => { p(off(y) + u, y, C.P3); p(off(y) + 15 - u, y, C.P3); });
    // wax seal
    p(off(4) + 6, 4, C.O, 4, 4); p(off(4) + 7, 5, C.R1, 2, 2); p(off(4) + 7, 5, C.R0);
  };
  art.letter = p => {
    p(2, 0, C.O, 12, 7); p(3, 1, C.P0, 10, 6); p(4, 2, C.P3, 8, 1); p(4, 4, C.P3, 6, 1);
    p(0, 3, C.O, 16, 11); p(1, 4, C.kraft, 14, 9); p(1, 12, C.kraft2, 14, 1);
    p.line(1, 4, 7, 8, C.kraft2); p.line(14, 4, 8, 8, C.kraft2);
    p(10, 9, C.R2, 4, 3); p(11, 10, C.R1, 2, 1);
  };

  // ================= rulebook =================
  art.rulebook = p => {
    p(0, 0, C.O, 20, 26); p(2, 1, C.U2, 17, 24); p(3, 1, C.U1, 15, 1); p(18, 1, '#24385e', 1, 24);
    p(1, 1, C.P2, 1, 24);
    for (let y = 3; y < 25; y += 4) { p(0, y, C.grey, 3, 2); p(0, y, '#e8e4dc', 2, 1); }
    p(6, 6, C.O, 10, 9); p(7, 7, C.P1, 8, 7);
    // little scales
    p(10, 8, C.M3, 1, 5); p(8, 8, C.M3, 5, 1); p(8, 9, C.M3); p(12, 9, C.M3); p(7, 10, C.M2, 3, 1); p(11, 10, C.M2, 3, 1); p(9, 12, C.M3, 3, 1);
    p(6, 18, C.brass, 10, 1); p(8, 20, C.brass, 6, 1);
  };
  art.rulebook_open = (p, o) => {
    const w = o.w || 120, h = o.h || 80, mid = w >> 1;
    p(0, 2, C.O, w, h - 2); p(1, 3, C.U2, w - 2, h - 4);
    p(3, 0, C.O, mid - 3, h - 3); p(4, 1, C.P1, mid - 5, h - 5); p(4, h - 6, C.P2, mid - 5, 2);
    p(mid, 0, C.O, mid - 3, h - 3); p(mid + 1, 1, C.P1, mid - 5, h - 5); p(mid + 1, h - 6, C.P2, mid - 5, 2);
    p(mid - 4, 1, C.P2, 3, h - 5); p(mid + 1, 1, C.P2, 3, h - 5);
    for (let y = 6; y < h - 8; y += 8) { p(mid - 3, y, C.O, 6, 4); p(mid - 2, y + 1, C.grey, 4, 2); p(mid - 2, y + 1, '#e8e4dc', 2, 1); }
  };
  art.ribbon = p => {
    p(0, 0, C.O, 6, 22); p(1, 0, C.R1, 4, 21); p(1, 0, C.R0, 1, 21);
    p(2, 19, C.O, 2, 3); p(1, 21, C.O, 1, 1); p(4, 21, C.O, 1, 1);
  };

  // ================= paperwork =================
  function axe(p, x, y) { p(x + 3, y, C.O, 2, 9); p(x, y, C.O, 5, 5); p(x + 1, y + 1, C.grey, 3, 3); p(x + 1, y + 1, '#e8e4dc', 1, 3); p(x + 3, y + 4, C.B1, 1, 4); }
  art.form = (p, o) => {
    const w = o.w || 120, h = o.h || 150;
    p(0, 0, C.O, w, h); p(1, 1, C.P0, w - 2, h - 2); p(1, h - 2, C.P2, w - 2, 1);
    p(1, 1, C.M1, w - 2, 14); p(1, 1, C.M0, w - 2, 1); p(1, 15, C.M3, w - 2, 1);
    axe(p, 5, 4); p(17, 6, C.M4, Math.min(30, w - 40), 2); p(17, 10, C.M3, Math.min(18, w - 40), 1);
    p(w - 9, 1, C.P2, 8, 8); p(w - 9, 9, C.O, 8, 1); p(w - 9, 1, C.O, 1, 8); p(w - 8, 2, C.P0, 6, 6); // folded corner
    p(w - 8, 1, C.O, 7, 1);
    p(4, h - 8, C.P2, w - 8, 1);
  };
  art.idcard = p => {
    p(0, 0, C.O, 48, 30); p(1, 1, '#d8e8f4', 46, 28); p(1, 1, C.U1, 46, 5); p(1, 1, C.U0, 46, 1);
    axe(p, 3, -1);
    p(3, 8, C.O, 14, 18); p(4, 9, '#b8c8d8', 12, 16); p(7, 11, '#7890a8', 6, 6); p(5, 18, '#7890a8', 10, 7);
    p(20, 10, C.U2, 22, 2); p(20, 15, '#8aa0b8', 24, 1); p(20, 18, '#8aa0b8', 20, 1); p(20, 21, '#8aa0b8', 22, 1);
    p(36, 24, C.brass, 8, 3); p(37, 25, C.brass2, 6, 1);
  };
  art.receipt = p => {
    p(0, 0, C.O, 30, 42); p(1, 1, '#fdfcf6', 28, 41);
    for (let x = 0; x < 30; x += 4) { p(x, 42, C.O, 2, 1); p(x + 2, 41, C.O, 2, 1); p(x + 1, 41, '#fdfcf6', 1, 1); p(x, 43, 'rgba(0,0,0,0)'); }
    p(1, 42, '#fdfcf6', 0, 0);
    p(8, 3, C.grey2, 14, 2);
    for (let y = 8; y < 28; y += 4) { p(3, y, C.grey, 12, 1); p(20, y, C.grey, 7, 1); }
    p(3, 30, C.grey2, 24, 1); p(3, 33, C.O, 10, 2); p(18, 33, C.O, 9, 2);
    for (let x = 4; x < 26; x += 2) p(x, 37, C.grey2, 1, 2);
  };

  // row icons (10x10)
  art.row_name = p => { p(3, 0, C.O, 4, 5); p(4, 1, C.U0, 2, 3); p(1, 5, C.O, 8, 5); p(2, 6, C.U1, 6, 4); };
  art.row_address = p => { p(4, 0, C.O, 2, 1); p(3, 1, C.O, 4, 1); p(2, 2, C.O, 6, 1); p(1, 3, C.O, 8, 1); p(0, 4, C.O, 10, 1); p(3, 2, C.R1, 4, 1); p(2, 3, C.R1, 6, 1); p(1, 5, C.O, 8, 5); p(2, 5, C.P1, 6, 4); p(4, 7, C.B2, 2, 2); };
  art.row_money = p => { p(2, 0, C.O, 6, 10); p(0, 2, C.O, 10, 6); p(1, 1, C.O, 8, 8); p(2, 1, C.brass, 6, 8); p(1, 2, C.brass, 8, 6); p(2, 2, C.brass2, 2, 1); p(4, 2, C.M3, 2, 6); p(3, 3, C.M3, 4, 1); p(3, 6, C.M3, 4, 1); };
  art.row_date = p => { p(0, 1, C.O, 10, 9); p(1, 2, C.P0, 8, 7); p(1, 2, C.R1, 8, 2); p(2, 0, C.O, 1, 3); p(7, 0, C.O, 1, 3); p(3, 5, C.O, 1, 1); p(5, 5, C.O, 1, 1); p(3, 7, C.O, 1, 1); p(5, 7, C.R1, 2, 1); };
  art.row_item = p => { p(3, 0, C.O, 7, 1); p(2, 1, C.O, 1, 1); p(1, 2, C.O, 1, 1); p(0, 3, C.O, 1, 3); p(1, 6, C.O, 1, 1); p(2, 7, C.O, 1, 1); p(3, 8, C.O, 1, 1); p(4, 9, C.O, 1, 1); p(9, 1, C.O, 1, 5); p(8, 6, C.O); p(7, 7, C.O); p(6, 8, C.O); p(5, 9, C.O); p(3, 1, C.S1, 6, 1); p(2, 2, C.S1, 7, 1); p(1, 3, C.S1, 8, 3); p(2, 6, C.S1, 6, 1); p(3, 7, C.S1, 4, 1); p(4, 8, C.S1, 2, 1); p(6, 3, C.O, 2, 2); };
  art.row_signature = p => { p.line(0, 8, 2, 5, C.U2); p.line(2, 5, 4, 8, C.U2); p.line(4, 8, 6, 6, C.U2); p(6, 6, C.U2, 4, 1); p.line(5, 4, 9, 0, C.O, 1); p(4, 4, C.O, 2, 2); p(6, 3, C.brass); p(0, 9, C.U1, 10, 1); };

  // ================= stamps + marks =================
  function stamp(p, ink, ink2, glyph) {
    p(8, 0, C.O, 8, 7); p(9, 1, C.B1, 6, 5); p(9, 1, C.B0, 3, 2); // knob
    p(10, 7, C.O, 4, 5); p(11, 7, C.B2, 2, 5); // neck
    p(2, 12, C.O, 20, 8); p(3, 13, C.B1, 18, 6); p(3, 13, C.B0, 18, 1); p(3, 18, C.B2, 18, 1);
    p(1, 20, C.O, 22, 8); p(2, 21, ink, 20, 6); p(2, 21, shade(ink, 1.2), 20, 1); p(2, 26, ink2, 20, 1);
    glyph(p);
  }
  const tick = (p, x, y, c) => { p(x, y + 2, c, 2, 2); p(x + 2, y + 4, c, 2, 2); p(x + 4, y + 2, c, 2, 2); p(x + 6, y, c, 2, 2); p(x + 1, y + 3, c, 2, 2); p(x + 3, y + 3, c, 2, 2); p(x + 5, y + 1, c, 2, 2); };
  const backArrow = (p, x, y, c) => { p(x + 2, y + 1, c, 6, 2); p(x + 7, y + 2, c, 2, 3); p(x + 2, y + 4, c, 6, 1); p(x, y + 1, c, 2, 2); p(x + 1, y, c, 1, 1); p(x + 1, y + 3, c, 1, 1); };
  art.stamp_approve = p => stamp(p, C.N1, C.N2, q => tick(q, 8, 21, '#fff'));
  art.stamp_return = p => stamp(p, C.R1, C.R2, q => backArrow(q, 7, 21, '#fff'));
  function mark(p, ink, glyph) {
    const gaps = [[5, 0], [17, 19], [33, 0], [0, 12], [39, 6]];
    p(2, 0, ink, 36, 2); p(2, 18, ink, 36, 2); p(0, 2, ink, 2, 16); p(38, 2, ink, 2, 16);
    p(1, 1, ink); p(38, 1, ink); p(1, 18, ink); p(38, 18, ink);
    gaps.forEach(([x, y]) => p(x, y, 'rgba(255,255,255,0)'));
    glyph();
  }
  art.mark_approve = (p, o, ctx, ox, oy) => {
    mark(p, C.N1, () => { const c = C.N1; p(12, 9, c, 3, 3); p(15, 12, c, 3, 3); p(18, 9, c, 3, 3); p(21, 6, c, 3, 3); p(24, 4, c, 3, 3); p(14, 11, c, 2, 2); p(17, 11, c, 2, 2); p(20, 8, c, 2, 2); });
    ctx.clearRect(ox + 6, oy, 2, 2); ctx.clearRect(ox + 30, oy + 18, 3, 2); ctx.clearRect(ox, oy + 10, 2, 2); ctx.clearRect(ox + 16, oy + 10, 1, 1);
  };
  art.mark_return = (p, o, ctx, ox, oy) => {
    mark(p, C.R1, () => { const c = C.R1; p(15, 4, c, 12, 3); p(25, 4, c, 3, 11); p(14, 12, c, 14, 3); p(12, 10, c, 2, 7); p(10, 11, c, 2, 5); p(8, 13, c, 2, 1); p(9, 12, c, 1, 3); });
    ctx.clearRect(ox + 8, oy, 3, 2); ctx.clearRect(ox + 24, oy + 18, 2, 2); ctx.clearRect(ox + 38, oy + 12, 2, 2); ctx.clearRect(ox + 20, oy + 7, 1, 1);
  };
  art.flag = (p, o) => { const w = o.w || 28, h = o.h || 16; p.ring(0, 0, w, h, C.R1, 2); };

  // ================= desk bits =================
  art.sticky = (p, o) => {
    const w = o.w || 28, h = o.h || 28;
    p(1, 1, 'rgba(59,36,24,0.25)', w, h); // soft shadow
    p(0, 0, C.O, w, h); p(1, 1, C.S0, w - 2, h - 2); p(1, 1, C.S1, w - 2, 4); p(1, 5, C.S2, w - 2, 1);
    p(w - 6, h - 6, C.S2, 5, 5); p(w - 6, h - 6, C.O, 1, 5); p(w - 6, h - 6, C.O, 5, 1); p(w - 1, h - 6, 'rgba(0,0,0,0)', 1, 1);
    p(w - 5, h - 5, C.S1, 3, 3);
  };
  art.biscuits = p => {
    // biscuits peeking out
    p(3, 0, C.O, 8, 6); p(4, 1, '#e0a860', 6, 5); p(5, 2, '#b8803a'); p(8, 3, '#b8803a');
    p(10, 1, C.O, 8, 5); p(11, 2, '#6a3a20', 6, 4); p(12, 2, '#f7f0dc', 4, 1);
    // tin
    p(0, 4, C.O, 22, 12); p(1, 5, C.U1, 20, 10); p(1, 5, C.brass, 20, 2); p(1, 5, C.brass2, 20, 1);
    for (let x = 3; x < 21; x += 5) p(x, 7, C.U2, 2, 8);
    p(1, 10, C.R1, 20, 1); p(1, 13, C.R1, 20, 1); p(1, 14, C.U2, 20, 1);
  };
  // clipboard checklist (18x26), standing on the back row: brown board, silver clip, a sheet with 5 tick-box lines
  art.clipboard = p => {
    p(0, 1, C.O, 18, 25); p(1, 2, C.B1, 16, 23); p(1, 2, C.B0, 16, 1); p(1, 2, C.B0, 1, 22); p(16, 3, C.B2, 1, 22); p(1, 24, C.B2, 16, 1);
    p(2, 3, C.O, 14, 22); p(3, 4, C.P0, 12, 20); p(14, 4, C.P2, 1, 20); p(3, 23, C.P2, 12, 1);       // the sheet
    for (let i = 0; i < 5; i++) {
      const y = 5 + i * 4, done = i < 2;
      p(4, y, C.ink, 3, 3); p(5, y + 1, C.P0, 1, 1);                                                // tick box
      if (done) { p(4, y, C.N2, 3, 3); p(5, y + 1, C.N0); } // ticked: a green box
      p(9, y + 1, C.grey2, [5, 4, 5, 3, 4][i], 1);                                                   // the line
    }
    p(5, 0, C.O, 8, 5); p(6, 1, '#e8e4dc', 6, 3); p(6, 3, C.grey, 6, 1); p(8, 1, C.O, 2, 1); p(11, 1, C.grey, 1, 2); // silver clip
  };
  // paper-roll adding machine (22x24): cream body, keypad, red total key, side crank, a curl of paper tape off the roll
  art.adder = p => {
    // paper roll on its arm at the back, tape rising and curling over towards the front
    p(5, 6, C.O, 12, 5); p(6, 7, C.P0, 10, 3); p(6, 9, C.P2, 10, 1); p(10, 7, C.P2, 2, 1); p(5, 7, C.grey2, 1, 3); p(16, 7, C.grey2, 1, 3);
    p(7, 0, C.O, 5, 8); p(8, 1, C.P0, 3, 7); p(10, 1, C.P2, 1, 7);                                   // tape going up
    p(11, 0, C.O, 6, 1); p(12, 1, C.P1, 4, 1); p(16, 1, C.O, 2, 4); p(16, 2, C.P1, 1, 2); p(13, 2, C.O, 3, 1); p(13, 3, C.P2, 3, 1); p(13, 4, C.O, 4, 1); // the curl
    p(8, 3, C.ink, 2, 1); p(8, 5, C.ink, 1, 1); p(9, 6, C.R1, 1, 1);                                 // printed figures, one in red
    // body
    p(1, 10, C.O, 20, 13); p(2, 11, C.W0, 18, 11); p(2, 11, C.P0, 18, 1); p(19, 12, C.W2, 1, 10); p(2, 20, C.W2, 18, 1); p(2, 21, C.W3, 18, 1);
    p(3, 11, C.O, 16, 1); p(4, 11, C.grey2, 14, 1);                                                  // tape slot
    // keypad: 3 rows of 4, then the red total key
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 3 + k * 3, y = 13 + r * 2 + (r ? r - 1 : 0) * 0; p(x, y, C.O, 2, 2); p(x, y, C.P1, 2, 1); }
    p(15, 13, C.O, 3, 6); p(15, 13, C.R0, 3, 1); p(15, 14, C.R1, 3, 4);
    p(3, 19, C.O, 11, 1); p(4, 19, C.grey, 9, 1);                                                    // space bar
    // crank on the right side
    p(20, 13, C.O, 2, 3); p(20, 14, C.grey, 1, 1); p(21, 9, C.O, 1, 6); p(20, 8, C.O, 2, 2); p(20, 8, C.R1, 1, 1);
    // feet
    p(2, 23, C.O, 4, 1); p(16, 23, C.O, 4, 1);
  };
  art.mug = p => {
    p(9, 3, C.O, 5, 7); p(10, 4, '#4aa8a0', 3, 5); p(10, 5, C.O, 2, 3); // handle
    p(0, 1, C.O, 11, 11); p(1, 2, '#4aa8a0', 9, 9); p(1, 2, C.B3, 9, 2); p(2, 2, '#6a4028', 6, 1); p(1, 10, '#307a74', 9, 1); p(2, 4, '#7ad0c8', 1, 5);
    p(4, 5, '#fff', 1, 1); p(6, 5, '#fff', 1, 1); p(4, 6, '#fff', 3, 1); p(5, 7, '#fff'); // heart
  };

  // ================= rule icons (16x16) =================
  const noSign = p => { p.ring(0, 0, 16, 16, C.R1, 2); p.line(3, 12, 12, 3, C.R1, 2); };
  art.rule_pets = p => { // pigeon-free paw print
    p(5, 7, C.O, 7, 6); p(6, 8, C.B1, 5, 4); [[3, 4], [6, 2], [9, 2], [12, 4]].forEach(([x, y]) => { p(x, y, C.O, 3, 4); p(x + 1, y + 1, C.B1, 1, 2); });
    noSign(p);
  };
  art.rule_snacks = p => { p(3, 4, C.O, 10, 9); p(2, 6, C.O, 12, 5); p(4, 5, '#e0a860', 8, 7); p(3, 7, '#e0a860', 10, 3); p(4, 5, '#f08ab0', 8, 3); p(7, 7, C.O, 2, 2); p(5, 5, '#fff', 1, 1); p(9, 6, C.S0); noSign(p); };
  art.rule_car = p => {
    p(3, 5, C.O, 8, 4); p(4, 6, C.R1, 6, 3); p(5, 6, '#bfe0f4', 4, 2);
    p(1, 8, C.O, 13, 5); p(2, 9, C.R1, 11, 3); p(2, 9, C.R0, 11, 1);
    p(3, 12, C.O, 3, 3); p(9, 12, C.O, 3, 3); p(4, 13, C.grey, 1, 1); p(10, 13, C.grey, 1, 1);
    p(11, 0, C.O, 5, 7); p(12, 1, C.P0, 3, 5); p(13, 1, C.O, 1, 5); p(12, 2, C.O); // "1" badge
  };
  art.rule_name = p => { p(0, 2, C.O, 16, 12); p(1, 3, '#d8e8f4', 14, 10); p(1, 3, C.U1, 14, 2); p(2, 6, C.O, 5, 6); p(3, 7, '#7890a8', 3, 4); p(8, 7, C.U2, 6, 1); p(8, 9, C.U2, 5, 1); p(8, 11, '#8aa0b8', 6, 1); };
  art.rule_address = p => {
    p(7, 0, C.O, 2, 1); p(6, 1, C.O, 4, 1); p(5, 2, C.O, 6, 1); p(4, 3, C.O, 8, 1); p(3, 4, C.O, 10, 1); p(2, 5, C.O, 12, 1); p(1, 6, C.O, 14, 1);
    p(6, 2, C.R1, 4, 1); p(5, 3, C.R1, 6, 1); p(4, 4, C.R1, 8, 1); p(3, 5, C.R1, 10, 1);
    p(2, 7, C.O, 12, 9); p(3, 7, C.P1, 10, 8); p(6, 10, C.O, 4, 6); p(7, 11, C.B1, 2, 5); p(4, 8, C.U0, 2, 2); p(10, 8, C.U0, 2, 2); p(7, 8, C.brass, 2, 2);
  };
  art.rule_total = p => {
    p(2, 0, C.O, 12, 16); p(3, 1, C.grey, 10, 14); p(4, 2, '#cfe0b0', 8, 4); p(9, 3, C.O, 2, 2);
    for (let y = 8; y < 14; y += 3) for (let x = 4; x < 12; x += 3) p(x, y, y === 11 && x === 10 ? C.R1 : C.P0, 2, 2);
  };
  art.rule_late = p => {
    p(4, 0, C.O, 8, 16); p(0, 4, C.O, 16, 8); p(2, 2, C.O, 12, 12); p(3, 3, C.P0, 10, 10); p(5, 1, C.P0, 6, 14); p(1, 5, C.P0, 14, 6);
    p(7, 3, C.O, 2, 6); p(8, 7, C.O, 4, 2); p(12, 11, C.R1, 4, 5); p(13, 11, '#fff', 2, 3); p(13, 15, '#fff', 2, 1);
  };
  art.rule_grace = p => {
    p(0, 3, C.O, 16, 10); p(1, 4, '#f4c0d0', 14, 8); p(5, 3, C.O, 1, 10); for (let y = 4; y < 12; y += 2) p(5, y, '#f4c0d0');
    p(1, 7, C.R1, 3, 1); p(2, 6, C.R1, 1, 3); // +
    digits(p, 7, 5, '1', C.O, 1); p(11, 9, C.N1, 1, 1); p(12, 10, C.N1); p(13, 8, C.N1, 1, 2); p(14, 7, C.N1);
  };
  art.rule_morale = p => { p(3, 3, C.O, 4, 4); p(9, 3, C.O, 4, 4); p(2, 5, C.O, 12, 4); p(3, 9, C.O, 10, 2); p(5, 11, C.O, 6, 2); p(7, 13, C.O, 2, 1);
    p(4, 4, C.R0, 2, 3); p(10, 4, C.R0, 2, 3); p(3, 6, C.R0, 10, 3); p(4, 9, C.R0, 8, 1); p(6, 10, C.R0, 4, 2); p(4, 5, '#fff'); noSign(p); };
  art.rule_signature = p => {
    p.line(1, 13, 3, 9, C.U2); p.line(3, 9, 5, 13, C.U2); p.line(5, 13, 8, 10, C.U2); p.line(8, 10, 10, 12, C.U2); p(0, 15, C.O, 16, 1);
    p.line(9, 8, 15, 2, C.O, 2); p(8, 8, C.O, 2, 2); p(12, 4, C.brass, 2, 1);
  };

  // ================= ledger + small icons =================
  art.ledger = (p, o) => {
    const w = o.w || 120, h = o.h || 150;
    p(0, 0, C.O, w, h); p(1, 1, '#f2f4e0', w - 2, h - 2);
    p(1, 1, C.N1, w - 2, 12); p(1, 1, C.N0, w - 2, 1); axe(p, 4, 2);
    for (let y = 22; y < h - 4; y += 10) p(2, y, '#b8d4b0', w - 4, 1);
    p(14, 14, C.R0, 1, h - 16); p(w - 22, 14, '#b8d4b0', 1, h - 16); p(w - 12, 14, '#b8d4b0', 1, h - 16);
  };
  art.ico_tick = p => { p(0, 4, C.O, 3, 3); p(2, 6, C.O, 3, 3); p(4, 4, C.O, 3, 3); p(6, 2, C.O, 3, 3); p(7, 0, C.O, 3, 3); p(1, 5, C.N1); p(3, 7, C.N1); p(2, 6, C.N1); p(4, 6, C.N1); p(5, 5, C.N1); p(6, 4, C.N1); p(7, 3, C.N1); p(8, 1, C.N1); p(8, 2, C.N1); p(3, 6, C.N0); };
  art.ico_cross = p => { p.line(1, 1, 8, 8, C.O, 2); p.line(8, 1, 1, 8, C.O, 2); p.line(1, 1, 8, 8, C.R1, 1); p.line(8, 1, 1, 8, C.R1, 1); p(2, 1, C.R1); p(7, 1, C.R1); p(2, 8, C.R1); p(7, 8, C.R1); };
  art.ico_sticky = p => { p(0, 0, C.O, 10, 10); p(1, 1, C.S0, 8, 8); p(1, 1, C.S1, 8, 2); p(6, 6, C.S2, 3, 3); p(6, 6, C.O, 1, 3); p(6, 6, C.O, 3, 1); };
  art.ico_clock = p => { p(3, 0, C.O, 4, 10); p(0, 3, C.O, 10, 4); p(1, 1, C.O, 8, 8); p(2, 2, C.P0, 6, 6); p(3, 1, C.P0, 4, 8); p(1, 3, C.P0, 8, 4); p(4, 2, C.O, 1, 3); p(4, 4, C.O, 3, 1); };
  art.ico_drawer = p => { p(0, 1, C.O, 10, 8); p(1, 2, C.M2, 8, 6); p(1, 2, C.M1, 8, 1); p(3, 4, C.O, 4, 2); p(4, 4, C.brass, 2, 1); p(0, 9, C.M3, 10, 1); };
  // evening pay sheet icons (10x10, build 13): money in, bills out
  const icoG = (p, rows, k) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = k[r[x]]; if (c) p(x, y, c); } });
  const icoK = { o: C.O, B: C.brass2, b: C.brass, m: C.M2, M: C.M3 };
  art.ico_coin = p => icoG(p, [
    '..oooooo..',
    '.obbbbbbo.',
    'obBBbbbbmo',
    'obBmmmbbmo',
    'obBmbbbbmo',
    'obbmbbbbmo',
    'obbmmmbbmo',
    'obbbbbbmmo',
    '.ommmmmmo.',
    '..oooooo..'], icoK);
  art.ico_wage = p => icoG(p, [
    'oooooooo..',
    'oKkkkkKo..',
    'okKkkKko..',
    'okkKKkko..',
    'okkkkoooo.',
    'okkkoBBbbo',
    'okkkoBbbmo',
    'ooooobbbmo',
    '....obmmmo',
    '.....oooo.'], Object.assign({ k: C.kraft, K: C.kraft3 }, icoK));
  // small padlock (10x10): grey shackle, brass body, dark keyhole
  art.ico_lock = p => icoG(p, [
    '...oooo...',
    '..ogGGgo..',
    '..og..go..',
    '..og..go..',
    '.oooooooo.',
    '.oBbbbbmo.',
    '.obbooMmo.',
    '.obbooMmo.',
    '.ommmmMMo.',
    '.oooooooo.'], Object.assign({ g: C.grey2, G: '#e8e4dc' }, icoK));
  // shop (10x10, build 20): the shop front, the Buy basket, and one effect glyph per item (Gus's table)
  art.ico_shop = p => icoG(p, [
    'oooooooooo',
    'oRWRWRWRWo',
    'oRWRWRWRWo',
    '.oooooooo.',
    '.oPPPoDDo.',
    '.oUuPoDDo.',
    '.ouUPoDDo.',
    '.oPPPoDbo.',
    '.oPPPoDDo.',
    'oooooooooo'], { o: C.O, R: C.R1, W: C.P0, P: C.W0, U: C.U0, u: '#cfe6f0', D: C.B1, b: C.brass });
  art.ico_cart = p => icoG(p, [
    '...oooo...',
    '..o....o..',
    '.o......o.',
    'oooooooooo',
    'oKkKkKkKko',
    '.oKkKkKko.',
    '.okKkKkKo.',
    '..oKkKko..',
    '..oooooo..',
    '..........'], { o: C.O, K: C.kraft, k: C.kraft2 });
  art.ico_heater = p => icoG(p, [          // radiator + coin: a cheaper heat bill
    'ooooooo...',
    'oPgPgPo...',
    'oPgPgPo...',
    'oPgPgPo...',
    'oPgPoooo..',
    'oPgobBbbo.',
    'oooobBmbo.',
    '.o.obbbmo.',
    '....ommmo.',
    '.....ooo..'], Object.assign({ P: C.P1, g: C.P3 }, icoK));
  art.ico_mug = p => icoG(p, [             // clock +: more time
    '.oooooo...',
    'oPPoPPPo..',
    'oPPoPPPo..',
    'oPPooPPo..',
    'oPPPPPPo..',
    'oPPPPPPo..',
    '.oooooo.o.',
    '.......oNo',
    '......oNNN',
    '.......oNo'], { o: C.O, P: C.P0, N: C.N1 });
  art.ico_photo = p => icoG(p, [           // perky plant: job security
    '..oo..oo..',
    '.oGGooGGo.',
    '.oGgGGgGo.',
    '..ooGgoo..',
    '...oggo...',
    '..oooooo..',
    '..oTTTTo..',
    '..oTTTUo..',
    '...oTUo...',
    '...oooo...'], { o: C.O, G: C.G0, g: C.G1, T: C.T1, U: C.T2 });
  art.ico_cactus = p => icoG(p, [          // boss smile: better moods
    '..oooooo..',
    '.oSSSSSSo.',
    'oSSSSSSSSo',
    'oSoSSSSoSo',
    'oSSSSSSSSo',
    'obSSSSSSbo',
    'oSoSSSSoSo',
    '.oSooooSo.',
    '..oooooo..',
    '..........'], { o: C.O, S: '#f2c89a', b: C.blush });
  art.ico_lens = p => icoG(p, [            // eye: see one fault
    '..........',
    '...oooo...',
    '.ooWWWWoo.',
    'oWWoUUoWWo',
    'oWoUkkUoWo',
    'oWWoUUoWWo',
    '.ooWWWWoo.',
    '...oooo...',
    '..........',
    '..........'], { o: C.O, W: C.P0, U: C.U1, k: C.ink });
  art.ico_adder = p => icoG(p, [           // =: the true total
    'oooooooooo',
    'oPPPPPPPPo',
    'oPPPPPPPPo',
    'oPkkkkkkPo',
    'oPPPPPPPPo',
    'oPkkkkkkPo',
    'oPPPPPPPPo',
    'oPPPPPPPPo',
    'oggggggggo',
    'oooooooooo'], { o: C.O, P: C.P0, k: C.ink, g: C.P3 });
  art.ico_star = p => icoG(p, [
    '....oo....',
    '...oaSo...',
    '...oaSo...',
    'ooooaSSooo',
    'oaaaSSSSSo',
    '.oSSSSSSo.',
    '..oSSSSDo.',
    '..oSSDSDo.',
    '.oSDooDDDo',
    '.ooo..oooo'], { o: C.O, a: C.S0, S: C.S1, D: C.S2 });
  art.ico_rent = p => icoG(p, [
    '....oo....',
    '...oRRo...',
    '..oRrrRo..',
    '.oRrrrrRo.',
    'oRrrrrrrRo',
    'oooooooooo',
    '.oWWWWWWo.',
    '.ouWoooWo.',
    '.oWWoDoVo.',
    '.oooooooo.'], { o: C.O, R: C.T2, r: C.T1, W: C.W0, V: C.W3, u: C.U0, D: C.D1 });
  art.ico_heat = p => icoG(p, [
    '..r...r...',
    '...r...r..',
    '..r...r...',
    'oooooooooo',
    'oPgoPgoPgo',
    'oPgoPgoPgo',
    'oPgoPgoPgo',
    'oPgoPgoPgo',
    'oooooooooo',
    '.oo....oo.'], { o: C.O, r: C.R1, P: C.P1, g: C.P3 });
  art.ico_food = p => icoG(p, [
    '.......oo.',
    '......oPo.',
    '.....oPo..',
    '.oooooooo.',
    'oTtTTtTtTo',
    'oUUUUUUUuo',
    'oVUUUUUUuo',
    '.oVUUUUuo.',
    '..oVVVuo..',
    '...oooo...'], { o: C.O, T: C.T0, t: C.T1, U: C.U0, u: C.U1, V: '#a8c8ec', P: C.grey });
  art.ico_catfood = p => icoG(p, [
    '.oo....oo.',
    'oTo....oTo',
    'oooooooooo',
    'oggGGGGggo',
    'otttttttto',
    'oTPTPPPTTo',
    'oTTPPPoPTo',
    'oTPTPPPTTo',
    'oTTTTTTTTo',
    'oooooooooo'], { o: C.O, T: C.T0, t: C.T2, P: C.P0, g: C.grey, G: C.P2 });

  // ================= fired + reference =================
  const boxBack = p => {
    p(2, 2, C.O, 22, 11); p(3, 3, C.kraft2, 20, 9); p(32, 2, C.O, 22, 11); p(33, 3, C.kraft2, 20, 9);
    p(3, 3, C.kraft, 20, 1); p(33, 3, C.kraft, 20, 1);
  };
  art.box = p => { boxBack(p); boxFront(p); };
  function boxFront(p) {
    p(2, 12, C.kraft3, 52, 2);
    // front
    p(0, 12, C.O, 56, 28); p(1, 13, C.kraft, 54, 26); p(1, 13, '#dcae72', 54, 1); p(1, 38, C.kraft2, 54, 1);
    p(46, 14, C.kraft2, 1, 24); // side seam
    p(22, 13, '#e8cf90', 12, 26); p(22, 13, '#f2dea8', 12, 1); // tape
    p(6, 24, C.kraft2, 10, 1); p(6, 27, C.kraft2, 7, 1); // scrawl
    // front flaps hanging open
    p(0, 12, C.O, 2, 10); p(54, 12, C.O, 2, 10);
  }
  // the fired box with the crispy plant and the dim lamp packed in, peeking over the top (56x60; box sits in the bottom 40)
  art.box_packed = (p, o, ctx, ox, oy) => {
    const at = (dx, dy) => pen(ctx, ox + dx, oy + dy);
    const q = at(0, 20);
    // back flaps
    boxBack(q);
    // lamp tipped over to the right, shade sticking out; plant on the left
    // shop items the player owns ride along in the box (AX.ART.boxOwned, set by js/office2.js), tops over the rim
    const own = o.owned || AX.ART.boxOwned || [], S2 = AX.OFFICE2 && AX.OFFICE2.sprites;
    const put = (id, x, y) => { if (S2 && S2[id] && own.includes(id)) S2[id](at(x, y)); };
    put('adder', 1, 6); put('photo', 19, 1); put('cactus', 32, 0);
    lamp(at(23, 6), Object.assign(LAMP.lamp_dim({}), { tilt: 1.4 }));
    art.plant_crispy(at(5, 3), {});
    put('heater', 38, 4); put('mug', 12, 11);
    boxFront(q);
    p(26, 36, C.kraft3, 4, 1); // shadow of the lamp neck on the front
    put('lens', 3, 18);        // the magnifier hangs over the front rim
  };
  art.refcard = (p, o) => {
    const w = o.w || 64, h = o.h || 40;
    p(1, 2, 'rgba(59,36,24,0.25)', w, h - 1);
    p(0, 1, C.O, w, h - 1); p(1, 2, C.P0, w - 2, h - 3); p(1, 7, C.R0, w - 2, 1);
    for (let y = 12; y < h - 2; y += 5) p(2, y, '#bcd0e8', w - 4, 1);
    const cx = w >> 1; p(cx - 2, 0, C.O, 5, 5); p(cx - 1, 1, C.R1, 3, 3); p(cx - 1, 1, C.R0, 1, 1); // pin
  };
  art.strike = (p, o) => {
    const w = o.w || 40;
    let y = 3;
    for (let x = 0; x < w; x++) { const yy = 2 + Math.round(Math.sin(x * 0.9) * 1.2 + Math.sin(x * 0.37) * 0.8); p(x, yy, C.ink, 1, 2); y = yy; }
  };
  art.tally = (p, o) => {
    const n = Math.max(1, Math.min(5, o.n == null ? 5 : o.n | 0));
    for (let i = 0; i < Math.min(4, n); i++) { p(1 + i * 4, 1, C.ink, 2, 12); p(1 + i * 4, 0, C.ink, 1, 1); }
    if (n >= 5) p.line(0, 11, 15, 2, C.R1, 2);
  };

  // ================= window-sill clues (build 12) =================
  // The boss's mood clues moved up onto the window sill so they show above an open return.
  // Same looks as plant_* / lamp_*, redrawn smaller: sill_plant_* 18x28, sill_lamp_* 20x30 (bottom row = the sill).
  function sillPot(p, dry) {
    p(1, 18, C.O, 16, 4); p(2, 19, C.T0, 14, 2); p(2, 18, dry ? '#8a6a48' : '#5a3a20', 14, 1);
    p(3, 21, C.O, 12, 7); p(4, 21, C.T1, 10, 6); p(4, 21, C.T2, 10, 1); p(12, 22, C.T2, 2, 5); p(5, 22, C.T0, 1, 4);
    if (dry) { p(5, 18, '#6a4a30'); p(10, 18, '#6a4a30', 2, 1); }
  }
  art.sill_plant_perky = p => {
    leaf(p, 9, 18, 4, 14, 2, 5, C.G1, 2); leaf(p, 9, 18, 14, 14, 16, 5, C.G1, 2);
    leaf(p, 9, 18, 5, 16, 3, 12, C.G2, 2); leaf(p, 9, 18, 13, 16, 15, 12, C.G2, 2);
    leaf(p, 9, 18, 9, 10, 9, 4, C.G1, 2);
    p(8, 5, C.G0, 1, 5); p(2, 6, C.G0); p(16, 6, C.G0); p(3, 8, C.G0); p(15, 8, C.G0);
    p(8, 0, C.O, 4, 4); p(9, 1, '#f08ab0', 2, 2); p(9, 1, '#ffd0e0'); // the little flower
    sillPot(p);
  };
  art.sill_plant_droopy = p => {
    leaf(p, 9, 18, 3, 8, 1, 14, C.G1, 2); leaf(p, 9, 18, 15, 8, 17, 14, C.G1, 2);
    leaf(p, 9, 18, 6, 14, 3, 17, C.G2, 2); leaf(p, 9, 18, 12, 14, 15, 17, C.G2, 2);
    leaf(p, 9, 18, 9, 6, 5, 6, '#7aa848', 2);
    p(3, 9, '#9ac060'); p(15, 9, '#9ac060'); p(7, 6, '#9ac060', 2, 1);
    sillPot(p);
  };
  art.sill_plant_limp = p => { // the leaves have given up and flopped over the rim
    leaf(p, 9, 18, 10, 9, 4, 12, C.Y2, 2);
    leaf(p, 9, 18, 12, 12, 15, 14, C.Y2, 2);
    sillPot(p);
    leaf(p, 8, 18, 3, 15, 2, 25, C.Y1, 2); leaf(p, 10, 18, 15, 15, 16, 25, C.Y1, 2);
    p(5, 10, C.Y0); p(2, 21, C.Y0); p(16, 21, C.Y0);
  };
  art.sill_plant_crispy = p => {
    const sl = (x0, y0, cx, cy, x1, y1, c) => { p.curve(x0, y0, cx, cy, x1, y1, C.O, 3); p.curve(x0, y0, cx, cy, x1, y1, c, 1); };
    sl(9, 18, 4, 12, 1, 21, C.K1); sl(9, 18, 14, 11, 17, 20, C.K1); sl(9, 18, 9, 8, 4, 11, C.K0); sl(9, 18, 12, 14, 13, 15, C.K2);
    p(0, 21, C.K2, 2, 1); p(16, 20, C.K2, 2, 1); p(3, 11, C.K2, 2, 1); // curled tips
    sillPot(p, 1);
    p(0, 27, C.K1, 2, 1); p(15, 27, C.K2, 3, 1); // crumbs on the sill
  };

  // sill lamp (20x30): the green banker's dome on a brass stem, the bulb's cone falling onto the sill
  function sillCone(p, o) {
    if (!o.cone) return;
    const sk = o.skew || 0, c = o.coneC || '#fff3a0';
    for (let y = 12; y < 28; y++) {
      if (o.band && ((y - 12) % 4) >= 2) continue;
      const hw = 2 + Math.floor((y - 12) * .5), cx = 10 + Math.round((y - 12) * sk);
      for (let x = cx - hw; x < cx + hw; x++) {
        if (x < 0 || x > 19) continue;
        if (o.light && (y >= 26 || (x >= 9 && x <= 11))) continue; // keep stem + base under the veil
        if (((x + y) & 1) === 0 && (o.cone === 1 || (x + y * 3) % o.cone === 0)) p(x, y, c);
      }
    }
  }
  function sillBulb(p, o) { p(8, 11, o.bulb, 4, 1); if (o.glow) p(9, 11, '#ffffff', 2, 1); if (o.sparks) o.sparks(p); }
  function sillLamp(p, o) {
    if (o.light) { sillCone(p, o); sillBulb(p, o); return; }
    sillCone(p, o);
    p(4, 26, C.O, 12, 4); p(5, 27, '#2b2a3a', 10, 2); p(5, 27, '#4a4a5e', 10, 1); p(6, 28, C.brass, 8, 1); // base
    p(9, 12, C.O, 3, 15); p(10, 12, C.brass, 1, 14);                                                     // stem
    const tilt = o.tilt || 0, ty = x => tilt ? Math.round((x - 10) * tilt * 0.2) : 0, col = (x, y, c) => p(x, y + ty(x), c);
    const sh = o.shade || C.L1, sh0 = o.shade0 || C.L0, sh2 = shade(sh, .7);
    const rows = [[8, 2, 4], [6, 3, 8], [5, 4, 10], [4, 5, 12], [3, 6, 14], [3, 7, 14], [2, 8, 16]];
    const pix = []; rows.forEach(([a, y, w]) => { for (let x = a; x < a + w; x++) pix.push([x, y]); });
    pix.forEach(([x, y]) => { col(x - 1, y, C.O); col(x + 1, y, C.O); col(x, y - 1, C.O); });
    pix.forEach(([x, y]) => col(x, y, sh));
    for (let x = 1; x < 19; x++) { col(x, 9, x === 1 || x === 18 ? C.O : C.brass); col(x, 10, C.O); }
    [[8, 2, 2], [6, 3, 2], [5, 4, 1], [4, 5, 1], [4, 6, 1]].forEach(([x, y, w]) => { for (let i = 0; i < w; i++) col(x + i, y, sh0); });
    for (let x = 3; x < 17; x++) col(x, 8, sh2);
    p(7, 11, C.O, 6, 2); sillBulb(p, o);
    p(9, 0 + ty(9), C.O, 2, 2); // finial
    if (o.web) { p(2, 10, '#e8e4dc'); p(3, 11, '#e8e4dc'); p(4, 12, '#e8e4dc'); p(2, 12, '#e8e4dc'); p(1, 11, '#e8e4dc'); }
    if (o.after) o.after(p);
  }
  const SLAMP = {
    sill_lamp_steady: () => ({ bulb: '#fff6c8', glow: 1, cone: 1 }),
    // wobble: lit, the tipped shade rocks and the cone swings with it; little motion ticks on the side it rocks to
    sill_lamp_wobble: o => {
      const f = (o.frame | 0) & 1, t = f ? 0.7 : -0.7;
      return { bulb: '#fff6c8', glow: 1, cone: 1, tilt: t, skew: t * 0.4,
        after: p => { const x = f ? 19 : 0; p(x, 3, C.grey2, 1, 2); p(x, 7, C.grey2, 1, 2); } };
    },
    // flicker: frame 0 a thin, broken cone with sparks; frame 1 dead bulb and sparks only
    sill_lamp_flicker: o => ((o.frame | 0) & 1)
      ? { bulb: '#8a8070', sparks: p => { p(15, 12, C.S1); p(16, 13, C.S1); p(15, 14, C.S1); p(4, 12, C.S1); p(3, 13, C.S1); p(4, 14, C.S1); } }
      : { bulb: '#fff6c8', glow: 1, cone: 3, band: 1, sparks: p => { p(5, 13, '#fff3a0'); p(14, 13, '#fff3a0'); } },
    sill_lamp_dim: () => ({ bulb: '#b87838', shade: '#3a6a50', shade0: '#4f8064', web: 1, sparks: p => { p(9, 13, '#c89850', 2, 1); } }),
  };
  Object.keys(SLAMP).forEach(n => { art[n] = (p, o) => sillLamp(p, SLAMP[n](o || {})); });

  // ================= check icons (10x10, build 12) =================
  // One colour family each, outlined in the warm brown, so they read at 18..44 px on paper and on buttons.
  function bmp(p, rows, map) { rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = map[r[x]]; if (c) p(x, y, c); } }); }
  art.chk_names = p => bmp(p, [ // who: a person
    '...OOOO...',
    '..OuUUUO..',
    '..OUUUUO..',
    '..OUUUdO..',
    '...OOOO...',
    '.OOOOOOOO.',
    'OuUUUUUUdO',
    'OUUUUUUUdO',
    'OUUUUUUUdO',
    'OOOOOOOOOO'], { O: C.O, U: C.U1, u: C.U0, d: C.U2 });
  art.chk_sum = p => bmp(p, [ // sums: a little green adding machine with a total key
    'OOOOOOOOOO',
    'ONNNNNNNNO',
    'ONppppkpNO',
    'ONpppkkpNO',
    'ONNNNNNNNO',
    'ONwNwNwNNO',
    'ONNNNNNNNO',
    'ONwNwNrrNO',
    'OnnnnnnnnO',
    'OOOOOOOOOO'], { O: C.O, N: C.N1, n: C.N2, p: '#cfe0b0', k: C.ink, w: C.P0, r: C.R1 });
  art.chk_signature = p => bmp(p, [ // signature: a fountain pen leaving an ink squiggle
    '.......OO.',
    '......OvvO',
    '.....OvVO.',
    '....OvVO..',
    '...OyyO...',
    '..OyO.....',
    '..k.......',
    '.k.k...k..',
    'k...kkk.kk',
    'gggggggggg'], { O: C.O, v: '#9a6ab8', V: '#6a3a8a', y: C.brass, k: C.U2, g: C.P3 });
  art.chk_dates = p => bmp(p, [ // dates: a calendar page with one day ringed
    '.O.....O..',
    'OOOOOOOOOO',
    'ORRRRRRRRO',
    'OrrrrrrrrO',
    'OPPPPPPPPO',
    'OPkPkPkPPO',
    'OPPPPPPPPO',
    'OPkPkPRRPO',
    'OppppppppO',
    'OOOOOOOOOO'], { O: C.O, R: C.R1, r: C.R2, P: C.P0, p: C.P2, k: C.grey2 });
  art.chk_filed = p => bmp(p, [ // filed: a return dropping into the filing tray
    '..OOOOOO..',
    '..OPPPPO..',
    '..OPkkPO..',
    '..OPPPPO..',
    'O.OPkkPO.O',
    'OaOPPPPOaO',
    'OOOOOOOOOO',
    'ObbbbbbbbO',
    'OBBBBBBBBO',
    'OOOOOOOOOO'], { O: C.O, P: C.P0, k: C.grey2, a: C.B2, b: C.B0, B: C.B1 });

  // ================= signatures (48x16, build 12) =================
  // Six hands in ink blue. Each is a list of strokes; a stroke is points (smoothed) or a function of t.
  // Pressure: steep downstrokes get a second pixel, so they look written rather than plotted.
  const SIGINK = '#22307a';
  function cat(pts, t) { // Catmull-Rom through pts, t in 0..1
    const n = pts.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i;
    const P = k => pts[Math.max(0, Math.min(n, k))], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const h = (q0, q1, q2, q3) => .5 * ((2 * q1) + (-q0 + q2) * u + (2 * q0 - 5 * q1 + 4 * q2 - q3) * u * u + (-q0 + 3 * q1 - 3 * q2 + q3) * u * u * u);
    return [h(a[0], b[0], c[0], d[0]), h(a[1], b[1], c[1], d[1])];
  }
  function sig(p, strokes) {
    strokes.forEach(s => {
      const f = typeof s === 'function' ? s : t => cat(s, t), N = 260; let prev = null;
      for (let k = 0; k <= N; k++) {
        const [fx, fy] = f(k / N), x = Math.max(0, Math.min(47, Math.round(fx))), y = Math.max(0, Math.min(15, Math.round(fy)));
        p(x, y, SIGINK);
        if (prev && y > prev[1] && Math.abs(x - prev[0]) === 0 && x + 1 < 48) p(x + 1, y, SIGINK); // heavier downstroke
        prev = [x, y];
      }
    });
  }
  const SIGS = [
    // 0: a tall looped capital, a run of little humps, a long swoosh underneath
    [[[2, 14], [4, 8], [6, 2], [9, 1], [8, 5], [5, 8], [9, 8], [12, 6]],
      [[12, 6], [13, 11], [15, 7], [17, 11], [19, 7], [21, 11], [23, 7], [25, 11], [28, 8], [31, 10], [34, 7], [36, 10]],
      [[5, 14], [18, 13], [32, 13], [42, 11], [46, 8]]],
    // 1: spiky and fast, an i-dot flicked high
    [[[2, 12], [5, 3], [8, 12], [11, 3], [14, 12], [17, 7], [20, 12], [23, 7], [26, 12], [29, 4], [31, 12], [35, 10], [41, 9], [46, 10]],
      [[37, 3], [39, 3]]],
    // 2: round and loopy, crossed through at the end
    [t => { const a = t * Math.PI * 2 * 5.5; return [4 + t * 34 + 3.2 * Math.cos(a), 9 - 3.6 * Math.sin(a) * (1 - t * .25) - (t < .12 ? (0.12 - t) * 30 : 0)]; },
      [[30, 6], [38, 5], [45, 4]]],
    // 3: a big open O, then a flat lazy wave
    [t => { const a = Math.PI * .25 + t * Math.PI * 1.9; return [9 + 7 * Math.cos(a + Math.PI), 8 - 6 * Math.sin(a + Math.PI)]; },
      [[15, 10], [20, 8], [24, 11], [29, 8], [33, 11], [38, 9], [42, 10], [46, 9]]],
    // 4: a cramped little scribble, then a huge underline that curls back up
    [t => { const a = t * Math.PI * 2 * 4; return [4 + t * 22 + 2.4 * Math.cos(a), 6 - 3.2 * Math.sin(a)]; },
      [[2, 13], [14, 14], [30, 13], [42, 12], [46, 7], [43, 4]]],
    // 5: two separate initials leaning back, a dash and a full stop
    [[[11, 2], [10, 8], [9, 12], [6, 14], [3, 12]],
      [[21, 2], [19, 13]], [[20, 3], [26, 2], [27, 5], [21, 7], [27, 8], [26, 12], [19, 13]],
      [[31, 10], [40, 9]], [[43, 12], [44, 12]]],
  ];
  SIGS.forEach((s, i) => { art['sig_' + i] = p => sig(p, s); });

  // ================= job board icons (26x26, build 12) =================
  art.prof_auditor = p => { // a private tax return under a magnifying glass
    p(2, 1, C.O, 16, 22); p(3, 2, C.P0, 14, 20); p(3, 21, C.P2, 14, 1);
    p(3, 2, C.M1, 14, 4); p(3, 2, C.M0, 14, 1); p(3, 6, C.M3, 14, 1); axe(p, 4, 1);
    p(9, 3, C.M4, 6, 1);
    [[9, 10], [12, 8], [15, 11], [18, 6]].forEach(([y, w]) => { p(5, y, C.grey, w, 1); p(14, y, C.ink, 2, 1); });
    p.disc(17, 15, 6, C.O); p.disc(17, 15, 4, '#cfe6f0'); p(14, 12, '#ffffff', 2, 1); p(13, 13, '#ffffff', 1, 2);
    p(15, 16, C.ink, 4, 1); p(17, 15, C.R1, 2, 1); // a figure, magnified
    p.line(21, 19, 24, 23, C.O, 3); p.line(22, 20, 24, 22, C.B1, 1);
  };
  art.prof_stock = p => { // stacked stock boxes, one ticked off
    const box = (x, y, w, h) => {
      p(x, y, C.O, w, h); p(x + 1, y + 1, C.kraft, w - 2, h - 2); p(x + 1, y + 1, '#dcae72', w - 2, 1); p(x + 1, y + h - 2, C.kraft2, w - 2, 1);
      const m = x + (w >> 1) - 1; p(m, y + 1, '#e8cf90', 3, h - 2); p(m, y + 1, '#f2dea8', 3, 1);
    };
    box(1, 13, 12, 12); box(13, 13, 12, 12); box(7, 2, 12, 12);
    p(2, 25, C.kraft3, 22, 1);
    p(3, 19, C.kraft3, 4, 1); p(3, 21, C.kraft3, 3, 1); // scrawl
    tick(p, 15, 17, C.N2);
  };
  art.prof_expenses = p => { // a long receipt with one line ringed, and a stack of coins
    p(3, 0, C.O, 14, 23); p(4, 1, '#fdfcf6', 12, 21);
    for (let x = 3; x < 17; x += 2) { p(x, 23, C.O); p(x + 1, 22, C.O); }
    p(6, 2, C.grey2, 8, 1);
    for (let y = 5; y < 18; y += 3) { p(5, y, C.grey, 6, 1); p(12, y, C.grey2, 3, 1); }
    p(4, 19, C.grey2, 12, 1);
    p.ring(9, 9, 9, 5, C.R1, 1); // the ringed line
    const coin = y => { p(14, y, C.O, 11, 4); p(15, y + 1, C.brass, 9, 2); p(15, y + 1, C.brass2, 9, 1); p(15, y + 3, C.M3, 9, 1); };
    coin(21); coin(18); coin(15); p(16, 15, C.O, 7, 1);
  };
  art.prof_customs = p => { // a customs officer's peaked cap, seen from the front, with a brass badge
    const rows = [[6, 3, 14], [3, 4, 20], [1, 5, 24], [1, 6, 24], [1, 7, 24], [1, 8, 24], [2, 9, 22], [4, 10, 18]];
    rows.forEach(([x, y, w]) => { p(x - 1, y, C.O, w + 2, 1); }); p(6, 2, C.O, 14, 1);
    rows.forEach(([x, y, w]) => p(x, y, C.U2, w, 1));
    p(6, 3, C.U1, 14, 1); p(3, 4, C.U1, 20, 1); p(2, 5, C.U1, 8, 1); p(7, 3, '#5a88c4', 6, 1);  // light on the crown
    p(2, 9, '#24385e', 22, 1);
    p(3, 11, C.O, 20, 6); p(4, 11, '#2b2a3a', 18, 5); p(4, 13, C.brass, 18, 1);               // band with gold braid
    p(10, 6, C.O, 6, 8); p(11, 7, C.brass, 4, 6); p(12, 8, C.brass2, 2, 1); p(11, 10, C.M3, 4, 1); // badge
    p(2, 17, C.O, 22, 1); p(1, 18, C.O, 24, 2); p(3, 20, C.O, 20, 1); p(6, 21, C.O, 14, 1);     // visor
    p(3, 18, '#2b2a3a', 20, 2); p(4, 18, '#5a5a70', 14, 1); p(6, 20, '#2b2a3a', 14, 1);
    p(5, 23, 'rgba(59,36,24,0.25)', 16, 1);
  };


  // standing photo frame on the back row (14x18, build 12, decoration only): a wooden frame, the auditor's ginger cat
  art.photo_frame = p => {
    p(0, 0, C.O, 14, 17); p(1, 1, C.B1, 12, 15); p(1, 1, C.B0, 12, 1); p(1, 1, C.B0, 1, 14); p(12, 2, C.B2, 1, 14); p(1, 15, C.B2, 12, 1);
    p(2, 2, C.O, 10, 13); p(3, 3, C.U0, 8, 11); p(3, 10, '#9ac060', 8, 4);              // the photo: sky, a lawn
    p(4, 6, C.O, 6, 6); p(4, 4, C.O, 2, 2); p(8, 4, C.O, 2, 2);                          // the cat: head and ears
    p(5, 7, C.T0, 4, 4); p(5, 5, C.T0); p(8, 5, C.T0); p(5, 6, C.T0, 4, 1); p(5, 9, '#f2c89a', 4, 2);
    p(5, 8, C.O); p(8, 8, C.O); p(6, 9, C.mouth, 2, 1);                                  // eyes, nose
    p(3, 3, '#cfe6f0', 2, 1);                                                            // glint on the glass
    p(10, 17, C.O, 3, 1);                                                                // the stand's foot behind
  };

  // ================= tint: the room's veil laid on a prop's own pixels =================
  // Draw the sprite to a scratch canvas, fill the desk_bg veil with source-atop (only where the sprite has pixels),
  // then lay any lamp light back on top untinted, and blit. Nothing outside the sprite is touched.
  const M = 2; // margin for soft shadows that sit 1px outside the box
  let OFF = null;
  function scratch(w, h) {
    if (!OFF) {
      try { OFF = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : (typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null); } catch (e) { OFF = null; }
      if (!OFF) return null;
    }
    if (OFF.width < w) OFF.width = w;
    if (OFF.height < h) OFF.height = h;
    return OFF;
  }
  function drawTinted(ctx, name, fn, ox, oy, opts, veil) {
    if (typeof ctx.drawImage !== 'function') return false;
    const s = SIZES[name], w = (STRETCH[name] && opts.w) || s[0], h = (STRETCH[name] && opts.h) || s[1];
    const W = Math.ceil(w) + M * 2, H = Math.ceil(h) + M * 2;
    const oc = scratch(W, H), g = oc && oc.getContext && oc.getContext('2d');
    if (!g) return false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, oc.width, oc.height);
    fn(pen(g, M, M), opts, g, M, M);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = veil; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    if (LAMP[name]) lamp(pen(g, M, M), Object.assign(LAMP[name](opts), { light: 1 })); // a lit bulb still shines at night
    if (SLAMP[name]) sillLamp(pen(g, M, M), Object.assign(SLAMP[name](opts), { light: 1 }));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(oc, 0, 0, W, H, ox - M, oy - M, W, H);
    return true;
  }

  // ================= public API =================
  const NAMES = Object.keys(SIZES);
  AX.ART = {
    PAL, WALLS: WALLS.length, SIZES: Object.fromEntries(NAMES.map(n => [n, { w: SIZES[n][0], h: SIZES[n][1] }])), POS, STACK_ROWS,
    names: NAMES.slice(),
    size(name) { const s = SIZES[name]; return s ? { w: s[0], h: s[1] } : { w: 0, h: 0 }; },
    // y of the top sheet in an intray of the given level (relative to the tray's top-left)
    stackTop(level) { return 19 - (STACK_ROWS[level | 0] || 0); },
    draw(ctx, name, x, y, opts) {
      const fn = art[name]; if (!fn || !ctx) return;
      opts = opts || {};
      const ox = Math.round(x || 0), oy = Math.round(y || 0);
      try {
        ctx.save();
        const veil = name !== 'desk_bg' && opts.tint && SKY[opts.tint] && SKY[opts.tint].veil;
        if (!(veil && drawTinted(ctx, name, fn, ox, oy, opts, veil))) fn(pen(ctx, ox, oy), opts, ctx, ox, oy);
      } catch (e) { /* never throw from art */ } finally { ctx.restore(); }
    },
    veil(tint) { return (SKY[tint] && SKY[tint].veil) || null; },
    shade,
    // read-only looks for other scenes (js/office2.js): sky colours per tint, wall palette per job
    sky(tint) { return SKY[tint] || SKY.noon; },
    wallDef(i) { return WALLS[(((i | 0) % WALLS.length) + WALLS.length) % WALLS.length]; },
  };
})();
