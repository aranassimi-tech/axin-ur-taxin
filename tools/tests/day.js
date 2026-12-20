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
  await shot('01_title');
  await pg.click('.title .big');
  await pg.waitForTimeout(500);
  // desk tour: tap through every step, screenshot each
  for (let i = 0; i < 10 && await pg.$('.tour'); i++) { await shot('02_tour_' + i); await pg.click('.tour'); await pg.waitForTimeout(450); }
  await shot('03_card');
  const S = () => pg.evaluate(() => { const s = __ax.S; return {phase:s.phase, day:s.day, sec:s.sec, q:s.queue.length, cur:!!s.cur, done:s.done.length}; });
  // work the day: correct answers via the real UI
  let n = 0;
  while ((await S()).phase == 'work' && n++ < 20) {
    if (await pg.$('.tour')) { await shot('04_tour_' + n); await pg.click('.tour'); await pg.waitForTimeout(400); continue; }
    if (!await pg.$('.card.in')) { const r = await pg.evaluate(() => { const o = document.getElementById('scene'); return null; }); await tap('intray'); await pg.waitForTimeout(450); }
    if (await pg.$('.tour')) continue;
    if (!await pg.$('.card.in')) { await pg.evaluate(() => { __ax.G.open(__ax.S); __ax.openCard(); }); await pg.waitForTimeout(450); }
    const bi = await pg.evaluate(() => __ax.S.cur ? __ax.S.cur.rows.findIndex(r => r.bad) : -2);
    if (n == 2) await shot('05_card2');
    if (bi >= 0) { await pg.click(`.card .row[data-i="${bi}"]`); await pg.waitForTimeout(150); if (n <= 3) await shot('06_flagged_' + n); await pg.click('.stamp.r'); }
    else await pg.click('.stamp.a');
    await pg.waitForTimeout(900);
  }
  // endless tray: the day ends at 17:00, so run the clock out
  if ((await S()).phase == 'work') await pg.evaluate(() => { __ax.S.clock = 1019.5; });
  await pg.waitForTimeout(600);
  for (let i = 0; i < 4 && await pg.$('.tour'); i++) { await shot('07_endtour_' + i); await pg.click('.tour'); await pg.waitForTimeout(300); }
  await shot('08_ledger');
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
  await tap('intray'); await pg.waitForTimeout(900);
  for (let i = 0; i < 3 && await pg.$('.tour'); i++) { await shot('15_sticky_tour'); await pg.click('.tour'); await pg.waitForTimeout(300); }
  await pg.click('.sticky'); await pg.waitForTimeout(150); await shot('16_sticky_big'); await pg.click('.sticky');
  await pg.click('.stamp.a'); await pg.waitForTimeout(900);
  console.log('bend audits', await pg.evaluate(() => __ax.S.audits.map(a => [a.made, a.due])));
  await pg.evaluate(() => { __ax.S.audits.forEach(a => a.due = __ax.S.day + 1); });
  await pg.waitForTimeout(400);
  for (let i = 0; i < 3 && await pg.$('.tour'); i++) { await shot('17_env_tour'); await pg.click('.tour'); await pg.waitForTimeout(300); }
  await shot('18_envelope');
  // firing: drop security and stamp a wrong answer
  await pg.evaluate(() => { __ax.S.sec = 3; });
  if (!await pg.$('.card.in')) { await tap('intray'); await pg.waitForTimeout(500); }
  for (let i = 0; i < 3 && await pg.$('.tour'); i++) { await pg.click('.tour'); await pg.waitForTimeout(300); }
  if (await pg.$(".letter")) { await shot("18b_letter"); await pg.click(".letter"); await pg.waitForTimeout(300); await tap("intray"); await pg.waitForTimeout(500); }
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
