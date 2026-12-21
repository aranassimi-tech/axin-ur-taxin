# Axin' ur Taxin' – Game Design (First Playable)

Owner: Gus (Game Designer). Source of truth for decisions: `docs/pitch.md` and `docs/room-notes.md`. Anything marked **(decided)** came from the Creative Director in the room and is not reopened here. Anything marked **(proposed)** is mine and can change after play-testing.

## Overview

You are a tiny clerk at Axin' ur Taxin', a wry little tax office. Each day a queue of forms lands in your in-tray and you stamp each one APPROVE or RETURN using a small rulebook that grows by one rule a day. Your boss, Mr. Pemberton-Hale, slides sticky notes asking you to let one through "before lunch", which means breaking a rule. A hidden **job security** meter goes down for bending, mistakes and slowness, and up for clean work and recovery actions. Bends never hit at once: each becomes an audit that lands 1 to 3 days later. You can't see the meter; you read it from the desk plant and the lamp. At zero you are fired, get a bad reference, and start again with less security.

Platform: plain static site (`index.html`, scripts, no build step), phone-first at 390×800, portrait, tap only. Saves in localStorage. A `changes.js` "What's new" list, as in the studio's other games.

### A day, start to end

1. **Morning.** Desk scene fades in. The boss's door shows his mood (blinds open, half, shut). Biscuit tin on the desk on happy days. Any audit due today drops into the in-tray as a brown letter and is opened automatically: it names the form you bent and shows the hit (cause and effect is shown, the meter is not).
2. **New rule.** From day 2, a new rulebook page slides in (one tap to dismiss). Day 1 starts with 2 rules.
3. **Work.** The clock runs 9:00 to 17:00. Tap the top form in the in-tray, check it against the rulebook, stamp it. Boss sticky notes appear on some forms.
4. **Recovery.** Optional, any time: the two recovery actions (see Numbers).
5. **17:00.** Unfinished forms go back in the drawer (penalty). End-of-day sheet.
6. **End of day.** A ledger of today's forms with a tick or cross each, a sticky icon on bent ones. Plant and lamp update. Tap to go home; the window goes dusk to night and the next day starts.
7. If security hits 0 at any point, the day stops and the fired screen plays.

## Screens and controls (390×800)

All screens are icon-based with no helper text. Numbers on screen are only the clock and the day number.

