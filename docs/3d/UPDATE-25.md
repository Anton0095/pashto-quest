# Saykanda · Update 25 · Street rendering

[Game commit c610672](https://github.com/Anton0095/pashto-quest/commit/c61067245f7c53905ae4581c430c2981c03ca036) · [Previous build](UPDATE-24.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-25/tests.log)

## What changed

On the morning delivery route, the renderer now submits 10.5% fewer triangles on Medium and 13.0% fewer on Low. Both settings save two draw calls at the median. The tests did **not** establish a consistent improvement in frame pacing. The graphics presets, shadow settings, render dimensions, controls, language content and save format are unchanged.

The obstacle was visible in the draw list at the west stall. The camera could miss a building while still intersecting its bounding sphere. It could also face a distant stand through the solid school wall.

- visibility.ts checks tighter world-space boxes before drawing. For wall occlusion, every corner must project onto one solid panel. The test leaves the doorway open and ignores walls very close to the camera. It skips dynamic pose buffers and shadow refresh frames. The renderer restores visibility after each draw.
- world.ts installs the checks. It and main.ts avoid rewriting unchanged clock, objective and canvas values. PLAY.txt describes the build.
- The panel dimensions follow architecture.ts. Recheck them before remodeling houses, adding openings or allowing transparent walls. Only whole meshes can be skipped. A single visible corner can keep a large batch active.

## Repeated measurements

Chromium 154 with SwiftShader on Linux. Two repetitions per package in order 24, 25, 25, 24. Each run starts at 09:00 with the delivery compass active. After eight warmup frames the player moves east from x = −10 to 7.1 at z = 2.5 over 80 frames. Simulation steps are fixed at 75 ms. Timings use wall time. The last two columns are medians over frames.

| Build | Resolution | FPS by run | 95th percentile frame time (ms) | Draw calls | Triangles |
|---|---|---|---|---:|---:|
| 24 Medium | 820 × 600 | 14.81 / 14.76 | 108.0 / 104.7 | 41 | 30,784 |
| 25 Medium | 820 × 600 | 15.54 / 10.43 | 92.7 / 165.7 | 39 | 27,538 |
| 24 Low | 451 × 330 | 40.37 / 33.23 | 46.5 / 58.5 | 38 | 28,336 |
| 25 Low | 451 × 330 | 36.28 / 39.35 | 51.6 / 50.3 | 36 | 24,640 |

The second Medium run regressed. CPU visibility checks have a cost of their own. These short software-rendered runs cannot isolate that cost from host load. Medium remains below 30 FPS.

## Verification

From village with Node 24, run npm run build. Run visibility.test.mjs, batches.test.mjs, architecture.test.mjs, path.test.mjs, physics.test.mjs, shifts.test.mjs, storage.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. The geometry, route, storage, content and both market progression checks passed. Using 4,000 deterministic boxes, the visibility test independently checked all 1,083 hidden results against eight rays each.

Use Python with Playwright, Pillow and Chromium. Run route_profile.py with each ZIP and --delivery. Run visibility_check.py with the 24 and 25 ZIPs in that order. Both use the market save from the normal course test.

Serve village on loopback port 8173 and run serve.py on 8174. offline.py passed packaged startup, dictionary access and camera movement. upgrade.py with the 24 and 25 ZIPs and --friends --notes --story preserved an active order, story progress, five friendships, two field notes, the kite and learning records.

delivery.py passed a complete cycle delivery, including a wrong answer, retry, pause, reload with cargo, second pickup and one reward.

All five packaged files matched the build byte for byte. Saykanda-3D-Update-25.zip SHA-256 is `8d5c6c7c9d8f480f873f2cc36c75140164afa7f55767671d9d26d0d673ec9e53`.

## Fixed camera comparison

![West stall on Medium](evidence/update-25/street-medium-25.png)

At the west stall, the [previous frame](evidence/update-25/street-medium-24.png) required 41 draw calls and 31,228 triangles on Medium. The same view now takes 36 calls and 25,256 triangles. Low dropped from 39 calls and 30,152 triangles to 34 calls and 24,180 triangles. Both screenshots matched the prior build pixel for pixel.

All 16 fixed comparisons matched across the street, school, east approach, [threshold](evidence/update-25/threshold-medium-25.png), interior, view out the door, nursery and shore on both settings. These checks freeze animation time. They do not cover every camera path or a full day.

## Milestone 6 handoff

Windows GPU performance, human playtesting and a fresh full campaign remain unverified. To check manually, extract the ZIP to a fresh folder, follow PLAY.txt and export a backup. Walk the market in both camera modes, cross the school threshold slowly and turn back toward the entrance. Switch graphics settings and repeat. Check for objects disappearing around the jambs and for pauses during the delivery.

For Update 26, isolate the cost of cached shadow refreshes and the visibility test on the same street. Compare frame times with each independently disabled in a test build before changing any player settings. No owner input required. Work stays on dev/saykanda-3d with no merge or pull request.
