// Axin' ur Taxin' screens, input and main loop. Theo (Programmer).
(function () {
const AX = window.AX, G = AX.G, N = G.N, C = G.C;
const POS = window.AX.ART && AX.ART.POS, BG = POS && AX.ART.size && AX.ART.size('desk_bg');
// desk zoom: with the art, show a 130-px-wide crop of the 180-px desk at exactly 3x (whole pixels); VX = crop's left edge
const ZM = !!(BG && BG.w), W = ZM ? 130 : 195, VX = ZM ? 24 : 0, H = Math.ceil(W * 800 / 390), BH = BG && BG.h ? BG.h : H, SC = 390 / W;
const app = document.getElementById('app'), cv = document.getElementById('scene'), cx = cv.getContext('2d'), ov = document.getElementById('ov');
cv.width = W; cv.height = H; cv.style.height = H * SC + 'px'; cx.imageSmoothingEnabled = false;
let S = null, ui = {card:null, modal:null, tour:null, paused:false, title:true, flag:null, bubble:null, t:0};
const $ = (h, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = h || ''; return d; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const pick = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : '';
const U = () => C().ui;
const sfx = n => { if (AX.SFX) AX.SFX.play(n); };

// ---------- juice (Kai, Animator): real-time UI motion only; game time is untouched ----------
const RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const RM = () => !!(RMQ && RMQ.matches);
// canvas nudges in whole scene pixels, one step per 40 ms: tray lift when a form is taken, tray dip when one lands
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
  const r = sceneRect(id); if (!r) return;
  el.style.transformOrigin = `${Math.round(r.x + r.w / 2 - 10)}px ${Math.round(r.y + r.h / 2 - 224)}px`;
}

// ---------- art (with stub fallback until js/art.js lands) ----------
const FBS = {door_open:[40, 84], door_half:[40, 84], door_shut:[40, 84], clock:[26, 26], calendar:[24, 28], plant_perky:[24, 36], plant_droopy:[24, 36], plant_limp:[24, 36], plant_crispy:[24, 36],
  lamp_steady:[26, 44], lamp_wobble:[26, 44], lamp_flicker:[26, 44], lamp_dim:[26, 44], intray_0:[46, 18], intray_1:[46, 22], intray_2:[46, 28], intray_3:[46, 34], outtray:[46, 18],
  envelope:[18, 12], letter:[24, 18], rulebook:[40, 16], rulebook_open:[48, 30], ribbon:[8, 18], mug:[14, 16], biscuits:[22, 14], box:[72, 46], refcard:[46, 22], newboss:[32, 32],
  boss_smile:[32, 32], boss_neutral:[32, 32], boss_scowl:[32, 32], idcard:[20, 14], receipt:[14, 20], sticky:[14, 14], ledger:[24, 30], stamp_approve:[16, 16], stamp_return:[16, 16], flag:[16, 12], form:[20, 26]};
const FBC = {door:'#6b4a2b', clock:'#eee', calendar:'#fff', plant:'#4a9a3a', lamp:'#e8c040', intray:'#9a6a3a', outtray:'#9a6a3a', envelope:'#f2f2e0', rulebook:'#7a4b22', mug:'#c0392b', biscuits:'#c9a', box:'#b08850', refcard:'#fffdf3',
  boss:'#e0b090', newboss:'#d0a080', tp:'#e0b090', row:'#888', ico:'#666', rule:'#a33', stamp:'#2a2', mark:'#2a2', idcard:'#bde', receipt:'#fff', sticky:'#ffe46b', ledger:'#fff', letter:'#c49a62', ribbon:'#c33', flag:'#c33'};
const hasArt = () => AX.ART && typeof AX.ART.draw == 'function';
function sz(n) {
  if (AX.ART && AX.ART.size) { try { const s = AX.ART.size(n); if (s && s.w) return s; } catch (e) {} }
  const f = FBS[n] || (n.startsWith('tp_') ? [32, 32] : n.startsWith('rule_') || n.startsWith('row_') || n.startsWith('ico_') || n.startsWith('mark_') ? [12, 12] : [16, 16]);
  return {w:f[0], h:f[1]};
}
function draw(c, n, x, y, o) {
  if (hasArt()) { try { AX.ART.draw(c, n, Math.round(x), Math.round(y), o || {}); } catch (e) {} return; }
  const s = o && o.w ? {w:o.w, h:o.h} : sz(n);
  const gl = {ico_tick:['#3f8a3a', 'v'], ico_cross:['#c0392b', 'x'], ico_sticky:['#e0c040', 'n'], ico_clock:['#555', 'o'], ico_drawer:['#7a4b22', '='], mark_approve:['#3f8a3a', 'A'], mark_return:['#c0392b', 'R']}[n];
  if (gl) { c.fillStyle = gl[0]; c.fillRect(x, y, s.w, s.h); c.fillStyle = '#fff'; c.font = 'bold 10px monospace'; c.fillText(gl[1], x + 3, y + 10); return; }
  c.fillStyle = FBC[n.split('_')[0]] || '#999'; c.fillRect(x, y, s.w, s.h);
  c.strokeStyle = '#2b1d10'; c.strokeRect(x + .5, y + .5, s.w - 1, s.h - 1);
  if (s.w >= 14) { c.fillStyle = '#2b1d10'; c.font = '5px monospace'; c.fillText(n.slice(0, Math.floor(s.w / 3)), x + 1, y + 6); }
}
const icoFit = (n, mw, mh) => { const s = sz(n); return ico(n, Math.max(.5, Math.min(mw / (s.w || 1), mh / (s.h || 1)))); };
function ico(n, k, o) {
  const s = o && o.w ? o : sz(n), c = document.createElement('canvas');
  c.width = s.w; c.height = s.h; c.className = 'ic'; c.style.width = s.w * k + 'px'; c.style.height = s.h * k + 'px';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, n, 0, 0, o || {}); return c;
}

// ---------- scene layout (fractions of the scene; anchor bottom-centre) ----------
const LAY = {door:[.81, .52], clock:[.5, .13], calendar:[.17, .30], refcard:[.42, .5], plant:[.12, .75], lamp:[.88, .75], intray:[.31, .83], outtray:[.69, .83], rulebook:[.5, .95], mug:[.88, .94], biscuits:[.13, .94], box:[.5, .82]};
// zoomed layout (scene px, top-left), over Mira's POS: everything fits in x 24..154; the plant sits on the window sill
const ZP = ZM ? {plant:{x:28, y:67}, clock:{x:98, y:22}, calendar:{x:98, y:50}, door:{x:120, y:36}, refcard:{x:28, y:116},
  intray:{x:28, y:164}, outtray:{x:66, y:164}, rulebook:{x:104, y:175}, lamp:{x:123, y:152}, mug:{x:138, y:192}, biscuits:{x:24, y:191},
  box:{x:61, y:162}, box_packed:{x:61, y:142}} : {};
const LV = q => q == 0 ? 0 : q <= 2 ? 1 : q <= 5 ? 2 : 3;
function objs() {
  const o = [], add = (id, n) => { const s = sz(n), P = ZP[n] || ZP[id] || (POS && (POS[n] || POS[id])), a = LAY[id];
    o.push(P ? {id, n, x:P.x, y:P.y, w:s.w, h:s.h} : {id, n, x:Math.round(a[0] * W - s.w / 2), y:Math.round(a[1] * H - s.h), w:s.w, h:s.h}); };
  if (!S) return o;
  const d = ({happy:'door_open', normal:'door_half', grim:'door_shut'})[S.mood] || 'door_half';
  add('door', d); add('clock', 'clock'); add('calendar', 'calendar');
  if (S.ref.on || S.ref.cleared) add('refcard', 'refcard');
  if (S.phase == 'fired') { add('box', AX.ART && AX.ART.SIZES && AX.ART.SIZES.box_packed ? 'box_packed' : 'box'); return o; }
  add('plant', 'plant_' + S.clue.plant); add('lamp', 'lamp_' + S.clue.lamp);
  const lv = LV(S.queue.length + (S.cur ? 1 : 0));
  add('intray', 'intray_' + lv);
  add('outtray', 'outtray'); add('rulebook', 'rulebook'); add('mug', 'mug');
  if (S.mood == 'happy') add('biscuits', 'biscuits');
  // audit envelope: leans against the in-tray's front, never on the stack; its own hit box below the tray (>= 44 px each way)
  if (S.phase == 'work' && G.envelope(S)) {
    const t = o.find(x => x.id == 'intray'), s = sz('envelope_lean'), x = t.x + t.w - s.w - 2, y = t.y + t.h - s.h + 10;
    o.push({id:'envelope', n:'envelope_lean', x, y, w:s.w, h:s.h, hit:{x:x - 1, y:t.y + t.h, w:s.w + 2, h:Math.max(s.h, Math.ceil(46 / SC))}});
  }
  return o;
}
// what a tap hits: trays first (so the envelope and biscuits never steal them), then the rest front to back
const HITP = ['intray', 'outtray', 'envelope', 'box', 'rulebook'];
function hitAt(x, y) {
  const os = objs(), inR = (r, p) => x >= r.x - p && x <= r.x + r.w + p && y >= r.y - p && y <= r.y + r.h + p;
  const box = o => o.hit || (o.id == 'intray' && os.some(e => e.id == 'envelope') ? {x:o.x, y:o.y, w:o.w, h:o.h - 3} : o);
  for (const id of HITP) { const o = os.find(e => e.id == id); if (o && inR(box(o), o.hit ? 0 : 3)) return o; }
  return os.slice().reverse().find(o => !HITP.includes(o.id) && inR(o, 3));
}
function tint() {
  if (!S) return 'morning';
  if (S.phase == 'fired') return 'fired';
  if (S.phase == 'ledger') return 'night';
  const c = S.clock; return c < 660 ? 'morning' : c < 840 ? 'noon' : c < 960 ? 'afternoon' : 'dusk';
}
function fbDesk(t) {
  const sky = {morning:'#9fd3f0', noon:'#7ec3f0', afternoon:'#f0c27e', dusk:'#d9786a', night:'#1d2540', fired:'#8a8a8a'}[t];
  cx.fillStyle = t == 'fired' ? '#9a9070' : '#d9a93a'; cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#5a3a16'; cx.fillRect(38, 60, 82, 82); cx.fillStyle = sky; cx.fillRect(42, 64, 74, 74);
  cx.fillStyle = '#7a4b22'; cx.fillRect(0, H * .62, W, H * .38); cx.fillStyle = '#5a3a16'; cx.fillRect(0, H * .62, W, 4);
}
function render(now) {
  cx.clearRect(0, 0, W, H);
  const t = tint();
  cx.save(); cx.translate(-VX, 0);
  try { scene(now, t); } finally { cx.restore(); }
}
function scene(now, t) {
  if (hasArt()) { draw(cx, 'desk_bg', 0, 0, {w:BG.w, h:BH, tint:t, wall:(S && S.runs || 1) - 1}); if (BH < H) cx.drawImage(cv, 0, BH - 1, W, 1, 0, BH, W, H - BH); } else fbDesk(t);
  if (!S) return;
  const fr = Math.floor(now / 220) % 2, art = hasArt();
  if (S.phase != 'fired') ui.boxAt = null;
  for (const o of objs()) {
    const dy = bumpDy(o.id, now);
    draw(cx, o.n, o.x, o.y + dy, {frame:fr, time:S.clock, n:S.day, tint:t});
    if (!art && o.id == 'clock') hands(o);
    if (!art && o.id == 'calendar') { cx.fillStyle = '#2b1d10'; cx.font = 'bold 9px "Pixelify Sans",monospace'; cx.textAlign = 'center'; cx.fillText(String(S.day), o.x + o.w / 2, o.y + o.h - 6); cx.textAlign = 'left'; }
  }
  if (t == 'night' && !art) { cx.fillStyle = 'rgba(10,15,40,.25)'; cx.fillRect(0, 0, W, H); }
}
function hands(o) {
  const cxm = o.x + o.w / 2, cym = o.y + o.h / 2, r = Math.min(o.w, o.h) / 2 - 3, m = S.clock;
  const ln = (a, l, col) => { cx.fillStyle = col; for (let i = 0; i <= l; i += .5) cx.fillRect(Math.round(cxm + Math.sin(a) * i - .5), Math.round(cym - Math.cos(a) * i - .5), 1, 1); };
  ln((m % 720) / 720 * Math.PI * 2, r * .55, '#2b1d10'); ln((m % 60) / 60 * Math.PI * 2, r * .85, '#2b1d10');
  if (S.phase == 'work' && m >= 960) ln((m % 60) / 60 * Math.PI * 2, r * .85, '#c0392b');
}
const sceneRect = id => { const o = objs().find(x => x.id == id); return o && {x:(o.x - VX) * SC, y:o.y * SC, w:o.w * SC, h:o.h * SC}; };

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
  const b = $(esc(text), 'bubble'); b.style.left = x + 'px'; b.style.top = y + 'px'; ov.appendChild(b); ui.bubble = b;
  b.onclick = () => { b.remove(); ui.bubble = null; };
  setTimeout(() => { if (ui.bubble == b) { b.remove(); ui.bubble = null; } }, ms || 2600);
}
function pzBtn() {
  if (document.getElementById('pz')) return;
  const b = document.createElement('button'); b.id = 'pz'; b.className = 'ibtn'; b.innerHTML = '&#10074;&#10074;'; b.onclick = pauseMenu; ov.appendChild(b);
}

