# Saykanda · Update 45 · Distant market and courtyard

[Game commit c7e3368](https://github.com/Anton0095/pashto-quest/commit/c7e3368a0badd0367ece15e5acd611ef67d1ca56) · [Previous build](UPDATE-44.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-45/tests.log)

**Milestone 7 remains open.** This build reduces the amount of geometry submitted on the main street. Frame timing varied substantially across runs. The game retains the existing controls, collision shapes, lessons and save format.

![Full courtyard detail on approach](evidence/update-45/yard4.jpg)

## Rendering changes

A trace identified the four northern market counters and courtyard as large recurring meshes from across the village. In reduced graphics, world.ts and batches.ts switch the geometry of each existing mesh before visibility checks. Distance is measured to the nearest point on its full bounds. Beyond 16 metres the object uses a simpler model. Moving within 14 metres restores detail. The gap prevents rapid switching. Narrow camera views below 55 degrees and normal graphics use full detail.

`cargo.ts` keeps each counter, striped canopy, row of products and bottle cap colours. `court.ts` uses simpler disc surfaces and wall decorations. All five objects retain one mesh each. Both geometry variants are prepared at startup, trading some memory for fewer triangles at distance.

| Landmark | Full triangles | Distant triangles |
| --- | ---: | ---: |
| Bread or apple counter | 1,260 | 596 |
| Water or milk counter | 1,860 | 636 |
| Courtyard | 2,040 | 892 |

## Stage 14 travel measurements

Each run used three identical 80-frame crossings with 75 ms simulation steps. The table covers the last 160 frames after the initial crossing. FPS uses elapsed time. Frame p95 is the 95th percentile interval between animation callbacks. Work p95 measures synchronous callback duration, including instrumentation. It excludes asynchronous GPU completion. Triangle counts are medians per frame.

| Run | Browser | Update | FPS | Frame p95 (ms) | Work p95 (ms) | Triangles |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| First | Chromium | 44 | 36.0 | 54.2 | 4.9 | 25,688 |
| First | Firefox | 44 | 58.9 | 20.0 | 6.0 | 25,688 |
| First | Firefox | 45 | 49.4 | 37.0 | 9.0 | 22,356 |
| First | Chromium | 45 | 19.7 | 102.9 | 18.9 | 22,140 |
| Repeat | Chromium | 45 | 36.4 | 55.2 | 4.9 | 22,140 |
| Repeat | Chromium | 44 | 24.2 | 77.9 | 7.1 | 25,688 |
| Repeat | Firefox | 44 | 36.5 | 65.0 | 19.0 | 25,688 |
| Repeat | Firefox | 45 | 42.4 | 50.0 | 11.0 | 22,140 |

The first Chromium run on Update 45 overlapped the start of a gameplay test near the end. The repeat ran separately, reversing the order within each browser. These results support a reduction in geometry. They do not establish consistent FPS gains. Callback execution usually occupied a fraction of the frame interval. Browser scheduling, compositing and GPU waits still need separate measurements.

[Chromium street view](evidence/update-45/chromiumcurrent45.jpg) · [Firefox street view](evidence/update-45/firefoxcurrent45.jpg) · [Market close-up](evidence/update-45/firstStand24.jpg) · [Evening courtyard](evidence/update-45/lanterns7.jpg)

## Verification and reproduction

The landmark tests exercised 100 switching cycles per model, checked bounds and finite attributes, and verified the original geometry returned on approach, zoom and normal graphics. Chromium completed the delivery with a wrong answer, retry, reload and single reward. The courtyard route checked three matches, kite flight, five friendships, evening lanterns, study isolation, wall clearance and market dialogue. The supporting geometry, motion, collision, storage and learning checks passed.

Follow [setup](HANDOFF.md) in village. Use npm run build, start python serve.py and python -m http.server 8173 --bind 127.0.0.1 separately and supply Puppeteer Core 24, FIREFOX_PATH and a display. Generate the weekly fixture if needed. For comparisons, serve the extracted Update 44 archive separately on port 8175 using a copy of its launcher with the port adjusted. Run the travel tests sequentially.

    node course.test.mjs weekly
    node travel.cjs current45 chromium
    TRAVEL_URL=http://127.0.0.1:8175/ node travel.cjs prior45 chromium firefox
    node travel.cjs current45 firefox
    node landmarks.test.mjs
    python delivery.py
    python courtyard.py

Linux Chromium 154 ran headless using SwiftShader. Firefox ESR 153.8 ran on Xvfb with software GL and WebGL forced on. Both used 820 × 600 viewports and 451 × 330 drawing buffers. Chromium sandboxing and Firefox content sandboxing were disabled in the isolated runner. Retain normal browser security settings for play.

Next, compare frame pacing at several drawing buffer sizes to isolate pixel cost and inspect long frames before further changes. Physical [Windows testing](UPDATE-34.md), a human playthrough, qualified Pashto review and audio verification remain open. Work remains on dev/saykanda-3d. No owner decision is needed for the next pass.
