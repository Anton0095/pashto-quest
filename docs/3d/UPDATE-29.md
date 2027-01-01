# Saykanda · Update 29 · Guests at the door

[Game commit d30b0bd](https://github.com/Anton0095/pashto-quest/commit/d30b0bded319c10d12b8193f730474466ff9995f) · [Previous build](UPDATE-28.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-29/tests.log)

![Bilal and Medina approach the welcome sign](evidence/update-29/turn29.jpg)

## Try the visit

1. After the Stage 1 library challenge, select **Journal → Track reading circle**. Help Bilal check the sign, buy a lamp if needed and place it at home.
2. Interact again and host. Watch the guests [enter in single file](evidence/update-29/door29.jpg) and [turn toward the book](evidence/update-29/seats29.jpg). After they [sit down](evidence/update-29/welcome29.jpg), interact to read with Medina.
3. On a separate run, click **Skip arrival** or press Interact (default E). Check that it takes another press to start reading. Walk outside before reading and return to host again.
4. Try reloading at the threshold. The guests should be seated and ready to read. Steady scenic views in Settings and the system reduced-motion preference both bypass the walk.

## Implementation

This milestone 6 increment stages the last stretch from the lane to the stools. The 7.6 seconds of animation use three fixed camera angles. Earlier travel from the village and departure remain offscreen.

- gathering.ts starts the scene after saving the visit. The animation clock stays in memory. Restoring the visit skips straight to the seated pose without needing a save migration. The existing story owns the lesson and reward logic.
- arrival.ts defines two curved paths, staggered entry, turning, seating and camera positions. Denser distance sampling resolved a speed spike at the bend. The hip moves back as the thigh rotates to keep the feet planted.
- room.ts shares stool positions with the animation. game.ts uses the existing jointed characters during the walk and switches back to cached poses afterward.
- main.ts pauses exploration and village time during the walk and handles skipping. Opening the Journal or Settings also ends the scene. PLAY.txt describes the controls.

## Verification

Build with npm run build in village on Node 24. Run node course.test.mjs market to create the Stage 1 fixture. Serve village on loopback port 8173 and run python serve.py on 8174 for the packaged offline check. Browser scripts use Python, Playwright and Chromium.

- The TypeScript build, 14-stage normal course simulation and checks for batches, architecture, gait, seated poses, visibility, physics, shifts, storage and voice manifests passed.
- path.test.mjs sampled both routes at 120 Hz against the village collision map. Minimum centre separation was 1.217 metres. The test also checks speed, turn continuity, foot placement and final seating.
- arrival.py uses a controlled frame clock for the complete walk, doorway reload, keyboard and button skips, leaving and hosting again, steady views and reduced motion. It checks the saved time and education records.
- circle_route.py and evening.py cover guidance, hosting, reload, retries and the story reward. offline.py checks local startup and offline interaction. upgrade.py with both ZIPs and --friends --notes --story checks saved progress across Updates 28 and 29.
- The archive passed its integrity check and all five files matched the build byte for byte. SHA-256 for Saykanda-3D-Update-29.zip is `03deaa37e286e404d0ce07eecd7867de3786d297e00880f1bde28c515b062fc0`.

## Performance and handoff

One 80-frame run of route_profile.py with the ZIP and --delivery reached the market endpoint in both presets on Linux Chromium 154 with SwiftShader. These numbers describe the market route. Performance during the arrival scene was not benchmarked.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 19.04 | 76.1 ms | 39 |
| Low | 451 × 330 | 46.32 | 43.6 ms | 36 |

Software rendering varies with host load. Physical Windows hardware, a physical controller and a human full-campaign playthrough remain unverified. The fixed paths depend on the current doorway and furniture positions. Check the shots again after any layout change.

Proposed Update 30 adds a farewell walk after the reading, with the story reward secured before departure. No owner input required. Work stays on dev/saykanda-3d with no pull request or merge.
