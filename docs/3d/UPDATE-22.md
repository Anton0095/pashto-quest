# Saykanda · Follow the story errand

[Game commit 86bec57](https://github.com/Anton0095/pashto-quest/commit/86bec576ad35ebc65f20652ca7d890b4d53a41f1) · [Previous build](UPDATE-21.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-22/tests.log)

![The compass points toward Laila at the west stall](evidence/update-22/compass22.jpg)

## Play

After inviting Medina, open **Journal → An apple for a story → Track errand**. The arrow turns with your view. Inside a building it guides you to the south door. Outdoors it gives a direct bearing and distance to the next worker. Use the [gold ring on the map](evidence/update-22/map22.jpg) to plan your way around buildings.

When you reach the worker, open the Journal and choose **Meet**. If both workers are within reach, the tracked recipient comes first. Existing quest and market interactions retain their usual controls. Each delivery changes the target automatically. Choose **Stop tracking** to restore nearest-worker selection without losing your delivery.

[Off duty](evidence/update-22/wait22.jpg) shows the next stationary work stop. **Wait here until** advances the clock and leaves you in place. Laila starts at the west stall at 07:30 and Farid at the library at 07:50. The lunch option remains available in the timetable.

## Implementation and acceptance

This milestone 6 increment builds on Update 20 schedules and the Update 21 errand. It covers Laila and Farid only. It adds no educational state or rewards.

- story.ts and save.ts validate an optional tracking flag, derive the worker from the current handoff and clear the flag on completion. Tracking starts off. Export a backup before upgrading. Update 21 cannot read a save with tracking enabled.
- village.ts shares the active worker position with compass.ts. A distant tracked worker still updates while other distant workers retain the reduced update rate. chart.ts highlights the scheduled map location, which can differ slightly when a worker steps aside.
- main.ts, shell.html and theme.css show guidance below the existing objective. Quiet mode hides it, and special camera activities keep their own controls. PLAY.txt describes the feature.

## Verification

From village with Node 24, run npm run build, then use Node for physics.test.mjs, shifts.test.mjs, architecture.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market skip and node course.test.mjs market. Both paths passed tracking validation, target changes, clock rollover, completion and education isolation.

Serve village on loopback port 8173. Run tracking.py with Playwright and Chromium after creating the normal market fixture above. The browser check passed movement, camera rotation, map highlighting, quiet mode, overnight waiting, opt-out, reload, both workers in reach, automatic completion and a walk out of the player home. An indentation error in the first test draft was corrected before the walkthrough.

With serve.py on port 8174, offline.py and reset.py passed. A backup captured the tracking flag and storybook, reset removed both, and import restored them. Simulated write failure, retry, preferences and legacy isolation passed. Run upgrade.py with the Update 21 and 22 ZIPs and --friends --notes --story for the existing club fixture.

The five packaged files passed CRC and byte comparison. SHA-256 for Saykanda-3D-Update-22.zip is `3dd4341a51826ff995417c128e028e1bc2c41177b15cf3131e75711c8fb9186c`.

The two packaged clients preserved an active apple delivery, market order, five friendships, kite, notes and learning state. The upgraded save started with tracking off.

## Street performance and handoff

One 80-frame run per tier with route_profile.py and the Update 22 ZIP using --track. Chromium 154 used SwiftShader on Linux.

| Tier | FPS | p95 frame time | Median draw calls |
| --- | ---: | ---: | ---: |
| Medium 820 × 600 | 13.50 | 107.8 ms | 41 |
| Low 451 × 330 | 31.99 | 54.8 ms | 38 |

The short samples leave sustained performance and physical Windows targets unverified. The full campaign and human playtesting remain open. For Windows checks, extract to a fresh folder, follow PLAY.txt, enable tracking, turn while a worker walks, exit a building, wait overnight, reload, and complete both deliveries. Compare frame pacing on each tier.

There is no obstacle routing outdoors. The next proposed Update 23 step is guidance around buildings and water with checks for walking and riding. No owner input is required. Development stays on dev/saykanda-3d. No merge or pull request.
