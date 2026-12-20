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

## Roadmap

- **First playable (this doc):** one office, 4 task types, 10 rules, hidden security, stickies and bends, delayed audits with envelope, weighted boss mood with happy days, plant and lamp clues, recheck and own up, end-of-day ledger, fired screen, bad reference flag, tours, `changes.js`.
- **V2 – Bills and the shop:** daily wage, rent and bills at end of day; bends can come with a cash tip; buy desk upgrades (bigger mug, desk fan, nicer plant pot) that show on the desk and give small bonuses (for example more par time).
- **V3 – Weeks and story:** Mr. Tuck's pigeon saga and other recurring taxpayers as short chains, Friday inspections, a week-end review with the boss, more rules and task types.
- **V4 – Second profession:** a new desk and rulebook pack on the same systems (mailroom or complaints desk), the bad reference applying per profession.

## Open questions

See the report to Penny (Producer): boss mood weights and happy-day odds, and what the two recovery actions are.
