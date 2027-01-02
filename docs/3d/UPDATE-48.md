# Saykanda · Update 48 · Sun shadow sampling

[Game commit 8a83c39](https://github.com/Anton0095/pashto-quest/commit/8a83c39c1062b1e73c953a700642f1a1eecce5eb) · [Previous build](UPDATE-47.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-48/tests.log)

The village shader now reads the sun's shadow coordinates directly. Its directional light uses an orthographic camera, so the fourth coordinate stays at one. Removing the division saves arithmetic for every shaded fragment on the opaque village surfaces. A perspective shadow camera would require the division again. Map resolution, filtering, bias, refresh schedule and graphics defaults are unchanged. There is no save change.

## Street crossings

The new TRAVEL_CACHED mode runs the Stage 14 street route at 09:00 with full graphics, fixed 820 × 600 resolution and a 1024 × 1024 shadow map. Each run checked the initial shadow pass, zero refreshes during the route and all three endpoints. The game clock advances by 75 ms on each of 80 movement frames per crossing and stands still outside the crossings, so the test is insensitive to how long each browser takes to start.

The table combines the last two crossings. FPS uses elapsed callback time. The 95th percentile shows longer frame intervals. A separate first-crossing result appears in the log. The Firefox run tested Update 48 first and Chromium tested Update 47 first.

| Browser | Build | FPS | 95th percentile |
|---|---|---:|---:|
| Firefox ESR 153.8 | 47 | 24.6 | 84 ms |
| Firefox ESR 153.8 | [48](evidence/update-48/firefoxcurrent48.jpg) | 33.9 | 59 ms |
| Chromium 154 | 47 | 12.6 | 165.8 ms |
| Chromium 154 | [48](evidence/update-48/chromiumcurrent48.jpg) | 13.8 | 109.2 ms |

These are short, single runs on a shared Linux software renderer. Timing can vary with system load and driver behaviour. No hardware speedup is established. The adaptive noon run from Update 47 used a different clock, resolution and weather.

### Screening

The profile48 and ortho48 sections of the log are preliminary Chromium experiments on disposable copies. They used the same steps during movement, with the game clock still running during startup and between crossings. The original shader measured 12.5 and 12.1 FPS. A conditional check for equal sunlit and shaded colours measured 10.5 FPS. Combining that check with direct coordinates measured 13.3 FPS. Direct coordinates alone measured 16.2 FPS. A diagnostic run that forced full sunlight measured 14.4 FPS and visibly removed shadows. Only the direct coordinates change shipped. The release48 section uses the final timing controls.

## Visual checks

The comparison uses lossless Chromium screenshots of both archives and a third capture with shadows switched off. The third capture checks that the camera can actually see shadows. Removing a division by an interpolated constant can slightly alter the final rounding. The initial market check found 19 different pixels and failed an exact comparison. The new test reports changed pixel counts and allows a one-level difference per 8-bit channel on at most 0.05% of a view. The existing strict shadow-toggle test remains unchanged.

| View | Pixels affected by switching shadows off | Pixels changed from Update 47 |
|---|---:|---:|
| [Market](evidence/update-48/market-shadows.png) | 92,724 | 19 |
| [Rain](evidence/update-48/rain-shadows.png) | 102,249 | 1 |
| [House](evidence/update-48/house-shadows.png) | 484,604 | 0 |
| [Evening](evidence/update-48/evening-shadows.png) | 145,148 | 1 |

Across 1,968,000 pixels, 21 changed by at most one channel level. With shadows disabled, the market screenshots were identical.

Indoor context recovery still submitted 54 shadow draws with 37,502 triangles before and after restoration. The shadow preference script ran twice against Update 48 to check repeatability, live switching, resizing and the hourly refresh. The historical 34 and 35 labels here both refer to Update 48. The cross-version measurements are in fpixels48. The atmosphere and adaptive controller unit tests also passed.

## Reproduction

From village, run npm run build and node course.test.mjs weekly. Start python serve.py for the current build or launch serve.py from the extracted previous archive to repeat the baseline. Use one server at a time on port 8174. The timing comparison here used the two byte-matched HTML files on a separate loopback server with TRAVEL_URL. Browser checks use Puppeteer Core 24 with FIREFOX_PATH, Python Playwright and Pillow. Chromium ran under SwiftShader and Firefox under Xvfb with software WebGL. These isolated tests relaxed sandbox restrictions. Keep normal browser security settings when playing.

```sh
TRAVEL_CACHED=on node travel.cjs current48 chromium firefox
python shadow_pixels.py /workspace/Saykanda-3D-Update-{47,48}.zip
python indoor_shadow_check.py /workspace/Saykanda-3D-Update-48.zip
python shadow_check.py --current /workspace/Saykanda-3D-Update-{48,48}.zip
node atmosphere.test.mjs
node resolution.test.mjs
```

## Milestone 7 remains open

Next, measure how much rendering work goes into surfaces hidden behind nearer objects on the market route. The [Windows checklist](UPDATE-34.md), physical hardware checks, human playthrough and qualified Pashto and audio review remain open.
