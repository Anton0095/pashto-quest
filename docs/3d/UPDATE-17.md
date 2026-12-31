# Saykanda · Outdoor rendering and camera clearance

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 6b6c90e](https://github.com/Anton0095/pashto-quest/commit/6b6c90e43f4c0d5f3110531fbf11c94a74e4aeb1) · [Update 16](UPDATE-16.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

![Third-person view by Bilal](evidence/update-17/street17render.jpg)

## What changed

In Update 16, a player facing north at x = −5, z = 2.5 could lose the entire third-person view behind a tree. The interaction prompt still appeared. Update 17 raises roadside crowns above the normal mounted camera height while retaining the collision footprint of each trunk. The same location now shows Bilal, the player and the market. The improvements apply automatically. Use Settings → Lower resolution for the lighter graphics tier.

| Fixed camera | Update 16 | Update 17 | Submitted triangles, medium |
| --- | --- | --- | ---: |
| Road by Bilal | [Before](evidence/update-17/street16render.jpg) | [After](evidence/update-17/street17render.jpg) | 35,494 → 29,546 |
| Nursery | [Before](evidence/update-17/nursery16render.jpg) | [After](evidence/update-17/nursery17render.jpg) | 94,354 → 47,062 |
| Lakeshore | [Before](evidence/update-17/shore16render.jpg) | [After](evidence/update-17/shore17render.jpg) | 55,324 → 15,856 |

The initial investigation used isolate16.py with the archived Update 16 HTML, disabling one render group at a time in a temporary browser response. At the nursery with a level camera, removing the bed saved 11,868 triangles, removing Gul saved 1,156 and removing the wetland saved 51,004. At the end of the street route these groups contributed zero triangles. Gul's water particles still issued one offscreen draw call. This rules out visible flowers at that endpoint as the sole explanation for slower street timings.

## Rendering decisions

- village/wetland.ts and flowers.ts simplify tiny water highlights, reeds, leaves and petals. The animals retain their original geometry. The can’s particle stream now has a local bounding sphere for culling.
- batches.ts caches indexed flat-shaded primitive templates. Matching positions with different face normals stay separate. Each cluster of trees has two levels of detail. Distance to the nearest point of its bounds switches the canopy beyond 20 m on medium or 14 m on low. Coming back within 18 or 12 m restores detail. The gap prevents flicker around one threshold. Small details use box distance to avoid drawing distant clusters.
- world.ts uses lighter grass and pebbles. The sun’s existing 1024² target has a sampleable depth attachment. The shared shader uses WebGL 2 filtered depth comparison in place of four manual packed-colour reads. Three’s built-in materials can still use the colour attachment. Low keeps shadows off. The extra texture and alternate tree buffers cost memory. Cached shadows can differ slightly from distant tree silhouettes between refreshes.
- PLAY.txt identifies the build. No changes to controls, vocabulary, saves, learning, rewards, music or quest requirements.

## Performance

Linux Chromium 154.0.8037.57 using SwiftShader. Two short runs per build in the order 16, 17, 16, 17. The first baseline preceded implementation. Each cell lists run one and run two. Medium renders at 820 × 600, low at 451 × 330. The fixed-step street route uses 80 real frame intervals and ends at the same coordinates in all runs. The nursery uses 30 real frame intervals with a level camera. Its triangle totals differ from the tilted camera in the screenshots.

| Scene and tier | Update 16 FPS | Update 17 FPS | Update 16 p95 ms | Update 17 p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Street medium | 11.40 / 9.23 | 18.48 / 16.72 | 138.7 / 178.8 | 81.2 / 89.2 |
| Street low | 40.47 / 37.32 | 44.45 / 46.92 | 47.1 / 49.5 | 48.7 / 44.0 |
| Nursery medium | 10.17 / 9.00 | 16.51 / 16.98 | 150 / 150 | 83.3 / 100 |
| Nursery low | 22.22 / 21.18 | 32.14 / 25.72 | 66.7 / 66.7 | 66.7 / 66.7 |

All four scenes ran faster in both comparisons. Medium still shows long frames. Low nursery frame pacing remains uneven and the second run fell below 30 FPS. The changed canopy also changes what is visible along the street, so this measures the combined update. These results cannot establish 1080p Windows performance or the 60 FPS medium and 30 FPS low hardware goals.

## Verification and reproduction

Use Node 24, Python with Playwright and Pillow, and Chromium. Work from village. [Checks and raw timings](evidence/update-17/tests.log)

1. Run npm run build. Run batches.test.mjs, rounds.test.mjs, physics.test.mjs, storage.test.mjs, pass.test.mjs, flight.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. These passed, including normal transforms, distance thresholds in both directions, indoor exit, schedules, collisions, storage, study and quest checks.
2. Start python -m http.server 8173 --bind 127.0.0.1. Run isolate16.py with the Update 16 ZIP. It depends on the exact archived bundle. Run render_check.py with both ZIPs in order. The candidate HTML used for this check matched the final package byte for byte. Inspect the six screenshots. The first resource test expected identical geometry counts immediately. Low and medium load additional canopy buffers on first use. After warming both tiers, two more low/medium cycles stayed at 83 geometries and three textures, with matching draw and triangle counts per tier. This short check does not rule out long-session leaks.
3. Run route_profile.py with each ZIP, then profile_village.py with each ZIP followed by --garden. Keep other graphics tests idle during measurement.
4. Extract the ZIP, run its serve.py on port 8174 and run offline.py. Run upgrade.py with the two ZIPs and --friends --notes. Archive integrity, HTML byte comparison, single-request startup, offline dictionary and camera passed. The upgrade retained the current order, friendships, kite, lake notes and education record.
5. With the development server still on port 8173, run simulation.py, lake.py and garden.py. Rebinding, [riding in rain](evidence/update-17/ride.jpg), [night](evidence/update-17/night.jpg), reload, offline time advancement and three lake sightings with retries and partial reload passed.
   The nursery passed all four steps, reloads, the growth timer, the bouquet, after-hours signs, older positions and large Roman labels.

ZIP SHA-256 `1b2e8135b3c5590b6dafc57f34cfcd8225948a67f5c5f61b42477bc86229fb97`

## Handoff

This is a development build. The focused rendering pass left the original game paths unchanged against 93cec1c. The legacy suite and the full 14-stage campaign were outside this graphics change. No new language or audio claims. No merge or PR. No owner decision is needed to continue.

Next, improve character proportions, poses and animation in Update 18. Carry forward the outdoor timing checks, especially low-tier nursery frame pacing. Check trouser contrast against sunlit roads. Budget additional character geometry against these measurements.

Physical verification remains open. On Windows, extract the ZIP and run py -3 serve.py. Open http://127.0.0.1:8174/ in Chrome, Edge and Firefox.

- Walk east past Bilal and ride under roadside trees. Try both cameras and pitch limits.
- Compare shadows and switch Lower resolution repeatedly at the nursery, lakeshore and inside the school. Check canopy transitions from the hill and kite.
- Measure 1080p medium on a mid-range GPU and low on a laptop. Record startup time, sustained frame intervals, memory over repeated trips, controller response and graphics errors. Check real hardware before making release performance claims.
