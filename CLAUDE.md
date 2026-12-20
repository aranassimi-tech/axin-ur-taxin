# Axin' ur Taxin'

A cosy, wry office-sim puzzle game for phones by Godzill Crafts (studio rules and the team live in `/home/user/landlord-simulator/CLAUDE.md`, "The studio" section). Plain static site, no build step, no server.

## Read first
- `docs/pitch.md`: the greenlit pitch card.
- `docs/room-notes.md`: every decision the Creative Director made in the Creative Room, then the full conversation. These decisions are final: build on them.
- `docs/rework-spec.md`: the auditor rework (Gus), the current design. `docs/game-design.md` is the first-playable design it replaced in part.
- The tuning numbers live in the `N` block of `js/game.js`, mirrored in `tools/sim/numbers.js` and `tools/sim/dex-tuning.js`; keep them in sync. `node tools/sim/play.js` (real game code) must print `errs 0`.

## House rules
- Played on a phone: check every UI change at 390×800 (Playwright; Chromium is preinstalled, `require('playwright')` works in Node).
- Icon-based UI with tap-to-drill-down. No helper or explanatory text in the UI; tours teach instead.
- After every change, add an entry to `js/changes.js` (newest first): build number, date, short lines starting Added, Fixed, Changed or Removed. Players see it when they tap the version text.
- Team members never commit; Penny (Producer) commits and pushes.

## Layout
- `index.html`: loads, in order, `js/content.js`, `js/art.js`, `js/office2.js`, `js/game.js`, `js/changes.js`, `js/sound.js`, `js/ui.js`.
- `js/office2.js` (Mira): the office scene, `AX.OFFICE2.draw(ctx, st)` at 1x on 130x267 (ui scales by 3) and `zones(st)` / `zoneAt(st, x, y)` (non-overlapping tap zones).
- `js/sound.js` (Sol): effects only, `AX.SFX.play(name)`.
- `js/content.js` (Wren, Writer): all words, on `window.AX.CONTENT`.
- `js/art.js` (Mira, Pixel Artist): all sprites, drawn in code on canvas, on `window.AX.ART`.
- `js/game.js` (Theo, Programmer): rules, state, numbers, day loop, save/load; no DOM.
- `js/ui.js` (Theo): DOM, screens, input, main loop.
- `tools/sim/numbers.js`: balance sim (`node tools/sim/numbers.js`).
- Saves: localStorage key `axin_save`, `v:2`. A save without `v:2` (build 7 and older) starts fresh on the job board and keeps only the sticky, envelope and recheck tours.
- Browser test: `node tools/tests/day.js` with a server on port 8766 (screenshots to `OUT`, default /tmp/axin).

## Contracts between files
`AX.CONTENT` (content.js), one source for all words:
- `taxpayers`: private people audited at Axin' ur Taxin' `{id, name, face, cat, flavour}`; `cat` is `employed | self | retired`; `face` picks the portrait `tp_<face>`; `cameo: true` (Crumbsworth Bakery) is never audited.
- `items`: `{ok, pets, snacks, car, morale}`: line labels on private returns (ok = plain, the rest are the funny ones).
- `companies`: `{id, name, trade, directors[1-2], size: sole|partnership|limited, logo}`: for later company-audit workplaces.
- `strangers`: names on no record card (extra name, wrong signer). `ledger`: `{plain, funny, refunds}` (company lines; refunds are used by both).
- `checks` / `checksPerson`: `{names, sum, signature, dates, filed}` each `{title, line}` (company / private wording). `tricks` / `tricksPerson`: trick id -> `{check, line}`.
- `forms` (company size -> code), `registries` `{right, wrong}`; `returnForms` (category -> code), `offices` `{right, wrong}`.
- `jobs`: job board ads `[{id, title, firm, blurb}]` (ids match `JOBS` in game.js); `hired`: the stamp word.
- `stickies`: `{pass: [...], reject: [...]}` (pass = PASS a faulty return; reject = REJECT a clean one, day 6+).
- `letters`: `{passed: [...], rejected: [...]}` with `{company}` (the name) and `{check}` (check title); `ownUp`: lines added when you own up.
- `refs`: per profession `{start, clean[3]}` (one line per clean day; the last clears it); `refRead`: uses `{ref}`.
- `daysheet`: `{smile, neutral, scowl}` boss sign-offs; `greet`: `{happy, normal, grim}`; `biscuits`.
- `tours`: `[{id, steps: [{target, text}]}]`. Ids: board, desk, desk2, unlock (once per new check), sticky, reverse, envelope, letter, endday, recheck. Targets: ad, apply, tray, regcard, z_names, z_sum, z_faulty, z_new, reg_new, pass, reject, strip, clipboard, clock, sticky, envelope, letter, plant, lamp, daysheet, row, outtray.
- `ui`: short labels (PASS, REJECT, Apply, field labels, `cats`, `sizes`, day names...).

`AX.ART` (art.js):
- `AX.ART.draw(ctx, name, x, y, opts)` draws sprite `name` at 1× pixel size (the caller scales the canvas); `opts` may hold `{frame, w, h, tint}`.
- `AX.ART.size(name)` returns `{w, h}`; `AX.ART.names` lists every sprite name.
- Rework sprites ui.js uses when present (code fallbacks otherwise): `clipboard`, `adder`, `chk_<check>` (check icons), `logo_<company id>`, `sig_0`..`sig_5` (squiggles), `prof_<job id>` (job board icons).
- Names: `desk_bg` (opts.tint: morning, noon, afternoon, dusk, night, fired), `door_open|half|shut`, `boss_smile|neutral|scowl`, `newboss`, `plant_perky|droopy|limp|crispy`, `lamp_steady|wobble|flicker|dim` (frame for loops), `clock`, `calendar`, `intray_0|1|2|3`, `outtray`, `envelope`, `letter`, `rulebook`, `rulebook_open`, `ribbon`, `form`, `idcard`, `receipt`, `row_name|address|money|date|item|signature`, `stamp_approve`, `stamp_return`, `mark_approve`, `mark_return`, `flag`, `sticky`, `biscuits`, `mug`, `rule_<rule id>`, `ledger`, `ico_tick|cross|sticky|clock|drawer`, `box`, `refcard`, `strike`, `tally`, `tp_tuck`, `tp_1`..`tp_7` (taxpayer portraits; Wren describes each in `taxpayers[].flavour`, Mira makes 7 varied, original people).
- Missing names must draw nothing and not throw.
