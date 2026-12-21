# Axin' ur Taxin' – Gameplay rework spec (Gus, 20 Dec 2026)

Source: the Creative Director's order of 20 Dec 2026 (final). The player applies for a job in a profession. Each workplace has one fixed task. The first job is **auditor**: check a company's annual audit for five things, then pass or reject it. Choices the order leaves open are listed under Questions at the end. Until the Director answers, this spec is built on the recommended option, marked **(rec)**. Build 7's systems stay unless a line below cuts them.

## 1. Core loop: one annual audit

The audit is one sheet that slides up over the lower part of the desk. A **registry card** (the company's official record) is clipped to its top. Each check compares a zone on the sheet with the card. Nothing has to be opened, flipped or looked up.

| Check | Zone on the audit sheet | Compared with (registry card) | Faults, in the order they unlock |
|---|---|---|---|
| **Names** | Company name, directors (1–2) | Name, directors | one letter changed → "Ltd" swapped for "Plc" → a director who isn't on the card |
| **Sum** | Ledger: 3–4 lines and a total | (arithmetic) | total off by 1–3 → 2-digit lines → a refund line in brackets that must be taken off |
| **Signature** | Signature line: squiggle and signer's name | Specimen squiggle | blank → a different squiggle → a correct squiggle signed by a non-director |
| **Dates** | Year end, date filed | Year end, due date | wrong year end → filed after the due date → an impossible date (31 Jun) |
| **Filed** | Form code box, registry "received" stamp | Company size icon (S, M, L) | wrong form code for the size → no received stamp → stamp from the wrong registry |

**Taps per audit:**
1. The audit opens by itself (kept from build 7). 0 taps.
2. Read the sheet against the card. Optional: tap an icon in the **check strip** (build 7's peek strip, which now holds today's checks) to light up its zone on the sheet and on the card together, and to show its line. 0–1 taps.
3. All fine: tap **PASS**. 1 tap; the next audit opens.
4. Something wrong: tap the wrong zone (red circle; REJECT lights up), then **REJECT**. 2 taps **(rec, Q5)**. Tapping the zone again clears the flag.

A clean audit takes 1 tap and a faulty one 2, so the average is about 1.5 taps (build 7 was similar but also had rulebook trips). Any one correct flag counts. The **wrong stamp**, or REJECT with a flag on a zone that isn't faulty, is a **mistake**.

**Boss sticky (kept):** Mr. Pemberton-Hale sticks a note on a *faulty* audit asking you to PASS it ("a dear client, before lunch"). PASS = **bend**: a small boost now, and an inspector's letter lands 1–3 days later (the build 7 delayed hit; envelope the day before; own up early at a smaller cost). REJECT = refuse, priced by his mood.

**A day (unchanged shape):** morning (door blinds show his mood, biscuits on happy days, letters land) → new check or trick page on unlock days (1 tap) → 9:00–17:00 audits from an endless in-tray → day sheet (the ledger of the day's handled audits) → next day. Security at 0 = fired → box → job board.

## 2. Jobs and workplaces

You **apply** on a **job board** (rec, Q1): a corkboard of job ads, each with a profession icon and a workplace logo. One ad is open at first. Tap it, then tap Apply; a HIRED stamp lands and day 1 starts at that workplace. After a firing you go back to the board. Taking the same profession again brings the bad reference (kept: start at lower security, fades after about 3 clean days). Each workplace has its own wall, boss, task and checks; every audit at that workplace is the same task.

| Job | Workplace | Task | Checks |
|---|---|---|---|
| **Auditor (job 1, the first playable)** | Axin' ur Taxin' audit desk, Mr. Pemberton-Hale (rec, Q2) | Annual audit of small companies (rec, Q3) | the 5 above |
| Stocktake auditor (sketch) | A wholesale warehouse | Shelf photo vs stock list | counts, item codes, expiry dates, the stock value adds up |
| Expense auditor (sketch) | A big head office | Staff expense claims (reuses build 7's pets/snacks/car/morale items) | allowed items, receipts match, limits, sum |
| Customs officer (sketch, new profession) | A border post | Shipping crates vs manifest | names, origin stamp, banned goods, weight sum |

Later jobs reuse the same engine: a job = `{id, profession, wall, boss, checks[], tricks[], docArt}`.

## 3. Progression (auditor)

| Day | Checks active | New this day | Audits at start (endless refill) |
|---|---|---|---|
| 1 | Names, Sum | first sheet is scripted (tour) | 4 |
| 2 | + Signature | signature blank | 5 |
| 3 | + Dates | wrong year end | 6 |
| 4 | + Filed (all 5) | wrong form code | 7 |
| 5 | 5 | 2-digit ledger, filed after due | 8 |
| 6 | 5 | other squiggle, Ltd/Plc | 9 |
| 7 | 5 | non-director signer, no received stamp | 10 |
| 8 | 5 | impossible dates, refund line | 10 |
| 9 | 5 | extra director, wrong registry | 10 |
| 10+ | 5 | two faults on one audit (any one flag counts; rec, Q4) | 10 |

The boss gets pushier over time (mood weights are kept from build 7). Grim days bring 2 stickies, and from day 6 a sticky can ask you to REJECT a clean audit ("a rival, hm?"); obeying that is a bend too.

## 4. Build 7 → rework (for Theo)

| Area | Keep | Replace or cut |
|---|---|---|
| `game.js` | `N` block, `add`/`fire`, moods and `MOOD_W`, delayed hits (`audits` list → inspector letters), `envelope`/`ownUp`, `recheck`, `tick`, `refill` (endless tray), `endDay`, reference flag, `roll`, `clues`, `mangle()`, save/load | **Cut:** `KR`, `RULES`, `rulesFor`, `kindsFor`, `canBreak`, the 4-kind `mkForm`, `homeOf`/`otherHome`. **New:** `JOBS`, `S.job`, `CHECKS`, `checksFor(day)`, `tricksFor(day)`, `mkAudit(S, faults)` returning `{reg, zones[5], faults[]}`, `judge` on zones, `phase:'board'`. Save `v:2`; a v1 save goes to the job board (fresh run, keeps tours). |
| `ui.js` | loop, fit, modal, bubble, tours/hand, `doStamp`/`autoNext`, sticky placement, peek strip (now the check strip; tap an icon to highlight its zone), day sheet, fired, `refRead`, pause, What's new | **Replace:** `openCard` rows → registry card + 5 zones; `formView` to match. **Cut:** the rulebook modal and the rulebook tab on the card (the check strip and the unlock page replace them). **New:** job board screen. |
| `content.js` | stickies (reworded to "pass it"), greet/bye, biscuits, refRead, refs, letters (now inspector letters), ui | **Replace:** `rules` → `checks` {title, line} plus `tricks`; `taxpayers` → `companies` {id, name, directors[], size, logo}; `items` → ledger line labels (the old pets/morale lines live on as funny ledger lines). New: `jobs` ad text, tour steps. |
| `art.js` | desk_bg + walls, door, boss, newboss, plant, lamp, clock, calendar, trays, envelope, letter, sticky, biscuits, mug, stamps and marks (glyphs PASS/REJECT), flag, ledger icons, box, refcard, strike, tally | **Cut:** rulebook, rulebook_open, ribbon, idcard, receipt, row_*, rule_* (10). **New:** audit_sheet, regcard, received stamp (2 registries), size icons S/M/L, check icons ×5, company logos ×8 (from tp_* faces where they fit), signature squiggles (6, drawn in code), job board, job ad card, HIRED stamp, profession icons. |
| `sound.js` | all effects (effects only) | maybe one "pin" for the job board (Sol) |
| sims | `numbers.js`, `play.js` structure | new par and audits per day; `play.js` calls `mkAudit` |

## 5. Screens (390×800)

| Screen | Shows | Taps |
|---|---|---|
| Title | name, Clock in / Continue | start |
| **Job board** | corkboard, 3–4 ad cards (auditor open, others padlocked), bad-reference card pinned if on | ad → Apply |
| **Desk** | scene as build 7 (Mira is redoing it) | in-tray, out-tray (recheck), envelope (own up), door |
| **Audit** (over the desk) | top 0–230 px stays scene: **clock, door blinds, plant, lamp, in-tray stack, envelope and out-tray must stay visible and must not overlap** (Mira). 230–330: registry card. 330–640: audit sheet with 5 zones, each at least 44 px tall, no zone under the sticky. 640–695: check strip (2–5 icons). 700–790: PASS / REJECT, thumb zone. Sticky sits on the card's top-right corner. | zone, check icon, sticky, stamps |
| Unlock page | one card: check or trick icon, its zone drawn, short line | dismiss |
| Day sheet | handled audits only: logo, tick/cross, sticky, clock icons; boss signs | row → audit replay with fault lit; home |
| Fired / New job day 1 / Pause / What's new | as build 7; Fired leads to the job board | as build 7 |

## 6. Numbers for Dex

Start from build 7's security numbers (start 70, correct +2, mistake −6, bend +5, hit −15, own up −9, clean day +4, reference 45 with 9 paid back per clean day, refuse 0/−2/−4, leftovers −2 each with a cap of −9, clues and mood weights). The audits are longer, so these need re-tuning:

| Number | Proposed | Why tune |
|---|---|---|
| `mistake` | −12 (was −6; Dex, phone.js, 21 Dec 2026, pending the Director) | a wrong call must cost more than a slow one |
| day length `msPerMin` | 250 ms per game minute: 9:00–17:00 in 2 real minutes (was 500, 4 minutes; Director, 21 Dec 2026) | shorter sittings |
| `par` per audit | 60 game-min + 16 per active check (15 s + 4 s real; was 30 + 8 at 500 ms) | fewer, longer tasks than forms |
| `slowStep`, `slowCap` | 40 game-min (10 s real; was 20), −3 | same |
| `recheckCost` | 40 game-min, kept (the same share of the day, now 10 s real) | |
| `sumRamp` (by day) | days 1–2: 2 lines of 1–5, total ≤ 10, a wrong total off by 1–2; days 3–4: 3 lines of 1–9, total ≤ 19; day 5: 3 lines of 10–40 (`sum_big`); day 6: 3 of 10–60; day 7: 3–4 of 10–99; day 8: refunds (`sum_refund`); day 9+: 4 lines of 10–99. From day 3 a wrong total is off by 1–3 (Director, 21 Dec 2026) | easy maths first, harder with time |
| fault rate `badP` | 0.45 | the PASS/REJECT mix |
| audits at start | 3 + day, max 10 | about 5 handled a day by an average player in a 2-minute day (7 in 4 minutes) |
| `refillAt` / `refillN` | 3 / 3 | always too many |
| two-fault share (day 10+) | 30% of faulty audits (was 20%; Dex, phone.js) | |
| stickies per mood | 0 / 1 / 2 (max 1 on days 1–3) | kept |
| reverse sticky (from day 6) | 30% of stickies | |
| unlock days (table, section 3) | as listed | learning pace |

Target, kept: "Most survive", with 15–30% of average players fired by day 20, no careful player fired, and bending always worse than refusing.

## Director decisions: kept or dropped

- **Kept:** boss sticky notes; always too many forms (now audits); a different wall per job; "Most survive"; bending loses; 1-tap PASS with the next audit opening by itself; the peek strip (now today's checks); the day sheet listing only handled work; sound effects only; the hidden job security meter with the plant and lamp clues; tours with a pointing hand and a short caption; delayed hits with the envelope; own up and recheck; the bad reference per profession; weighted moods with safer happy days.
- **Dropped by the order:** starting as a tax clerk (now auditor); four form kinds and the rulebook that grows by one rule a day (now one fixed task whose checks unlock); taxpayer ID cards and addresses.

## Tours (rewritten, same style)
Day 1: in-tray → registry card → names zone → ledger total → PASS → a scripted faulty sheet: zone → REJECT. On each unlock day, one hand points at the new zone and its card field. The first sticky, envelope, letter and day sheet tours are kept.

## Questions (recommended first)

1. **Hiring.** How do you get a job? Job board (rec) / hire letter / interview quiz.
2. **Workplace.** Who does the first auditor job? Axin' ur Taxin' with Pemberton-Hale (rec) / new firm name, same boss / new firm and new boss.
3. **Companies.** What kind of companies get audited? Wry small businesses (rec) / silly big corporations / a mix.
4. **Two faults.** Can late audits have two faults? Yes, flag any one (rec) / never / yes, flag both.
5. **Flagging.** How do you reject? Tap the zone, then REJECT (rec) / tapping the zone rejects at once.
