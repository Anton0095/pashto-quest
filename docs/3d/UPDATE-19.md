# Saykanda · Village architecture and library desk

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit d23a244](https://github.com/Anton0095/pashto-quest/commit/d23a2446df314ee83f55fe2750536a1f3a059a93) · [Update 18](UPDATE-18.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

![Library with an open book above the door](evidence/update-19/libraryOutside19.jpg)

## Play

Walk west from the school. Enter the library from the south and approach the [open book](evidence/update-19/book19.jpg) on the desk in the back left corner. Press **E** between lessons. The [desk](evidence/update-19/desk19.jpg) opens the dictionary, grammar journal or **Match the objects**. Six clues refer to things in the room. Choose among three shuffled labels in your selected writing system. A [miss](evidence/update-19/retry19.jpg) explains the choice and allows another try. The [recap](evidence/update-19/recap19.jpg) lists each missed word once. Closing the menu ends the round. No XP, study status or review dates change. Muhammad Jan continues to handle formal challenges outside.

| Building | Exterior | Interior |
| --- | --- | --- |
| [School](evidence/update-19/schoolOutside19.jpg) | Clock set to village time | [Globe and chalk shapes](evidence/update-19/schoolInside19.jpg) |
| [Library](evidence/update-19/libraryOutside19.jpg) | Blue trim and open pages | [Bookcases and reading desk](evidence/update-19/libraryInside19.jpg) |
| [Player home](evidence/update-19/homeOutside19.jpg) | Flower boxes and a small gable | [Woven panel and drawer table](evidence/update-19/homeInside19.jpg) |
| [Garden house](evidence/update-19/gardenOutside19.jpg) | Leafy roof trellis | [Planters and green weaving](evidence/update-19/gardenInside19.jpg) |
| [Lakeside house](evidence/update-19/lakeOutside19.jpg) | Blue parapet | [Pottery and blue weaving](evidence/update-19/lakeInside19.jpg) |

## Design and compatibility

- village/architecture.ts replaces the repeated house construction in world.ts. Five procedural designs use the location order in physics.ts. The existing wall, doorpost and desk collision rectangles are retained exactly, including their order. New decorations stay on walls, overhead or within existing furniture footprints. Furniture placement remains limited to earlier home rewards.
- world.ts checks whether the camera is in a building or can see its southern doorway. Static furnishings share one mesh per room. Exteriors are kept available for cached shadow updates. Simplified market fruit reduces geometry near the street. village.ts drives two independent clock hands from the same minute count as the Journal, including waits and day changes.
- desk.ts and main.ts reuse six existing approved base entries, the display settings and the reference menus. Mounted players and active lessons or challenges cannot open the desk. A bounds check prevents use through the north wall. PLAY.txt gives directions. No changes to saves, audio, translation data or formal assessment.

## Performance

Chromium 154 on Linux using SwiftShader, two runs per build in order 18, 19, 18, 19. The first baseline preceded development. Medium uses 820 × 600 and low uses 451 × 330. Each cell shows both short runs. Street measures 80 frames along the fixed route, school measures 30 frames at art club.

| Scene | 18 FPS | 19 FPS | 18 p95 ms | 19 p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Street medium | 14.37 / 14.51 | 15.28 / 17.72 | 101.5 / 124.1 | 107.4 / 76.5 |
| Street low | 29.73 / 26.38 | 26.30 / 45.89 | 59.4 / 67.4 | 65.7 / 43.6 |
| School medium | 24.66 / 28.13 | 25.72 / 24.32 | 66.7 / 66.6 | 66.7 / 66.7 |
| School low | 60.00 / 54.56 | 58.07 / 60.01 | 16.8 / 33.4 | 16.8 / 16.7 |

Street medium FPS rose on both runs. Low street timing varied considerably and fell below 30 FPS once. Street median draw calls rose by three per tier. School draw calls increased from 18 to 19, with 8,174 triangles compared with 8,190. Windows hardware targets remain unverified.

A separate diagnostic used temporary Update 18 bundles. Keeping the first uploaded limb pose yielded 17.12 FPS on medium versus 18.14 for the unchanged comparison. Replacing detailed torsos and heads with basic volumes yielded 18.61 FPS. Low gave 27.81, 44.57 and 48.68 FPS for frozen, unchanged and plain respectively. These samples do not isolate a reliable single cause of the earlier slowdown. All character movements and costumes are retained.

## Verification and reproduction

Use Node 24, Python with Playwright and Chromium. From village, run npm run build. Run architecture.test.mjs, gait.test.mjs, batches.test.mjs, rounds.test.mjs, physics.test.mjs, storage.test.mjs, pass.test.mjs, flight.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. These passed, including the original collision rectangle comparison, clock angles through midnight, a walk in and out of each room, desk access gates, recovery and both first-stage course paths.

Run route_profile.py with each ZIP and profile_village.py with each ZIP followed by --school. Run isolate18.py in a checkout containing commit 834cef3 for the diagnostic. Its variants are temporary. The script now pins the scene and menu entry points to Update 18 as well. The original run preceded edits to those files.

Start python -m http.server 8173 --bind 127.0.0.1. Run houses.py, houses.py --low, desk.py and reading.py. The first doorway test aimed toward the ceiling close to the threshold, leaving the doorway in the camera bounds. Its enclosed-room assertion timed out. Moving the test viewpoint farther inside and angling down toward the furniture resolved that check. The final build passed all five walks on both medium and low graphics settings.

[Recorded test output](evidence/update-19/tests.log) includes six desk matches, repeated misses, both reference links, Roman-only text, maximum type size and cancellation. The [reading board](evidence/update-19/reading19.jpg) and [mural](evidence/update-19/painting19.jpg) were checked again. Reading retries and reload preserved learning records.

The packaged offline check passed. Running upgrade.py with the Update 18 and 19 ZIPs and --friends --notes preserved the previous order, two field notes, five friendships, the paper kite and learning records. Archive integrity and the byte comparison against the build passed. Saykanda-3D-Update-19.zip has SHA-256 `43ad54cb411c7bf55888aa9323e4ba2196d843bc7ee4f5e6665949089fe31f22`.

## Handoff

On Windows, extract to a fresh folder, follow PLAY.txt, try all five doors, compare the clock with the Journal after waiting, and try a missed match and a retry. Check the crowded street on both graphics settings. Windows hardware performance remains unverified. One low street sample fell below 30 FPS. The full campaign and legacy suite were outside this pass. Most furnishings are fixed and the analog clock repeats every twelve hours. Visual and cultural review remains open.

Update 20 will focus on occupations and daily routines for villagers, with continued measurements on crowded streets. Development stays on dev/saykanda-3d. Main and the legacy backup remain unchanged.
