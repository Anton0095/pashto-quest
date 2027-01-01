# Saykanda · Update 30 · Until next time

[Game commit 5a124ee](https://github.com/Anton0095/pashto-quest/commit/5a124eec05b94efcc29799fd329586fc95cf7021) · [Previous build](UPDATE-29.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-30/tests.log)

![Medina waves beside the open book](evidence/update-30/medina30.jpg)

## Try the farewell

1. After the Stage 1 challenge, choose **Journal → Track reading circle**. Follow the sign and lamp tasks, then host at home.
2. Read with Medina. Choose Book and read the lake story. Select **Say goodbye**. Medina gets up first, then [Bilal waves](evidence/update-30/bilal30.jpg). They [walk through the doorway](evidence/update-30/exit30.jpg) and [follow the lane](evidence/update-30/laneExit30.jpg).
3. Interact at home to browse the new shelf. Check the Journal for Story keeper.
4. On another playthrough, try **Skip farewell** or Interact (default E). Reload during a wave to check that the shelf stays unlocked. Steady scenic views and system reduced motion skip both guest scenes.

## How it works

The visit is complete as soon as the story succeeds. gathering.ts queues the farewell only after saving. The story dialog holds the animation until it closes. The existing completion flag grants reputation and shelf access once. No additional save fields, language content, reward or music changes.

- arrival.ts shares the approach curves between both walks. Each guest stands, pauses for a wave, turns toward the exit and walks forward. The final camera shows the house sign and the lane. The sequence lasts 10.35 seconds of game animation.
- game.ts drives the existing character joints and gesture, then returns both villagers to their ordinary positions. room.ts keeps the stools and book visible until the farewell ends.
- main.ts suspends village time and exploration and provides the skip controls. Opening Settings or the Journal ends the scene. PLAY.txt describes how to try it.

## Verification

Use Node 24 in village. Run npm run build and node course.test.mjs market to prepare the game and Stage 1 fixture. Serve village on loopback port 8173 and start python serve.py on 8174 for offline.py. Browser scripts use Python, Playwright and Chromium.

- path.test.mjs checks both walks at 120 Hz against the village collision map. Minimum centre separation was 1.217 metres. The tests also check turn continuity, planted feet, speed and departure direction.
- arrival.py uses a controlled clock to verify the two full walks, saved time, reloads, skipping, leaving and hosting again, shelf access, steady views, reduced motion and unchanged education records.
- circle_route.py follows the compass from the library and checks the Journal after the story. evening.py checks the wrong answer, reload, shelf, decoration and reputation.
- The 14-stage normal course simulation, batches, architecture, gait, rounds, visibility, physics, shifts, storage and verify checks passed. The original game files were unchanged, so validation focused on the 3D build.
- offline.py checks local boot and offline interaction. upgrade.py with both ZIPs and --friends --notes --story checks preservation of older saves. All five ZIP entries passed integrity and byte comparison checks. SHA-256 for Saykanda-3D-Update-30.zip is `89bcd7fac08a42ea55b9028e28242b9258b2512b41dc7e9393cfd0cb385c44e7`.

## Performance and handoff

An 80-frame market run of route_profile.py with the ZIP and --delivery reached the expected endpoint on both presets in Linux Chromium 154 with SwiftShader.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 19.75 | 73.7 ms | 39 |
| Low | 451 × 330 | 47.56 | 42.7 ms | 36 |

These software-rendered measurements vary with host load and cover the market route only. Physical Windows and controller testing and a full human playthrough remain open. The departure covers the lane outside the house. Travel back to each villager’s regular location happens offscreen. The route and camera depend on the current furniture and doorway layout.

Proposed Update 31 continues milestone 6 with a follow-up encounter in the village that acknowledges the player’s role as Story keeper. No owner input required. Work stays on dev/saykanda-3d with no merge or pull request.
