# Saykanda · Update 33 · From newcomer to Story keeper

[Game commit f99fd33](https://github.com/Anton0095/pashto-quest/commit/f99fd33a3f1c398e102efed20aa3bf4ced8aa023) · [Previous build](UPDATE-32.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-33/tests.log)

![A workshop route from the school back to the player’s home](evidence/update-33/nextHomeMap33.jpg)

## Milestone 6 validation

**Tested in Chromium.** A single new character reached the school story and continued into Stage 2. The campaign test ran the packaged HTML in an empty browser context, accepted the default character, enabled low graphics and steady views, then steered with a simulated controller following the visible compass. It used keyboard and button interactions, including mistakes and reloads. It read the save to check progress and challenge questions. It never injected a save, changed coordinates or granted rewards.

| Player action | Evidence |
|---|---|
| Create a character, arrive and learn the first labels | [First directions](evidence/update-33/start33.jpg), deliberate mistakes, retry and reload |
| Make friends, buy a lamp and furnish the house | Delivered the school parcel to Bilal, paid Deena, followed the [home route](evidence/update-33/lampMap33.jpg), placed the lamp and invited Medina |
| Learn across four locations | Completed 4 school, 13 home, 11 market and 12 lake prompts, then [passed the library challenge](evidence/update-33/passed33.jpg) after resuming it |
| Host and contribute to the village | Hosted at home, chose an indigo rug and a left-hand picture, helped label the lake illustration and [shared it with the pupils](evidence/update-33/shared33.jpg). Verified the frame, decorations and unchanged learning record after reloading |
| Continue learning | Completed Stage 2 school, switched from the worker errand to [Home](evidence/update-33/workshop33.jpg), opened the decoration menu and resumed the workshop after reload |

A separate delivery.py run used a Stage 1 fixture for the cargo cycle, navigation, packing, reload, return and one-time payment. Earlier evidence covers [pupil relationships](UPDATE-7.md), [lake observation](UPDATE-10.md), [nursery work](UPDATE-16.md), [architecture](UPDATE-19.md) and [the worker story](UPDATE-21.md). Those side activities were outside the continuous run.

## Navigation fixes

The first journey reached the classroom. Reviewing the handoff to Stage 2 exposed two gaps. The compass stopped providing a routed path after Stage 1. A story interaction could also intercept a workshop at a shared location.

- itinerary.ts and newcomer.ts keep automatic directions for Stage 1 and route selected or unfinished lessons in subsequent stages. The Journal distinguishes Next from Tracking. Selecting a lesson pauses worker directions and preserves the errand.
- main.ts opens the selected workshop first at a shared destination. **Other activities** keeps the shelf and [Medina’s sketch](evidence/update-33/lakeLesson33.jpg) accessible. Guests already visiting at home retain priority.
- PLAY.txt explains how to continue. A selection lasts until reload. Starting a lesson saves its progress and restores its directions on reload. No new save fields or language material.

## Reproduction

Use Node 24, Python, Playwright and Chromium in village. Build with npm run build. Serve village on loopback port 8173 and run python serve.py on 8174 for offline.py.

1. Run python campaign.py with the Update 33 ZIP path. The test uses the local origin and intercepts the HTML request with the archive entry. It requires no starting fixture.
2. Run node course.test.mjs later, then python later_route.py. The Stage 2 fixture checks the Lake workshop with a pending sketch, the alternate activity and reload.
3. Run node course.test.mjs and node course.test.mjs market skip for normal progression through 14 stages and early challenge coverage. The path, batches, architecture, gait, rounds, visibility, physics, shifts, storage and verify checks also passed.
4. Run delivery.py, offline.py and upgrade.py with the Update 32 and 33 ZIPs and --friends --story --notes --hosted --bound. The original game files and curriculum were unchanged. Validation focused on the 3D client.
5. All five archive entries matched the build byte for byte and passed ZIP integrity checks. SHA-256 for Saykanda-3D-Update-33.zip is `644ac081f82341b7b36da3bc544861777022beba561fc81a0bd23ca5f48e026c`.

## Performance and handoff

An 80-frame market run of route_profile.py with the ZIP and --delivery reached the same endpoint at both presets on Linux Chromium 154 with SwiftShader.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 18.15 | 87.6 ms | 39 |
| Low | 451 × 330 | 46.02 | 44.4 ms | 36 |

The milestone 6 newcomer journey passed under automation. This is a functional check with scripted answers and a controlled clock. It does not evaluate unaided learning, accessibility on physical devices or sustained desktop performance. The 14-stage test is a simulation. The continuous browser run stops in Stage 2. The market benchmark is short and host dependent. Physical Windows and controller tests, human playtesting, cross-browser checks and language review remain open.

Proposed Update 34 begins milestone 7 with cross-browser launch, controls, rendering and save recovery checks. Record unsupported combinations and retest fixes before release. No owner input required for that work. Development stays on dev/saykanda-3d without a merge or pull request.
