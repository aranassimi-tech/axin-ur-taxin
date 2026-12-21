# Axin' ur Taxin'

A cosy, wry office-sim puzzle game for phones by Godzill Crafts (studio rules and the team live in `/home/user/landlord-simulator/CLAUDE.md`, "The studio" section). Plain static site, no build step, no server.

## Read first
- `docs/pitch.md`: the greenlit pitch card.
- `docs/room-notes.md`: every decision the Creative Director made in the Creative Room, then the full conversation. These decisions are final: build on them.
- `docs/rework-spec.md`: the auditor rework (Gus), the current design. `docs/game-design.md` is the first-playable design it replaced in part.
- The tuning numbers live in the `N` block of `js/game/rules.js` (the only copy in the game), mirrored in `tools/sim/numbers.js` and `tools/sim/dex-tuning.js`; keep them in sync. `node tools/sim/play.js` (real game code) must print `errs 0`.

## House rules
- Played on a phone: check every UI change at 390×800 (Playwright; Chromium is preinstalled, `require('playwright')` works in Node).
- Icon-based UI with tap-to-drill-down. No helper or explanatory text in the UI; tours teach instead.
- After every change, add an entry to `js/changes.js` (newest first): build number, date, short lines starting Added, Fixed, Changed or Removed. Players see it when they tap the version text.
- Team members never commit; Penny (Producer) commits and pushes.

## Layout
- `index.html`: loads, in order, `js/content.js`, `js/art.js`, `js/faces.js`, `js/office2.js`, `js/game/rules.js`, `js/game/audit.js`, `js/game/people.js`, `js/game/day.js`, `js/game/save.js`, `js/changes.js`, `js/sound.js`, then `js/ui/core.js`, `icons.js`, `desk.js`, `board.js`, `audit.js`, `day.js`, `tours.js`, `menu.js`, `main.js` (always last: it starts the game). Plain script tags, no modules; see Modules below.
- `js/faces.js` (Mira): generated portraits, `AX.FACES.paint(ctx, seed, look, x, y)` / `draw(p, seed, look)` / `spec(seed, look)`, 32x32.
- `js/office2.js` (Mira): the office scene, `AX.OFFICE2.draw(ctx, st)` at 1x on 130x267 (ui scales by 3) and `zones(st)` / `zoneAt(st, x, y)` (non-overlapping tap zones).
- `js/sound.js` (Sol): effects only, `AX.SFX.play(name)`.
- `js/content.js` (Wren, Writer): all words, on `window.AX.CONTENT`.
- `js/art.js` (Mira, Pixel Artist): all sprites, drawn in code on canvas, on `window.AX.ART`.
- `js/game/*.js` (Theo, Programmer): rules, state, numbers, day loop, save/load; no DOM.
- `js/ui/*.js` (Theo): DOM, screens, input, main loop.
- `tools/sim/numbers.js`: balance sim (`node tools/sim/numbers.js`).
- Saves: localStorage key `axin_save`, `v:2` (`seenPeople` defaults to `{}` for older v2 saves). A save without `v:2` (build 7 and older) starts fresh on the job board and keeps only the sticky, envelope and recheck tours.
- Browser test: `node tools/tests/day.js` with a server on port 8766 (screenshots to `OUT`, default /tmp/axin).

## Modules (the contract for parallel work)
Each file is an IIFE that reads and writes one shared object; one owner per file at a time. Load order matters only at load time: a file may call another file's functions freely inside functions (they all exist once the page has loaded), but top-level code may use only earlier files.