// ---------- title ----------
function title() {
  ui.title = true; clearOv();
  const d = $(`<h1>${esc(U().title || "Axin' ur Taxin'")}</h1>`, 'dim title');
  const sv = G.load();
  const go = (fn) => { d.remove(); ui.title = false; fn(); pzBtn(); };
  if (sv && !sv.fired) { const b = document.createElement('button'); b.className = 'big'; b.textContent = U().cont || 'Continue'; b.onclick = () => go(() => { S = sv; resume(); }); d.appendChild(b); }
  if (sv && sv.fired) { const b = document.createElement('button'); b.className = 'big'; b.textContent = U().cont || 'Continue'; b.onclick = () => go(() => { S = sv; fired(true); }); d.appendChild(b); }
  const n = document.createElement('button'); n.className = 'big' + (sv ? ' alt' : ''); n.textContent = sv ? (U().newGame || 'New job') : (U().start || 'Clock in');
  n.onclick = () => go(() => { const t = sv ? sv.tours : ui.keepTours; S = G.fresh(t ? {tours:t, runs:0, best:sv ? sv.best : 0} : null, false); S.runs = 1; G.save(S); morning(); });
  d.appendChild(n);
  ov.appendChild(d);
}
function resume() {
  if (S.phase == 'fired') return fired(true);
  if (S.phase == 'ledger') return ledger();
  if (S.phase == 'morning') return morning();
  if (S.cur) openCard();
}

