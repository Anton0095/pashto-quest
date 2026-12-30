# Saykanda · The school courtyard

Playable development build on [dev/saykanda-3d](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d). Game source 76f8c6085ffde86251b13a51d9e9a99fc3717409. Test notes and evidence follow separately. M4–M7 are still in development. No PR or merge. See [the master brief](BRIEF.md), [previous handoff](UPDATE-3.md) and [controls and walkthrough](../../village/PLAY.txt).

## Play

Open Journal and select Track courtyard. Go around the east side of the school to the paved circle behind it. Between 08:00 and 16:00, approach any of the five pupils and press E. After inviting Medina, study five distinct cards and finish the active lesson. Choose Play Find the Word. Read a player’s card and decide whether it matches the English clue. Find three matches before the pupils leave. The game can be ended in the journal. Reloading or leaving the area ends the round. There is no XP, assessment credit or change to review dates.

[Courtyard](evidence/update-4/yard4.jpg) · [Conversation](evidence/update-4/speak4.jpg) · [Map](evidence/update-4/map4.jpg)

## Changes

- village/rounds.ts computes routes from village time. Nayab, Sara, Omar, Afiya and Sanaa move between five sectors and gather for play. Zamir walks the market between 07:00 and 19:00, moving his circuit north after Stage 1. Visiting is optional. Existing quest availability remains independent of the new schedules. The cast appears beyond the original background scenes as a design choice for the prototype.
- court.ts adds original procedural clothing, hair, paving, a patterned wall and flags. Actors are distance culled. world.ts adds bending knees and changes gait and riding poses. Ground height changes extend to cargo.ts and village.ts. A player loaded inside the new wall clearance zone is placed just south of it. Back up before upgrading.
- neighbors.ts, main.ts, game.ts, chart.ts and theme.css handle conversations, portrait display, map dots, tracking and play. Five cards are shuffled from up to twelve studied entries in due order. The three targets are independently shuffled. Cards and targets exist only during the session. No new Pashto text, language certification, recorded speech or music.
- build.mjs embeds six existing neutral WebP portraits from assets/portraits using the provenance in content/CHARACTER_PORTRAITS.json. Names and pupil dialogue come from content/RPG_WORLD.json. Zamir’s English dialogue omits the old lesson direction. No external requests are needed. The HTML is larger because it includes the portraits.
- Shared legacy inputs and the original generated release are unchanged. The independent bundle passed verification. Focused checks cover village changes. The complete legacy regression suite was not rerun.

## Reproduction

Use [the earlier setup](HANDOFF.md) and run from village with Node and Python Playwright.

    npm run build
    node rounds.test.mjs
    node physics.test.mjs
    node storage.test.mjs
    node verify.mjs
    python3 -m http.server 8173 --bind 127.0.0.1

Run courtyard.py, simulation.py, delivery.py and performance.py individually with Python 3 in a second terminal. After courtyard.py has produced the Stage 1 fixture, run upgrade.py with the Update 3 and Update 4 ZIP paths. Run offline.py with the extracted launcher. Temporary test copies used ports 8193 and 8194 because prior servers occupied the defaults. The packaged launcher still uses 8174.

ZIP SHA-256 `866b267db2fb2f264fd4d2ac21dadca7cb98f0b8b6eef47834511bee14a3552e`

## Verification and remaining work

[Captured results](evidence/update-4/tests.log) cover route bounds at 15-second village intervals, daily repeatability, four northern stalls, physics, save failure handling, quest checks, the new game, remapped riding, weather, cargo, offline use and an order carried between the two ZIPs. The browser started with a Stage 1 pass fixture and walked between players using keyboard events. It matched three cards without changing education data. Earlier runs visited all five pupils and included wrong choices. The last isolated run drew three correct choices in sequence. One concurrent run completed the word game but timed out looking for Meet Zamir. The isolated rerun logged the position and dialogue and passed. The cause remains unresolved. Check first-frame input and repeat a fresh market arrival under load.

The isolated 30-interval Linux Chromium 154 SwiftShader sample measured 1.92 seconds to startup, 4.76 FPS medium at 820 × 600 and 8.61 FPS low at 451 × 330. P95 frame times were 283 and 183 ms. Low tier was slower than the previous sample. Results are below target and cannot establish hardware performance. The short test covers the starting view. No physical Windows, independent language review or cross-browser qualification this iteration.

Next work should profile per-character draw calls and knee joints, reduce distant geometry, and measure the populated courtyard over a longer walk. Test proximity prompts during overlapping stall interactions and arrival near closing time. Residents currently disappear at closing, pass through other actors and have limited poses. Add arrival and departure paths, collision avoidance, richer conversations and the remaining storyline. The original guest event still stages visitors directly. No owner input required for continued development. Main merge remains subject to approval.