Game logic, `AX.G` (`L`), no DOM, runs headless in Node (`tools/sim`):
- `js/game/rules.js`: creates `AX.G`. Owns `N` (tuning), `MOODS`, `MOOD_W`, `NOTES`, `PLANT`, `LAMP`, `CHECKS`, `UNLOCK`, `TRICKS`, `JOBS`, `MON`, `MDAYS`, `SZ`, `CAT`, `FB` (words fallback), `C()` (content with fallback). Helpers: `rnd`, `pick`, `rint`, `shuf`, `roll`, `stage`, `clues`, `fill`, `checksFor`, `tricksFor`, `faultsFor`, `trickCheck`, `par`, `dstr`, `job`, `person`, `checkText`, `trickText`.
- `js/game/audit.js`: one tax return / audit. `mangle`, `companies`, `people`, `subjects`, `regOf(co, person)`, `mkAudit(S, faults, co)` -> `{id, co, logo, reg, zones[5], faults[{t, c}], sticky}`, `pickFaults(S)`, `one(S)`, `stickyText(k)`, `mkQueue(S)`, `judge(a, st, flag)` -> `ok | bad | bend | refuse`.
- `js/game/people.js`: private taxpayers. `genPerson(seed)` -> `{id:'g'+seed, seed, name, sign, look:'m'|'f'|'n', cat, quirk}` (fixed by the seed, words from `AX.CONTENT.people`), `pickPerson(S, noReg)` (a named regular with chance `N.regP`, at most `N.regPerDay` a day, else one of `N.pool` generated people), `canSee`, `seePerson`, `recentNames`, `prunePeople`. `S.seenPeople` = `{id: day last seen}`; nobody (by id or name) comes back inside `N.seenDays`, across firings too. A generated person's audit has `logo: 'face:<seed>:<look>'` (drawn by `AX.FACES` in `js/ui/icons.js`).
- `js/game/day.js`: the run and the day. `fresh(old)`, `hire(S, id)`, `add(S, d)`, `fire(S)`, `toBoard(S)`, `nextDay(S)`, `land(S, a, own)`, `startWork(S)`, `refill(S)`, `open(S)`, `putBack(S)`, `stamp(S, st, flag)`, `canRecheck(S)`, `recheck(S)`, `envelope(S)`, `ownUp(S)`, `tick(S, ms)`, `endDay(S)`, `refs(S)`, `refStage(S)`, `refText(S)`.
- `js/game/save.js`: `save(S)`, `load()`, `wipe()` (key `axin_save`, `v:2`).

UI, `AX.UI` (`X`); the save lives in `X.S` (read it fresh, never cache it across a tap: title, New job and fired replace it), shared flags in `X.ui` (`card, modal, tour, paused, title, board, flag, bubble, peekOff`...). Each file starts by destructuring the core and icon helpers from `X` and ends with `Object.assign(X, {...})`:
- `js/ui/core.js`: creates `AX.UI`. DOM refs `app, cv, cx, ov`, scene size `O, W, H, SC`; helpers `$, esc, pick, U, sfx, btn`; juice `RM, bump, bumpDy, replay, thud, aimAt`; `fit, pt`; overlays `clearOv, modal, noBubble, closeModal, bubble, pzBtn`.
- `js/ui/icons.js`: `has, draw, ico, icoFit, chkIco, logoEl, sigEl, profIco` (AX.ART sprites with code fallbacks; `logoEl('face:<seed>:<look>')` paints `AX.FACES`, or a plain code head if faces.js is missing).
- `js/ui/desk.js`: the office scene and its taps. `stOf, zones, hitAt, render, sceneRect`.
- `js/ui/board.js`: job board and job ad. `board, adView`.
- `js/ui/audit.js`: the audit card. `isOn, regEl, sheetEl, openCard(from), closeCard(back), doStamp(st), autoNext, bell`.
- `js/ui/day.js`: around the desk. `morning, greet, workTours, newChk, letter(l, done), checkBook(items, done), allChecks, replayEl, ledger, fired(quiet), refRead, refCard`.
- `js/ui/tours.js`: `tour(id, key), target, elRect, CARDT, DOMT`. A new tour target goes in `target()`.
- `js/ui/menu.js`: `title, resume, pauseMenu, whatsNew`.
- `js/ui/main.js`: the main loop and `window.__ax` (debug hook the browser test uses); calls `X.title()`.

