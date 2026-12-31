# Saykanda · Update 26 · Sun shadows

[Game commit](https://github.com/Anton0095/pashto-quest/commit/572cf9d5601fe4e9d522526439ff09cd53cd603d) · [Previous build](UPDATE-25.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-26/tests.log)

## Playing on a slower device

In Settings, turn off **Sun shadows** to keep full resolution and the normal distance for trees and characters. Compare [shadows on](evidence/update-26/hour26.png) and [shadows off](evidence/update-26/unlit26.png) from the same spot. For more speed try Lower resolution. It temporarily disables the shadow control. Returning to full resolution restores the previous choice.

![Graphics controls](evidence/update-26/settings26.png)

The preference defaults to on and stays in this browser on the same origin. main.ts stores it separately from the character. Exporting or resetting a character leaves it alone. The character format, language data and rewards are unchanged.

## What the test builds showed

The diagnostic builds used Update 25 with one change at a time. The morning delivery route started at 09:54 to cross 10:00. Chromium 154 with SwiftShader used an 820 × 600 drawing buffer. The test recorded one run per variant, so the numbers are exploratory.

| Variant | Shadow refresh frames | FPS | p95 frame time | Median triangles |
|---|---|---:|---:|---:|
| Original | 1, 42 | 13.13 | 138.1 ms | 28,946 |
| Hold the initial shadow map | 1 | 16.09 | 91.7 ms | 28,946 |
| Disable Update 25 visibility checks | 1, 42 | 15.29 | 94.0 ms | 33,332 |
| Disable sun shadows | None | 20.08 | 85.6 ms | 28,946 |

One hourly refresh cannot explain a sustained slowdown throughout the route. Freezing the map would also leave shadows pointing the wrong way. The new setting avoids both the refresh and sampling the map. world.ts resizes the drawing buffer in one operation, leaving the sun camera alone. It rebuilds the map when shadows are re-enabled. visibility.ts keeps world bounds in a weak map, rechecks changed transforms and geometry, and reuses visibility decisions while the camera stays fixed. Dynamic pose buffers remain excluded.

## Packaged runs before the live switch fix

The same market route as Update 25 started at 09:00. The test covered 80 frames after eight warmup frames with 75 ms simulation steps. The player moved from x = −10 to 7.1 at z = 2.5. The order was 25, 26, 26 without shadows, then the reverse. Timings reflect elapsed wall time.

| Package | Pixels | FPS by run | p95 frame time by run (ms) |
|---|---|---|---|
| 25 default | 820 × 600 | 13.61 / 15.42 | 104.6 / 108.1 |
| 26 default | 820 × 600 | 17.61 / 15.09 | 85.4 / 98.1 |
| 26 shadows off | 820 × 600 | 25.03 / 23.70 | 65.2 / 75.3 |
| 25 Low | 451 × 330 | 38.97 / 36.77 | 48.2 / 48.4 |
| 26 Low | 451 × 330 | 39.81 / 37.02 | 48.1 / 48.1 |

All full-resolution runs submitted 39 calls and 27,538 triangles at the median. Low submitted 36 and 24,640. Turning off shadows produced the clearest speed improvement. Default FPS overlapped across versions. Even without shadows, full resolution remained below 30 FPS on this machine.

## Final ZIP after the live switch fix

A repeat of the 09:00 route yielded 13.91 FPS with shadows, 25.04 FPS at the same resolution without shadows and 30.63 FPS on Low. The corresponding p95 frame times were 112.8, 64.1 and 63.8 ms. All three reached the same destination.

## Testing and reproduction

Use Node 24, Python, Chromium and Playwright in village. Run npm run build. With Node, run visibility.test.mjs, batches.test.mjs, architecture.test.mjs, path.test.mjs, physics.test.mjs, shifts.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market skip and node course.test.mjs market. These checks passed, including visibility invalidation on turns, clipping, geometry and transform changes, 1,083 independent occlusion checks, save recovery, navigation and both progression paths.

Run route_profile.py with each ZIP and --delivery. Add --no-shadows for the new setting. To reproduce the exploratory test, copy shadow_probe.mjs and route_profile.py into an Update 25 village checkout with dependencies installed. Run node shadow_probe.mjs and pass each temporary ZIP in /tmp to route_profile.py with --probe --hour --delivery. The diagnostic variants depend on the source layout and are excluded from the playable ZIP.

Run shadow_check.py with the Update 25 and 26 ZIPs. It counts 1024 × 1024 shadow viewports and compares screenshots. The first test exposed a stale shader after switching shadows off while playing. The final build invalidates the affected materials when the mode changes. Switching back restored the same PNG. Two window resizes generated two extra passes on Update 25 and zero on Update 26. Both versions refreshed at 10:00 and produced identical pictures. Reloading with shadows disabled, toggling Low and restoring the full-resolution preference passed.

Serve village on loopback port 8173 and run serve.py on 8174. offline.py verified startup, dictionary and camera. upgrade.py with both ZIPs and --friends --notes --story preserved an order, story, notes, friendships, kite and learning records. delivery.py completed a cycle order, including a wrong answer, retry, pause, cargo reload and one reward.

All five files passed archive integrity and byte comparison. SHA-256 for Saykanda-3D-Update-26.zip is `a066f10b85bf22580bd7839170f995997b63e53bf969fad8d9902b2dea13da16`.

## Milestone 6 handoff

Physical Windows hardware, other browsers and a fresh full campaign remain unverified. Frame time varies on the shared Linux host. On Windows, try the west market, switch shadows twice, resize the window, enter the school, then turn around at the doorway. Check the hour transition and reload your save. Future geometry edits that change static vertex data in place must also invalidate the cached bounds.

Proposed Update 27 work is to play through the newcomer storyline from a clean save, identify where the player lacks direction between lessons and community events, and improve those transitions. No owner input required. Work stays on dev/saykanda-3d with no merge or pull request.