// ---------- morning ----------
function morning() {
  const steps = [];
  S.letters.forEach(l => steps.push(() => letter(l, next)));
  if (S.fired) steps.push(() => fired());
  else {
    if (S.ref.on && !S.ref.shown) steps.push(() => refRead(next));
    if (S.newRule) steps.push(() => rulebook(S.rules.length - 1, next, true));
    steps.push(() => { S.letters = []; G.startWork(S); G.save(S); greet(); workTours(); });
  }
  let i = 0; function next() { closeModal(); const f = steps[i++]; f && f(); }
  next();
}
function greet() {
  const r = sceneRect('door'); if (!r) return;
  bubble(pick(C().greet[S.mood]), 110, Math.min(560, r.y + r.h * .55), 2600);
}
function workTours() {
  if (S.phase != 'work') return;
  if (!S.tours.desk) return tour('desk');
  if (S.day >= 3 && !S.tours.recheck && S.done.length) return tour('recheck');
}

// ---------- letters ----------
function letter(l, done) {
  const el = $(`<div class="lt"><div style="display:flex;gap:8px;align-items:center" class="lh"></div><div>${esc(l.text)}</div></div>`, 'letter');
  const h = el.querySelector('.lh'); h.appendChild(ico('letter', 2)); h.appendChild(ico('tp_' + l.face, 1.5)); h.appendChild(ico('rule_' + l.rule, 2.5));
  ui.paused = true; if (!l.own) sfx('bad');
  modal(el, false).onclick = () => { if (ui.tour) return; ui.paused = false; done ? done() : closeModal(); };
  if (!S.tours.audit && !l.own) setTimeout(() => tour('audit'), 50);
}

