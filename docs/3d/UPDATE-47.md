# Saykanda · Update 47 · Weather transitions and indoor shadow recovery

[Game commit 99430ae](https://github.com/Anton0095/pashto-quest/commit/99430ae9925b45cfbf18d5d386c4b429f904a0ee) · [Previous build](UPDATE-46.md) · [Play guide](../../village/PLAY.txt) · [Measurements and ZIP checksum](evidence/update-47/tests.log)

## What changed

Sky colour, fog, sunlight and stars now respond gradually as a storm approaches or clears. The transition spans six game minutes on each side of the weather change, about six seconds of uninterrupted play in total. Rain and snow fade in and out within their scheduled periods. The clock, seasonal schedule, indoor shelter, reduced graphics and progress format keep their existing behaviour. The game calculates the blend from the village clock so loading or waiting immediately shows the right conditions.

| Before rain | Around noon | Steady rain |
|---|---|---|
| ![Clear](evidence/update-47/clear47.jpg) | ![Transition](evidence/update-47/noon47.jpg) | ![Rain](evidence/update-47/rain47.jpg) |

The game normally skips outdoor scenery when the camera faces away from a closed room's doorway. Restoring a lost WebGL context from this view could cache an incomplete sun shadow map until its next refresh. The recovery path now brings back the exterior geometry before rendering the replacement map.

## Measurements

The Stage 14 route starts at 11:44 in clear weather. Each run crosses the same street three times at 820 × 600 with adaptive resolution enabled. Averages and 95th percentile frame intervals cover the last two crossings. The first crossing is logged separately. Widths show the drawing buffer over the whole run.

| Browser | Sun shadows | Widths | FPS | 95th percentile |
|---|---|---|---:|---:|
| Chromium 154 | [On](evidence/update-47/chromiumon47.jpg) | 820 → 697 → 598 → 492 | 20.0 | 95.8 ms |
| Chromium 154 | Off | 820 → 697 → 598 → 492 | 29.3 | 68.9 ms |
| Firefox ESR 153.8 | [On](evidence/update-47/firefoxon47.jpg) | 820 → 697 → 598 | 32.0 | 81 ms |
| Firefox ESR 153.8 | Off | 820 | 38.3 | 49 ms |

Each shadows-on run refreshed the 1024 × 1024 map once at noon. Both shadows-off runs recorded zero refreshes. Changing the sky adds no per-frame map rebuilds. Shadow direction still moves in hourly steps. If travel stutters, try turning off Sun shadows in Settings.

These are individual runs on a shared Linux software renderer. Adaptive resolution chose different widths in Firefox. CPU load and timing also vary, so the results cannot isolate the cost of a shader or establish hardware performance. Update 46 measured 21.5 FPS and 88.4 ms on the Chromium shadows-on route. This update makes the weather transition gradual, with no demonstrated speedup over that baseline.

## Verification

The atmosphere test samples 72 boundaries over four seasons, including midnight, dry intervals, rain and snow. The browser test follows the WebGL background colour through noon with a stationary camera. The indoor recovery test compares the number and size of shadow draws before and after a simulated context loss in the player's house.

Reproducing the indoor issue on Update 46 reduced the map from 54 draws (37,502 triangles) to 25 (18,786). Update 47 restored all 54 draws in the same order with matching sizes. This measures geometry submitted to the shadow map. The test does not compare individual shadow pixels.

From village, build with npm run build, prepare the weekly fixture with node course.test.mjs weekly and start python serve.py in another terminal. Browser checks use Python Playwright and Puppeteer Core 24. The isolated runner uses Chromium with SwiftShader and Firefox with software WebGL under Xvfb, with sandbox restrictions relaxed for these tests. Keep normal security settings for play.

```sh
node atmosphere.test.mjs
node resolution.test.mjs
python weather_check.py
python indoor_shadow_check.py /workspace/Saykanda-3D-Update-47.zip
for browser in chromium firefox; do
  for shadows in on off; do
    TRAVEL_NOON=$shadows TRAVEL_PACING=adaptive node travel.cjs "${shadows}47" "$browser"
  done
done
```

The shadow comparison script uses historical labels 34 and 35 for the two supplied builds, Updates 46 and 47 here. The screenshots for that test cover stable weather at 10:00.

## Milestone 7 remains open

Next, profile the cost of sampling shadows between map refreshes and compare visual detail on the same route. The [Windows checklist](UPDATE-34.md), physical hardware checks, human playthrough and qualified Pashto and audio review remain open.
