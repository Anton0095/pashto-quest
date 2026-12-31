# Saykanda · Routes around the village

[Game commit 30c7226](https://github.com/Anton0095/pashto-quest/commit/30c722602974784bcdfadbcf7d7a566278aae74d) · [Previous build](UPDATE-22.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-23/tests.log)

![Route around the school and western market](evidence/update-23/schoolMap23.jpg)

## Play

After inviting Medina, choose **Journal → An apple for a story → Track errand**. Face the direction shown by the [compass](evidence/update-23/schoolCompass23.jpg) and move forward. The distance beside the name covers the remaining route. The second distance tells you how far to the next bend. Open the map to see the gold route with dots at turns.

The route follows the next worker and adjusts as you move. At home it leads out through the [south door](evidence/update-23/homeMap23.jpg). The [donkey](evidence/update-23/marketMap23.jpg) and [cargo cycle](evidence/update-23/cycleMap23.jpg) require more space than a walker. Dismount to speak with the worker. Off duty, the Journal retains the next-stop wait option.

## Design and acceptance

This increment extends milestone 6 errand tracking for Laila and Farid. There are no new save fields, translation changes or learning rules.

- physics.ts shares the movement radii and building restrictions with path.ts. The search uses a quarter-metre grid of static collision footprints. It checks straight segments against the actual rectangles, removes unnecessary bends, and keeps extra space around corners when possible. A route can be reused while the next segment remains clear. A mode change or a new market wall invalidates the grid.
- world.ts creates one planner. compass.ts, main.ts, chart.ts and game.ts use it for the arrow and map. Striped stands identify the two main market counters. PLAY.txt describes the controls.
- An initial controller run took the donkey around the library because the grid margin blocked the west lane. Reducing only the extra planning margin for mounts reopened the lane. The test now measures 8.47 m and checks that the route stays under 12 m. Collision radii remain 0.31 m on foot and 0.58 m while riding.
- path.test.mjs moves through proposed segments using the game physics. It covers the five house exits, stalls, lake, nursery, trees, sampled worker shifts, changing travel mode, a new barrier and a sealed path. When no route is available, the compass hides the arrow and gives a recovery hint.

## Reproduce

From village with Node 24 and installed dependencies, run npm run build. Run path.test.mjs, physics.test.mjs, architecture.test.mjs, storage.test.mjs, shifts.test.mjs, rounds.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market for both early progression paths and the normal test fixture.

Use Python, Playwright and Chromium. Serve village on loopback port 8173. Run directions.py for simulated analog movement following only the live arrow, and tracking.py for the tracking workflow. Run serve.py on 8174 for offline.py. Run upgrade.py with the Update 22 and 23 ZIPs and --friends --notes --story. The packaged upgrade preserved the active apple delivery, order, five friendships, field notes, kite and education. The offline check passed.

The five packaged files passed CRC and byte comparison. SHA-256 for Saykanda-3D-Update-23.zip is `f8da506a4f7d6c6eb917120dd5d33c9d441d3990f44725e695222979664720bc`.

All five compass runs reached Laila. The simulated controller walked from behind the school and from home, rode both mounts through the market lane, and rode from the [lakeshore](evidence/update-23/lakeMap23.jpg). The tracking checks passed camera turns, waiting, reload, lunch overlap, completion, indoor exit and education isolation.

## Performance and handoff

One 80-frame street walk per tier using route_profile.py with the Update 23 ZIP and --track in Chromium 154 on Linux SwiftShader.

| Tier | FPS | p95 frame time | Median draw calls |
| --- | ---: | ---: | ---: |
| Medium 820 × 600 | 12.41 | 158.6 ms | 41 |
| Low 451 × 330 | 40.56 | 46.3 ms | 38 |

Medium frame pacing remains a concern. These short samples cannot establish hardware readiness. Physical Windows performance, human playtesting and the full campaign remain unverified. On Windows, extract to a fresh folder, follow PLAY.txt, try tracking from home and the lakeshore, ride the west lane, dismount, and compare frame pacing while turning on both tiers.

Routes guide the player around static obstacles. Moving crowds can still cross the route and the grid can miss tight shortcuts. Tracking remains specific to An apple for a story. Next proposed Update 24 work is extending this guidance to market orders, including changes of destination after collection. No owner input is required. Work stays on dev/saykanda-3d without a merge or pull request.
