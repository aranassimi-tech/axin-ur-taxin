# Axin' ur Taxin'

A cosy, wry office-sim puzzle game for phones by Godzill Crafts (studio rules and the team live in `/home/user/landlord-simulator/CLAUDE.md`, "The studio" section). Plain static site, no build step, no server.

## Read first
- `docs/pitch.md`: the greenlit pitch card.
- `docs/room-notes.md`: every decision the Creative Director made in the Creative Room, then the full conversation. These decisions are final: build on them.
- `docs/game-design.md`: the first-playable design (Gus). The tuning numbers live in the `N` block of `tools/sim/numbers.js`; keep the doc, the sim and `js/game.js` in sync.

## House rules
- Played on a phone: check every UI change at 390×800 (Playwright; Chromium is preinstalled, `require('playwright')` works in Node).
- Icon-based UI with tap-to-drill-down. No helper or explanatory text in the UI; tours teach instead.
- After every change, add an entry to `js/changes.js` (newest first): build number, date, short lines starting Added, Fixed, Changed or Removed. Players see it when they tap the version text.
- Team members never commit; Penny (Producer) commits and pushes.

## Layout
- `index.html`: loads, in order, `js/content.js`, `js/art.js`, `js/game.js`, `js/changes.js`, `js/ui.js`.
- `js/content.js` (Wren, Writer): all words, on `window.AX.CONTENT`.
- `js/art.js` (Mira, Pixel Artist): all sprites, drawn in code on canvas, on `window.AX.ART`.
- `js/game.js` (Theo, Programmer): rules, state, numbers, day loop, save/load; no DOM.
- `js/ui.js` (Theo): DOM, screens, input, main loop.
- `tools/sim/numbers.js`: balance sim (`node tools/sim/numbers.js`).
- Saves: localStorage key `axin_save`.

## Contracts between files
`AX.CONTENT` (content.js):
- `rules`: object keyed by rule id `pets, snacks, car, name, address, total, late, grace, morale, signature`; each `{title, line}` (title max 18 chars, line max 60).
- `taxpayers`: array of 8 `{id, name, flavour, kinds, face}`; `kinds` from `expense, address, sum, deadline`; `face` is `tuck` for Mr. Fennimore Tuck and `1`..`7` for the others (the portrait sprite is `tp_<face>`).
- `items`: `{ok: [...], pets: [...], snacks: [...], car: [...], morale: [...]}`: expense line labels, so the game can build forms.
- `stickies`: array of strings (boss sticky notes, signed "P-H.").
- `greet` and `bye`: `{happy: [], normal: [], grim: []}`.
- `biscuits`: array; `refRead`: array (new boss reading the reference aloud).
- `refs`: `{start, mid: [two lines], cleared, spare: []}`.
- `letters`: array of templates using `{form}` and `{rule}`.
- `tours`: array of `{id, steps: [{target, text}]}` (the only teaching text).
- `ui`: short labels (APPROVE, RETURN, day names...).

`AX.ART` (art.js):
- `AX.ART.draw(ctx, name, x, y, opts)` draws sprite `name` at 1× pixel size (the caller scales the canvas); `opts` may hold `{frame, w, h, tint}`.
- `AX.ART.size(name)` returns `{w, h}`; `AX.ART.names` lists every sprite name.
- Names: `desk_bg` (opts.tint: morning, noon, afternoon, dusk, night, fired), `door_open|half|shut`, `boss_smile|neutral|scowl`, `newboss`, `plant_perky|droopy|limp|crispy`, `lamp_steady|wobble|flicker|dim` (frame for loops), `clock`, `calendar`, `intray_0|1|2|3`, `outtray`, `envelope`, `letter`, `rulebook`, `rulebook_open`, `ribbon`, `form`, `idcard`, `receipt`, `row_name|address|money|date|item|signature`, `stamp_approve`, `stamp_return`, `mark_approve`, `mark_return`, `flag`, `sticky`, `biscuits`, `mug`, `rule_<rule id>`, `ledger`, `ico_tick|cross|sticky|clock|drawer`, `box`, `refcard`, `strike`, `tally`, `tp_tuck`, `tp_1`..`tp_7` (taxpayer portraits; Wren describes each in `taxpayers[].flavour`, Mira makes 7 varied, original people).
- Missing names must draw nothing and not throw.