// ---------- rulebook ----------
function rulebook(page, done, isNew) {
  const ids = S.rules; let p = page == null ? ids.length - 1 : page;
  const el = $('', 'book');
  const paint = () => {
    const id = ids[p], r = C().rules[id] || {title:id, line:''};
    el.innerHTML = `<div class="page"><div class="ib"></div><h2>${esc(r.title)}</h2><p>${esc(r.line)}</p></div><div class="nav"><button class="pv">&#9664;</button><div class="dots">${ids.map((x, i) => `<i class="${i == p ? 'on' : ''}"></i>`).join('')}</div><button class="nx">&#9654;</button></div>`;
    el.querySelector('.ib').appendChild(ico('rule_' + id, 6));
    if (id == S.newRule || (isNew && p == ids.length - 1)) { const rb = ico('ribbon', 3); rb.classList.add('ribbon'); rb.style.position = 'absolute'; el.querySelector('.page').appendChild(rb); }
    el.querySelector('.pv').onclick = e => { e.stopPropagation(); p = (p + ids.length - 1) % ids.length; paint(); sfx('flip'); };
    el.querySelector('.nx').onclick = e => { e.stopPropagation(); p = (p + 1) % ids.length; paint(); sfx('flip'); };
  };
  paint(); sfx(isNew ? 'paper' : 'flip');
  noBubble(); const prev = ui.modal; if (prev) prev.style.display = 'none';
  const d = $('', 'dim'); d.appendChild(el); ov.appendChild(d);
  const close = () => { d.remove(); if (prev) prev.style.display = ''; done && done(); };
  if (done) { d.onclick = e => { if (!e.target.closest('.nav')) close(); }; ui.modal = d; }
  else d.onclick = e => { if (e.target == d) close(); };
  d.dataset.book = 1;
}

