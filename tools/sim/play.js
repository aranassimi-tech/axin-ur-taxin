// Headless run of js/game/*.js (auditor rework): scripted players over 20 days, checks invariants. Run: node tools/sim/play.js
// "fired" counts any game over, evictions included. Options (env): RUNS=1000 games per player type; NO='{"badP":0.4}' overrides N for a tuning try.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = process.env.GAMEROOT || path.join(__dirname, '../..');   // GAMEROOT=<dir> runs a patched copy of the game
global.window = global;
// same order as index.html; content.js is optional (the rules fall back to their own words)
for (const f of ['js/content.js', 'js/game/rules.js', 'js/game/audit.js', 'js/game/people.js', 'js/game/day.js', 'js/game/shop.js', 'js/game/save.js']) { const p = path.join(root, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), {filename:f}); else if (f != 'js/content.js') throw new Error('missing ' + f); }
const L = window.AX.G, N = L.N;
if (process.env.NO) Object.assign(N, JSON.parse(process.env.NO));
const RUNS = +process.env.RUNS || 1000;
let errs = 0; const err = m => { if (errs++ < 20) console.log('ERR', m); };
// Money (Gus, "Pay and bills"): checked only once js/game/day.js has the pay functions; skipped cleanly before that.
const MONEY = ['rentDay', 'billsFor', 'payFor', 'payDay'].every(f => typeof L[f] == 'function');
if (!MONEY) console.log('money: checks skipped (L.payDay and friends not in js/game/day.js yet)');
const PURSE_K = ['wage', 'returns', 'clean', 'dock', 'fine', 'rent', 'heat', 'food', 'cat', 'buy'], PAY_K = ['wage', 'returns', 'clean', 'dock'];
let built = null;   // per game: 'run:day' -> purses built (L.payDay must build exactly one per run and day)
// Skip costs (Gus): a bill skipped yesterday (same run) comes back N.skipBack times, locked; prevSkip maps each new purse to yesterday's skipped keys.
const prevSkip = new WeakMap();
if (MONEY) { const pd = L.payDay; L.payDay = function (S, fired) { const before = S.purse, r = pd.apply(this, arguments);
  if (SHOP && S.purse && S.purse !== before) heatAt.set(S.purse, L.owns(S, 'heater'));
  if (built && S.purse && S.purse !== before) { const key = S.purse.run + ':' + S.purse.day; built[key] = (built[key] || 0) + 1; if (built[key] > 1) err('payDay built twice for ' + key);
    prevSkip.set(S.purse, before && before.run === S.purse.run && before.day === S.purse.day - 1 ? before.rows.filter(x => x.skip).map(x => x.k) : []); }
  return r; }; }
// Eviction (Director, 21 Dec 2026): L.evening(S) counts each purse once; N.redMax evenings in a row ending below 0 evict
// (S.evicted, S.fired, phase 'fired'; no bad reference; the job board then starts again at cashAfterEvict with redDays 0).
// Fired on what would be the third red evening: a plain firing, and the streak carries into the next job (Director, build 22).
// The wrapper keeps its own streak and checks the game evicts exactly when it reaches redMax, never before.
const EVICT = MONEY && typeof L.evening == 'function', SKIP = typeof L.skipBill == 'function';
const BILL = {heat:'billHeat', food:'billFood', cat:'billCat'};
// Shop (js/game/shop.js): the heater makes heat N.heaterBill; bought items sit in S.pending until the next morning.
const SHOP = typeof L.buy == 'function', IDS = SHOP ? L.SHOP.map(x => x.id) : [];
const heatAt = new WeakMap();   // purse -> heater owned when it was built (an eviction clears S.owned before the purse is checked)
const bv = (S, k) => k === 'heat' && heatAt.get(S.purse) ? N.heaterBill : N[BILL[k]];
let buyN = 0, lensN = 0, keepN = 0;
function shopChk(S, where) {
  if (!SHOP) return;
  const o = S.owned, pd = S.pending;
  if (!Array.isArray(o) || !Array.isArray(pd)) return err(where + ' owned/pending not arrays');
  const all = o.concat(pd); if (new Set(all).size !== all.length || all.some(id => !IDS.includes(id))) err(where + ' owned not unique/known ' + JSON.stringify([o, pd]));
}
let red = 0, evN = 0, skipN = 0;
if (EVICT) { const ev = L.evening; L.evening = function (S) { const p = S.purse, counts = !!(p && !p.counted && p.run === S.runs && p.day === S.day);
  const exp = counts ? (p.after < 0 ? red + 1 : 0) : red, was = !!S.fired, r = ev.apply(this, arguments);
  if (!counts && r) err('evening evicted without counting a purse');
  if (counts) { if (!!r !== (exp >= N.redMax && !was)) err('evening d' + S.day + ': evicted ' + r + ' after ' + exp + ' red evenings in a row');
    if (r && !S.evicted) err('evicted but S.evicted not set');
    if (S.redDays !== (r ? 0 : exp)) err('redDays ' + S.redDays + ' vs ' + exp);
    red = r ? 0 : exp; if (r) evN++; }
  return r; }; }
