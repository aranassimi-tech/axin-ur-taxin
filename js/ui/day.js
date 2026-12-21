// Axin' ur Taxin' UI: the day around the desk: morning, letters, check book, day sheet and replays, fired, bad reference. Theo (Programmer).
(function () {
const AX = window.AX, X = AX.UI, G = AX.G, N = G.N, C = G.C, ui = X.ui;
const {O, W, H, SC, app, cv, cx, ov, $, esc, pick, U, sfx, btn, RM, bump, bumpDy, replay, thud, aimAt, fit, pt, clearOv, modal, noBubble, closeModal, bubble, pzBtn} = X;
const {has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco} = X;

// ---------- morning ----------
function morning() {
  const steps = [];
  X.S.letters.forEach(l => steps.push(() => letter(l, next)));
  if (X.S.fired) steps.push(() => fired());
  else {
    if (X.S.ref.on && !X.S.ref.shown) steps.push(() => refRead(next));
    if (X.S.news && X.S.news.length) steps.push(() => checkBook(X.S.news, next));
    steps.push(() => { X.S.letters = []; G.startWork(X.S); G.save(X.S); if (X.S.hungry) sfx('rumble'); workTours(); greetFree(); });
  }
  let i = 0; function next() { closeModal(); const f = steps[i++]; f && f(); }
  next();
}
function greet() {
  const r = X.sceneRect('door'); if (!r) return;
  bubble(pick(C().greet[X.S.mood]), 110, Math.min(560, r.y + r.h * .55), 2600);
}
// the morning greeting waits until no tour or modal is up (day 1: after the desk tour); a tour that starts while it shows takes it down
function greetFree() {
  const d = X.S.day, ok = () => X.S && X.S.phase == 'work' && X.S.day == d;
  const go = () => { if (!ok()) return; if (ui.tour || ui.modal || ui.paused) return setTimeout(go, 200); greet(); const b = ui.bubble; watch(b); };
  const watch = b => { if (!b || ui.bubble != b) return; if (ui.tour) return noBubble(); setTimeout(() => watch(b), 100); };
  ui.tour ? setTimeout(go, 400) : go();
}
function workTours() {
  if (X.S.phase != 'work') return;
  if (!X.S.tours.desk) return X.tour('desk');
  if (X.S.day >= 3 && !X.S.tours.recheck && X.S.done.length) return X.tour('recheck');
  if (X.itemTours) X.itemTours();
}
const newChk = () => { const n = (X.S.news || []).find(x => x.k == 'check'); return n && n.id; };

// ---------- letters ----------
function letter(l, done) {
  const el = $(`<div class="lt"><div class="lh"></div><div>${esc(l.text)}</div>${l.note ? `<div class="note">${esc(l.note)}</div>` : ''}</div>`, 'letter');
  const h = el.querySelector('.lh'); h.appendChild(icoFit('letter', 40, 36)); h.appendChild(logoEl(l.logo, 44)); if (l.check) h.appendChild(chkIco(l.check, 3.6));
  ui.paused = true; if (!l.own) sfx('bad');
  modal(el, false).onclick = () => { if (ui.tour) return; ui.paused = false; done ? done() : closeModal(); };
  if (!X.S.tours.letter && !l.own) setTimeout(() => X.tour('letter'), 50);
}

// ---------- check book: the unlock page (new checks and tricks), and today's checks from the rulebook on the desk ----------
function checkBook(items, done) {
  const c = C(), el = $('', 'book');
  items.forEach(it => {
    const ck = it.k == 'check' ? it.id : G.trickCheck(it.id), t = it.k == 'check' ? G.checkText(X.S, it.id) : G.trickText(X.S, it.id);
    const r = $(`<div class="bt"><b>${esc(it.k == 'check' ? t.title : '')}</b><span>${esc(t.line || '')}</span></div>`, 'bk' + (it.k == 'check' ? ' ck' : ''));
    r.insertBefore(ck ? chkIco(ck, 4.4) : $('', 'bx2'), r.firstChild);
    if (!ck) r.firstChild.append(chkIco('names', 2.2), chkIco('sum', 2.2));
    el.appendChild(r);
  });
  sfx(done ? 'paper' : 'flip');
  const d = modal(el, done ? false : undefined);
  if (done) d.onclick = () => { if (!ui.tour) done(); }; else { d.dataset.book = 1; el.onclick = () => closeModal(); }
}

const allChecks = () => checkBook(X.S.checks.map(id => ({k:'check', id})));

// ---------- day sheet ----------
// replay: the handled audit, faults lit, the player's circle and stamp on it
function replayEl(r) {
  const a = r.a, el = $('', 'card rp');
  el.appendChild(X.regEl(a)); const sh = X.sheetEl(a); el.appendChild(sh);
  sh.querySelectorAll('.z').forEach(z => { z.classList.toggle('bad', a.faults.some(f => f.c == z.dataset.c)); z.classList.toggle('fl', z.dataset.c == r.flag); });
  if (a.sticky) el.appendChild($(X.stkHtml(a.sticky.t), 'sticky open rp' + (a.sticky.k == 'reject' ? ' rv' : '')));
  el.appendChild($(esc(r.st == 'P' ? U().pass : U().reject), 'mark on ' + (r.st == 'P' ? 'p' : 'r')));
  return el;
}
function ledger() {
  clearOv([document.getElementById('pz')]); ui.card = null;
  const lg = X.S.ledger, el = $('', 'ledger');
  el.innerHTML = `<div class="lh2"><h2>${esc((U().days || [])[(X.S.day - 1) % 5] || '')} ${X.S.day}</h2></div><div class="lr"></div><div class="sign"></div>`;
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
  setTimeout(() => { if (X.S && X.S.ledger == lg) sfx(lg.clean ? 'good' : lg.mis ? 'bad' : 'paper'); }, 220 + nr * step);
  // juice: sheet drops in, rows write in one after another, then the boss signs (all inside ~0.65 s, taps work throughout)
  el.classList.add('drop');
  [...lr.children].forEach((d, i) => { d.classList.add('rin'); d.style.animationDelay = (120 + i * step) + 'ms'; });
  const sg = el.querySelector('.sign'); sg.classList.add('pop'); sg.style.animationDelay = (160 + nr * step) + 'ms';
  sg.appendChild(ico('boss_' + lg.sign, 1.5));
  const ds = C().daysheet || {}, red = X.S.cash < 0 && ds.red && ds.red.length;   // a red purse: the boss notices that instead
  sg.insertAdjacentHTML('beforeend', `<span>${esc(pick(red ? ds.red : ds[lg.sign]))}</span>`);
  const go = btn('go', '&#8962;'); el.appendChild(go);
  go.onclick = () => { if (ui.tour) return; closeModal(); G.payDay(X.S, X.S.fired); G.save(X.S); evening(() => { closeModal(); G.nextDay(X.S); G.save(X.S); X.S.evicted ? fired() : morning(); }); };
  modal(el, false);
  if (!X.S.tours.endday) setTimeout(() => X.tour('endday'), 300);
}

// ---------- evening: pay and bills (S.purse, G.payDay) ----------
// money icons from AX.ART when drawn, else 10x10 code glyphs (# ink, o fill, w light)
const MPIX = {
  ico_wage:['..........', '##########', '#oo#..#oo#', '#ooo##ooo#', '#oooooooo#', '#ooo##ooo#', '#ooo##ooo#', '#oooooooo#', '##########', '..........'],
  ico_star:['....#.....', '...#o#....', '...#o#....', '####o####.', '#ooooooo#.', '.#ooooo#..', '..#ooo#...', '.#oo#oo#..', '.#o#.#o#..', '.##...##..'],
  ico_rent:['....##....', '...#oo#...', '..#oooo#..', '.#oooooo#.', '##########', '.#oooooo#.', '.#o##oo#..', '.#o##oo#..', '.#o##oo#..', '.########.'],
  ico_heat:['..........', '.#.#.#.#..', '########..', '#o#o#o#o#.', '#o#o#o#o##', '#o#o#o#o##', '#o#o#o#o#.', '########..', '.#.....#..', '..........'],
  ico_food:['..........', '..######..', '.#wwwwww#.', '.########.', '.#oooooo#.', '.#owwwwo#.', '.#owwwwo#.', '.#oooooo#.', '.########.', '..........'],
  ico_catfood:['..........', '..#....#..', '..##..##..', '..######..', '..#.##.#..', '...####...', '##########', '#oooooooo#', '.#oooooo#.', '..######..'],
  ico_coin:['...####...', '..#oooo#..', '.#oowwoo#.', '#oow##ooo#', '#oo#oooo##', '#oo#oooo##', '#oow##oo##', '.#oooooo#.', '..#oooo#..', '...####...']};
const MPC = {ico_wage:['#c9a36a', '#fff'], ico_star:['#f2c232', '#fff6c0'], ico_rent:['#c0392b', '#fff'], ico_heat:['#e8e2d4', '#fff'], ico_food:['#c0392b', '#e8e2d4'], ico_catfood:['#3a6aa8', '#fff'], ico_coin:['#e0b030', '#fff3b0']};
function mIco(n, px) {
  if (has(n)) return icoFit(n, px, px);
  if (n == 'ico_lock') return ico('lock', px / 10, {w:10, h:10});   // icons.js padlock glyph until Mira's ico_lock
  const c = document.createElement('canvas'); c.width = c.height = 10; c.className = 'ic'; c.style.width = c.style.height = px + 'px';
  const g = c.getContext('2d'), m = MPIX[n] || [], f = MPC[n] || ['#999', '#fff'];
  m.forEach((r, y) => [...r].forEach((ch, x) => { const col = ch == '#' ? '#2b1d10' : ch == 'o' ? f[0] : ch == 'w' ? f[1] : null; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }));
  return c;
}
const MICO = {wage:'ico_wage', returns:'ico_tick', clean:'ico_star', dock:'ico_cross', fine:'letter', rent:'ico_rent', heat:'ico_heat', food:'ico_food', cat:'ico_catfood'};
const MCNT = {returns:1, dock:1, fine:1};
const money = v => { v = Math.round(v); return (v < 0 ? '\u2212' : '') + Math.abs(v); };
const amtTxt = r => r.skip ? '0' : (r.amt > 0 ? '+' : '') + money(r.amt);
function evening(done) {
  const p = X.S.purse; if (!p) return done();
  const el = $('<div class="mr"></div>', 'ledger eve drop'), mr = el.querySelector('.mr');
  const b = $(`<span class="mi"></span><span class="rd"></span><span class="mv">${money(p.before)}</span>`, 'mbal' + (p.before < 0 ? ' neg' : ''));
  b.firstChild.appendChild(mIco('ico_coin', 40));
  const mv = b.querySelector('.mv'), rd = b.querySelector('.rd'), live = () => X.S && X.S.purse == p && el.isConnected;
  // red evenings in a row so far (this one included): one dot each, out of N.redMax
  const dots = () => { const n = Math.min(N.redMax, G.redNext(X.S)); rd.innerHTML = n ? '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(Math.max(0, N.redMax - n)) : ''; };
  // the balance counts from one value to another, a coin per tick; cash when it lands, broke after it when red
  let cnt = 0, shown = p.before;
  const count = (from, to) => {
    const id = ++cnt, fin = () => { shown = to; mv.textContent = money(to); b.classList.toggle('neg', to < 0); dots(); sfx('cash'); if (to < 0) setTimeout(() => live() && sfx('broke'), 250); };
    if (RM() || from == to) return fin();
    const s = performance.now(), ms = Math.min(600, 150 + Math.abs(to - from) * 20); let lt = 0;
    const f = now => { if (!live() || id != cnt) return; const k = Math.min(1, (now - s) / ms); shown = from + (to - from) * k; mv.textContent = money(shown); b.classList.toggle('neg', shown < 0);
      if (k >= 1) return fin(); if (now - lt >= 65) { lt = now; sfx('coin'); } requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const mk = r => {
    const d = $(`<span class="mi"></span><span class="mn">${MCNT[r.k] || r.locked ? '\u00d7' + r.n : ''}</span><span class="ma">${amtTxt(r)}</span>`, 'mrow ' + (r.amt < 0 || r.skip ? 'neg' : 'pos') + (r.skip ? ' skip' : ''));
    d.dataset.k = r.k; d.firstChild.appendChild(r.k == 'buy' && X.itemIco ? X.itemIco(r.id, 30) : mIco(MICO[r.k], 30)); mr.appendChild(d);
    if (r.locked) { d.classList.add('lk'); d.querySelector('.mn').appendChild(mIco('ico_lock', 22)); }   // put off yesterday: back doubled, can't skip
    // heat, food and cat food: tap to skip (or pay again); rent can't be skipped
    if (G.SKIP.includes(r.k) && !p.fired && !r.locked) { d.classList.add('tg'); d.onclick = () => { if (ui.tour || !live() || !G.skipBill(X.S, r.k)) return; d.classList.toggle('skip', !!r.skip); d.querySelector('.ma').textContent = amtTxt(r); sfx('tk'); G.save(X.S); count(shown, p.after); }; }
    return d;
  };
  p.rows.forEach(mk);
  el.appendChild(b);
  const go = btn('go', '&#8962;'), ft = $('', 'eft'), sb = X.shopBtn && X.shopBtn(p, r => { mk(r).classList.add('rin'); count(shown, p.after); });
  if (sb) ft.appendChild(sb); ft.appendChild(go); el.appendChild(ft);
  go.onclick = () => { if (!ui.tour) done(); };
  // juice: rows write in, then the balance counts from old to new
  const rows = [...mr.children], step = Math.min(70, Math.floor(420 / Math.max(1, rows.length))), t0 = 120 + rows.length * step;
  rows.forEach((d, i) => { d.classList.add('rin'); d.style.animationDelay = (120 + i * step) + 'ms'; });
  sfx('paper');
  setTimeout(() => live() && count(p.before, p.after), t0);
  modal(el, false);
  if (!X.S.tours.evening) setTimeout(() => live() && X.tour('evening'), t0 + (RM() ? 100 : 700));   // after the count
}

// ---------- fired, bad reference ----------
function tallyHtml(n) { let h = ''; for (let i = 0; i < n; i += 5) { const k = Math.min(5, n - i); h += `<span class="${k == 5 ? 'five' : ''}">${'<i></i>'.repeat(Math.min(4, k))}</span>`; } return h; }
function fired(quiet) {
  clearOv([document.getElementById('pz')]); ui.card = null; X.S.phase = 'fired'; G.save(X.S);
  if (quiet !== true) sfx('fired');
  // evicted (three red evenings): the landlord's note and the house instead of the reference and the boss
  const ev = X.S.evicted, el = $(`<div>${esc(ev ? pick(C().evicted || ['']) : G.refs(X.S).start)}</div><div class="tally">${tallyHtml(X.S.firedDay || X.S.day)}</div>`, 'refc drop' + (ev ? ' evict' : ''));
  const sg = $('', 'fsg'); sg.appendChild(ev ? mIco('ico_rent', 48) : ico('boss_scowl', 1.5)); el.appendChild(sg);
  const d = $('', 'dim fired'); d.appendChild(el);
  const bx = btn('boxb'), r = X.sceneRect('box') || {x:111, y:450, w:168, h:180};
  bx.style.cssText = `position:absolute;left:${r.x - 10}px;top:${r.y - 10}px;width:${r.w + 20}px;height:${r.h + 20}px`;
  const go = () => { d.remove(); ui.modal = null; X.S = G.toBoard(X.S); G.save(X.S); X.board(); };
  bx.onclick = e => { e.stopPropagation(); if (X.S.keepPick && X.keepPick) X.keepPick(go); else go(); };   // evicted with 2+ items: pick one to keep first
  d.appendChild(bx); ov.appendChild(d); ui.modal = d;
}
function refRead(done) {
  const el = $('', 'sheet rr'), ref = G.refs(X.S).start;
  el.appendChild(ico('newboss', 3));
  el.insertAdjacentHTML('beforeend', `<div class="bubble" style="position:relative">${esc(G.fill(pick(C().refRead), {ref}))}</div>`);
  el.appendChild($(esc(ref), 'refc'));
  X.S.ref.shown = true; G.save(X.S);
  modal(el, false).onclick = () => done();
}
function refCard() {
  const r = G.refs(X.S), s = G.refStage(X.S);
  modal($(s == 0 ? esc(r.start) : `<s>${esc(r.start)}</s><br>${esc(r.clean[s - 1] || '')}`, 'refc'));
}

Object.assign(X, {morning, greet, workTours, newChk, letter, checkBook, allChecks, replayEl, ledger, evening, mIco, fired, refRead, refCard});
})();