// ---------- task card ----------
function openCard(from) {
  const f = S.cur; if (!f) return;
  if (ui.card) ui.card.remove();
  ui.flag = null;
  const u = U(), el = $('', 'card tray');
  from = from || 'intray'; aimAt(el, from); bump(from);
  el.innerHTML = `<div class="grab">&#9660;</div><div class="hd"><span class="pt"></span><span class="kd"></span></div><div class="rows"></div><div class="clipw"></div>
    <button class="tab"></button><div class="peek"></div><div class="stamps"><button class="stamp a" data-s="A"><span class="si"></span>${esc(u.approve)}</button><button class="stamp r off" data-s="R"><span class="si"></span>${esc(u.ret)}</button></div>`;
  el.querySelector('.pt').appendChild(ico('tp_' + f.face, 1.5));
  el.querySelector('.kd').appendChild(icoFit(f.kind == 'address' ? 'idcard' : f.kind == 'sum' ? 'receipt' : f.kind == 'deadline' ? 'calendar' : 'letter', 48, 48));
  el.querySelector('.tab').appendChild(ico('rulebook', 1));
  el.querySelector('.stamp.a .si').appendChild(icoFit('stamp_approve', 40, 40));
  el.querySelector('.stamp.r .si').appendChild(icoFit('stamp_return', 40, 40));
  const rs = el.querySelector('.rows');
  f.rows.forEach((r, i) => {
    const d = $(`<span class="t">${esc(r.t)}</span><span class="v${r.k == 'signature' ? ' sig' : ''}">${esc(r.v)}</span>`, 'row'); d.dataset.i = i;
    d.insertBefore(ico('row_' + r.k, 2), d.firstChild);
    d.onclick = () => { ui.flag = ui.flag === i ? null : i; rs.querySelectorAll('.row').forEach((x, j) => x.classList.toggle('fl', j === ui.flag)); el.querySelector('.stamp.r').classList.toggle('off', ui.flag == null); };
    rs.appendChild(d);
  });
  if (f.idc) { const c = $(`<b>${esc(f.idc.name)}</b>${esc(f.idc.address)}`, 'clip'); c.insertBefore(icoFit('idcard', 60, 40), c.firstChild); el.querySelector('.clipw').appendChild(c); }
  peekStrip(el, f);
  if (f.sticky) {
    const s = $(esc(f.sticky.split(' ').slice(0, 4).join(' ') + '...'), 'sticky slap');
    s.addEventListener('animationend', () => s.classList.remove('slap', 'pop'));
    s.onclick = e => { e.stopPropagation(); const b = s.classList.toggle('open'); s.textContent = b ? f.sticky : f.sticky.split(' ').slice(0, 4).join(' ') + '...'; s.classList.remove('slap'); stickyAt(el, s, b); replay(s, 'pop'); };
    el.appendChild(s);
    setTimeout(() => { if (ui.card == el) sfx('sticky'); }, 200);
  }
  el.querySelector('.tab').onclick = () => rulebook();
  let y0 = null;
  const grab = el.querySelector('.grab'); grab.onclick = () => closeCard(true);
  el.addEventListener('pointerdown', e => { y0 = e.clientY; });
  el.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 70 && !e.target.closest('.stamp')) closeCard(true); y0 = null; });
  el.querySelectorAll('.stamp').forEach(b => b.onclick = () => doStamp(b.dataset.s));
  ov.appendChild(el); ui.card = el; sfx('paper');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
  if (f.sticky && !S.tours.sticky && S.tours.desk) setTimeout(() => tour('sticky'), 300);
}
// peek strip: the active rules this kind of form can break, as icons in the gap above the stamps; tap one for its line, in place
function peekStrip(el, f) {
  const pk = el.querySelector('.peek'), ids = (G.KR[f.kind] || []).filter(r => S.rules.includes(r)).concat(S.rules.includes('signature') ? ['signature'] : []);
  const btn = (id, on) => { const b = document.createElement('button'); b.className = 'pk' + (on ? ' on' : ''); b.dataset.r = id; b.appendChild(ico('rule_' + id, 2)); return b; };
  const icons = () => { pk.classList.remove('open'); pk.innerHTML = ''; pk.onclick = null; ids.forEach(id => { const b = btn(id); b.onclick = e => { e.stopPropagation(); line(id); }; pk.appendChild(b); }); ui.peekOff = null; };
  const line = id => { pk.classList.add('open'); pk.innerHTML = ''; pk.appendChild(btn(id, 1)); pk.appendChild($(esc((C().rules[id] || {line:id}).line), 'pkl')); pk.onclick = e => { e.stopPropagation(); icons(); }; ui.peekOff = icons; };
  icons();
}
app.addEventListener('pointerdown', e => { if (ui.peekOff && !e.target.closest('.peek')) ui.peekOff(); }, true);
// the opened sticky sits in the gap above the peek strip; if the gap is too small it covers the strip instead (strip hidden meanwhile)
function stickyAt(el, s, open) {
  const pk = el.querySelector('.peek'); pk.style.visibility = ''; s.style.top = '';
  if (!open) return;
  const low = [...el.querySelectorAll('.rows,.clipw')].reduce((m, x) => Math.max(m, x.offsetTop + x.offsetHeight), 0);
  let top = pk.offsetTop - s.offsetHeight - 4;
  if (top < low + 2) { top = el.querySelector('.stamps').offsetTop - s.offsetHeight - 2; pk.style.visibility = 'hidden'; }
  s.style.top = top + 'px';
}
function closeCard(back) {
  if (!ui.card) return; const el = ui.card; ui.card = null;
  if (back) G.putBack(S);
  aimAt(el, 'intray'); el.classList.remove('in'); setTimeout(() => el.remove(), 260);
}
function doStamp(st) {
  const el = ui.card; if (!el || el.dataset.busy || ui.tour) return;
  if (st == 'R' && ui.flag == null) { const r = el.querySelector('.rows'); r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); sfx('tk'); return; }
  el.dataset.busy = 1; ui.peekOff = null;
  const env0 = !!G.envelope(S);
  G.stamp(S, st, st == 'R' ? ui.flag : null); G.save(S);
  setTimeout(() => sfx(st == 'A' ? 'stamp_ok' : 'stamp_no'), 90);   // by the stamp chosen, never by right or wrong
  // juice: button squash, stamp head drops, ink scales in and the desk thuds on impact (CSS delays ~90 ms); booking above is already done
  const btn = el.querySelector('.stamp.' + (st == 'A' ? 'a' : 'r')); if (btn && !RM()) replay(btn, 'hit');
  if (!RM()) { const h = ico(st == 'A' ? 'stamp_approve' : 'stamp_return', 3); h.style.marginLeft = -h.width * 1.5 + 'px'; h.style.marginTop = -h.height * 1.5 + 'px'; h.classList.add('shead'); el.appendChild(h); }
  el.appendChild($(esc(st == 'A' ? U().approve : U().ret), 'mark on ' + (st == 'A' ? 'a' : 'r')));
  thud(el); thud(cv);
  setTimeout(() => {
    if (ui.card == el) ui.card = null; aimAt(el, 'outtray'); el.classList.add('gone'); setTimeout(() => el.remove(), 300);
    setTimeout(() => bump('outtray'), 220);
    after();
    setTimeout(() => autoNext(env0), 300);
  }, 420);
}
function after() {
  if (S.phase == 'fired') return setTimeout(fired, 400);
  if (S.phase == 'ledger') { bell(); return setTimeout(ledger, 450); }
  if (S.day >= 3 && !S.tours.recheck) setTimeout(() => tour('recheck'), 500);
}
// once the stamped form is in the out-tray, the next one opens by itself, unless the desk has news: a new envelope, a tour, day end, empty tray
function autoNext(env0) {
  if (!S || S.phase != 'work' || ui.card || ui.tour || ui.modal || ui.paused || ui.title || !S.queue.length) return;
  if (G.envelope(S) && (!env0 || !S.tours.envelope)) return;
  if (S.day >= 3 && !S.tours.recheck) return;
  if (G.open(S)) openCard();
}
function bell() { const k = S.seed + ':' + S.day; if (ui.bell != k) { ui.bell = k; sfx('bell'); } }