// The purse for today: one built, rows sum to after - before, cash matches, no pay on a fired day, bills and rent right.
function purse(S, where, fired) {
  if (!MONEY) return;
  if (!Number.isFinite(S.cash)) return err(where + ' cash not finite ' + S.cash);
  const p = S.purse;
  if (!p || p.run !== S.runs || p.day !== S.day) return err(where + ' no purse for run ' + S.runs + ' day ' + S.day + ' ' + JSON.stringify(p && {run:p.run, day:p.day}));
  if (built[p.run + ':' + p.day] !== 1) err(where + ' purses built ' + built[p.run + ':' + p.day]);
  const sum = p.rows.reduce((t, r) => t + r.amt, 0);
  if (!Number.isFinite(sum) || Math.abs(p.after - p.before - sum) > 1e-9) err(where + ' purse rows ' + sum + ' vs after-before ' + (p.after - p.before));
  if (p.after !== S.cash) err(where + ' purse.after ' + p.after + ' vs cash ' + S.cash);
  if (p.rows.some(r => !PURSE_K.includes(r.k) || (!r.amt && !r.skip) || !Number.isFinite(r.amt))) err(where + ' bad purse row ' + JSON.stringify(p.rows));
  if (p.rows.some(r => r.skip && (!BILL[r.k] || r.amt !== 0 || r.cost !== -bv(S, r.k) * (r.n || 1) || p.fired))) err(where + ' skipped bill must cost 0 ' + JSON.stringify(p.rows));
  if (!!p.fired !== !!fired) err(where + ' purse.fired ' + p.fired + ' vs ' + fired);
  const paid = p.rows.filter(r => PAY_K.includes(r.k));
  if (fired && paid.length) err(where + ' pay on a fired day ' + JSON.stringify(paid));
  if (!fired && N.wage && !paid.some(r => r.k === 'wage')) err(where + ' no wage on a worked day');
  if (paid.reduce((t, r) => t + r.amt, 0) < 0) err(where + ' pay below 0');
  const bill = k => (p.rows.find(r => r.k === k) || {amt:0}).amt;
  const back = prevSkip.get(p) || [], kb = N.skipBack || 1;
  for (const k in BILL) { const r = p.rows.find(x => x.k === k), lk = back.includes(k);
    if (lk ? !(r && r.locked && !r.skip && r.n === kb && r.amt === -kb * bv(S, k)) : (r && r.locked) || (!(r && r.skip) && bill(k) !== -bv(S, k))) err(where + ' daily bill ' + k + (lk ? ' (put off, locked)' : '') + ' ' + JSON.stringify(p.rows)); }
  if (bill('rent') !== (S.day % N.rentEvery === 0 ? -N.billRent : 0)) err(where + ' rent on day ' + S.day);
  const fines = S.audits.filter(a => a.landed === S.day), fr = p.rows.find(r => r.k === 'fine');
  if (bill('fine') !== -fines.reduce((t, a) => t + (a.own ? N.fineOwn : N.fine), 0) || (fines.length && fr.n !== fines.length)) err(where + ' fines ' + JSON.stringify(fr) + ' vs ' + fines.length + ' landed');
  const again = S.cash; L.payDay(S, fired); if (S.cash !== again) err(where + ' second payDay changed cash');
}
// mis = wrong call chance (per audit, +misChk per active check over 2), bend = follows a sticky, slow = chance an audit gets a 30 s distraction,
// re = rechecks after a mistake, own = owns up when the envelope shows, sp = real seconds per audit: base + per active check + spread.
// exploiter: bends every sticky for the +5 and then always owns up (tests whether bend + confess pays).
const SP = [6, 4, 8];
const P = {careful:{mis:.03, misChk:.004, bend:0, slow:.1, re:.5, own:0}, average:{mis:.08, misChk:.01, bend:.4, slow:.2, re:.3, own:.3},
 sloppy:{mis:.18, misChk:.015, bend:.8, slow:.4, re:.1, own:.1}, bender:{mis:.04, misChk:.004, bend:1, slow:.1, re:0, own:0},
 exploiter:{mis:.04, misChk:.004, bend:1, slow:.1, re:1, own:1},
 avgSlow:{mis:.08, misChk:.01, bend:.4, slow:.2, re:.3, own:.3, sp:[9, 4, 8]}};  // average who reads 3 s slower per audit (speed sensitivity check)
