// Axin' ur Taxin' screens, input and main loop. Theo (Programmer).
// Rework: job board -> office (Mira's AX.OFFICE2, 130x267 at 3x) -> audit sheet (registry card, 5 zones, check strip, PASS / REJECT).
(function () {
const AX = window.AX, G = AX.G, N = G.N, C = G.C;
const O = AX.OFFICE2, W = 130, H = 267, SC = 3;
const app = document.getElementById('app'), cv = document.getElementById('scene'), cx = cv.getContext('2d'), ov = document.getElementById('ov');
cv.width = W; cv.height = H; cv.style.height = H * SC + 'px'; cx.imageSmoothingEnabled = false;
let S = null, ui = {card:null, modal:null, tour:null, paused:false, title:true, flag:null, bubble:null, t:0};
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
  const r = sceneRect(id); if (!r) return;
  el.style.transformOrigin = `${Math.round(r.x + r.w / 2 - 6)}px ${Math.round(r.y + r.h / 2 - 216)}px`;
}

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
  lock:['...####...', '..#....#..', '..#....#..', '.########.', '.#......#.', '.#..##..#.', '.#..##..#.', '.#......#.', '.########.', '..........'],
};
const PIXC = {chk_names:'#3a5a8a', chk_sum:'#2f6a35', chk_signature:'#5a3a7a', chk_dates:'#9a3a2a', chk_filed:'#8a5a1a', lock:'#2b1d10'};
function pix(g, m) { const n = Object.keys(PIX).find(k => PIX[k] == m); g.canvas.width = 10; g.canvas.height = 10; g.fillStyle = PIXC[n] || '#2b1d10'; m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '#') g.fillRect(x, y, 1, 1); })); }
const chkIco = (c, k) => { const n = 'chk_' + c; const el = ico(n, k, has(n) ? null : {w:10, h:10}); return el; };
// company logos: logo_<id> from Mira when drawn; meanwhile build 7 portraits where they fit, else an initials badge
const TPF = {tuck:'tp_tuck', vance:'tp_2', pip:'tp_3', bloom:'tp_4', rex:'tp_5', gord:'tp_7'};
function logoEl(id, px) {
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

// ---------- the office (Mira's AX.OFFICE2) ----------
const LV = q => q == 0 ? 0 : q <= 2 ? 1 : q <= 5 ? 2 : 3;
// fallback zones (scene px) when art.js / office2.js are missing
const FBZ = [{id:'door', x:85, y:16, w:45, h:88}, {id:'clock', x:61, y:13, w:20, h:20}, {id:'intray', x:4, y:154, w:48, h:40}, {id:'outtray', x:58, y:160, w:48, h:34}, {id:'envelope', x:28, y:195, w:22, h:16}, {id:'box', x:37, y:150, w:56, h:60}];
function stOf(now) {
  if (!S || S.phase == 'board') return {tint:'morning', mood:'normal', files:2, out:0, day:1, time:560};
  return {tint:tint(), wall:Math.max(0, (S.runs || 1) - 1), mood:S.mood, plant:S.clue.plant, lamp:S.clue.lamp, frame:Math.floor((now || performance.now()) / 220) % 2,
    time:S.clock, day:S.day, files:LV(S.queue.length + (S.cur && !ui.card ? 1 : 0)), out:LV(S.done.length), envelope:S.phase == 'work' && !!G.envelope(S), ref:!!(S.ref.on || S.ref.cleared), fired:S.phase == 'fired'};
}
const zones = () => O ? O.zones(stOf()) : FBZ.filter(z => S && (S.phase == 'fired') == (z.id == 'box') && (z.id != 'envelope' || (S.phase == 'work' && G.envelope(S))));
function hitAt(x, y) { if (O) return O.zoneAt(stOf(), x, y); return zones().find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null; }
function tint() {
  if (!S) return 'morning';
  if (S.phase == 'fired') return 'fired';
  if (S.phase == 'ledger') return 'night';
  const c = S.clock; return c < 660 ? 'morning' : c < 840 ? 'noon' : c < 960 ? 'afternoon' : 'dusk';
}
function render(now) {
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
  for (const id of ['intray', 'outtray']) { const dy = bumpDy(id, now); if (dy) { const r = O.L[id], img = cx.getImageData(r.x, r.y - 30, r.w, r.h + 30); cx.putImageData(img, r.x, r.y - 30 + dy); } }
}
const sceneRect = id => { const o = zones().find(x => x.id == id); return o && {x:o.x * SC, y:o.y * SC, w:o.w * SC, h:o.h * SC}; };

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
  const b = btn('ibtn', '&#10074;&#10074;'); b.id = 'pz'; b.onclick = pauseMenu; ov.appendChild(b);
}

