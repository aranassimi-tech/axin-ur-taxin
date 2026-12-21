// Axin' ur Taxin' rules: the tuning numbers (N), tables, words fallback and small helpers. Theo (Programmer). No DOM here.
// Rework (docs/rework-spec.md): you apply on a job board; the auditor checks companies' annual audits.
(function (G) {
const AX = G.AX = G.AX || {};
// Tuning. Keep in sync with tools/sim/numbers.js (N) and docs/rework-spec.md section 6.
// Build 7 numbers kept: start..ownUp (except unfinishedCap -9 -> -7 and dayBonus 4 -> 5: fewer, longer tasks earn fewer +2s), slowStep, recheckCost, day times, badP, refClean, refillAt, refillN.
// NEW for the rework (Dex to tune): par + parPer per active check, startAudits + day (max maxAudits),
// twoP (share of faulty audits with two faults from twoDay), revP (share of stickies asking to REJECT a clean audit from revDay),
// newTrickW (weight of a trick on the day it unlocks).
// Dex (phone.js, 21 Dec 2026, pending the Director): mistake -6 -> -12, twoP .2 -> .3.
// Director, 21 Dec 2026: a 2-minute day (msPerMin 500 -> 250, clock still 9:00-17:00); par 30 -> 60, parPer 8 -> 16, slowStep 20 -> 40
// keep the same real seconds per audit (15 s + 4 s per check, slow every 10 s); recheckCost stays 40 (the same share of the day, now 10 s).
// sumRamp: easy sums first (2 lines of 1-5), 3 one-digit lines from day 3, two-digit from day 5 (sum_big), up to 4 lines from day 7.
// Private taxpayers (js/game/people.js): nobody comes back inside seenDays; a generated pool of `pool` people; a named regular with chance regP per return, at most regPerDay a day.
const N = {start:70, max:100, refStart:45, refBack:9, clean:2, mistake:-12, slowPer:-1, slowCap:-3, unfinished:-2, unfinishedCap:-7,
 dayBonus:5, refuse:{happy:0, normal:-2, grim:-4}, bendNow:5, audit:-18, happyAuditMult:1, ownUp:-9,
 par:60, parPer:16, slowStep:40, recheckCost:40, dayStart:540, dayEnd:1020, msPerMin:250, badP:.45, startAudits:3, maxAudits:10, refClean:3,
 refillAt:3, refillN:3, twoP:.3, twoDay:10, revP:.3, revDay:6, newTrickW:2,
 // build 24: a wrong total is off by at least sumOffMin (capped by the ramp's off column); sum_off is sumW times as likely as other faults;
 // the boss signs smile at signSmile share right or more, neutral at signOk or more, else scowl.
 sumOffMin:3, sumW:1.5, signSmile:.9, signOk:.6,
 seenDays:10, pool:400, regP:.1, regPerDay:1,
 // Pay and bills (docs/game-design.md, Gus): the purse starts at cashStart; pay = wage + payPer a good return + payClean a clean day - payDock a mistake (floored at 0);
 // fine (fineOwn if owned up) per letter that landed today; bills every evening (heat, food, cat food can be skipped), rent every rentEvery days (Director: daily).
 // Evicted (game over) after redMax evenings in a row ending below 0.
 cashStart:20, wage:10, payPer:2, payDock:5, payClean:6, fine:6, fineOwn:3, billFood:5, billCat:2, billHeat:3, billRent:10, rentEvery:1, redMax:3,
 // Director (build 22): the job after an eviction starts with cashAfterEvict coins (a new game: cashStart); fired on a third red evening = plain firing, the streak carries on.
 cashAfterEvict:0,
 // Skip costs (Gus): a bill skipped yesterday comes back skipBack times, locked; skipped heat = cold (par x coldPar), food = hungry, cat food = catSad (security the next morning).
 skipBack:2, coldPar:.85, hungrySec:-3, catSadSec:-1,
 // Shop (Gus, "Shop and desk power-ups"): prices; heater = heat bill heaterBill; mug = work clock mugSlow times slower; photo = +photoSec security each morning (not after catSad);
 // cactus = boss mood odds happy +cactusMood, grim -cactusMood; lens and adder have no numbers (once a day / always).
 shop:{heater:15, mug:25, photo:30, cactus:40, lens:50, adder:60}, heaterBill:1, mugSlow:1.1, photoSec:1, cactusMood:5,
 // sum ramp, the row for the latest day <= today: [from day, lines min, lines max, amount min, amount max, total max (0 = none), sum_off by up to]
 sumRamp:[[1, 2, 2, 1, 5, 10, 5], [3, 3, 3, 1, 9, 19, 5], [5, 3, 3, 10, 40, 0, 3], [6, 3, 3, 10, 60, 0, 3], [7, 3, 4, 10, 99, 0, 3], [9, 4, 4, 10, 99, 0, 3]]};
const MOODS = ['happy', 'normal', 'grim'];
const MOOD_W = d => d <= 3 ? [20, 70, 10] : d <= 7 ? [15, 55, 30] : [10, 45, 45];
const NOTES = {happy:0, normal:1, grim:2}, EARLY_NOTES = 1, EARLY_DAYS = 3;
const PLANT = [[70, 'perky'], [50, 'droopy'], [30, 'limp'], [-1e9, 'crispy']];
const LAMP = [[55, 'steady'], [40, 'wobble'], [20, 'flicker'], [-1e9, 'dim']];
// The auditor's five checks (zone order on the sheet) and the day each unlocks.
const CHECKS = ['names', 'dates', 'sum', 'filed', 'signature'];
const UNLOCK = {names:1, sum:1, signature:2, dates:3, filed:4};
// [trick, check, day, modifier]: a modifier changes how audits look but is not a fault of its own.
const TRICKS = [['name_letter', 'names', 1], ['sum_off', 'sum', 1], ['sig_blank', 'signature', 2], ['date_yearend', 'dates', 3], ['file_code', 'filed', 4],
 ['sum_big', 'sum', 5, 1], ['date_late', 'dates', 5], ['sig_other', 'signature', 6], ['name_plc', 'names', 6], ['sig_nondir', 'signature', 7], ['file_nostamp', 'filed', 7],
 ['date_impossible', 'dates', 8], ['sum_refund', 'sum', 8], ['name_extra', 'names', 9], ['file_wrongreg', 'filed', 9], ['two_faults', null, 10, 1]];
// A job = {id, prof, open, checks, subject}. subject: 'person' (private tax returns) or 'company' (annual audits).
// Only the auditor is built (Axin' ur Taxin': private people's returns); the others are padlocked ads on the board.
const JOBS = {auditor:{id:'auditor', prof:'auditor', open:true, checks:CHECKS, subject:'person'}, stock:{id:'stock', prof:'stock', open:false}, expenses:{id:'expenses', prof:'expenses', open:false}, customs:{id:'customs', prof:'customs', open:false}};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SZ = {sole:'S', partnership:'M', limited:'L'}, CAT = {employed:'E', self:'S', retired:'R'};

const FB = {taxpayers:[{id:'tuck', name:'Mr. Fennimore Tuck', face:'tuck', cat:'retired'}, {id:'gord', name:'Gordy McNab', face:'7', cat:'self'}, {id:'juno', name:'Juno Patel', face:'6', cat:'employed'}],
 items:{ok:['Printer ink', 'Ladder', 'Desk chair'], pets:['Pigeon (dependent)'], snacks:['Crisps'], car:['Car: spare'], morale:['Morale buns']},
 returnForms:{employed:'TR-E', self:'TR-S', retired:'TR-R'}, offices:{right:'Mudford Tax Office', wrong:'Upper Mudford Tax Office'}, checksPerson:null, tricksPerson:{},
 companies:[{id:'tuck', name:'F. Tuck Tweed Repairs', directors:['Fennimore Tuck'], size:'sole'}, {id:'bloom', name:'Bloom & Bright', directors:['Margery Bloom', 'Ada Bright'], size:'partnership'}, {id:'tinker', name:'Tinkerbell Clocks Ltd', directors:['Ivor Tinkerbell'], size:'limited'}],
 strangers:['Barry Notonit'], ledger:{plain:['Printer ink', 'Shop rent', 'Ladder, one'], funny:['Morale buns'], refunds:['Refund: wrong ladder']},
 checks:{}, tricks:{}, forms:{sole:'AA-S', partnership:'AA-M', limited:'AA-L'}, registries:{right:'Mudford Registry', wrong:'Upper Mudford Registry'},
 jobs:[{id:'auditor', title:'Auditor', firm:"Axin' ur Taxin'", blurb:''}], hired:'HIRED', stickies:{pass:['Pass this? P-H.'], reject:['Reject this? P-H.']},
 letters:{passed:['Re {company}: {check}.'], rejected:['Re {company}: it was fine.']}, ownUp:['Noted.'], tours:[],
 refs:{auditor:{start:'Enthusiastic. About lunch.', clean:['Enthusiastic. About lunch.', 'Enthusiastic. About lunch.', 'Adequate. Still lunch.']}}, refRead:['"{ref}"'],
 evicted:['Keys on the hook, please.'], daysheet:{smile:['Off you pop.'], neutral:['Goodnight.'], scowl:['Go.'], red:['Mind the pennies.']}, greet:{happy:['Morning!'], normal:['Morning.'], grim:['Audits.']}, biscuits:['Biscuit?'],
 ui:{pass:'PASS', reject:'REJECT', apply:'Apply', yearEnd:'Year end', filed:'Filed', due:'Due', received:'RECEIVED', total:'Total', directors:'Directors', form:'Form', sizes:{sole:'S', partnership:'M', limited:'L'}, days:['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}};
CHECKS.forEach(c => FB.checks[c] = {title:c, line:c});
TRICKS.forEach(t => FB.tricks[t[0]] = {check:t[1], line:t[0]});
const C = () => { const c = AX.CONTENT || {}; const o = {}; for (const k in FB) o[k] = c[k] || FB[k]; return o; };

const L = AX.G = {N, MOODS, MOOD_W, NOTES, PLANT, LAMP, CHECKS, UNLOCK, TRICKS, JOBS, MON, SZ, CAT, C};
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const rint = (a, b) => a + rnd(b - a + 1);
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
L.roll = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
L.stage = (t, s) => t.find(x => s >= x[0])[1];
L.clues = s => ({plant:L.stage(PLANT, s), lamp:L.stage(LAMP, s)});
L.fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
L.checksFor = d => CHECKS.filter(c => UNLOCK[c] <= d);
L.tricksFor = d => TRICKS.filter(t => t[2] <= d).map(t => t[0]);
L.faultsFor = d => TRICKS.filter(t => t[2] <= d && !t[3]);
L.trickCheck = id => (TRICKS.find(t => t[0] == id) || [])[1];
L.sumRow = d => { const r = N.sumRamp.filter(x => x[0] <= d); return r[r.length - 1] || N.sumRamp[0]; };
L.par = S => (N.par + N.parPer * (S.checks || []).length) * (S.cold ? N.coldPar : 1);
L.dstr = x => x.d + ' ' + MON[x.m] + (x.y ? ' ' + x.y : '');
L.job = S => JOBS[S.job] || JOBS.auditor;
L.person = S => L.job(S).subject == 'person';
// Words that depend on who is audited: check and trick lines for private people override the company ones.
L.checkText = (S, id) => { const c = C(); return (L.person(S) && c.checksPerson && c.checksPerson[id]) || c.checks[id] || {title:id, line:id}; };
L.trickText = (S, id) => { const c = C(); return (L.person(S) && c.tricksPerson && c.tricksPerson[id]) || c.tricks[id] || {line:id}; };
Object.assign(L, {MDAYS, FB, EARLY_NOTES, EARLY_DAYS, rnd, pick, rint, shuf});
})(typeof window != 'undefined' ? window : globalThis);
