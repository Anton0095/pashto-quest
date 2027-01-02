# Saykanda · Update 46 · Adaptive resolution

[Game commit d12621b](https://github.com/Anton0095/pashto-quest/commit/d12621ba61a7e80f5e29a1c2396fad533d14cd01) · [Previous build](UPDATE-45.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-46/tests.log)

## Playing

Open Settings → 3D graphics → Adaptive resolution. The switch starts off. Turn it on if movement stutters and you can accept a softer 3D view. The HUD and menus keep their usual resolution. Turn it off to restore the selected resolution immediately. The preference stays on this device outside the progress export. If storage fails, the switch works until reload.

![Adaptive resolution in Settings](evidence/update-46/settings46.jpg)

## How it responds

The renderer samples real frame intervals during play. Two consecutive one-second windows averaging over 38 ms lower the resolution by one step. Six consecutive windows below 23 ms restore one step. A steady 30 FPS keeps the current level. Each interval contributes at most 100 ms. Gaps over one second clear the timing history, as do menus and focus or graphics interruptions.

Normal steps use 100%, 85%, 73% and 60% of the selected maximum on each axis. Lower resolution starts at 55% of the viewport and stops after the 73% step, around 40% of the viewport. The controller respects the existing pixel budgets and avoids shrinking below 320 × 240 where the original buffer permits. Resizing resets the scale. The simulation clock and save format are unchanged.

## Stage 14 street measurements

Each run crossed the street three times at 820 × 600. Results combine the last two crossings. The 95th percentile measures the interval between frame callbacks. Smaller values mean fewer long waits.

Update 46 used real frame timing, normal graphics and sun shadows off.

| Browser | Mode | Width in pixels | FPS | 95th percentile |
|---|---|---|---:|---:|
| Chromium 154 | [Fixed](evidence/update-46/chromiumfixed46.jpg) | 820 | 11.1 | 175.8 ms |
| Chromium 154 | [Adaptive](evidence/update-46/chromiumadaptive46.jpg) | 820 → 697 → 598 → 492 | 25.5 | 87.3 ms |
| Firefox ESR 153.8 | Fixed | 820 | 45.4 | 38.0 ms |
| Firefox ESR 153.8 | [Adaptive](evidence/update-46/firefoxadaptive46.jpg) | 820 | 31.3 | 71.0 ms |

Chromium still fell short of 30 FPS. Firefox never crossed the sustained slowdown threshold and kept the full buffer. Its slower adaptive run warrants further testing. One short run per configuration on a shared software renderer cannot establish the cause or predict hardware performance.

An earlier screening experiment used scratch copies of Update 45 with only the lower-resolution ratio varied. These used reduced graphics and 80 fixed simulation steps of 75 ms per crossing. Compare sizes within this experiment separately from the real-time runs above.

| Buffer | Chromium FPS | Chromium 95th | Firefox FPS | Firefox 95th |
|---|---:|---:|---:|---:|
| 820 × 600 | 13.8 | 128.6 ms | 21.1 | 109.0 ms |
| 451 × 330 | 20.1 | 108.4 ms | 42.1 | 42.0 ms |
| 328 × 240 | 35.1 | 61.9 ms | 55.7 | 24.0 ms |

## Verification

The build and five packaged file comparisons passed. Controller and browser checks covered timing thresholds, recovery, menu pauses, preference persistence and blocked writes. Additional checks passed for startup, high DPI, offline storage recovery, context loss, focus changes, mouse, simulated controller and mock microphone. Fixed graphics screenshots matched Update 45 with shadows on, off and reduced graphics. The shadow script labels the two supplied packages 34 and 35 in the log, corresponding here to Updates 45 and 46.

From village, run npm run build and start python serve.py. For the real-time route use Puppeteer Core 24 with Chromium at /usr/bin/chromium and FIREFOX_PATH set to Firefox. The isolated Linux runner used SwiftShader in Chromium and software GL under Xvfb in Firefox with WebGL forced. Sandbox restrictions were relaxed in the runner. Keep browser security defaults for normal play.

```sh
node resolution.test.mjs
node course.test.mjs weekly
python resolution_check.py
TRAVEL_PACING=fixed node travel.cjs fixed46 chromium firefox
TRAVEL_PACING=adaptive node travel.cjs adaptive46 chromium firefox
```

The UI check requires Python Playwright. The recorded run order was Chromium fixed, Chromium adaptive, Firefox adaptive, Firefox fixed.

## Milestone 7 remains open

Next, repeat the comparison with shadows enabled and during changes in lighting. The [Windows checklist](UPDATE-34.md), physical GPU and input checks, human playthrough and qualified Pashto and audio review remain open.