// ---------- ledger ----------
function formView(f, row) {
  const el = $('', 'sheet');
  el.innerHTML = `<div class="hd" style="display:flex;gap:8px;align-items:center"></div><div class="rows"></div>`;
  el.querySelector('.hd').appendChild(ico('tp_' + f.face, 1.5));
  if (f.bad) el.querySelector('.hd').appendChild(ico('rule_' + f.bad, 3));
  if (f.sticky) el.querySelector('.hd').appendChild(icoFit('sticky', 32, 32));
  if (row) { const s = $('', ''); s.style.marginLeft = 'auto'; s.appendChild(icoFit(row.st == 'A' ? 'mark_approve' : 'mark_return', 80, 40)); el.querySelector('.hd').appendChild(s); }
  const rs = el.querySelector('.rows');
  f.rows.forEach((r, i) => { const d = $(`<span class="t">${esc(r.t)}</span><span class="v${r.k == 'signature' ? ' sig' : ''}">${esc(r.v)}</span>`, 'row' + (r.bad ? ' hl' : '') + (row && row.flag === i ? ' fl' : '')); d.insertBefore(ico('row_' + r.k, 2), d.firstChild); rs.appendChild(d); });
  if (f.idc) { const c = $(`<b>${esc(f.idc.name)}</b>${esc(f.idc.address)}`, ''); c.style.cssText = 'margin-top:8px;background:#dfeef5;border:2px solid #2b1d10;border-radius:5px;padding:6px;font-size:14px'; c.insertBefore(icoFit('idcard', 60, 40), c.firstChild); el.appendChild(c); }
  return el;
}
function ledger() {
  clearOv([document.getElementById('pz')]); ui.card = null;
  const lg = S.ledger, el = $('', 'ledger');
  el.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"></div><div class="lr" style="overflow:auto"></div><div class="sign"></div>`;
  el.firstChild.insertAdjacentHTML('beforeend', `<h2 style="margin:0">${esc((U().days || [])[(S.day - 1) % 5] || '')} ${S.day}</h2>`);
  const lr = el.querySelector('.lr');
  const pop = v => { const dd = $('', 'dim'); dd.style.zIndex = 30; dd.appendChild(v); dd.onclick = () => dd.remove(); ov.appendChild(dd); return dd; };
  const lrow = r => {
    const d = $(`<span class="n">${esc(r.f.who)}</span><span class="ics"></span>`, 'lrow');
    d.insertBefore(ico('tp_' + r.f.face, 1), d.firstChild);
    const ics = d.querySelector('.ics');
    ics.appendChild(ico(r.out == 'ok' || r.out == 'refuse' ? 'ico_tick' : 'ico_cross', 2));
    if (r.out == 'bend' || r.f.sticky) ics.appendChild(ico('ico_sticky', 2));
    if (r.slow) ics.appendChild(ico('ico_clock', 2));
    d.onclick = e => { e.stopPropagation(); pop(formView(r.f, r)); };
    return d;
  };
  // only the forms handled today; leftovers still cost (L.endDay) but stay hidden, like the meter
  const rows = lg.rows.filter(r => r.out != 'unf'); rows.forEach(r => lr.appendChild(lrow(r)));
  const nr = rows.length, step = Math.min(60, Math.floor(420 / Math.max(1, nr)));
  setTimeout(() => { if (S && S.ledger == lg) sfx(lg.clean ? 'good' : lg.mis ? 'bad' : 'paper'); }, 220 + nr * step);
  // juice: sheet drops in, rows write in one after another, then the boss signs (all inside ~0.65 s, taps work throughout)
  el.classList.add('drop');
  [...lr.children].forEach((d, i) => { d.classList.add('rin'); d.style.animationDelay = (120 + i * step) + 'ms'; });
  const sg = el.querySelector('.sign'); sg.classList.add('pop'); sg.style.animationDelay = (160 + nr * step) + 'ms';
  sg.appendChild(ico('boss_' + lg.sign, 1.5));
  sg.insertAdjacentHTML('beforeend', `<span>${esc(pick(C().bye[{smile:'happy', neutral:'normal', scowl:'grim'}[lg.sign]]))}</span>`);
  const go = document.createElement('button'); go.className = 'go'; go.innerHTML = '&#8962;'; el.appendChild(go);
  go.onclick = () => { closeModal(); G.nextDay(S); G.save(S); morning(); };
  modal(el, false);
  if (!S.tours.endday) setTimeout(() => tour('endday'), 300);
}

