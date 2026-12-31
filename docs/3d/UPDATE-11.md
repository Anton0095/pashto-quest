# Saykanda · Three winds trail

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 1d6c48c](https://github.com/Anton0095/pashto-quest/commit/1d6c48c302cd3fc91f346c968bd237093dc93384) · [Previous build](UPDATE-10.md) · [Play guide](../../village/PLAY.txt) · [Master brief](BRIEF.md)

![View from the summit](evidence/update-11/summit11.jpg)

## Playing the trail

After inviting Medina, open the Journal with J between lessons. Choose [Three winds trail](evidence/update-11/guide11.jpg), then Track the trail. Follow the [gold path](evidence/update-11/map11.jpg) west from the south side of your home. Press E near each post and match the Pashto word to its English meaning. A [hint](evidence/update-11/retry11.jpg) helps after a miss. Each correct match raises a [pennant](evidence/update-11/raised11.jpg). Visit the posts in any order. At the summit with all three raised, select Open summit lookout, [pan](evidence/update-11/north11.jpg) with movement controls and return with E.

## Design and compatibility

- village/terrain.ts combines roads and grass into one surface and replaces the isolated peaks with a folded skyline. The southwest rise reaches 4.8 metres. physics.ts samples the same triangles. world.ts, village.ts and cargo.ts use elevation for the camera, scenery, player, donkey and cycle. The distant mountain ring remains scenery.
- trail.ts reads the existing tree, mountain and sky dictionary entries. lookout.ts draws signs and moving cloth, handles retries and controls the summit view. chart.ts and main.ts connect the map, journal and controls. This optional reference activity leaves XP, study history and review dates unchanged. No new language content, recordings or music.
- save.ts and recovery.ts share a decoder for startup and imported files. Only positions overlapping a new post move to a clear spot just south of it. A broader early check could move legal nearby saves. A regression test now covers both cases. Completed markers persist in an optional list. Tracking and camera angles reset. Export before updating, since older clients can reject a save containing trail progress.

## Verification

See [test output](evidence/update-11/tests.log). From village with dependencies installed, run npm run build. Run rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs with Node, then node course.test.mjs market skip. Start python -m http.server 8173 --bind 127.0.0.1 in that directory. Run trail.py, lake.py and simulation.py sequentially using Python with Playwright and Chromium. The first two generate normal Stage 1 fixtures. An early lake setup failed the unrelated postcard assertion when the shelf supplied duplicate prompts. course.test.mjs now selects distinct Pashto and English labels like the village UI. The rerun passed.

The final walk covered retries, partial and complete saves, climbing, panning, descent, legacy positions and mounted ascent with reload and dismount. The lake and weather regressions passed. A separate run of offline.py against the extracted serve.py on port 8174 confirmed offline dictionary and camera operation. Run upgrade.py with the Update 10 and 11 ZIP paths in order and flags --friends --notes. Both packaged clients used one browser origin. The new client preserved two lake notes, five friendships, the kite, the active order and learning data. Archive integrity and extracted HTML equality passed.

ZIP SHA-256 `79a36a2150a684491ed0598616edbcf442f1cded163bc076f100125d597a94a0`

## Market walk

Run route_profile.py with each ZIP separately after creating the normal fixture. Linux Chromium 154 using SwiftShader walked east from (−10, 2.5) to (7.1, 2.5) facing north. After eight warmup frames, 80 frames advanced simulation time by 75 ms each. FPS and 95th percentile frame time use real time. Each column pair shows Update 10 followed by Update 11.

| Setting | FPS | p95 frame time | Median draw calls |
| --- | ---: | ---: | ---: |
| Medium 820 × 600 | 8.44 → 11.61 | 165.6 → 144.7 ms | 60 → 44 |
| Low 451 × 330 | 34.81 → 38.77 | 50.9 → 49.7 ms | 55 → 40 |

These single short runs cover the market only. Medium remains slow in software rendering. The full campaign, legacy suite, gamepad and physical Windows hardware were outside this focused pass. Legacy game paths were checked against 93cec1c. No PR or merge. Main and the legacy branch remain at 93cec1c.

## Next checks

- On Windows, export a backup, extract the ZIP, run py -3 serve.py, then open http://127.0.0.1:8174/ in Edge or Chrome. Check the trail at both graphics settings, reload after two pennants, finish the third and check that the summit camera returns to the player. Repeat with large text and a controller.
- Next development pass should measure hill and village frame times with moving villagers, check cargo cycle clearance on slopes, and test controller focus and large text. Full simulation, native language review and release verification remain open. No owner decision is needed for further development.
