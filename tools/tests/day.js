// Browser test at 390x800: a full day (with tours), the ledger, then a firing and the new job.
// Needs a server: cd /home/user/axin-ur-taxin && python3 -m http.server 8766. Run: node tools/tests/day.js
const {chromium} = require('playwright');
const fs = require('fs'), OUT = '/tmp/axin'; fs.mkdirSync(OUT, {recursive:true});
const URL = process.env.URL || 'http://localhost:8766/';
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({viewport:{width:390, height:800}, deviceScaleFactor:2, hasTouch:true});
  const errs = [];
  pg.on('console', m => { if (m.type() == 'error') errs.push(m.text()); });
  pg.on('pageerror', e => errs.push('pageerror ' + e.message));
  pg.on('requestfailed', r => errs.push('reqfail ' + r.url()));
  pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForTimeout(600);
  const tap = async id => { const r = await pg.evaluate(i => __ax.sceneRect(i), id); if (r) await pg.mouse.click(r.x + r.w / 2, r.y + r.h * .85); return !!r; };
  const shot = n => pg.screenshot({path:`${OUT}/${n}.png`});
  // waits instead of fixed sleeps: a tour step is placed (caption has text, card settled), the card is open and idle, the desk is idle
  const tourUp = (ms = 1500) => pg.waitForFunction(() => { const t = document.querySelector('.tour .cap'); return t && t.textContent && (!__ax.ui.card || __ax.ui.card.classList.contains('in')); }, null, {timeout:ms}).then(() => pg.waitForTimeout(260)).then(() => true, () => false);   // 260: the spotlight slides for .2 s
  const tourStep = async () => { const n0 = await pg.evaluate(() => { const t = document.querySelector('.tour .cap'); return t ? t.textContent : null; }); await pg.click('.tour'); await pg.waitForFunction(n => { const t = document.querySelector('.tour .cap'); return !t || t.textContent != n; }, n0, {timeout:1500}).catch(() => {}); };
  const cardIdle = (ms = 1500) => pg.waitForFunction(() => { const c = __ax.ui.card; return c && c.classList.contains('in') && !c.dataset.busy; }, null, {timeout:ms}).then(() => pg.waitForTimeout(260)).then(() => true, () => false);
  const settled = (ms = 2500) => pg.waitForFunction(() => { const u = __ax.ui; return u.tour || (u.card ? u.card.classList.contains('in') && !u.card.dataset.busy : !document.querySelector('.card')) || __ax.S.phase != 'work'; }, null, {timeout:ms}).then(() => pg.waitForTimeout(350)).catch(() => {});
  await shot('01_title');
  await pg.click('.title .big');
  await pg.waitForTimeout(500);
  // desk tour: tap through every step, screenshot each
  for (let i = 0; i < 10 && await tourUp(); i++) { await shot('02_tour_' + i); await tourStep(); }
  await shot('03_card');
  const S = () => pg.evaluate(() => { const s = __ax.S; return {phase:s.phase, day:s.day, sec:s.sec, q:s.queue.length, cur:!!s.cur, done:s.done.length}; });
  // work the day: correct answers via the real UI
  let n = 0, taps = 0;
  while ((await S()).phase == 'work' && n++ < 20) {
    await settled();
    if (await pg.$('.tour')) { await tourUp(); await shot('04_tour_' + n); await tourStep(); continue; }
    // auto-open: the next form opens by itself after a stamp; tap the in-tray only when the desk is empty (first form, after a tour)
    if (!await pg.evaluate(() => !!__ax.ui.card)) { taps++; await tap('intray'); await settled(); }
    if (await pg.$('.tour')) continue;
    if (!await cardIdle()) { await pg.evaluate(() => { __ax.G.open(__ax.S); __ax.openCard(); }); await cardIdle(); }
    const bi = await pg.evaluate(() => __ax.S.cur ? __ax.S.cur.rows.findIndex(r => r.bad) : -2);
    if (n == 2) await shot('05_card2');
    if (bi >= 0) { await pg.click(`.card .row[data-i="${bi}"]`); await pg.waitForTimeout(150); if (n <= 3) await shot('06_flagged_' + n); await pg.click('.stamp.r'); }
    else await pg.click('.stamp.a');
    await pg.waitForTimeout(500);
  }
  await settled();
  console.log('forms', n, 'in-tray taps', taps, 'auto-open after stamp', await pg.evaluate(() => !!__ax.ui.card));
  // endless tray: the day ends at 17:00, so run the clock out
  if ((await S()).phase == 'work') await pg.evaluate(() => { __ax.S.clock = 1019.5; });
  await pg.waitForTimeout(600);
  await pg.waitForSelector('.ledger', {timeout:3000});
  for (let i = 0; i < 4 && await tourUp(); i++) { await shot('07_endtour_' + i); await tourStep(); }
  await shot('08_ledger');
  console.log('ledger rows', await pg.$$eval('.lrow', e => e.length), 'handled', await pg.evaluate(() => __ax.S.ledger.rows.filter(r => r.out != 'unf').length), 'leftover rows shown', await pg.$$eval('.lunf', e => e.length));
  console.log('after day 1', await S());
  if (await pg.$('.lrow')) { await pg.click('.lrow'); await pg.waitForTimeout(300); await shot('09_ledger_form'); await pg.mouse.click(20, 20); await pg.waitForTimeout(300); }
  await pg.click('.go'); await pg.waitForTimeout(600);
  await shot('10_day2_morning');
  // rule page / letters: tap through
  for (let i = 0; i < 4 && (await S()).phase == 'morning'; i++) { await pg.mouse.click(195, 400); await pg.waitForTimeout(400); }
  await shot('11_day2_desk');
  // rulebook from the desk
  await tap('rulebook'); await pg.waitForTimeout(300); await shot('12_rulebook'); await pg.mouse.click(195, 30); await pg.waitForTimeout(300);
  // pause menu + what's new
  await pg.click('#pz'); await pg.waitForTimeout(200); await shot('13_pause'); await pg.click('.ver'); await pg.waitForTimeout(200); await shot('14_whatsnew'); await pg.mouse.click(10, 790); await pg.waitForTimeout(200);
  // bend: force a sticky form and approve it, then check the envelope / audit
  await pg.evaluate(() => { const S = __ax.S; const f = __ax.G.mkForm(S, 'expense', 'pets'); f.sticky = 'Could this one sail through before lunch? Ta. P-H.'; S.queue.unshift(f); });
  await tap('intray'); await cardIdle();
  for (let i = 0; i < 3 && await tourUp(800); i++) { await shot('15_sticky_tour'); await tourStep(); }
  await pg.click('.sticky'); await pg.waitForTimeout(150); await shot('16_sticky_big'); await pg.click('.sticky');
  await pg.click('.pk'); await pg.waitForTimeout(100); await shot('16b_peek'); console.log('peek line', await pg.$eval('.pkl', e => e.textContent)); await pg.click('.pk');
  await pg.click('.stamp.a'); await settled();
  console.log('bend audits', await pg.evaluate(() => __ax.S.audits.map(a => [a.made, a.due])));
  await pg.evaluate(() => { __ax.S.audits.forEach(a => a.due = __ax.S.day + 1); });
  await pg.waitForTimeout(400);
  if (await pg.evaluate(() => !!__ax.ui.card)) { await pg.click('.grab'); await pg.waitForTimeout(400); }
  for (let i = 0; i < 3 && await tourUp(); i++) { await shot('17_env_tour'); await tourStep(); }
  await shot('18_envelope');
  // firing: drop security and stamp a wrong answer
  await pg.evaluate(() => { __ax.S.sec = 3; });
  if (!await pg.$('.card.in')) { await tap('intray'); await settled(); }
  for (let i = 0; i < 3 && await tourUp(500); i++) await tourStep();
  if (await pg.$(".letter")) { await shot("18b_letter"); await pg.click(".letter"); await pg.waitForTimeout(300); await tap("intray"); await pg.waitForTimeout(500); }
  await cardIdle();
  const bad = await pg.evaluate(() => !!(__ax.S.cur && __ax.S.cur.bad));
  if (bad) await pg.click('.stamp.a'); else { await pg.click('.card .row[data-i="0"]'); await pg.click('.stamp.r'); }
  await pg.waitForTimeout(1200);
  await shot('19_fired');
  console.log('fired', await S());
  await pg.click('.boxb'); await pg.waitForTimeout(500);
  await shot('20_newjob_ref');
  await pg.mouse.click(195, 400); await pg.waitForTimeout(500);
  await shot('21_newjob_desk');
  console.log('new job', await pg.evaluate(() => ({day:__ax.S.day, sec:__ax.S.sec, ref:__ax.S.ref, runs:__ax.S.runs})));
  // reload keeps the save
  await pg.reload(); await pg.waitForTimeout(500); await pg.click('.title .big'); await pg.waitForTimeout(400);
  console.log('reloaded', await S());
  await shot('22_reloaded');
  const real = errs.filter(e => !/art\.js/.test(e) && !(/^Failed to load resource: .*404/.test(e) && !errs.some(x => /^404 /.test(x) && !/art\.js/.test(x))));
  console.log('console errors', real.length, real.slice(0, 10), 'ignored (art.js missing):', errs.length - real.length);
  await b.close();
})();
