// Browser test at 390x800 (auditor rework): job board, hire, a full day of tax returns (with tours), the day sheet,
// day 2 (unlock page, clipboard, pause), a bent sticky, the envelope, a firing, the board with the bad reference, the new job.
// Needs a server: cd /home/user/axin-ur-taxin && python3 -m http.server 8766. Run: node tools/tests/day.js
// Screenshots go to OUT (env, default /tmp/axin).
const {chromium} = require('playwright');
const fs = require('fs'), OUT = process.env.OUT || '/tmp/axin'; fs.mkdirSync(OUT, {recursive:true});
const URL = process.env.URL || 'http://localhost:8766/';
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({viewport:{width:390, height:800}, deviceScaleFactor:2, hasTouch:true});
  const errs = [];
  pg.on('console', m => { if (m.type() == 'error') errs.push(m.text()); });
  pg.on('pageerror', e => errs.push('pageerror ' + e.message));
  pg.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errs.push('reqfail ' + r.url()); });
  pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForTimeout(600);
  const tap = async id => { const r = await pg.evaluate(i => __ax.sceneRect(i), id); if (r) await pg.mouse.click(r.x + r.w / 2, r.y + r.h / 2); return !!r; };
  const shot = n => pg.screenshot({path:`${OUT}/${n}.png`});
  const S = () => pg.evaluate(() => { const s = __ax.S; return {phase:s.phase, day:s.day, sec:s.sec, q:s.queue.length, cur:!!s.cur, done:s.done.length}; });
  const tourUp = (ms = 1500) => pg.waitForFunction(() => { const t = document.querySelector('.tour .cap'); return t && t.textContent && (!__ax.ui.card || __ax.ui.card.classList.contains('in')); }, null, {timeout:ms}).then(() => pg.waitForTimeout(280)).then(() => true, () => false);
  const tourStep = async () => { const n0 = await pg.evaluate(() => { const t = document.querySelector('.tour .cap'); return t ? t.textContent : null; }); await pg.click('.tour'); await pg.waitForFunction(n => { const t = document.querySelector('.tour .cap'); return !t || t.textContent != n; }, n0, {timeout:1500}).catch(() => {}); };
  const tours = async (pre, max = 10, ms) => { let k = 0; for (; k < max && await tourUp(ms); k++) { if (pre) await shot(pre + k); await tourStep(); } return k; };
  const cardIdle = (ms = 1500) => pg.waitForFunction(() => { const c = __ax.ui.card; return c && c.classList.contains('in') && !c.dataset.busy; }, null, {timeout:ms}).then(() => pg.waitForTimeout(260)).then(() => true, () => false);
  const settled = (ms = 2500) => pg.waitForFunction(() => { const u = __ax.ui; return u.tour || (u.card ? u.card.classList.contains('in') && !u.card.dataset.busy : !document.querySelector('.card.tray')) || __ax.S.phase != 'work'; }, null, {timeout:ms}).then(() => pg.waitForTimeout(350)).catch(() => {});
  const faults = () => pg.evaluate(() => __ax.S.cur ? __ax.S.cur.faults.map(f => f.c) : null);
  const fail = [];
  const want = (ok, m) => { if (!ok) fail.push(m); };

  await shot('01_title');
  await pg.click('.title .big'); await pg.waitForTimeout(500);
  // job board: the tour points at the open ad, then opens it and points at Apply
  want(await pg.$('.board'), 'no job board');
  want(await tours('02_board_tour_', 3) == 2, 'board tour steps');
  await pg.mouse.click(195, 30); await pg.waitForTimeout(300);
  await shot('03_job_board');
  console.log('ads', await pg.$$eval('.ad', e => e.length), 'locked', await pg.$$eval('.ad.locked', e => e.length));
  await pg.click('.ad:not(.locked)'); await pg.waitForTimeout(300); await shot('04_ad');
  await pg.click('.apply'); await pg.waitForTimeout(250); await shot('05_hired'); await pg.waitForTimeout(900);
  want((await S()).phase == 'work' && (await S()).day == 1, 'not at work after Apply');
  // desk tour on day 1's first (clean, scripted) return
  await tours('06_desk_tour_');
  // work the day through the real UI: PASS clean returns (1 tap), circle the faulty zone then REJECT (2 taps)
  let n = 0, taps = 0, inTray = 0, flagged = 0, undo = false, stripShot = false;
  while ((await S()).phase == 'work' && n++ < 25) {
    await settled();
    if (await pg.$('.tour')) { await tours('07_tour_' + n + '_'); continue; }
    if (!await pg.evaluate(() => !!__ax.ui.card)) { inTray++; await tap('intray'); await settled(); }
    if (await pg.$('.tour')) continue;
    if (!await cardIdle()) { await pg.evaluate(() => { __ax.G.open(__ax.S); __ax.openCard(); }); await cardIdle(); }
    const ff = await faults(); if (!ff) continue;
    if (!stripShot) { stripShot = true; await shot('08_audit_sheet'); await pg.click('.strip .pk'); await pg.waitForTimeout(200); await shot('09_check_strip'); console.log('strip line', await pg.$eval('.pkl', e => e.textContent)); await pg.click('.strip .pk'); await pg.waitForTimeout(150); }
    if (ff.length) {
      if (!undo) { undo = true; await pg.click('.z[data-c="names"]'); await pg.click('.z[data-c="names"]'); want(!await pg.$('.z.fl'), 'flag undo'); want(await pg.$('.stamp.r.off'), 'REJECT not off after undo'); }
      await pg.click(`.z[data-c="${ff[0]}"]`); await pg.waitForTimeout(150);
      if (!flagged++) await shot('10_flagged_zone');
      await pg.click('.stamp.r'); taps += 2;
    } else { await pg.click('.stamp.p'); taps += 1; }
    await pg.waitForTimeout(500);
  }
  await settled();
  const d1 = await S();
  console.log('returns', d1.done, 'stamp taps', taps, 'in-tray taps', inTray, 'taps/return', (taps / Math.max(1, d1.done)).toFixed(2), 'auto-open after stamp', await pg.evaluate(() => !!__ax.ui.card));
  want(d1.sec >= 70, 'day 1 correct play lost security ' + d1.sec);
  // the endless tray: run the clock out
  if ((await S()).phase == 'work') await pg.evaluate(() => { __ax.S.clock = 1019.5; });
  await pg.waitForSelector('.ledger', {timeout:3000});
  await tours('11_endday_tour_', 4);
  await shot('12_day_sheet');
  console.log('day sheet rows', await pg.$$eval('.lrow', e => e.length), 'handled', await pg.evaluate(() => __ax.S.ledger.rows.filter(r => r.out != 'unf').length));
  if (await pg.$('.lrow')) { await pg.click('.lrow'); await pg.waitForTimeout(300); await shot('13_replay'); await pg.click('.rpd'); await pg.waitForTimeout(300); }
  await pg.click('.go'); await pg.waitForTimeout(300);
  // evening: pay and bills; the balance counts from old to new and must add up
  want(await pg.$('.eve'), 'no evening sheet');
  console.log('evening tour steps', await tours('12b_evening_tour_', 5));
  await pg.waitForTimeout(1000); await shot('12c_evening');
  const m = await pg.evaluate(() => { const p = __ax.S.purse; return {p, cash:__ax.S.cash, bal:document.querySelector('.eve .mbal .mv').textContent, rows:document.querySelectorAll('.eve .mrow').length}; });
  console.log('purse', JSON.stringify(m.p), 'cash', m.cash, 'shown', m.bal);
  want(m.p && m.p.after - m.p.before == m.p.rows.reduce((t, r) => t + r.amt, 0), 'purse rows do not add up');
  want(m.p && m.p.before == 20 && m.cash == m.p.after && m.bal.replace('\u2212', '-') == String(m.p.after), 'balance shown wrong');
  want(m.rows == m.p.rows.length, 'evening rows');
  // skip the heat: the row greys, the balance goes up by the heat bill; tap again to pay it
  const NB = await pg.evaluate(() => __ax.G.N);
  await pg.click('.eve .mrow[data-k="heat"]'); await pg.waitForTimeout(900); await shot('12d_evening_skip_heat');
  const k = await pg.evaluate(() => ({after:__ax.S.purse.after, cash:__ax.S.cash, bal:document.querySelector('.eve .mbal .mv').textContent, skip:!!document.querySelector('.eve .mrow.skip[data-k="heat"]')}));
  want(k.skip && k.after == m.p.after + NB.billHeat && k.cash == k.after && k.bal.replace('\u2212', '-') == String(k.after), 'heat skip ' + JSON.stringify(k));
  await pg.click('.eve .mrow[data-k="rent"]'); await pg.waitForTimeout(300);
  want(await pg.evaluate(a => __ax.S.purse.after == a && !document.querySelector('.eve .mrow.skip[data-k="rent"]'), k.after), 'rent skipped');
  await pg.click('.eve .mrow[data-k="heat"]'); await pg.waitForTimeout(900);
  want(await pg.evaluate(a => __ax.S.purse.after == a, m.p.after), 'heat unskip');
  await pg.click('.eve .go'); await pg.waitForTimeout(600);
  // day 2: the unlock page (Signed), then the desk
  await shot('14_unlock_page');
  want(await pg.$('.book'), 'no unlock page on day 2');
  for (let i = 0; i < 4 && (await S()).phase == 'morning'; i++) { await pg.mouse.click(195, 400); await pg.waitForTimeout(400); }
  await pg.waitForTimeout(300); await shot('15_office_desk');
  await tap('clipboard'); await pg.waitForTimeout(300); await shot('16_clipboard'); want(await pg.$('.book'), 'clipboard does not open the checks'); await pg.mouse.click(195, 30); await pg.waitForTimeout(300);
  await tap('adder'); await pg.waitForTimeout(100);
  await pg.click('#pz'); await pg.waitForTimeout(200); await shot('17_pause'); await pg.click('.ver'); await pg.waitForTimeout(200); await shot('18_whatsnew'); await pg.mouse.click(10, 790); await pg.waitForTimeout(200);
  // unlock tour on the first return of day 2, then a forced sticky return: bend it (PASS)
  await tap('intray'); await settled(); await tours('19_unlock_tour_', 3);
  if (await pg.evaluate(() => !!__ax.ui.card)) { await pg.click('.grab'); await pg.waitForTimeout(400); }
  await pg.evaluate(() => { const S = __ax.S, G = __ax.G, a = G.mkAudit(S, ['sum_off']); a.sticky = {k:'pass', t:G.stickyText('pass')}; S.queue.unshift(a); });
  await tap('intray'); await cardIdle();
  await tours('20_sticky_tour_', 3, 800);
  await shot('21_sticky'); await pg.click('.sticky'); await pg.waitForTimeout(200); await shot('22_sticky_open'); await pg.click('.sticky');
  await pg.click('.stamp.p'); await settled();
  console.log('bend audits', await pg.evaluate(() => __ax.S.audits.map(a => [a.kind, a.made, a.due])));
  await pg.evaluate(() => { __ax.S.audits.forEach(a => a.due = __ax.S.day + 1); });
  await pg.waitForTimeout(400);
  if (await pg.evaluate(() => !!__ax.ui.card)) { await pg.click('.grab'); await pg.waitForTimeout(400); }
  await tours('23_env_tour_', 3);
  await shot('24_envelope');
  // own up via the envelope: the letter names the check
  await tap('envelope'); await pg.waitForTimeout(300); await shot('25_letter');
  console.log('letter', await pg.$eval('.letter', e => e.textContent).catch(() => '-'));
  await tours(null, 4);
  if (await pg.$('.letter')) { await pg.click('.letter'); await pg.waitForTimeout(300); }
  // firing: drop security and stamp a wrong answer
  await pg.evaluate(() => { __ax.S.sec = 3; });
  if (!await pg.$('.card.in')) { await tap('intray'); await settled(); }
  await tours(null, 4, 500);
  if (!await cardIdle()) { await pg.evaluate(() => { __ax.G.open(__ax.S); __ax.openCard(); }); await cardIdle(); }
  await pg.evaluate(() => { if (__ax.S.cur) __ax.S.cur.sticky = null; });   // a sticky would turn the wrong call into a bend (+5)
  if ((await faults() || []).length) await pg.click('.stamp.p'); else { await pg.click('.z[data-c="names"]'); await pg.click('.stamp.r'); }
  await pg.waitForTimeout(1300);
  await shot('26_fired');
  console.log('fired', await S());
  want((await S()).phase == 'fired', 'not fired');
  await pg.click('.boxb'); await pg.waitForTimeout(500);
  await shot('27_board_bad_reference');
  want(await pg.$('.refc.pinned'), 'no bad reference on the board');
  const cc = await pg.evaluate(() => ({t:(document.querySelector('.cchip .cv') || {}).textContent, cash:__ax.S.cash}));
  console.log('coin chip', cc); want(cc.t && cc.t.replace('\u2212', '-') == String(cc.cash), 'coin chip wrong');
  await pg.click('.ad:not(.locked)'); await pg.waitForTimeout(300); await pg.click('.apply'); await pg.waitForTimeout(1300);
  await shot('28_new_boss_reads_reference');
  await pg.mouse.click(195, 400); await pg.waitForTimeout(500);
  console.log('new job', await pg.evaluate(() => ({day:__ax.S.day, sec:__ax.S.sec, ref:__ax.S.ref, runs:__ax.S.runs})));
  // evicted: a third red evening in a row ends the run (house on the fired screen), and the next job starts with cashStart
  await pg.evaluate(() => { const S = __ax.S; S.redDays = 2; S.cash = -40; S.clock = 1019.5; });
  await pg.waitForSelector('.ledger', {timeout:3000}); await pg.waitForTimeout(400); await shot('29_red_day_sheet');
  await pg.click('.ledger .go'); await pg.waitForSelector('.eve'); await pg.waitForTimeout(1300); await shot('30_red_evening');
  console.log('red dots', await pg.$$eval('.eve .rd i.on', e => e.length));
  await pg.click('.eve .go'); await pg.waitForTimeout(800); await shot('31_evicted');
  want(await pg.evaluate(() => __ax.S.evicted && __ax.S.phase == 'fired') && await pg.$('.refc.evict'), 'not evicted');
  await pg.click('.boxb'); await pg.waitForTimeout(500);
  want(await pg.evaluate(n => __ax.S.cash == n && !__ax.S.evicted && __ax.S.redDays == 0, NB.cashStart), 'eviction did not reset the purse');
  await pg.click('.ad:not(.locked)'); await pg.waitForTimeout(300); await pg.click('.apply'); await pg.waitForTimeout(1300); await pg.mouse.click(195, 400); await pg.waitForTimeout(500);
  // skip costs: skip the heat tonight -> frost on the window tomorrow, par x coldPar, and tomorrow's heat comes back x2, locked
  const toEvening = async () => { await pg.evaluate(() => { __ax.S.clock = 1019.5; }); await pg.waitForSelector('.ledger', {timeout:3000}); await pg.waitForTimeout(300); await pg.click('.ledger .go'); await pg.waitForSelector('.eve'); await pg.waitForTimeout(1300); };
  await toEvening();
  await pg.click('.eve .mrow[data-k="heat"]'); await pg.waitForTimeout(800);
  await pg.click('.eve .go'); await pg.waitForTimeout(600);
  for (let i = 0; i < 4 && (await S()).phase == 'morning'; i++) { await pg.mouse.click(195, 400); await pg.waitForTimeout(400); }
  await pg.waitForTimeout(400); await shot('33_cold_desk');
  const cd = await pg.evaluate(() => ({cold:__ax.S.cold, par:__ax.G.par(__ax.S), base:__ax.G.N.par + __ax.G.N.parPer * __ax.S.checks.length}));
  console.log('cold morning', cd); want(cd.cold && Math.abs(cd.par - cd.base * NB.coldPar) < 1e-9, 'cold morning ' + JSON.stringify(cd));
  await toEvening(); await shot('34_heat_put_off_locked');
  const lk = await pg.evaluate(() => { const r = __ax.S.purse.rows.find(x => x.k == 'heat'), d = document.querySelector('.eve .mrow[data-k="heat"]'); return {r, lock:!!d.querySelector('.mn canvas'), txt:d.textContent, cash:__ax.S.cash}; });
  console.log('put off heat', JSON.stringify(lk));
  want(lk.r.locked && lk.r.n == NB.skipBack && lk.r.amt == -NB.skipBack * NB.billHeat && lk.lock, 'heat not back doubled and locked');
  await pg.click('.eve .mrow[data-k="heat"]'); await pg.waitForTimeout(300);
  want(await pg.evaluate(c => __ax.S.cash == c && !__ax.S.purse.rows.find(x => x.k == 'heat').skip, lk.cash), 'locked heat could be skipped');
  await pg.click('.eve .go'); await pg.waitForTimeout(600);
  for (let i = 0; i < 4 && (await S()).phase == 'morning'; i++) { await pg.mouse.click(195, 400); await pg.waitForTimeout(400); }
  want(await pg.evaluate(() => !__ax.S.cold), 'cold lasted more than a day');
  // reload keeps the save
  await pg.reload(); await pg.waitForTimeout(500); await pg.click('.title .big'); await pg.waitForTimeout(400);
  console.log('reloaded', await S());
  // a build 7 save starts fresh on the job board
  await pg.evaluate(() => { __ax.S = null; }); // the page saves on unload; drop the live state first
  await pg.evaluate(() => localStorage.setItem('axin_save', JSON.stringify({v:1, day:5, sec:50, phase:'work', rules:['pets'], queue:[{kind:'expense', rows:[]}], tours:{desk:1, sticky:1}, runs:1})));
  await pg.reload(); await pg.waitForTimeout(500); await pg.click('.title .big'); await pg.waitForTimeout(400);
  want(await pg.$('.board'), 'v1 save did not land on the board'); console.log('v1 save ->', (await S()).phase);
  console.log('checks failed', fail.length, fail);
  console.log('console errors', errs.length, errs.slice(0, 10));
  await b.close();
  process.exit(errs.length || fail.length ? 1 : 0);
})();
