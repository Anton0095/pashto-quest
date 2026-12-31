# Saykanda · Controller navigation and steady scenic views

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit c89364a](https://github.com/Anton0095/pashto-quest/commit/c89364a7b3b0386ee8a3585ac5b72917360120ff) · [Previous build](UPDATE-12.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

This development build advances the interface and accessibility work in milestone 5 and checks transport on the milestone 4 terrain. Both milestones still have open work.

![Journal shortcuts](evidence/update-13/journal13.jpg)

## Play and settings

Open the [Journal](evidence/update-13/wide13.jpg) with J or Start. Use Settings to change text size, [Map](evidence/update-13/map13.jpg) to orient yourself, Timetable & wait to check village hours, or Save options to reach the save and [reset controls](evidence/update-13/cancel13.jpg).

Use the D-pad or left stick vertically for menu focus and horizontally for sliders and lists. A activates buttons and checkboxes. B uses the current back action. The right stick scrolls long text. Browser file pickers, key assignment and text entry may still need a mouse or keyboard.

In [Settings](evidence/update-13/settings13.jpg), enable Steady scenic views. At the [lake](evidence/update-13/lake13.jpg), this holds the angle where you release the stick, stops automatic duck tracking and uses a fixed wider view. Release inside the gold focus zone. At the summit, panning is 45% slower. This option applies only to these two activities.

## Changes and validation

- controls.ts finds a connected pad even if slot zero is empty. It handles directional repeat, choice and slider changes, scroll and visible focus. The first test changed a slider without moving focus with it. The next Down input reselected the slider. Explicit focus on Settings entry and adjustment fixed that failure.
- main.ts, game.ts and theme.css group Journal shortcuts, put level and XP near the top, label dialogs and let controls wrap. access.py uses a simulated standard controller in Chromium. It covered character creation, text adjustment from 25 to 26, scenic preference persistence, scrolling, the map, reset cancellation and lake inspection. The sampled dialogs fit horizontally at 680 × 540 and the Journal also passed at 1152 × 800. See the [lake guide](evidence/update-13/guide13.jpg).
- field.ts and lookout.ts use the optional steady flag in save.ts. storage.test.mjs checks validation and retention through progress reset. course.test.mjs verifies unchanged framing over 100 idle frames and manual movement with fixed pitch and zoom. Older saves default to the original camera. Export before switching builds since older clients can reject an unfamiliar preference.
- ridge_cycle.py starts with a packed Stage 1 delivery on the west road. Early screenshots showed foliage hiding the cargo. world.ts moves three trees beyond the playable south edge. The repeat climb reached 4.785 metres and retained both goods through reload, descent and dismount.

![Loaded cycle at the high pass](evidence/update-13/cycle13.jpg)

## Reproduction

From village with dependencies installed, run npm run build. Run storage.test.mjs, physics.test.mjs and verify.mjs with Node. Run node course.test.mjs market and node course.test.mjs market skip. Serve village on loopback port 8173 with python -m http.server 8173 --bind 127.0.0.1. Run ridge_cycle.py, access.py, simulation.py and lake.py with Python, Chromium and Playwright.

Extract Update 13, launch its serve.py on port 8174 and run offline.py and reset.py from village. Run upgrade.py with the Update 12 and 13 ZIP paths followed by --friends --notes. The new client preserved the active order, five friendships, kite, two sightings and learning records. The packaged reset and JSON restore passed, including a failed storage write. Offline startup, archive integrity and served HTML equality passed. See [test output](evidence/update-13/tests.log).

ZIP SHA-256 `8a660ce9d994face185c819045d60ffa705a6b219883b07f2b1de6c693da0030`

## Performance

Run route_profile.py with the distribution ZIP for the market and add --hill for the climb. Each walk covers 17.1 metres over 80 frames with a 75 ms simulation step after eight warmup frames. Times use real elapsed frames on Linux Chromium 154 with SwiftShader. The westward climb starts at (−7, 15.45) and ends at elevation 4.8 m. Both walks face north.

| Route | Setting | FPS | p95 frame time | Median draw calls |
| --- | --- | ---: | ---: | ---: |
| Ridge | Medium 820 × 600 | 10.49 | 168.5 ms | 56 |
| Ridge | Low 451 × 330 | 33.18 | 56.8 ms | 54 |
| Market | Medium 820 × 600 | 10.79 | 139.4 ms | 44 |
| Market | Low 451 × 330 | 33.38 | 53.2 ms | 40 |

These are single short runs. Medium remains slow in software rendering. The ridge needs more draw calls on both settings. Profile foliage and animated villagers next, then repeat on hardware.

## Open checks

The full campaign and legacy test suites were outside this focused pass. On a physical Windows machine, run py -3 serve.py, open http://127.0.0.1:8174/ in Edge or Chrome and connect a standard controller. Try the outfit selectors, large text, scrolling, reset cancellation, all three lake sightings and summit panning. Check focus after disconnecting and reconnecting the pad. Confirm hardware frame pacing on the west road.

Continue the simulation and character animation work, with native language review and release testing outstanding. No PR or merge. Original game paths match 93cec1c. Main and the legacy branch remain unchanged. No owner decision needed.