// ---------- title ----------
function title() {
  ui.title = true; clearOv();
  const d = $(`<h1>${esc(U().title || "Axin' ur Taxin'")}</h1>`, 'dim title');
  const sv = G.load();
  const go = fn => { d.remove(); ui.title = false; fn(); pzBtn(); };
  if (sv) { const b = btn('big', esc(U().cont || 'Continue')); b.onclick = () => go(() => { S = sv; G.save(S); resume(); }); d.appendChild(b); }
  const n = btn('big' + (sv ? ' alt' : ''), esc(sv ? U().newGame || 'New job' : U().start || 'Clock in'));
  n.onclick = () => go(() => { const t = sv ? sv.tours : ui.keepTours; S = G.fresh(t ? {tours:t, best:sv ? sv.best : 0} : null); G.save(S); board(); });
  d.appendChild(n);
  ov.appendChild(d);
}
function resume() {
  if (S.phase == 'board') return board();
  if (S.phase == 'fired') return fired(true);
  if (S.phase == 'ledger') return ledger();
  if (S.phase == 'morning') return morning();
  if (S.cur) openCard();
}

// ---------- job board ----------
function board() {
  clearOv([document.getElementById('pz')]); ui.card = null;
  const el = $('', 'board'), jobs = C().jobs || [];
  const grid = $('', 'ads'); el.appendChild(grid);
  jobs.forEach((j, i) => {
    const J = G.JOBS[j.id] || {open:false}, a = btn('ad' + (J.open ? '' : ' locked'));
    a.dataset.id = j.id; a.style.rotate = [-2, 1.5, 2, -1.5][i % 4] + 'deg';
    a.innerHTML = `<i class="pin"></i><div class="ai"></div><b>${esc(j.title)}</b><span>${esc(j.firm)}</span>`;
    a.querySelector('.ai').appendChild(profIco(j.id, 52));
    if (!J.open) a.appendChild(ico('lock', 3, {w:10, h:10}));
    a.onclick = () => { if (ui.tour) return; if (!J.open) { replay(a, 'shake'); sfx('tk'); return; } adView(j); };
    grid.appendChild(a);
  });
  const bad = Object.keys(S.badRef || {}).filter(k => S.badRef[k]);
  if (bad.length) {
    const r = (C().refs || {})[bad[0]] || G.refs(S), rc = $(`<i class="pin"></i>${esc(r.start)}`, 'refc pinned');
    grid.appendChild(rc);
  }
  ov.appendChild(el); ui.board = el; sfx('pin');
  const pz = document.getElementById('pz'); if (pz) ov.appendChild(pz);   // keep the pause button above the board
  if (!S.tours.board) setTimeout(() => tour('board'), 300);
}
function adView(j) {
  if (ui.modal) closeModal();
  const el = $(`<i class="pin"></i><div class="ai"></div><h2>${esc(j.title)}</h2><div class="firm">${esc(j.firm)}</div><p>${esc(j.blurb || '')}</p>`, 'ad big');
  el.querySelector('.ai').appendChild(profIco(j.id, 72));
  const ap = btn('big apply', esc(U().apply || 'Apply')); el.appendChild(ap);
  ap.onclick = e => {
    e.stopPropagation(); if (ap.disabled || ui.tour) return; ap.disabled = true;
    const h = $(esc(C().hired || 'HIRED'), 'hired'); el.appendChild(h); sfx('stamp_ok'); thud(el);
    setTimeout(() => { closeModal(); if (ui.board) { ui.board.remove(); ui.board = null; } G.hire(S, j.id); G.save(S); morning(); }, RM() ? 300 : 900);
  };
  modal(el); sfx('paper');
}