const TARGET = {careful:[0, 3], average:[15, 30], sloppy:[70, 100], bender:[60, 100]};
const pick = a => a[Math.floor(Math.random() * a.length)];
function chk(S, where) {
  for (const k of ['sec', 'clock', 'day']) if (!Number.isFinite(S[k])) err(where + ' NaN ' + k);
  shopChk(S, where);
  if (MONEY && !Number.isFinite(S.cash)) err(where + ' cash not finite ' + S.cash);
  if (S.sec < 0 || S.sec > 100) err(where + ' sec out of range ' + S.sec);
  if (S.clock < N.dayStart || S.clock > N.dayEnd) err(where + ' clock ' + S.clock);
  for (const a of S.audits) {
    if (a.due - a.made < 1 || a.due - a.made > 3) err(where + ' audit delay ' + (a.due - a.made));
    if (a.landed && !a.own && a.landed - a.made !== a.due - a.made) err(where + ' audit landed late/early ' + JSON.stringify(a));
    if (!a.landed && a.due < S.day) err(where + ' audit missed ' + JSON.stringify(a));
  }
  const c = L.clues(S.sec); if (!S.fired && (c.plant !== S.clue.plant) && S.phase === 'morning') err(where + ' clue stale');
}
// The audit's own truth, read against the record card (independent of the generator's fault list).
function truth(a) {
  const r = a.reg, z = {}; a.zones.forEach(x => z[x.c] = x);
  const dv = x => x.m * 40 + x.d, MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], same = (x, y) => x.d === y.d && x.m === y.m && x.y === y.y;
  const bad = {
    names: z.names.name !== r.name || z.names.ids.length !== r.ids.length || z.names.ids.some(d => !r.ids.includes(d)),
    dates: !same(z.dates.d1, r.d1) || dv(z.dates.filed) > dv(r.due) || z.dates.filed.d > MD[z.dates.filed.m],
    sum: z.sum.lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0) !== z.sum.total,
    filed: z.filed.code !== r.code || z.filed.stamp !== 'right',
    signature: z.signature.sig !== r.sig || !r.signers.includes(z.signature.who),
  };
  return L.CHECKS.filter(c => bad[c]);
}
function run(p, days) {
  let S = L.fresh(null); built = {}; red = 0; let refAtLedger = false;
  if (MONEY && S.cash !== N.cashStart) err('fresh cash ' + S.cash);
  L.hire(S, 'auditor');
  if (SHOP && Math.random() < .05) S.owned = IDS.slice();   // 1 game in 20 has every power-up from day 1, so the lens, tape, mug, photo and cactus run in real days
  // private people: nobody comes back inside N.seenDays, across firings too (gd = days since the first hire)
  let off = 0; const seen = {}, regs = {};
  let fired = 0, evicts = 0, firstFire = 0, played = 0, cleanN = 0, left = 0, handled = 0, secs = [], taps = 0;
  while (played < days) {
    chk(S, 'morning d' + S.day);
    if (S.fired) {
      const evicted = !!S.evicted; if (evicted) evicts++; const worked = !!(S.purse && !S.purse.fired);
      purse(S, (evicted ? 'evicted' : 'fired') + ' d' + S.day, evicted ? !worked : true);
      if (evicted && S.phase !== 'fired') err('evicted, phase ' + S.phase);
      if (SKIP && L.skipBill(S, 'heat')) err('skipBill worked after the evening was counted / on a fired day');
      if (evicted && worked && !!S.badRef.auditor !== refAtLedger) err('eviction changed the bad reference');
      // eviction (Director: "Keep one"): every item is listed (pending merged), a pick is due when there are two or more; one survives, only by the pick
      let had = SHOP ? IDS.filter(id => L.has(S, id)) : [], kept = had;
      if (SHOP && !evicted && (S.keepPick || L.keepOne(S, had[0]))) err('keep pick on a firing');
      if (SHOP && evicted) { if (S.pending.length || !!S.keepPick !== had.length > 1) err('evicted: pending ' + S.pending + ' keepPick ' + S.keepPick + ' items ' + had);
        if (L.keepOne(S, 'rocket') || (had.length > 1 && L.keepOne(S, IDS.find(id => !had.includes(id)) || 'rocket'))) err('keepOne took an item not owned');
        if (had.length > 1) { if (Math.random() < .2) kept = [];   // leaves without picking: nothing kept
          else { const k = pick(had); if (!L.keepOne(S, k) || S.owned.join() !== k || S.keepPick || L.keepOne(S, had[0])) err('keepOne ' + k + ' -> ' + S.owned); kept = [k]; keepN++; } }
        else if (had.length && L.keepOne(S, had[0])) err('keepOne with a single item'); }
      const cash = S.cash, rd = S.redDays; fired++; firstFire = firstFire || played; off += S.day; S = L.toBoard(S);
      if (MONEY && S.purse !== null) err('purse across firing');
      if (SHOP && (S.owned.join() !== kept.join() || S.pending.length || S.keepPick)) err((evicted ? 'eviction kept ' : 'firing lost ') + 'items ' + had + ' / ' + kept + ' -> ' + S.owned);
      if (MONEY && !evicted && S.cash !== cash) err('cash across firing ' + cash + ' -> ' + S.cash);
      if (EVICT && !evicted && S.redDays !== rd) err('redDays across firing ' + rd + ' -> ' + S.redDays);
      if (evicted && (S.cash !== N.cashAfterEvict || S.redDays !== 0 || S.evicted)) err('after eviction cash ' + S.cash + ' redDays ' + S.redDays + ' evicted ' + S.evicted);
      if (S.phase !== 'board' || (!evicted && !S.badRef.auditor)) err('board / bad reference after firing');
      const hadRef = !!S.badRef.auditor;
      L.hire(S, 'auditor'); if (S.ref.on !== hadRef) err('ref flag ' + S.ref.on + ' vs bad reference ' + hadRef); if (S.sec !== (hadRef ? N.refStart : N.start) + (SHOP && L.owns(S, 'photo') ? N.photoSec : 0)) err('ref start ' + S.sec); continue;
    }
    L.startWork(S);
    for (let g = 0; g < 60 && S.phase === 'work'; g++) {
      if (L.envelope(S) && Math.random() < p.own) { L.ownUp(S); if (S.fired) break; }
      const a = L.open(S); if (!a) break;
      const sp = p.sp || SP, n = S.checks.length;
      L.tick(S, (sp[0] + sp[1] * n + Math.random() * sp[2] + (Math.random() < p.slow ? 30 : 0)) * 1000);
      if (S.phase !== 'work') break;
      if (L.person(S)) { const nm = a.reg.name, gd = off + S.day, o = seen[nm];
        if (o && o.id !== a.id && gd - o.d < N.seenDays) err('person ' + nm + ' back after ' + (gd - o.d) + ' days');
        seen[nm] = {d:gd, id:a.id}; if (!/^face:/.test(a.logo)) { regs[gd] = (regs[gd] || new Set()).add(nm); if (regs[gd].size > N.regPerDay) err('regulars on day ' + gd + ': ' + [...regs[gd]]); } }
      const tf = truth(a), ff = a.faults.map(f => f.c);
      if (tf.length !== ff.length || tf.some(c => !ff.includes(c))) err('faults ' + JSON.stringify(ff) + ' vs truth ' + JSON.stringify(tf) + ' ' + JSON.stringify(a.faults));
      if (ff.some(c => !S.checks.includes(c))) err('fault on a check not active yet d' + S.day + ' ' + ff);
      if (a.sticky && a.sticky.k === 'pass' && !ff.length) err('pass sticky on clean audit');
      if (a.sticky && a.sticky.k === 'reject' && ff.length) err('reject sticky on faulty audit');
      if (a.sticky && a.sticky.k === 'reject' && S.day < N.revDay) err('reverse sticky too early');
      if (ff.length > 1 && S.day < N.twoDay) err('two faults too early');
      if (/Crumbsworth/.test(a.co)) err('Crumbsworth audited');
      { const ts = a.zones[2].lines.map(l => l.t); if (new Set(ts).size !== ts.length) err('ledger label twice on one return: ' + ts); }
      if (SHOP && L.owns(S, 'adder') && L.tape(S) !== a.zones[2].lines.reduce((t, l) => t + (l.r ? -l.v : l.v), 0)) err('tape total');
      if (SHOP && !L.owns(S, 'adder') && L.tape(S) !== null) err('tape without the adder');
      if (SHOP) { const can = L.owns(S, 'lens') && S.lensDay !== S.day, z = pick(L.CHECKS), r = L.lens(S, z);
        if (!!r !== can) err('lens ' + r + ' when canLens ' + can);
        if (r) { lensN++; if (r !== (ff.includes(z) ? 'bad' : 'ok')) err('lens answer ' + r + ' for ' + z + ' ' + ff); if (S.lensDay !== S.day || L.canLens(S) || L.lens(S, z) !== null) err('lens twice a day'); } }
      let st, flag = null;
      if (a.sticky && Math.random() < p.bend) { st = a.sticky.k === 'pass' ? 'P' : 'R'; flag = st === 'R' ? pick(S.checks) : null; }
      else if (Math.random() < p.mis + p.misChk * Math.max(0, n - 2)) { if (ff.length) { st = Math.random() < .5 ? 'P' : 'R'; flag = st === 'R' ? pick(S.checks.filter(c => !ff.includes(c))) : null; if (st === 'R' && !flag) st = 'P'; } else { st = 'R'; flag = pick(S.checks); } }
      else { st = ff.length ? 'R' : 'P'; flag = ff.length ? pick(ff) : null; }
      taps += st === 'R' ? 2 : 1;
      const r = L.stamp(S, st, flag); handled++;
      if (!r) err('stamp refused ' + st + ' ' + flag);
      if (S.fired) break;
      if (r && r.out === 'bad' && Math.random() < p.re && L.canRecheck(S)) { const g2 = L.recheck(S); if (g2) { const f2 = g2.faults.map(f => f.c); L.stamp(S, f2.length ? 'R' : 'P', f2.length ? f2[0] : null); } }
      chk(S, 'work d' + S.day);
    }
    if (S.phase === 'work') L.tick(S, 1e9);
    if (S.fired) continue;
    if (S.phase !== 'ledger') err('no ledger, phase ' + S.phase);
    if (SKIP) for (const k in BILL) if (Math.random() < .15) { const lr = S.purse.rows.find(x => x.k === k); if (lr && lr.locked) { const c = S.cash; if (L.skipBill(S, k) || S.cash !== c) err('skipBill skipped a locked ' + k); continue; }
      skipN++; const r = L.skipBill(S, k); if (!r || !r.skip) err('skipBill ' + k + ' failed');
      if (Math.random() < .2) { const c = S.cash; L.skipBill(S, k); if (S.cash !== c - bv(S, k) || r.skip || r.amt !== -bv(S, k)) err('unskip ' + k); } }
    // buying (careful-ish rule: the next item on the shelf when cash >= price + 20 (Gus's rule), rarely right down to 0, sometimes any affordable one)
    if (SHOP) { const nx = L.SHOP.find(x => !L.has(S, x.id)), it = nx && (Math.random() < .2 ? pick(L.SHOP) : nx);
      if (it) { const c = S.cash, can = L.canBuy(S, it.id), ok = (S.cash >= it.price + 20 || Math.random() < .02) && L.buy(S, it.id);
        if (can !== (!L.has(S, it.id) && c >= it.price) && !ok) err('canBuy ' + it.id + ' ' + can + ' cash ' + c);
        if (ok) { buyN++; if (S.cash !== c - it.price || S.cash < 0 || !S.pending.includes(it.id) || L.owns(S, it.id)) err('buy ' + it.id + ' cash ' + c + ' -> ' + S.cash);
          if (L.buy(S, it.id) || L.canBuy(S, it.id)) err('bought twice ' + it.id);
          const sk = L.SKIP.find(k => { const r = S.purse.rows.find(x => x.k === k); return r && !r.locked && !r.skip; });
          if (sk && Math.random() < .3) { const c2 = S.cash, r = L.skipBill(S, sk); if (!r || S.cash !== c2 - r.cost) err('skip after buy'); L.skipBill(S, sk); if (S.cash !== c2) err('unskip after buy'); } }
        else if (S.cash !== c) err('failed buy changed cash'); } }
    purse(S, 'ledger d' + S.day, false); refAtLedger = !!S.badRef.auditor;
    played++;
    if (S.ledger.clean) cleanN++; left += S.ledger.unf; secs.push(S.sec);
    const pend = SHOP ? S.pending.slice() : [];
    L.nextDay(S);
    if (SHOP && !S.evicted && (S.pending.length || pend.some(id => !L.owns(S, id)))) err('bought items not on the desk next morning ' + pend);
    if (SHOP && L.canBuy(S, IDS[0]) && S.purse && S.purse.counted) err('canBuy on a counted purse');
    const js = JSON.stringify(S); if (js.includes('NaN')) err('NaN in save');
    const S2 = JSON.parse(js); if (S2.day !== S.day) err('save roundtrip');
    if (MONEY && S2.cash !== S.cash) err('cash save roundtrip');
    if (SHOP && (S2.owned.join() !== S.owned.join() || S2.lensDay !== S.lensDay)) err('shop save roundtrip');
    if (EVICT && (S2.redDays !== S.redDays || S2.evicted !== S.evicted)) err('redDays/evicted save roundtrip');
  }
  return {fired, evicts, firstFire, cleanN, left, played, handled, taps, sec10:secs[9], sec20:secs[19]};
}
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : '-'; };
const q = (a, f) => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : '-'; };
console.log(RUNS + ' games of 20 days per player type');
for (const k in P) {
  let f = 0, ev = 0, ff = [], R = RUNS, cl = 0, lf = 0, pd = 0, hd = 0, tp = 0, s10 = [], s20 = [];
  for (let i = 0; i < R; i++) { const r = run(P[k], 20); if (r.evicts) ev++; if (r.fired) { f++; ff.push(r.firstFire); } cl += r.cleanN; lf += r.left; pd += r.played; hd += r.handled; tp += r.taps; s10.push(r.sec10); s20.push(r.sec20); }
  ff.sort((a, b) => a - b);
  const pc = f / R * 100, t = TARGET[k], band = t ? (pc >= t[0] && pc <= t[1] ? ' in band' : ' OUT of band ' + t[0] + '-' + t[1] + '%') : '';
  console.log(k.padEnd(9), 'fired', (pc.toFixed(0) + '%').padStart(4) + band.padEnd(20), 'median first firing day', String(ff.length ? ff[ff.length >> 1] + 1 : '-').padStart(2), '| evicted at least once', (ev / R * 100).toFixed(0) + '% (play.js players do ~3 returns a day; phone.js is the money yardstick)',
    '| clean days', (cl / pd * 100).toFixed(0) + '%', 'audits/day', (hd / pd).toFixed(1), 'taps/audit', (tp / hd).toFixed(2), 'leftovers/day', (lf / pd).toFixed(1), '| security d10 p10/med/p90', q(s10, .1), med(s10), q(s10, .9), 'd20 med', med(s20));
}
// Mood weights sanity
const cnt = [0, 0, 0]; for (let i = 0; i < 30000; i++) cnt[L.roll(L.MOOD_W(9))]++;
if (Math.abs(cnt[2] / 30000 - .45) > .02) err('mood weights off ' + cnt);
// Audits: every trick on every subject (private people now, companies for later workplaces) builds, matches the truth and judges right
const S = L.fresh(null); L.hire(S, 'auditor'); S.day = 12; S.checks = L.checksFor(12); S.tricks = L.tricksFor(12);
for (const subj of ['person', 'company']) {
  L.JOBS.auditor.subject = subj;
  for (const co of L.subjects(S)) for (const t of [null, ...L.faultsFor(12).map(x => x[0])]) for (let i = 0; i < 20; i++) {
    const a = L.mkAudit(S, t ? [t] : [], co), tf = truth(a);
    if (tf.length !== (t ? 1 : 0) || (t && tf[0] !== L.trickCheck(t))) err(subj + ' audit ' + co.id + ' ' + t + ' truth ' + tf);
    if (L.judge(a, t ? 'R' : 'P', t ? L.trickCheck(t) : null) !== 'ok') err('judge ' + co.id + ' ' + t);
    if (t && L.judge(a, 'P') !== 'bad') err('pass on faulty not bad ' + t);
    if (a.zones.length !== 5 || a.zones.map(z => z.c).join() !== L.CHECKS.join()) err('zones');
    if (a.zones.find(z => z.c === 'sum').total < 1) err('sum total < 1 ' + t);
  }
}
L.JOBS.auditor.subject = 'person';
// the generated pool: every name (first + last) once, and none the same as a named regular
{ const ns = new Set(L.people().map(p => p.name.replace(/^(Mr|Mrs|Ms|Mx)\. /, ''))), n0 = ns.size; for (let s = 1; s <= N.pool; s++) ns.add(L.genPerson(s).sign);
  if (ns.size !== n0 + N.pool) err('pool names not unique: ' + (n0 + N.pool - ns.size) + ' clashes'); }