// ---------- fired, new job ----------
function tallyHtml(n) { let h = ''; for (let i = 0; i < n; i += 5) { const k = Math.min(5, n - i); h += `<span class="${k == 5 ? 'five' : ''}">${'<i></i>'.repeat(Math.min(4, k))}</span>`; } return h; }
function fired(quiet) {
  clearOv([document.getElementById('pz')]); ui.card = null; S.phase = 'fired'; G.save(S);
  if (quiet !== true) sfx('fired');
  const el = $(`<div>${esc(C().refs.start)}</div><div class="tally">${tallyHtml(S.firedDay || S.day)}</div>`, 'refc drop');
  const sg = $('', ''); sg.style.cssText = 'margin-top:10px;display:flex;justify-content:flex-end'; sg.appendChild(ico('boss_scowl', 1.5)); el.appendChild(sg);
  const d = $('', 'dim'); d.style.cssText = 'flex-direction:column;justify-content:flex-start;padding-top:110px;background:rgba(40,40,40,.25)'; d.appendChild(el);
  const bx = document.createElement('button'), r = sceneRect('box') || {x:120, y:560, w:150, h:100}; bx.className = 'boxb';
  bx.style.cssText = `position:absolute;left:${r.x - 10}px;top:${r.y - 10}px;width:${r.w + 20}px;height:${r.h + 20}px`;
  bx.onclick = e => { e.stopPropagation(); d.remove(); S = G.newJob(S); G.save(S); morning(); };
  d.appendChild(bx); ov.appendChild(d); ui.modal = d;
}
function refRead(done) {
  const el = $('', 'sheet'); el.style.cssText += ';display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;font-size:18px';
  el.appendChild(ico('newboss', 3));
  el.insertAdjacentHTML('beforeend', `<div class="bubble" style="position:relative">${esc(G.fill(pick(C().refRead), {ref:C().refs.start}))}</div>`);
  el.appendChild($(esc(C().refs.start), 'refc'));
  S.ref.shown = true; G.save(S);
  modal(el, false).onclick = () => done();
}
function refCard() {
  const r = C().refs, s = G.refStage(S);
  const txt = s == 3 ? `<s>${esc(r.start)}</s><br>${esc(r.cleared)}` : s == 0 ? esc(r.start) : `<s>${esc(r.start)}</s><br>${esc(r.mid[s - 1])}`;
  const el = $(txt, 'refc'); modal(el);
}

