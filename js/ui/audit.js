// Axin' ur Taxin' UI: the audit card: record card, the five zones, check strip, sticky, PASS / REJECT, auto-next. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- the audit card ----------
const isOn = c => X.S.checks.includes(c);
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
  const a = X.S.cur; if (!a) return;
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
    if (ui.aim) return lensAt(el, z);
    const was = sh.querySelector('.z.fl');
    ui.flag = ui.flag == z.dataset.c ? null : z.dataset.c; sfx('tk');
    sh.querySelectorAll('.z').forEach(x => x.classList.toggle('fl', x.dataset.c == ui.flag));
    if (!RM()) {
      if (was && !was.classList.contains('fl')) replay(was, 'unc');   // old ring fades back to the dashed box
      if (ui.flag) { z.classList.remove('unc'); replay(z, 'circ'); }  // new ring draws on
    }
    el.querySelector('.stamp.r').classList.toggle('off', !ui.flag);
  });
  strip(el); tapeKey(el, a); relit(el, a);
  if (a.sticky) {
    const t = a.sticky.t, short = t.split(' ').slice(0, 3).join(' ').replace(/[.,?!]+$/, '') + '...';
    const s = $(esc(short), 'sticky slap' + (a.sticky.k == 'reject' ? ' rv' : ''));
    s.addEventListener('animationend', () => s.classList.remove('slap', 'pop'));
    s.onclick = e => { e.stopPropagation(); const b = s.classList.toggle('open'); if (b) noBubble(); if (b) s.innerHTML = stkHtml(t); else s.textContent = short; s.classList.remove('slap'); replay(s, 'pop'); };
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
  if (X.S.tours.desk) {
    const nc = X.newChk();
    if (a.tour == 2 && !X.S.tours.desk2) setTimeout(() => X.tour('desk2'), 300);
    else if (nc && !X.S.tours['unlock_' + nc]) setTimeout(() => X.tour('unlock', 'unlock_' + nc), 300);
    else if (a.sticky && a.sticky.k == 'pass' && !X.S.tours.sticky) setTimeout(() => X.tour('sticky'), 300);
    else if (a.sticky && a.sticky.k == 'reject' && !X.S.tours.reverse) setTimeout(() => X.tour('reverse'), 300);
  }
}
// check strip: today's checks as icons; tap one to light its zone on the sheet and its field on the card, and read its line
function strip(el) {
  const pk = el.querySelector('.strip'), ids = X.S.checks;
  const lit = c => el.querySelectorAll('.z,.reg .f').forEach(x => x.classList.toggle('hl', x.dataset.c == c));
  const b = (c, on) => { const k = btn('pk' + (on ? ' on' : '')); k.dataset.c = c; k.appendChild(chkIco(c, 2.8)); return k; };
  const icons = () => { pk.classList.remove('open'); pk.innerHTML = ''; pk.onclick = null; lit(null); aimOff(el); ids.forEach(c => { const k = b(c); k.onclick = e => { e.stopPropagation(); line(c); }; pk.appendChild(k); });
    lensBtn(el, pk);
    const cb = btn('pk cb'); cb.appendChild(icoFit('clipboard', 26, 38)); cb.onclick = e => { e.stopPropagation(); X.allChecks(); }; pk.appendChild(cb); ui.peekOff = null; };
  const line = c => { aimOff(el); pk.classList.add('open'); pk.innerHTML = ''; pk.appendChild(b(c, 1)); pk.appendChild($(esc(G.checkText(X.S, c).line), 'pkl')); lit(c); sfx('flip'); pk.onclick = e => { e.stopPropagation(); icons(); }; ui.peekOff = icons; };
  icons();
}
// ---------- desk power-ups on the card (js/game/shop.js): the lens (once a day, tap it then a zone: green fine, red fault) and the adder's tape ----------
const owns = id => !!(G.owns && X.S && G.owns(X.S, id));
// the item as Mira draws it on the desk (AX.OFFICE2.item, size in AX.OFFICE2.L), else her icon (ico_<id>), else a small code glyph
const art = (id, mw, mh, fb) => { const O = AX.OFFICE2, z = O && O.item && O.L && O.L[id];
  if (z) { const c = document.createElement('canvas'), f = Math.min(mw / z.w, mh / z.h), k = f >= 2 ? Math.floor(f) : Math.max(1, f); c.width = z.w; c.height = z.h; c.className = 'ic'; c.style.width = z.w * k + 'px'; c.style.height = z.h * k + 'px'; O.item(c.getContext('2d'), id, 0, 0); return c; }
  return has('ico_' + id) ? icoFit('ico_' + id, mw, mh) : fb(); };
const glyph = (m, col, k) => { const c = document.createElement('canvas'); c.width = m[0].length; c.height = m.length; c.className = 'ic'; c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px';
  const g = c.getContext('2d'); m.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } })); return c; };