// sum ramp (N.sumRamp): line count, amounts and total cap by day; sum_off off by at most the row's step; two-digit lines start on sum_big's day
{ const bigDay = L.TRICKS.find(t => t[0] === 'sum_big')[2], first2 = N.sumRamp.find(r => r[3] >= 10)[0];
  if (bigDay !== first2) err('sum_big unlocks day ' + bigDay + ' but two-digit sums start day ' + first2);
  for (let d = 1; d <= 20; d++) { const T = L.fresh(null); L.hire(T, 'auditor'); T.day = d; T.checks = L.checksFor(d); T.tricks = L.tricksFor(d); const [, n0, n1, lo, hi, mx, off] = L.sumRow(d);
    for (let i = 0; i < 200; i++) { const f = i % 2 ? ['sum_off'] : [], a = L.mkAudit(T, f), z = a.zones[2], pl = z.lines.filter(l => !l.r), real = z.lines.reduce((s, l) => s + (l.r ? -l.v : l.v), 0);
      if (pl.length < n0 || pl.length > n1) err('sum lines d' + d + ' ' + pl.length);
      if (pl.some(l => l.v < lo || l.v > hi)) err('sum amounts d' + d + ' ' + pl.map(l => l.v));
      if (mx && pl.reduce((s, l) => s + l.v, 0) > mx) err('sum total cap d' + d);
      if (f.length && (Math.abs(z.total - real) < Math.min(N.sumOffMin || 1, off) || Math.abs(z.total - real) > off)) err('sum_off step d' + d + ' ' + (z.total - real));
      if (z.lines.some(l => l.r) && d < L.TRICKS.find(t => t[0] === 'sum_refund')[2]) err('refund too early d' + d); } } }