| Screen | What the player sees | What they can tap |
|---|---|---|
| **Desk** (main) | Front-on desk, window behind (sky shifts with the clock), boss's door with blinds at the right, wall clock, desk plant at left, lamp at right, in-tray, out-tray, rulebook, stamp pad, mug, biscuit tin (happy days), envelope in in-tray (audit due tomorrow). | In-tray (opens next form), rulebook, out-tray (recheck), envelope (own up), boss's door (mood face pop-up), version text in pause menu (What's new). |
| **Task card** | Form slides up over the lower 70% of the screen. Fields as rows with icons (name, address, items, totals, dates). An attached ID card or receipt clips to the side. Boss sticky note, if any, stuck to the top corner. Two big stamps at the bottom: green APPROVE, red RETURN. | Tap a row to flag it (red circle). RETURN needs a flagged row; APPROVE clears flags. Tap the sticky note to read it. Tap the rulebook tab on the card's edge to peek. Swipe down to put the form back. |
| **Rulebook** | A small ring-bound book, one rule per page, icon plus a short line ("Pets are not dependents" with a crossed-out paw). New page has a bookmark ribbon. | Swipe or tap arrows to flip; tap outside to close. |
| **In-tray / envelope** | Stack height shows forms left. Envelope sits on top the day before an audit lands. Brown letter on audit mornings. | Tap stack to work; tap envelope to own up; tap letter to read. |
| **End of day** | Ledger sheet: one row per form, tick or cross, sticky icon on bends, clock icon on slow ones, drawer icon on unfinished. Boss signs the bottom (smile, line or scowl). | Tap a row to see the form again with the broken rule highlighted. Tap "home" icon to continue. |
| **Fired** | Grey window, cardboard box appears on the desk, plant and lamp go in it. Boss's reference card: "Enthusiastic. About lunch." Days survived shown as tally marks. | Tap the box to "find a new job" (new run, bad reference on). |
| **New job day 1** (bad reference only) | New boss reads the reference aloud in a speech bubble. The reference card stays pinned to the wall; each clean day crosses out a word, and on clean day 3 it is replaced by a kinder line ("Adequate. Still lunch."). | Tap to dismiss. |

## Tasks, rules, bending, mistakes, slowness

**A rule** is one condition that makes a form RETURN, shown as an icon and a short line. Each rule points at one kind of row. If no active rule is broken, the correct stamp is APPROVE.

**Task types (first playable, 4):**

1. **Expense claim**: list of 2–4 deduction lines. Rules check items (pets aren't dependents; snacks aren't business costs; max 1 car).
2. **Address check**: form plus ID card. Rule: name and address must match the ID.
3. **Sum check**: lines plus a total. Rule: the total must add up. From day 5 lines can be 2-digit numbers.
4. **Deadline**: filed date stamp and the deadline from the calendar on the wall. Rule: late forms RETURN (from day 4: late by 1 day is allowed with a "grace" item on the form).

**A mistake** is the wrong stamp, or RETURN with the wrong row flagged. Shown with a cross on the end-of-day ledger.

**Bending** is following a boss sticky note. A sticky always sits on a form that should RETURN and asks for APPROVE ("Could this one sail through before lunch? Ta. P-H."). Stamping APPROVE on it is a bend, not a mistake; it gives a small boost now and queues an audit. Stamping RETURN is a refusal and costs a little now, depending on his mood. On happy days there are no stickies.

**Slowness**: each form has a par time of 30 seconds of real time (the 8-hour day is 4 real minutes, so 1 game minute is 0.5 s). Every 10 s over par costs 1, up to 3 per form. Forms still in the tray at 17:00 cost more. The wall clock is the only cue.

**Daily queue size:** the day starts with 3 + day forms, max 10. The tray never runs dry **(decided)**: whenever 3 or fewer forms are left, 3 more arrive (no sticky notes on those), so every day ends with forms left over. Rules: day 1 has 2; one new rule each day up to 10 (all 4 task types appear by day 4).

## The numbers

Job security is a hidden whole number, 0 to 100.

| Item | Value |
|---|---|
| Start | 70 |
| Max | 100 |
| Fired at | 0 or less |
| Correct stamp | +2 |
| Mistake | −6 **(decided)** |
| Slow | −1 per 10 s over par, max −3 per form |
| Unfinished at 17:00 | −2 per form, at most −9 a day (you always have 4–6 left, so in practice −8 or −9) |
| Clean-day bonus (no mistakes and no bends; leftovers don't count) | +4 |
| Bend (now) | +5 |
| Audit when it lands | −15, also on happy days **(decided)** |
| Refuse a sticky | 0 happy, −2 normal, −4 grim |
| Audit delay | random 1, 2 or 3 days per bend **(decided)** |
| Envelope | shows in the in-tray whenever an audit is due tomorrow (straight after the bend if delay is 1) |

**Recovery actions (proposed; the room said "both", see Question 2):**

- **Recheck**: once per day, tap the out-tray to pull back the last stamped form and stamp it again. Fixing a mistake refunds it (+6) and costs 20 s of clock. Re-stamping a bend as RETURN cancels its audit but counts as a refusal.
- **Own up**: tap the envelope to confess. The audit lands now at −9 instead of −15 later **(decided)**. Bending then owning up nets −4, so bending still loses to refusing.

**Boss mood (weighted random, decided; weights proposed):**

| Days | Happy (blinds open, biscuits) | Normal (half) | Grim (shut) |
|---|---|---|---|
| 1–3 | 20% | 70% | 10% |
| 4–7 | 15% | 55% | 30% |
| 8+ | 10% | 45% | 45% |

Stickies per day: happy 0, normal 1, grim 2 (max 1 on days 1–3). **Happy day = safer (decided):** no stickies, refusing is free. Audits land in full **(decided)**.

**Clue thresholds (4 stages each, staggered, decided; values proposed):** the plant reacts early and the lamp reacts late, so trouble shows in layers. Both update at the end of the day and instantly when an audit lands.

| Stage | Plant | Security | Lamp | Security |
|---|---|---|---|---|
| 1 | perky | 70+ | steady | 55+ |
| 2 | droopy | 50–69 | wobble | 40–54 |
| 3 | limp | 30–49 | flicker | 20–39 |
| 4 | crispy | 0–29 | dim | 0–19 |

**Firing and bad reference (decided):** being fired sets one stored flag. The next job starts at **45** instead of 70. The 25-point gap is reference debt: each clean day pays back 9 (on top of the normal gains), so it is gone after **3 clean days**, and the flag clears. Each clean day crosses out part of the reference line; on the third it is replaced by a kinder line. A firing while the flag is on keeps the flag and resets the debt.

**Sim check** (Dex, build 5 numbers; `tools/sim/play.js` runs the real game code, 5,000 games of 20 days per player type; target "Most survive": average fired 15–30%):

| Player | Fired by day 20 | Median day first fired | Security on day 10 (low / middle / high) |
|---|---|---|---|
| Careful (4% mistakes, never bends) | 0% | survives | 88 / 95 / 96 |
| Average (12% mistakes, bends 40%, owns up 30%) | 24% | 16 | 31 / 62 / 88 |
| Sloppy (25% mistakes, bends 80%) | 100% | 6 | 7 / 27 / 47 |
| Careful but always bends | 83% | 15 | 30 / 57 / 85 |
| Always bends, always owns up | 0% | survives | 78 / 91 / 92 |

Leftovers are a flat cost of about 9 a day, and each point of it moves the average player's fired rate by about 11%. Reading speed matters as much: an average player who takes 3 s longer per form is fired 45% of the time. `tools/sim/dex-tuning.js` (slower phone players whose reading slows as the rulebook grows, no rechecks) fires its average player 83% of the time with these numbers; it would need a cap of about −4. Play-test timings decide which model is right.

## Content list

**Rules (10, one per day, icon plus a short line; Wren words them, Mira draws the icons):** pets are not dependents; snacks are not business costs; one car per claim; name must match ID; address must match ID; totals must add up; late forms are returned; one day late is fine with a grace slip; no claims for "morale"; signature required.

**Taxpayers (8 for the first playable, each a name, a one-line flavour, and the forms they file):** Mr. Fennimore Tuck (claims his late pigeon as a dependent, in outrage: "What do you meaaan!"; files every few days, always breaks the pet rule), a bakery deducting "morale buns", plus 6 more from Wren.

**Boss lines (Wren):** 10 sticky notes (fussy, never direct, "before lunch"), 3 morning greetings per mood, 3 end-of-day sign-offs per mood, 4 happy-day biscuit lines, 3 lines for reading out the reference.

**Reference lines:** "Enthusiastic. About lunch." (start), two crossed-out middle stages, "Adequate. Still lunch." (cleared), plus 2 spare variants.

**Audit letters:** 4 short templates naming the form and the rule.

### Sprites for Mira (Pixel Artist)

- Desk scene background, mustard palette, front-on, with window (sky in 4 tints: morning, noon, afternoon, dusk; plus night and fired-grey)
- Boss's door with blinds: open, half, shut (3)
- Boss face for the door pop-up and end-of-day signature: smile, neutral, scowl (3)
- Desk plant: perky, droopy, limp, crispy (4)
- Desk lamp: steady, wobble, flicker, dim (4; flicker and wobble can be 2-frame loops)
- Wall clock (hands drawn in code) and wall calendar
- In-tray (stack heights 0, low, mid, high), out-tray, envelope, brown audit letter
- Rulebook closed, rulebook open page, bookmark ribbon
- Form card base, ID card, receipt; row icons (name, address, money, date, item, signature)
- Stamps: APPROVE (green), RETURN (red), stamp mark on paper for each; red flag circle
- Sticky note (yellow), biscuit tin, mug
- Rule icons (10)
- Ledger sheet with tick, cross, sticky, clock and drawer icons
- Cardboard box, reference card, crossed-out line marks, tally marks
- New boss face (bad reference intro)
- Taxpayer portraits for the form corner: Mr. Fennimore Tuck plus 7

## Tutorial (tours, no helper text)

A pointing hand and dim-the-rest spotlight, no words except in-world (the boss's notes and rulebook).

1. **Day 1 morning:** hand points at the in-tray, then at the rulebook, then at a flagged row and the RETURN stamp. The first form is a scripted Mr. Tuck pigeon claim.
2. **First sticky:** hand points at the sticky note, then waits; whichever stamp the player picks, nothing more is shown.
3. **First end of day:** hand points at the ledger, then at the plant.
4. **First envelope:** hand points at the envelope (taps it open only if the player taps).
5. **First audit morning:** hand points at the letter, then at the plant and lamp.
6. **Day 3:** hand points at the out-tray once (recheck).

Each tour runs once and is stored in settings; a "replay tours" toggle in the pause menu.

## Pay and bills

Gus, 21 Dec 2026, from the Creative Director's order "At the end of the day, there is no income or rent etc..." and the room pitch ("Every day ends and you have bills to pay"). **Director's answers, 21 Dec 2026 (decided):** its own evening sheet; tap to skip a bill; evicted after 3 red evenings in a row; no tips for bends; coin icon only, no currency name; rent every day, 11. The shop has its own section below.

**Idea.** Papers, Please money. You get a small wage, plus a bit more for every return you get right, and you're docked for mistakes. Rent and bills come out every evening, and you can skip some bills at a price. The balance carries over from day to day and from job to job. Job security is still how you get fired. Money is the second way to lose (eviction), but tapping to skip bills stops it.

### What the player sees

The **evening sheet** comes after the day sheet: tap home on the day sheet → evening sheet (where the shop is reached, see below) → tap home → next morning. Each line is a row: icon, a count where there is one, amount. Income is in ink, bills in red, and there are no words.

| Row | Icon (Mira) | Shows | When | Tap |
|---|---|---|---|---|
| Wage | `ico_wage` pay packet | +10 | every day you weren't fired | — |
| Returns | `ico_tick` ×n | +2 each | correct returns, refusals and bends (the boss is happy with all three) | — |
| Clean day | `ico_star` | +6 | clean day (same rule as security: no mistakes, no bends) | — |
| Docked | `ico_cross` ×n | −5 each | mistakes | — |
| Fines | `letter` ×n | −6 each, −3 if owned up | inspector letters that landed today (morning or own-up) | — |
| Rent | `ico_rent` door | −11 | every day | — |
| Heat | `ico_heat` radiator | −3 (−1 with the heater) | every day | skip |
| Food | `ico_food` bowl of beans | −5 | every day | skip |
| Cat food | `ico_catfood` cat bowl | −2 | every day | skip |
| Bought | item icon | −price | when something was bought from the shop tonight | — |
| Balance | `ico_coin` | old → new, counts up or down in about 0.6 s; red below 0; red notice dots (see below) | always, the bottom row, larger | — |

- Pay (wage + returns + clean − docked) never goes below 0. Fines are separate and can take you below.
- Leftover returns earn nothing and cost no money (they already cost security).
- **Skipping (decided):** tapping heat, food or cat food strikes the row through (amount 0) and the balance recounts. Tap it again to pay after all. Rent, fines and bought items can't be skipped. Skips become final when home is tapped.
- **What a skip costs (proposed, pending the Director's "Skip cost" pick; Dex found that skipping with knock-ons alone is free money):** a skipped bill is only put off, never saved.
  1. **It comes back doubled the next evening and is locked** (`N.skipBack` = 2): the row shows the bill's icon ×2 with a padlock (`ico_lock`) and can't be tapped. So a bill can be skipped at most every other evening, and over any two evenings it costs exactly what paying would.
  2. **The next day has a knock-on** on top, so skipping is strictly worse than paying and only worth it to dodge a red evening:

| Skipped | Flag (next day) | What the player sees | Cost (measurable) |
|---|---|---|---|
| Heat (3) | `S.cold` | frost on the window panes | par time ×0.85 (`N.coldPar`): a return turns slow sooner, so slowness costs security |
| Food (5) | `S.hungry` | a tummy rumble at 9:00 (Sol) | −3 job security in the morning (`N.hungrySec`), hidden as usual |
| Cat food (2) | `S.catSad` | the cat photo looks glum (if owned); a glum cat on the next cat-food row | −1 job security in the morning (`N.catSadSec`), and no photo +1 that day |

  Flags last one day. They are set in `nextDay` from the last purse's skips, as Theo built it. The doubled, locked row comes from the same purse: `L.billsFor` reads the previous purse (same run, day − 1) and makes a skipped bill `{k, n:2, amt:−2×bill, locked:true}`, and `L.skipBill` refuses locked rows. A new job (after a firing or an eviction) clears the debt.
  
  Sim (Gus's scratch copy of phone.js, 500 games of 20 days, rent 11, same players):

| Player | Strategy | Cash day 20 (median) | Evicted | Fired |
|---|---|---|---|---|
| Average | pays everything | 43 | 8.2% | 19% |
| Average | skips everything it can, knock-ons only (no doubling) | 241 | 0% | 25% |
| Average | skips everything it can, doubled + knock-ons | 40 | 0.4% | 25% |
| Average | skips only to avoid a red evening, doubled + knock-ons | 45 | 0.2% | 24% |
| Careful | skips everything it can, doubled + knock-ons | 78 (pays all: 78) | 0% | 0% |
| Bender | skips everything it can, doubled + knock-ons | 4 (pays all: 0) | 19% (pays all: 70%) | 67% (pays all: 20%) |

  So skipping everything ends with less money than paying (40 vs 43) and a higher firing rate (25% vs 19%). Skipping when short removes most evictions at the price of a few more firings. Targets for Dex's "skipper" type: skip-all cash on day 20 ≤ pay-all cash, and skip-all fired ≥ pay-all fired.
- **Red notices:** after each evening that ends below 0, the streak (`S.redDays`) goes up by 1; an evening at 0 or above resets it. The balance row shows the streak as red notice dots (1 or 2), counting the evening being shown (`L.redNext`), so the player sees the third one coming and can skip bills to avoid it.
- **Evicted (decided):** on the third red evening in a row (`N.redMax` = 3) the run ends, as a variant of the fired screen: the box, the landlord's note (`C().evicted`, Wren) instead of the reference card, tally marks, and a door/key icon instead of the boss. Tapping the box goes to the job board with cash back to 20 and the streak at 0. Eviction gives no bad reference. You lose the power-ups (see the shop section).
- **Fired:** no wage that day. Fines, rent and all bills still come out (no evening sheet, so no skipping), and that evening counts toward the streak. If it is the third red evening, the evicted screen is shown instead. Cash and the streak carry over to the next job.
- Money shows only on the evening sheet and as a coin chip on the job board. It doesn't show on the desk while you work.
- Juice: rows write in as on the day sheet (`rin`); a `coin` sound for income (Sol), `paper` for bills, `tk` on a skip; the balance ticks to its new value; a red balance gets a soft `bad` thud.
- Tour `evening`, first evening only: hand on the Returns row, then Rent (Wren: rent is due every day), then a skippable bill row, then the balance. A tour `red` the first time a balance goes red: hand on the notice dots, then on a skippable row.

### Numbers (N block, `js/game/rules.js`; flat keys so `NO='{...}'` overrides work in the sims)

| Key | Value | Key | Value |
|---|---|---|---|
| `cashStart` | 20 | `billFood` | 5 |
| `wage` | 10 | `billCat` | 2 |
| `payPer` | 2 | `billHeat` | 3 |
| `payDock` | 5 | `billRent` | 11 |
| `payClean` | 6 | `rentEvery` | 1 |
| `fine` | 6 | `fineOwn` | 3 |
| `redMax` | 3 | `coldPar` | 0.85 (proposed) |
| `hungrySec` | −3 (proposed) | `catSadSec` | −1 (proposed) |
| `skipBack` | 2 (proposed) | | |

Bills come to 21 a day, or 11 with every skip. An average day earns about 21: 10 wage, about 12 for 6 returns, a 3 clean-day bonus on half the days, minus about 2 docked and 1 in fines. Early days have fewer checks, so more returns, and the first week builds a small cushion. That cushion is what the shop spends.

### For Theo (Programmer): already built, keep these names

Save (`axin_save`, still `v:2`):

| Field | Default | Notes |
|---|---|---|
| `S.cash` | `N.cashStart` | carried over by `fresh(old)` unless `old.evicted`; `load` sets the default when it is missing or not a number |
| `S.purse` | `null` | `{run, day, fired, rows:[{k, n, amt, skip?, cost?}], before, after, counted}` |
| `S.redDays` | 0 | |
| `S.cold`, `S.hungry`, `S.catSad` | false | set in `nextDay` from the last purse's skips |
| `S.evicted` | false | |

Functions in `js/game/day.js`: `L.rentDay`, `L.billsFor`, `L.payFor`, `L.payDay(S, fired)` (once per run and day), `L.SKIP`, `L.skipBill(S, k)`, `L.redNext(S)`, `L.evening(S)` (counts the evening once and returns true on an eviction).

**Still to add (small):** the doubled, locked row after a skip (`N.skipBack`, `locked` in the row, `L.skipBill` refuses locked rows). `L.par` multiplies by `N.coldPar` when `S.cold`. `nextDay` applies `L.add(S, N.hungrySec)` after the morning letters when `S.hungry`, `N.catSadSec` when `S.catSad`, and `+N.photoSec` when the photo is owned and the cat isn't sad (see the shop section). The heat bill uses `N.heaterBill` when the heater is owned.

### Sim (Gus, scratch copy of Dex's phone.js, daily rent 11, eviction, 1,000 games of 20 days per type)

Each cash cell is median (p10–p90). Two kinds of player: **pays all** (never skips) and **skips** (skips cat food, then food, then heat, only when the evening would end red; knock-ons applied).

| Player | Cash day 5 | Day 10 | Day 20 | Evicted by day 20, pays all / skips | Fired by day 20, pays all / skips |
|---|---|---|---|---|---|
| Careful | 51 (36–65) | 58 (36–84) | 78 (42–119) | 0.1% / 0% | 0% / 0% |
| Average | 43 (22–66) | 39 (10–69) | 45 (12–88) | 7.1% / 0% | 19% / 25% |
| Sloppy | 15 (−17–37) | 4 (−28–32) | (all fired) | 0.8% / 0% | 99% / 100% |
| Bender | 21 (6–37) | 3 (−16–26) | 2 (−20–28) | 70% / 0% | 19% / 87% |
| Exploiter | 43 (27–61) | 39 (15–65) | 37 (7–77) | 10% / 0% | 0% / 9% |
| Average, 20% slower | 34 | 25 | 25 | 24% / 0% | 13% / 37% |

That table was run before the doubling rule, with knock-ons only (heat par ×0.9, hungry −3). See the skip-cost table above for the current rule. Reading: skipping is a real way out of eviction, but hunger costs security, so it moves the risk back onto the job (average fired 19% → 25%, still in the 15–30% band). The eviction risk falls on players who never skip and who bend or bleed fines. Bending loses money either way.

## Shop and desk power-ups

Gus, 21 Dec 2026. From the Director: "The desk should be empty from things that is not used in the game! So its only powerups that you can buy, a calculator that calculates the sum for example, a plant that increases happiness etc..." This is the V2 shop. Choices marked **(rec)** wait on the Director; the build goes ahead on them.

### The bare desk

Only things the game uses stay on the desk from day 1: the in-tray, the envelope, the out-tray, the ledger and the two stamps (they open the next return), the clipboard (today's checks), the boss's door, and the clock and calendar. The tax code book stays too (Director, 21 Dec 2026: "Keep the book"), with the biscuit tin on it on happy days. The sill plant and sill lamp stay: they are the security clues (decided in the room) and they are not for sale. **Removed:** the adding machine, mug and photo (they come back as power-ups), the telephone and the pencil cup. Mira's `st.owned` spots in `js/office2.js` hold whatever has been bought.

### Where the shop is

A shop icon (`ico_shop`, a little catalogue) sits next to home on the **evening sheet** **(rec)**; that is where the money is. It is the only way in, because the job board needs to stay quick. The shop opens as a sheet over the evening sheet:
- A grid of item cards. Each card shows the item's sprite, one **effect glyph** (icon only, see the table) and the price (coin + number). Bought items have a tick; items you can't afford are greyed.
- Tap a card → it grows, with the item, the glyph, the price and a Buy button (`ico_cart`). Buy → `coin` sound in reverse (Sol: `buy`), the card is ticked, and a "Bought" row is added to the evening sheet with the balance recounted. Buying can't take the balance below 0.
- Back to the evening sheet, then home: the item is on the desk the next morning, and a one-step tour (`item_<id>`) points at it the first time.
- No words. The glyph plus the first-morning tour (Wren, one short caption per item) teach what each item does. Tour `shop`, the first time the shop icon appears (the first evening with 15 or more coins): hand on the shop icon.

### Power-ups (6)

| Id (`st.owned`) | On the desk | Glyph | Price | Effect | Tap on desk |
|---|---|---|---|---|---|
| `heater` | small heater by the in-tray (Mira places it) | radiator + coin | 15 | heat bill 3 → 1 (`N.heaterBill`); pays for itself in 8 days | — |
| `mug` | big teal mug, front right | clock + | 25 | the work clock runs 10% slower (`N.mugSlow` 1.1, applied in `L.tick`): about 0.6 more returns a day, and fewer leftovers | sip (sound) |
| `photo` | the cat photo, back row | perky plant | 30 | +1 job security every morning (`N.photoSec`); not on a `catSad` day, when the cat looks glum | — |
| `cactus` | potted cactus in the phone's old spot **(rec: a cactus, so it isn't mixed up with the sill plant)** | boss smile | 40 | boss mood odds: happy +5, grim −5 (`N.cactusMood`, in a new `L.moodW(S)` that `nextDay` uses instead of `MOOD_W`) | — |
| `lens` | magnifier standing in the pencil cup (Mira's `pens` spot) | eye | 50 | once a day: tap the lens on the card's check strip, then a zone. The zone lights green (fine) or red (fault) until the stamp. Recharges each morning. | — |
| `adder` | adding machine, back left | = | 60 | a key on the sum zone: tap it and a paper tape prints the true total next to the written one (the sum check becomes a glance, about 1 s) | tap = `tk`, as now |

Why these numbers: they are priced against the base economy (wage 10, bills 21). Gus's scratch sim had players buy in the order heater → mug → photo → adder whenever cash ≥ price + 20, with no skipping. The careful player gets the heater on day 2, the mug on day 6 and the photo on day 13. The average player gets the heater on day 2 and the mug on day 10. Nobody affords the adder by day 20: it is the long-run goal. With those buys the careful player is still at 46 on day 20 (80 without buying). The adder and mug raise income, so the shop pays back over a long run. Buying also cuts the average player's eviction rate (6.2% → 4.2%, never skipping) because the heater saves 2 a day. The cactus and lens aren't simulated yet (Dex).

### Rules

- **Wear (rec):** nothing wears out or runs out. Bought once, kept.
- **Fired (rec):** you keep everything. It goes in the cardboard box (the box sprite shows the owned items) and is on the desk at the next job.
- **Evicted (rec):** everything is lost (the landlord keeps it). Cash goes back to 20.
- **One of each.** No selling back.
- Each item fits a system that already exists: bills (heater), the clock and leftovers (mug), hidden security (photo), boss mood (cactus), mistakes on any check (lens), mistakes and time on the sum (adder). None of them shows the security meter.

### For Theo (Programmer)

Data in `js/game/rules.js`: `SHOP = [{id, price, glyph}]` in the order above, with prices in `N`: `shop:{heater:15, mug:25, photo:30, cactus:40, lens:50, adder:60}`, plus `heaterBill:1, mugSlow:1.1, photoSec:1, cactusMood:5`.

Save (still `v:2`): `S.owned` = array of item ids, default `[]` (missing in old saves → `[]`). It is carried over by `fresh(old)` and cleared when `old.evicted`. `S.lensDay` = the day the lens was last used, default 0. The UI passes `S.owned` straight to `AX.OFFICE2.draw` as `st.owned`.

Functions in `js/game/day.js` (or a new `js/game/shop.js`, loaded after `day.js`, if Theo prefers):
- `L.owns(S, id)`
- `L.canBuy(S, id)`: not owned, and an uncounted purse for today exists (the evening sheet is open), and `S.cash >= price`.
- `L.buy(S, id)`: subtracts the price, pushes onto `S.owned`, adds the row `{k:'buy', id, n:1, amt:-price}` to `S.purse.rows`, and recounts `purse.after` and `S.cash`. Returns true or false.
- `L.moodW(S)`: `MOOD_W(S.day)` shifted by the cactus, never below 0.
- `L.canLens(S)`: owned, `S.lensDay != S.day`, and a card is open.
- `L.lens(S, zone)`: sets `S.lensDay` and returns `'ok'` or `'bad'` for that zone of `S.cur` (from `a.faults`).
- `L.tape(a)`: the true total of the sum zone (refund lines taken off).
- Hooks: `L.billsFor` uses `N.heaterBill` when the heater is owned. `L.tick` divides ms by `N.mugSlow` when the mug is owned. `nextDay` applies `N.photoSec` and `N.hungrySec` after the morning letters.
- A skip must still work after a buy (rows recount), and a buy after a skip.

UI: `js/ui/shop.js` (new, loaded after `day.js`): `shop()` sheet, opened from the evening sheet's `ico_shop`. `js/ui/audit.js`: the lens on the check strip and the adder key on the sum zone, shown only when owned.

Sim targets (Dex): with a simple buying rule (buy the next item when cash ≥ price + 20), the careful player owns 3 or more items by day 20, the average player 2, and the adder arrives around day 25–30 for the careful player. Buying never raises eviction for any type. No item takes a careful player's fired rate above 0% or the average player's below 15%: the lens and adder together cut mistakes, so check that the average player stays in the band. `play.js` invariants: `S.owned` has unique, known ids; `S.cash` never goes below 0 from a buy; one lens use per day.

## Roadmap

- **First playable (this doc):** one office, 4 task types, 10 rules, hidden security, stickies and bends, delayed audits with envelope, weighted boss mood with happy days, plant and lamp clues, recheck and own up, end-of-day ledger, fired screen, bad reference flag, tours, `changes.js`.
- **V2 – Bills and the shop:** daily wage, rent and bills at end of day; bends can come with a cash tip; buy desk upgrades (bigger mug, desk fan, nicer plant pot) that show on the desk and give small bonuses (for example more par time).
- **V3 – Weeks and story:** Mr. Tuck's pigeon saga and other recurring taxpayers as short chains, Friday inspections, a week-end review with the boss, more rules and task types.
- **V4 – Second profession:** a new desk and rulebook pack on the same systems (mailroom or complaints desk), the bad reference applying per profession.

## Open questions

See the report to Penny (Producer): boss mood weights and happy-day odds, and what the two recovery actions are.