## Contracts between files
`AX.CONTENT` (content.js), one source for all words:
- `taxpayers`: private people audited at Axin' ur Taxin' `{id, name, face, cat, flavour}`; `cat` is `employed | self | retired`; `face` picks the portrait `tp_<face>`; `cameo: true` (Crumbsworth Bakery) is never audited.
- `items`: `{ok, pets, snacks, car, morale, employed, self, retired}`: line labels on private returns. 3 in 10 lines are funny (pets, snacks, car, morale); of the plain ones 7 in 10 come from the person's category list (`employed|self|retired`, optional) and the rest from `ok`.
- `people`: `{first:{m, f, n}, last, titles:{m, f, n}, quirks:{employed, self, retired}}`: parts for generated taxpayers (js/game/people.js). A title goes on 1 name in 3 (1 in 6 for `n`); "Title First Last" stays within 22 characters.
- `companies`: `{id, name, trade, directors[1-2], size: sole|partnership|limited, logo}`: for later company-audit workplaces.
- `strangers`: names on no record card (extra name, wrong signer). `ledger`: `{plain, funny, refunds}` (company lines; refunds are used by both).
- `checks` / `checksPerson`: `{names, sum, signature, dates, filed}` each `{title, line}` (company / private wording). `tricks` / `tricksPerson`: trick id -> `{check, line}`.
- `forms` (company size -> code), `registries` `{right, wrong}`; `returnForms` (category -> code), `offices` `{right, wrong}`.
- `jobs`: job board ads `[{id, title, firm, blurb}]` (ids match `JOBS` in js/game/rules.js); `hired`: the stamp word.
- `stickies`: `{pass: [...], reject: [...]}` (pass = PASS a faulty return; reject = REJECT a clean one, day 6+).
- `letters`: `{passed: [...], rejected: [...]}` with `{company}` (the name) and `{check}` (check title); `ownUp`: lines added when you own up.
- `refs`: per profession `{start, clean[3]}` (one line per clean day; the last clears it); `refRead`: uses `{ref}`.
- `daysheet`: `{smile, neutral, scowl}` boss sign-offs; `greet`: `{happy, normal, grim}`; `biscuits`.
- `tours`: `[{id, steps: [{target, text}]}]`. Ids: board, desk, desk2, unlock (once per new check), sticky, reverse, envelope, letter, endday, recheck. Targets: ad, apply, tray, regcard, z_names, z_sum, z_faulty, z_new, reg_new, pass, reject, strip, clipboard, clock, sticky, envelope, letter, plant, lamp, daysheet, row, outtray.
- `ui`: short labels (PASS, REJECT, Apply, field labels, `cats`, `sizes`, day names...).

`AX.ART` (art.js):
- `AX.ART.draw(ctx, name, x, y, opts)` draws sprite `name` at 1× pixel size (the caller scales the canvas); `opts` may hold `{frame, w, h, tint}`.
- `AX.ART.size(name)` returns `{w, h}`; `AX.ART.names` lists every sprite name.
- Rework sprites the UI uses when present (`js/ui/icons.js`) (code fallbacks otherwise): `clipboard`, `adder`, `chk_<check>` (check icons), `logo_<company id>`, `sig_0`..`sig_5` (squiggles), `prof_<job id>` (job board icons).
- Names: `desk_bg` (opts.tint: morning, noon, afternoon, dusk, night, fired), `door_open|half|shut`, `boss_smile|neutral|scowl`, `newboss`, `plant_perky|droopy|limp|crispy`, `lamp_steady|wobble|flicker|dim` (frame for loops), `clock`, `calendar`, `intray_0|1|2|3`, `outtray`, `envelope`, `letter`, `rulebook`, `rulebook_open`, `ribbon`, `form`, `idcard`, `receipt`, `row_name|address|money|date|item|signature`, `stamp_approve`, `stamp_return`, `mark_approve`, `mark_return`, `flag`, `sticky`, `biscuits`, `mug`, `rule_<rule id>`, `ledger`, `ico_tick|cross|sticky|clock|drawer`, `box`, `refcard`, `strike`, `tally`, `tp_tuck`, `tp_1`..`tp_7` (taxpayer portraits; Wren describes each in `taxpayers[].flavour`, Mira makes 7 varied, original people).
- Missing names must draw nothing and not throw.