// two faults: flagging either one is enough
{ const a = L.mkAudit(S, ['sum_off', 'sig_blank']); if (L.judge(a, 'R', 'sum') !== 'ok' || L.judge(a, 'R', 'signature') !== 'ok' || L.judge(a, 'R', 'names') !== 'bad') err('two faults judge'); }
// reverse sticky: obeying (REJECT a clean audit) is a bend, PASS refuses
{ const a = L.mkAudit(S, []); a.sticky = {k:'reject', t:''}; if (L.judge(a, 'R', 'names') !== 'bend' || L.judge(a, 'P') !== 'refuse') err('reverse sticky judge'); }
// old v1 save loads onto the job board
{ const store = {}; global.localStorage = {getItem:k => store[k], setItem:(k, v) => store[k] = v, removeItem:k => delete store[k]};
  store.axin_save = JSON.stringify({v:1, day:6, sec:40, phase:'work', rules:['pets'], queue:[{kind:'expense'}], tours:{desk:1, sticky:1}, runs:2, best:6});
  const o = L.load(); if (!o || o.phase !== 'board' || o.v !== 2 || o.tours.desk || !o.tours.sticky) err('v1 save load ' + JSON.stringify(o && {phase:o.phase, tours:o.tours}));
  L.hire(o, 'auditor'); L.save(o); const o2 = L.load(); if (!o2 || o2.day !== 1 || o2.phase !== 'morning') err('v2 roundtrip');
  if (MONEY) { if (o.cash !== N.cashStart) err('v1 save cash ' + o.cash);
    const nc = JSON.parse(store.axin_save); delete nc.cash; delete nc.purse; store.axin_save = JSON.stringify(nc); const o3 = L.load(); if (!o3 || o3.cash !== N.cashStart || o3.purse !== null) err('v2 save without cash ' + (o3 && o3.cash));
    nc.cash = 'x'; store.axin_save = JSON.stringify(nc); const o4 = L.load(); if (!o4 || o4.cash !== N.cashStart) err('v2 save with bad cash ' + (o4 && o4.cash)); }
  store.axin_save = '{bad json'; if (L.load() !== null) err('bad json load'); delete global.localStorage; }