// ---------- morning ----------
function morning() {
  const steps = [];
  S.letters.forEach(l => steps.push(() => letter(l, next)));
  if (S.fired) steps.push(() => fired());
  else {
    if (S.ref.on && !S.ref.shown) steps.push(() => refRead(next));
    if (S.news && S.news.length) steps.push(() => checkBook(S.news, next));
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
const newChk = () => { const n = (S.news || []).find(x => x.k == 'check'); return n && n.id; };

// ---------- letters ----------
function letter(l, done) {
  const el = $(`<div class="lt"><div class="lh"></div><div>${esc(l.text)}</div>${l.note ? `<div class="note">${esc(l.note)}</div>` : ''}</div>`, 'letter');
  const h = el.querySelector('.lh'); h.appendChild(icoFit('letter', 40, 36)); h.appendChild(logoEl(l.logo, 44)); if (l.check) h.appendChild(chkIco(l.check, 3.6));
  ui.paused = true; if (!l.own) sfx('bad');
  modal(el, false).onclick = () => { if (ui.tour) return; ui.paused = false; done ? done() : closeModal(); };
  if (!S.tours.letter && !l.own) setTimeout(() => tour('letter'), 50);
}

// ---------- check book: the unlock page (new checks and tricks), and today's checks from the rulebook on the desk ----------
function checkBook(items, done) {
  const c = C(), el = $('', 'book');
  items.forEach(it => {
    const ck = it.k == 'check' ? it.id : G.trickCheck(it.id), t = it.k == 'check' ? G.checkText(S, it.id) : G.trickText(S, it.id);
    const r = $(`<div class="bt"><b>${esc(it.k == 'check' ? t.title : '')}</b><span>${esc(t.line || '')}</span></div>`, 'bk' + (it.k == 'check' ? ' ck' : ''));
    r.insertBefore(ck ? chkIco(ck, 4.4) : $('', 'bx2'), r.firstChild);
    if (!ck) r.firstChild.append(chkIco('names', 2.2), chkIco('sum', 2.2));
    el.appendChild(r);
  });
  sfx(done ? 'paper' : 'flip');
  const d = modal(el, done ? false : undefined);
  if (done) d.onclick = () => { if (!ui.tour) done(); }; else { d.dataset.book = 1; el.onclick = () => closeModal(); }
}

const allChecks = () => checkBook(S.checks.map(id => ({k:'check', id})));

// ---------- the audit card ----------
const isOn = c => S.checks.includes(c);
// record card: the registry card (company) or the tax office's record (person); labels follow the subject
const idsTxt = (r, ids) => r.person ? `<i>${esc(U().taxNo)}</i> ${esc(ids[0])}` : ids.map(esc).join(' · ');
const d1Lbl = r => esc(r.person ? U().born : U().yearEnd);
function regEl(a) {
  const r = a.reg, u = U(), off = c => isOn(c) ? '' : ' off';
  const el = $(`<div class="rh">${esc(r.registry)}</div><div class="rl"></div>
    <div class="rn f${off('names')}" data-c="names"><b>${esc(r.name)}</b><span>${idsTxt(r, r.ids)}</span></div>
    <div class="rg f${off('signature')}" data-c="signature"></div>
    <div class="rz f${off('filed')}" data-c="filed">${esc(r.mark)}</div>
    <div class="rd f${off('dates')}" data-c="dates"><span><i>${d1Lbl(r)}</i>${G.dstr(r.d1)}</span><span><i>${esc(u.due)}</i>${G.dstr(r.due)}</span></div>`, 'reg');
  el.querySelector('.rl').appendChild(logoEl(a.logo, 44));
  el.querySelector('.rg').appendChild(sigEl(r.sig, 1.75));
  return el;
}
function zoneEl(z, a) {
  const u = U(), r = a.reg; let h = '';
  if (z.c == 'names') h = `<b>${esc(z.name)}</b><span class="dirs">${idsTxt(r, z.ids)}</span>${r.person ? `<small class="ttl">${esc(u.taxReturn || '')}</small>` : ''}`;
  if (z.c == 'dates') h = `<div><i>${d1Lbl(r)}</i><b>${G.dstr(z.d1)}</b></div><div><i>${esc(u.filed)}</i><b>${G.dstr(z.filed)}</b></div>`;
  if (z.c == 'sum') h = z.lines.map(l => `<div class="ln${l.r ? ' rf' : ''}"><span>${esc(l.t)}</span><b>${l.r ? '(' + l.v + ')' : l.v}</b></div>`).join('') + `<div class="ln tot"><span>${esc(u.total)}</span><b>${z.total}</b></div>`;
  if (z.c == 'filed') h = `<div class="code"><i>${esc(u.form)}</i><b>${esc(z.code)}</b></div>` + (z.stamp ? `<div class="rcv">${esc(u.received)}<small>${esc((r.person ? C().offices : C().registries)[z.stamp] || '')}</small></div>` : '');
  if (z.c == 'signature') h = `<div class="sg"></div><div class="who">${esc(z.who)}</div>`;
  const d = $(h, 'z ' + z.c + (isOn(z.c) ? '' : ' off')); d.dataset.c = z.c;
  d.insertBefore(chkIco(z.c, 1.8), d.firstChild); d.firstChild.classList.add('zi');
  if (z.c == 'signature') d.querySelector('.sg').appendChild(sigEl(z.sig, 2));
  return d;
}
function sheetEl(a) { const s = $('', 'sh'); a.zones.forEach(z => s.appendChild(zoneEl(z, a))); return s; }
function openCard(from) {
  const a = S.cur; if (!a) return;
  if (ui.card) ui.card.remove();
  ui.flag = null;
  const u = U(), el = $('', 'card tray');
  from = from || 'intray'; aimAt(el, from); bump(from);
  const grab = btn('grab', '&#9660;'); el.appendChild(grab);
  el.appendChild(regEl(a)); const sh = sheetEl(a); el.appendChild(sh);
  el.appendChild($('', 'strip'));
  el.insertAdjacentHTML('beforeend', `<div class="stamps"><button class="stamp p" data-s="P"><span class="si"></span>${esc(u.pass)}</button><button class="stamp r off" data-s="R"><span class="si"></span>${esc(u.reject)}</button></div>`);
  el.querySelector('.stamp.p .si').appendChild(icoFit('stamp_approve', 36, 36));
  el.querySelector('.stamp.r .si').appendChild(icoFit('stamp_return', 36, 36));
  sh.querySelectorAll('.z').forEach(z => z.onclick = () => {
    if (z.classList.contains('off') || el.dataset.busy) return;
    ui.flag = ui.flag == z.dataset.c ? null : z.dataset.c; sfx('tk');
    sh.querySelectorAll('.z').forEach(x => x.classList.toggle('fl', x.dataset.c == ui.flag));
    if (ui.flag && !RM()) replay(z, 'circ');
    el.querySelector('.stamp.r').classList.toggle('off', !ui.flag);
  });
  strip(el);
  if (a.sticky) {
    const t = a.sticky.t, short = t.split(' ').slice(0, 3).join(' ').replace(/[.,?!]+$/, '') + '...';
    const s = $(esc(short), 'sticky slap' + (a.sticky.k == 'reject' ? ' rv' : ''));
    s.addEventListener('animationend', () => s.classList.remove('slap', 'pop'));
    s.onclick = e => { e.stopPropagation(); const b = s.classList.toggle('open'); s.textContent = b ? t : short; s.classList.remove('slap'); replay(s, 'pop'); };
    el.appendChild(s);
    setTimeout(() => { if (ui.card == el) sfx('sticky'); }, 200);
  }
  grab.onclick = () => closeCard(true);
  let y0 = null;
  el.addEventListener('pointerdown', e => { y0 = e.clientY; });
  el.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 90 && !e.target.closest('.stamp,.z')) closeCard(true); y0 = null; });
  el.querySelectorAll('.stamp').forEach(b => b.onclick = () => doStamp(b.dataset.s));
  ov.appendChild(el); ui.card = el; sfx('paper');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
  if (S.tours.desk) {
    const nc = newChk();
    if (a.tour == 2 && !S.tours.desk2) setTimeout(() => tour('desk2'), 300);
    else if (nc && !S.tours['unlock_' + nc]) setTimeout(() => tour('unlock', 'unlock_' + nc), 300);
    else if (a.sticky && a.sticky.k == 'pass' && !S.tours.sticky) setTimeout(() => tour('sticky'), 300);
    else if (a.sticky && a.sticky.k == 'reject' && !S.tours.reverse) setTimeout(() => tour('reverse'), 300);
  }
}
// check strip: today's checks as icons; tap one to light its zone on the sheet and its field on the card, and read its line
function strip(el) {
  const pk = el.querySelector('.strip'), ids = S.checks;
  const lit = c => el.querySelectorAll('.z,.reg .f').forEach(x => x.classList.toggle('hl', x.dataset.c == c));
  const b = (c, on) => { const k = btn('pk' + (on ? ' on' : '')); k.dataset.c = c; k.appendChild(chkIco(c, 2.8)); return k; };
  const icons = () => { pk.classList.remove('open'); pk.innerHTML = ''; pk.onclick = null; lit(null); ids.forEach(c => { const k = b(c); k.onclick = e => { e.stopPropagation(); line(c); }; pk.appendChild(k); });
    const cb = btn('pk cb'); cb.appendChild(icoFit('clipboard', 26, 38)); cb.onclick = e => { e.stopPropagation(); allChecks(); }; pk.appendChild(cb); ui.peekOff = null; };
  const line = c => { pk.classList.add('open'); pk.innerHTML = ''; pk.appendChild(b(c, 1)); pk.appendChild($(esc(G.checkText(S, c).line), 'pkl')); lit(c); sfx('flip'); pk.onclick = e => { e.stopPropagation(); icons(); }; ui.peekOff = icons; };
  icons();
}
app.addEventListener('pointerdown', e => { if (ui.peekOff && !e.target.closest('.strip')) ui.peekOff(); }, true);
function closeCard(back) {
  if (!ui.card) return; const el = ui.card; ui.card = null; ui.peekOff = null;
  if (back) G.putBack(S);
  aimAt(el, 'intray'); el.classList.remove('in'); setTimeout(() => el.remove(), 260);
}
function doStamp(st) {
  const el = ui.card; if (!el || el.dataset.busy || ui.tour) return;
  if (st == 'R' && !ui.flag) { const r = el.querySelector('.sh'); replay(r, 'shake'); sfx('tk'); return; }
  el.dataset.busy = 1; ui.peekOff = null;
  const env0 = !!G.envelope(S);
  G.stamp(S, st, st == 'R' ? ui.flag : null); G.save(S);
  setTimeout(() => sfx(st == 'P' ? 'stamp_ok' : 'stamp_no'), 90);   // by the stamp chosen, never by right or wrong
  // juice: button squash, stamp head drops, ink scales in and the desk thuds on impact (CSS delays ~90 ms); booking above is already done
  const b = el.querySelector('.stamp.' + (st == 'P' ? 'p' : 'r')); if (b && !RM()) replay(b, 'hit');
  if (!RM()) { const h = ico(st == 'P' ? 'stamp_approve' : 'stamp_return', 3); h.style.marginLeft = -h.width * 1.5 + 'px'; h.style.marginTop = -h.height * 1.5 + 'px'; h.classList.add('shead'); el.appendChild(h); }
  el.appendChild($(esc(st == 'P' ? U().pass : U().reject), 'mark on ' + (st == 'P' ? 'p' : 'r')));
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
// once the stamped audit is in the out-tray, the next one opens by itself, unless the desk has news: a new envelope, a tour, day end
function autoNext(env0) {
  if (!S || S.phase != 'work' || ui.card || ui.tour || ui.modal || ui.paused || ui.title) return;
  if (G.envelope(S) && (!env0 || !S.tours.envelope)) return;
  if (S.day >= 3 && !S.tours.recheck) return;
  if (G.open(S)) { bump('intray'); openCard(); }
}
function bell() { const k = S.seed + ':' + S.day; if (ui.bell != k) { ui.bell = k; sfx('bell'); } }

// ---------- day sheet ----------
// replay: the handled audit, faults lit, the player's circle and stamp on it
function replayEl(r) {
  const a = r.a, el = $('', 'card rp');
  el.appendChild(regEl(a)); const sh = sheetEl(a); el.appendChild(sh);
  sh.querySelectorAll('.z').forEach(z => { z.classList.toggle('bad', a.faults.some(f => f.c == z.dataset.c)); z.classList.toggle('fl', z.dataset.c == r.flag); });
  if (a.sticky) el.appendChild($(esc(a.sticky.t), 'sticky open rp' + (a.sticky.k == 'reject' ? ' rv' : '')));
  el.appendChild($(esc(r.st == 'P' ? U().pass : U().reject), 'mark on ' + (r.st == 'P' ? 'p' : 'r')));
  return el;
}
function ledger() {
  clearOv([document.getElementById('pz')]); ui.card = null;
  const lg = S.ledger, el = $('', 'ledger');
  el.innerHTML = `<div class="lh2"><h2>${esc((U().days || [])[(S.day - 1) % 5] || '')} ${S.day}</h2></div><div class="lr"></div><div class="sign"></div>`;
  const lr = el.querySelector('.lr');
  const pop = v => { const dd = $('', 'dim rpd'); dd.style.zIndex = 30; dd.appendChild(v); dd.onclick = () => dd.remove(); ov.appendChild(dd); return dd; };
  const lrow = r => {
    const d = $(`<span class="n">${esc(r.a.co)}</span><span class="ics"></span>`, 'lrow');
    d.insertBefore(logoEl(r.a.logo, 30), d.firstChild);
    const ics = d.querySelector('.ics');
    ics.appendChild(ico(r.out == 'ok' || r.out == 'refuse' ? 'ico_tick' : 'ico_cross', 2));
    if (r.out == 'bend' || r.a.sticky) ics.appendChild(ico('ico_sticky', 2));
    if (r.slow) ics.appendChild(ico('ico_clock', 2));
    d.onclick = e => { e.stopPropagation(); pop(replayEl(r)); };
    return d;
  };
  // only the audits handled today; leftovers still cost (G.endDay) but stay hidden, like the meter
  const rows = lg.rows.filter(r => r.out != 'unf'); rows.forEach(r => lr.appendChild(lrow(r)));
  const nr = rows.length, step = Math.min(60, Math.floor(420 / Math.max(1, nr)));
  setTimeout(() => { if (S && S.ledger == lg) sfx(lg.clean ? 'good' : lg.mis ? 'bad' : 'paper'); }, 220 + nr * step);
  // juice: sheet drops in, rows write in one after another, then the boss signs (all inside ~0.65 s, taps work throughout)
  el.classList.add('drop');
  [...lr.children].forEach((d, i) => { d.classList.add('rin'); d.style.animationDelay = (120 + i * step) + 'ms'; });
  const sg = el.querySelector('.sign'); sg.classList.add('pop'); sg.style.animationDelay = (160 + nr * step) + 'ms';
  sg.appendChild(ico('boss_' + lg.sign, 1.5));
  sg.insertAdjacentHTML('beforeend', `<span>${esc(pick((C().daysheet || {})[lg.sign]))}</span>`);
  const go = btn('go', '&#8962;'); el.appendChild(go);
  go.onclick = () => { closeModal(); G.nextDay(S); G.save(S); morning(); };
  modal(el, false);
  if (!S.tours.endday) setTimeout(() => tour('endday'), 300);
}

// ---------- fired, bad reference ----------
function tallyHtml(n) { let h = ''; for (let i = 0; i < n; i += 5) { const k = Math.min(5, n - i); h += `<span class="${k == 5 ? 'five' : ''}">${'<i></i>'.repeat(Math.min(4, k))}</span>`; } return h; }
function fired(quiet) {
  clearOv([document.getElementById('pz')]); ui.card = null; S.phase = 'fired'; G.save(S);
  if (quiet !== true) sfx('fired');
  const el = $(`<div>${esc(G.refs(S).start)}</div><div class="tally">${tallyHtml(S.firedDay || S.day)}</div>`, 'refc drop');
  const sg = $('', 'fsg'); sg.appendChild(ico('boss_scowl', 1.5)); el.appendChild(sg);
  const d = $('', 'dim fired'); d.appendChild(el);
  const bx = btn('boxb'), r = sceneRect('box') || {x:111, y:450, w:168, h:180};
  bx.style.cssText = `position:absolute;left:${r.x - 10}px;top:${r.y - 10}px;width:${r.w + 20}px;height:${r.h + 20}px`;
  bx.onclick = e => { e.stopPropagation(); d.remove(); ui.modal = null; S = G.toBoard(S); G.save(S); board(); };
  d.appendChild(bx); ov.appendChild(d); ui.modal = d;
}
function refRead(done) {
  const el = $('', 'sheet rr'), ref = G.refs(S).start;
  el.appendChild(ico('newboss', 3));
  el.insertAdjacentHTML('beforeend', `<div class="bubble" style="position:relative">${esc(G.fill(pick(C().refRead), {ref}))}</div>`);
  el.appendChild($(esc(ref), 'refc'));
  S.ref.shown = true; G.save(S);
  modal(el, false).onclick = () => done();
}
function refCard() {
  const r = G.refs(S), s = G.refStage(S);
  modal($(s == 0 ? esc(r.start) : `<s>${esc(r.start)}</s><br>${esc(r.clean[s - 1] || '')}`, 'refc'));
}

// ---------- pause / what's new ----------
function pauseMenu() {
  if (ui.tour || ui.title) return;
  ui.paused = true;
  const el = $('', 'sheet menu');
  const ver = (AX.CHANGES && AX.CHANGES[0]) ? 'v0.2 · build ' + AX.CHANGES[0].b : 'v0.2';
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
function elRect(el) { if (!el) return null; const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), k = a.width / 390; return r.width ? {x:(r.left - a.left) / k, y:(r.top - a.top) / k, w:r.width / k, h:r.height / k} : null; }
const CARDT = ['regcard', 'z_names', 'z_sum', 'z_faulty', 'z_new', 'reg_new', 'pass', 'reject', 'strip', 'sticky'];
const DOMT = CARDT.concat(['ad', 'apply', 'letter', 'daysheet', 'row']);
function target(t) {
  if (CARDT.includes(t) && !ui.card && S.phase == 'work') { if (G.open(S)) openCard(); }
  const q = s => elRect(ov.querySelector(s)), c = s => ui.card && elRect(ui.card.querySelector(s));
  const a = S.cur, nc = newChk();
  if (t == 'ad') return q('.board .ad:not(.locked)');
  if (t == 'apply') { if (!ov.querySelector('.apply')) { const j = (C().jobs || []).find(x => (G.JOBS[x.id] || {}).open); if (j) adView(j); } return q('.apply'); }
  if (t == 'regcard') return c('.reg');
  if (t == 'z_names' || t == 'z_sum') return c(`.z[data-c="${t.slice(2)}"]`);
  if (t == 'z_faulty') return a && a.faults.length ? c(`.z[data-c="${a.faults[0].c}"]`) : null;
  if (t == 'z_new') return nc ? c(`.z[data-c="${nc}"]`) : null;
  if (t == 'reg_new') return nc ? c(`.reg .f[data-c="${nc}"]`) : null;
  if (t == 'pass') return c('.stamp.p');
  if (t == 'reject') return c('.stamp.r');
  if (t == 'strip') return c('.strip');
  if (t == 'sticky') return c('.sticky');
  if (t == 'clipboard' && ui.card) return c('.strip .cb');
  if (t == 'letter') return q('.letter');
  if (t == 'daysheet') return q('.ledger');
  if (t == 'row') return q('.lrow');
  return sceneRect({tray:'intray'}[t] || t);
}
// key: where a once-only tour is remembered (the unlock tour runs once per new check)
function tour(id, key) {
  key = key || id;
  if (!S || S.tours[key] || ui.tour) return;
  const T = (C().tours || []).find(x => x.id == id); S.tours[key] = 1; G.save(S);
  if (!T || !T.steps.length) return;
  const el = $('', 'tour'), spot = $('', 'spot'), cap = $('', 'cap'), hand = handCv(); hand.classList.add('hand');
  el.appendChild(spot); el.appendChild(hand); el.appendChild(cap); ov.appendChild(el); ui.tour = el;
  let i = 0;
  const show = () => {
    let r = null;
    while (i < T.steps.length) { r = target(T.steps[i].target); if (r) break; i++; }
    const tg = T.steps[i] && T.steps[i].target, desk = !DOMT.includes(tg);
    if (ui.modal && !(tg == 'apply')) ui.modal.style.visibility = desk && i < T.steps.length ? 'hidden' : '';
    if (i >= T.steps.length) { if (ui.modal) ui.modal.style.visibility = ''; el.remove(); ui.tour = null; return; }
    setTimeout(() => {
      r = target(T.steps[i].target) || r;
      const p = 6; spot.style.cssText = `left:${r.x - p}px;top:${r.y - p}px;width:${r.w + p * 2}px;height:${r.h + p * 2}px`;
      hand.style.left = Math.min(340, r.x + r.w * .6) + 'px'; hand.style.top = Math.min(750, r.y + r.h * .6) + 'px';
      cap.textContent = T.steps[i].text; cap.style.top = '';
      // caption: below the target, else above it, else in the free wall area over the scene
      const ch = cap.offsetHeight, cand = [r.y + r.h + 54, r.y - ch - 16, 130, 60, 10];
      const fits = y => y >= 8 && y + ch <= 792 && (y + ch < r.y - 8 || y > r.y + r.h + 8) && (!ui.card || y + ch < 214 || !CARDT.includes(T.steps[i].target) || y > r.y + r.h + 8);
      cap.style.top = (cand.find(fits) != null ? cand.find(fits) : 10) + 'px';
    }, ui.card && !ui.card.classList.contains('in') ? 300 : 0);
  };
  el.onclick = e => { e.stopPropagation(); i++; show(); };
  show();
}

// ---------- desk taps ----------
cv.addEventListener('click', e => {
  if (!S || ui.title || ui.tour || ui.modal || ui.paused || ui.board) return;
  const p = pt(e), o = hitAt(p.x / SC, p.y / SC);
  if (!o) return;
  if (S.phase == 'fired' && o.id == 'box') { const b = ov.querySelector('.boxb'); b && b.click(); return; }
  if (o.id == 'refcard') return refCard();
  if (o.id == 'door') return bubble(pick(C().greet[S.mood]), 110, Math.min(560, (o.y + o.h * .55) * SC));
  if (o.id == 'biscuits') return bubble(pick(C().biscuits), 120, o.y * SC - 70);
  if (o.id == 'clipboard' || o.id == 'rulebook') return allChecks();
  if (o.id == 'adder') { sfx('tk'); return; }
  if (S.phase != 'work' || ui.card) return;
  if (o.id == 'envelope') { const l = G.ownUp(S); G.save(S); if (l) letter(l, S.fired ? fired : null); else if (S.fired) fired(); return; }
  if (['intray', 'ledger', 'approve', 'return'].includes(o.id)) { if (G.open(S)) openCard(); return; }
  if (o.id == 'outtray') { if (G.recheck(S)) { G.save(S); openCard('outtray'); } return; }
});

// ---------- main loop ----------
let last = performance.now(), saveT = 0;
function loop(now) {
  const dt = Math.min(200, now - last); last = now;
  if (S && !ui.title && !ui.paused && !ui.tour && S.phase == 'work' && !(ui.modal && !ui.modal.dataset.book) && !(ui.card && ui.card.dataset.busy)) {
    G.tick(S, dt);
    const k = Math.floor(S.clock / 10); if (S.phase == 'work' && S.clock >= 960 && k != ui.tk) { ui.tk = k; sfx('tick'); }
    if (S.phase == 'ledger') { closeCard(false); closeModal(); bell(); ledger(); G.save(S); }
    else if ((saveT += dt) > 3000) { saveT = 0; G.save(S); }
    if (S.phase == 'work' && !ui.card && G.envelope(S) && !S.tours.envelope) tour('envelope');
  }
  render(now);
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S) G.save(S); });
window.__ax = {get S() { return S; }, set S(v) { S = v; }, ui, G, ledger, fired, morning, board, openCard, sceneRect, tour};
title();
requestAnimationFrame(loop);
})();