// ---------- pause / what's new ----------
function pauseMenu() {
  if (ui.tour || ui.title) return;
  ui.paused = true;
  const el = $('', 'sheet menu');
  const ver = (AX.CHANGES && AX.CHANGES[0]) ? 'v0.1 · build ' + AX.CHANGES[0].b : 'v0.1';
  el.innerHTML = `<h2>${esc(U().pause || '')}</h2><div class="row2"><button class="sq rs">&#9654;</button><button class="sq tr${S && Object.keys(S.tours).length ? '' : ' on'}">&#8634;</button><button class="sq ng">&#10006;</button><button class="sq snd"></button></div><button class="ver">${esc(ver)}</button>`;
  const done = () => { closeModal(); ui.paused = false; };
  el.querySelector('.rs').onclick = done;
  el.querySelector('.tr').onclick = e => { if (S) { S.tours = {}; G.save(S); } e.currentTarget.classList.add('on'); };
  el.querySelector('.ng').onclick = () => {
    el.innerHTML = `<div class="row2"><button class="sq y">&#10004;</button><button class="sq n">&#10006;</button></div>`;
    el.querySelector('.y').onclick = () => { const t = S && S.tours; G.wipe(); closeModal(); ui.paused = false; clearOv(); S = null; ui.keepTours = t; title(); };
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

// ---------- tours ----------
const HAND = ['..##......', '.#..#.....', '.#..#.....', '.#..###...', '.#..#..##.', '##..#..#.#', '#...#..#.#', '#........#', '#........#', '.#......#.', '..######..'];
function handCv() {
  const c = document.createElement('canvas'); c.width = 10; c.height = 11; c.className = 'ic'; c.style.width = '40px'; c.style.height = '44px';
  const g = c.getContext('2d');
  HAND.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '#') { g.fillStyle = '#2b1d10'; g.fillRect(x, y, 1, 1); } }));
  HAND.forEach((r, y) => { const a = r.indexOf('#'), b = r.lastIndexOf('#'); for (let x = a + 1; x < b; x++) if (r[x] == '.') { g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); } });
  return c;
}
function elRect(el) { if (!el) return null; const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), k = a.width / 390; return {x:(r.left - a.left) / k, y:(r.top - a.top) / k, w:r.width / k, h:r.height / k}; }
function target(t) {
  const card = ['card', 'row', 'stamps', 'sticky'].includes(t) || (t == 'rulebook' && ui.card);
  if (card && !ui.card && S.phase == 'work') { if (G.open(S)) openCard(); }
  if (t == 'card') return elRect(ui.card && ui.card.querySelector('.rows'));
  if (t == 'row') { const f = S.cur, i = f ? f.rows.findIndex(r => r.bad) : -1; return elRect(ui.card && ui.card.querySelectorAll('.row')[i < 0 ? 0 : i]); }
  if (t == 'stamps') return elRect(ui.card && ui.card.querySelector('.stamps'));
  if (t == 'sticky') return elRect(ui.card && ui.card.querySelector('.sticky'));
  if (t == 'rulebook' && ui.card) return elRect(ui.card.querySelector('.tab'));
  if (t == 'ledger') return elRect(ov.querySelector('.ledger'));
  if (t == 'letter') return elRect(ov.querySelector('.letter'));
  const map = {tray:'intray'};
  return sceneRect(map[t] || t);
}
const DOMT = ['card', 'row', 'stamps', 'sticky', 'ledger', 'letter'];
function tour(id) {
  if (!S || S.tours[id] || ui.tour) return;
  const T = (C().tours || []).find(x => x.id == id); S.tours[id] = 1; G.save(S);
  if (!T || !T.steps.length) return;
  const el = $('', 'tour'), spot = $('', 'spot'), cap = $('', 'cap'), hand = handCv(); hand.classList.add('hand');
  el.appendChild(spot); el.appendChild(hand); el.appendChild(cap); ov.appendChild(el); ui.tour = el;
  let i = 0;
  const show = () => {
    let r = null;
    while (i < T.steps.length) { r = target(T.steps[i].target); if (r) break; i++; }
    const tg = T.steps[i] && T.steps[i].target, desk = !DOMT.includes(tg) && !(tg == 'rulebook' && ui.card);
    if (ui.modal) ui.modal.style.visibility = desk && i < T.steps.length ? 'hidden' : '';
    if (i >= T.steps.length) { el.remove(); ui.tour = null; return; }
    setTimeout(() => {
      r = target(T.steps[i].target) || r;
      const p = 6; spot.style.cssText = `left:${r.x - p}px;top:${r.y - p}px;width:${r.w + p * 2}px;height:${r.h + p * 2}px`;
      hand.style.left = Math.min(340, r.x + r.w * .6) + 'px'; hand.style.top = (r.y + r.h * .6) + 'px';
      cap.textContent = T.steps[i].text; cap.style.top = cap.style.bottom = '';
      const ch = cap.offsetHeight, bt = r.y + r.h + 54, tg2 = T.steps[i].target, sr = ui.card && (['card', 'row', 'stamps', 'sticky'].includes(tg2) || tg2 == 'rulebook') && elRect(ui.card.querySelector('.stamps'));
      if (sr) cap.style.top = Math.max(tg2 == 'row' || tg2 == 'card' ? r.y + r.h + 8 : 10, sr.y - ch - 8) + 'px';   // card targets: in the gap above the stamps
      else if (r.y + r.h < 560 || bt + ch <= 790) cap.style.top = Math.min(790 - ch, bt) + 'px';
      else if (r.y - 16 - ch >= 10) cap.style.bottom = (800 - r.y + 16) + 'px';
      else cap.style.top = Math.max(10, r.y + 10) + 'px';
    }, ui.card && !ui.card.classList.contains('in') ? 300 : 0);
  };
  el.onclick = e => { e.stopPropagation(); i++; show(); };
  show();
}

// ---------- desk taps ----------
cv.addEventListener('click', e => {
  if (!S || ui.title || ui.tour || ui.modal || ui.paused) return;
  const p = pt(e), o = hitAt(p.x / SC + VX, p.y / SC);
  if (!o) return;
  if (S.phase == 'fired' && o.id == 'box') { const b = ov.querySelector('.boxb'); b && b.click(); return; }
  if (o.id == 'refcard') return refCard();
  if (o.id == 'door') return bubble(pick(C().greet[S.mood]), 110, Math.min(560, (o.y + o.h * .55) * SC));
  if (o.id == 'biscuits') return bubble(pick(C().biscuits), 30, o.y * SC - 60);
  if (o.id == 'rulebook') return rulebook();
  if (S.phase != 'work' || ui.card) return;
  if (o.id == 'envelope') { const l = G.ownUp(S); G.save(S); if (l) letter(l, S.fired ? fired : null); else if (S.fired) fired(); return; }
  if (o.id == 'intray') { if (G.open(S)) openCard(); return; }
  if (o.id == 'outtray') { if (G.recheck(S)) { G.save(S); openCard('outtray'); } return; }
});

// ---------- main loop ----------
let last = performance.now(), saveT = 0, envSeen = false;
function loop(now) {
  const dt = Math.min(200, now - last); last = now;
  if (S && !ui.title && !ui.paused && !ui.tour && S.phase == 'work' && !(ui.modal && !ui.modal.dataset.book) && !(ui.card && ui.card.dataset.busy)) {
    G.tick(S, dt);
    const k = Math.floor(S.clock / 10); if (S.phase == 'work' && S.clock >= 960 && k != ui.tk) { ui.tk = k; sfx('tick'); }
    if (S.phase == 'ledger') { closeCard(false); bell(); ledger(); G.save(S); }
    else if ((saveT += dt) > 3000) { saveT = 0; G.save(S); }
    if (S.phase == 'work' && !ui.card && G.envelope(S) && !S.tours.envelope) tour('envelope');
  }
  render(now);
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S) G.save(S); });
window.__ax = {get S() { return S; }, set S(v) { S = v; }, ui, G, ledger, fired, morning, openCard, sceneRect};
title();
requestAnimationFrame(loop);
})();