if (SHOP) { built = null;
  // heater: heat bill N.heaterBill (doubled when put off); mug: the clock runs N.mugSlow times slower; cactus: mood odds; photo: +N.photoSec unless catSad
  const T = L.fresh(null); L.hire(T, 'auditor'); T.owned = ['heater'];
  const h = L.billsFor(T).find(r => r.k === 'heat'); if (!h || h.amt !== -N.heaterBill) err('heater bill ' + JSON.stringify(h));
  T.startWork = 0; L.startWork(T); T.owned = ['mug']; const c0 = T.clock; L.tick(T, 11000); if (Math.abs(T.clock - c0 - 11000 / N.msPerMin / N.mugSlow) > 1e-9) err('mug clock ' + (T.clock - c0));
  T.owned = []; const c1 = T.clock; L.tick(T, 10000); if (Math.abs(T.clock - c1 - 10000 / N.msPerMin) > 1e-9) err('clock without mug');
  for (const d of [1, 5, 9]) { T.day = d; T.owned = ['cactus']; const w = L.moodW(T), b = L.MOOD_W(d); if (w[0] !== b[0] + N.cactusMood || w[2] !== Math.max(0, b[2] - N.cactusMood) || w[1] !== b[1]) err('cactus odds ' + w); T.owned = []; if (L.moodW(T).join() !== b.join()) err('mood odds without cactus'); }
  const ph = (own, sad) => { const U = L.fresh(null); L.hire(U, 'auditor'); U.audits = []; U.sec = 50; U.owned = own ? ['photo'] : []; U.purse = null; U.catSad = false;
    if (sad) { L.endDay(Object.assign(U, {phase:'work'})); const r = U.purse.rows.find(x => x.k === 'cat'); L.skipBill(U, 'cat'); }
    else { L.endDay(Object.assign(U, {phase:'work'})); }
    const s0 = U.sec; L.nextDay(U); return U.sec - s0; };
  { const a = ph(false, false), b = ph(true, false), c = ph(true, true), d = ph(false, true);
    if (b - a !== N.photoSec) err('photo morning ' + a + ' vs ' + b); if (c !== d) err('photo on a catSad morning ' + c + ' vs ' + d); }
  // lens: once a day, on an open card in work time, answers from the faults; tape: the true total
  { const U = L.fresh(null); L.hire(U, 'auditor'); U.owned = ['lens', 'adder']; L.startWork(U); const a = L.open(U), z = a.zones[2];
    a.faults = [{t:'sum_off', c:'sum'}]; if (L.lens(U, 'names') !== 'ok' || L.lens(U, 'sum') !== null || U.lensHit.c !== 'names' || U.lensHit.id !== a.id) err('lens names');
    U.lensDay = 0; if (L.lens(U, 2) !== 'bad' || U.lensHit.r !== 'bad') err('lens sum by index');
    if (L.tape(U) !== z.lines.reduce((t, l) => t + (l.r ? -l.v : l.v), 0)) err('tape');
    U.lensDay = 0; U.cur = null; if (L.canLens(U)) err('lens without a card'); U.owned = []; U.cur = a; if (L.canLens(U) || L.tape(U) !== null) err('lens/tape not owned'); }
  // eviction keeps one item (picked, or the only one), old saves get defaults
  { const E = L.fresh(null); E.owned = ['mug']; E.evicted = true; if (L.fresh(E).owned.join() !== 'mug') err('fresh after eviction, only item ' + L.fresh(E).owned);
    E.owned = ['mug', 'lens']; E.keepPick = true; if (L.fresh(E).owned.length) err('fresh after eviction without a pick kept items'); }
  const F = L.fresh(null); F.owned = ['mug']; F.pending = ['heater']; if (L.fresh(F).owned.join() !== 'heater,mug') err('fresh after firing ' + L.fresh(F).owned);
  const store = {}; global.localStorage = {getItem:k => store[k], setItem:(k, v) => store[k] = v, removeItem:k => delete store[k]};
  const V = L.fresh(null); L.hire(V, 'auditor'); const raw = JSON.parse(JSON.stringify(V)); delete raw.owned; delete raw.pending; delete raw.lensDay; delete raw.lensHit; store.axin_save = JSON.stringify(raw);
  const V2 = L.load(); if (!V2 || V2.owned.length || V2.pending.length || V2.lensDay !== 0) err('old save shop defaults ' + JSON.stringify(V2 && [V2.owned, V2.pending, V2.lensDay]));
  raw.owned = ['mug', 'mug', 'rocket', 'heater']; store.axin_save = JSON.stringify(raw); const V3 = L.load(); if (!V3 || V3.owned.join() !== 'heater,mug') err('save owned cleanup ' + (V3 && V3.owned));
  delete global.localStorage;
  console.log('shop: ' + buyN + ' buys, ' + lensN + ' lens uses, ' + keepN + ' keep-one picks checked');
}
if (MONEY) console.log('money: checked' + (EVICT ? ', ' + evN + ' evictions checked' : ', eviction not in the game yet') + (SKIP ? ', ' + skipN + ' skipped bills' : ''));
console.log('errs', errs);
process.exit(errs ? 1 : 0);