const LENS = ['..####....', '.#oooo#...', '#oowooo#..', '#owoooo#..', '#oooooo#..', '#oooooo#..', '.#oooo#...', '..####h...', '.......hh.', '........hh'];
const ADD = ['.pp.......', '.pp.......', '########..', '#gggggg#..', '#g#g#g##..', '#gggggg#..', '#g#g#rr#..', '########..'];
const lensIco = k => art('lens', 13 * k - 1, 10 * k, () => glyph(LENS, {'#':'#2b1d10', o:'#bfe3ea', w:'#fff', h:'#8a5a1a'}, k));
const addIco = k => art('adder', 11 * k, 12 * k, () => glyph(ADD, {'#':'#2b1d10', g:'#e8dcc0', p:'#fff', r:'#c0392b'}, k));
const lensOk = () => !!(G.canLens && G.canLens(X.S));
function aimOff(el) { ui.aim = null; if (!el) return; el.classList.remove('aim'); const k = el.querySelector('.pk.lens'); if (k) k.classList.remove('on'); }
function lensBtn(el, pk) {
  if (!owns('lens')) return;
  const k = btn('pk lens' + (lensOk() ? '' : ' used')); k.appendChild(lensIco(3)); pk.classList.add('tl');
  k.onclick = e => { e.stopPropagation(); if (el.dataset.busy || !lensOk()) { replay(k, 'shake'); sfx('tk'); return; }
    ui.aim = !ui.aim; el.classList.toggle('aim', !!ui.aim); k.classList.toggle('on', !!ui.aim); sfx('flip'); };
  pk.insertBefore(k, pk.querySelector('.cb'));
}
// light the zone: 'ok' green, 'bad' red, until the stamp; S.lensHit keeps it lit when the card is put back and reopened
function lensAt(el, z) {
  const a = X.S.cur; aimOff(el); if (!a || !lensOk()) return;
  const r = G.lens(X.S, z.dataset.c); if (!r) return; G.save(X.S);
  sfx(r == 'bad' ? 'tk' : 'flip'); relit(el, a, 1);
  const k = el.querySelector('.pk.lens'); if (k) k.classList.add('used');
}
function relit(el, a, fresh) {
  const h = X.S.lensHit; if (!h || h.id != a.id) return;
  const z = el.querySelector(`.z[data-c="${h.c}"]`); if (!z) return;
  z.classList.add(h.r == 'bad' ? 'lbad' : 'lok'); if (fresh && !RM()) replay(z, 'lglow');
}
// the adder: a key on the sum zone; tap it and a paper tape prints the true total beside the written one
function tapeKey(el, a) {
  const z = el.querySelector('.z.sum'); if (!z || !owns('adder') || !G.tape || !isOn('sum')) return;
  z.classList.add('adk');
  const k = btn('akey'); k.appendChild(addIco(2)); z.appendChild(k);
  const print = () => { const t = z.querySelector('.tot'); if (!t || t.querySelector('.tape')) return;
    const p = $(esc(String(G.tape(X.S, a))), 'tape'); t.insertBefore(p, t.querySelector('b')); if (!RM()) replay(p, 'tprint'); };
  k.onclick = e => { e.stopPropagation(); if (el.dataset.busy) return; sfx('tk'); if (!RM()) replay(k, 'kp'); print(); ui.tapeId = a.id; };
  if (ui.tapeId == a.id) print();
}
app.addEventListener('pointerdown', e => { if (ui.peekOff && !e.target.closest('.strip')) ui.peekOff(); }, true);
function closeCard(back) {
  if (!ui.card) return; const el = ui.card; ui.card = null; ui.peekOff = null;
  if (back) G.putBack(X.S);
  aimAt(el, 'intray'); el.classList.remove('in'); setTimeout(() => el.remove(), 260);
}
function doStamp(st) {
  const el = ui.card; if (!el || el.dataset.busy || ui.tour) return;
  if (st == 'R' && !ui.flag) { const r = el.querySelector('.sh'); replay(r, 'shake'); sfx('tk'); return; }
  el.dataset.busy = 1; ui.peekOff = null; aimOff(el); ui.tapeId = null;
  const env0 = !!G.envelope(X.S);
  G.stamp(X.S, st, st == 'R' ? ui.flag : null); G.save(X.S);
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
  if (X.S.phase == 'fired') return setTimeout(X.fired, 400);
  if (X.S.phase == 'ledger') { bell(); return setTimeout(X.ledger, 450); }
  if (X.S.day >= 3 && !X.S.tours.recheck) setTimeout(() => X.tour('recheck'), 500);
}
// once the stamped audit is in the out-tray, the next one opens by itself, unless the desk has news: a new envelope, a tour, day end
function autoNext(env0) {
  if (!X.S || X.S.phase != 'work' || ui.card || ui.tour || ui.modal || ui.paused || ui.title) return;
  if (G.envelope(X.S) && (!env0 || !X.S.tours.envelope)) return;
  if (X.S.day >= 3 && !X.S.tours.recheck) return;
  if (G.open(X.S)) { bump('intray'); openCard(); }
}
function bell() { const k = X.S.seed + ':' + X.S.day; if (ui.bell != k) { ui.bell = k; sfx('bell'); } }

// open sticky text, the signature (last word, e.g. P-H.) kept on one line
const stkHtml = t => { const i = t.lastIndexOf(' '); return esc(t.slice(0, i + 1)) + '<span class="sg">' + esc(t.slice(i + 1)) + '</span>'; };
Object.assign(X, {lensIco, addIco, stkHtml, isOn, regEl, sheetEl, openCard, closeCard, doStamp, autoNext, bell});
})();
