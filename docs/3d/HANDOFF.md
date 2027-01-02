# Saykanda 3D development handoff

**Start with [Update 48](UPDATE-48.md) for the current build.** [Update 47](UPDATE-47.md) covers weather and indoor shadow recovery. [Update 46](UPDATE-46.md) covers adaptive resolution. [Update 45](UPDATE-45.md) covers distant landmark models. [Update 44](UPDATE-44.md) covers travel autosaves. [Update 43](UPDATE-43.md) covers recovery during advanced lessons. [Update 42](UPDATE-42.md) covers Firefox and storage recovery. [Update 41](UPDATE-41.md) covers tab access and conflicting saves. [Update 40](UPDATE-40.md) covers travel and assessment interruptions. [Update 39](UPDATE-39.md) covers wardrobe and graphics recovery. [Update 38](UPDATE-38.md) covers courtyard geometry. [Update 37](UPDATE-37.md) covers compact saves and weekly assessments. [Update 36](UPDATE-36.md) covers journal and travel. [Update 35](UPDATE-35.md) covers street traversal and rendering. [Update 34](UPDATE-34.md) covers initial Milestone 7 validation. [Update 33](UPDATE-33.md) covers the Milestone 6 journey. [Update 32](UPDATE-32.md) covers the classroom story. [Update 31](UPDATE-31.md) covers the illustrated story. [Update 30](UPDATE-30.md) covers guest departures. [Update 29](UPDATE-29.md) covers guest arrivals. [Update 28](UPDATE-28.md) covers evening preparations. [Update 27](UPDATE-27.md) covers newcomer guidance. [Update 26](UPDATE-26.md) covers sun shadows. [Update 25](UPDATE-25.md) covers street rendering. [Update 24](UPDATE-24.md) covers market delivery routes. [Update 23](UPDATE-23.md) covers obstacle routing. [Update 22](UPDATE-22.md) covers story tracking. [Update 21](UPDATE-21.md) covers the storybook errand. [Update 20](UPDATE-20.md) covers worker schedules and encounters. [Update 19](UPDATE-19.md) covers village architecture and the library desk. [Update 18](UPDATE-18.md) covers characters and the wardrobe. [Update 17](UPDATE-17.md) covers outdoor rendering. [Update 16](UPDATE-16.md) covers Gul’s nursery. [Update 15](UPDATE-15.md) covers morning reading. [Update 14](UPDATE-14.md) covers Pass the Word. [Update 13](UPDATE-13.md) covers controller navigation and scenic views. [Update 12](UPDATE-12.md) covers progress reset. [Update 11](UPDATE-11.md) covers the Three winds trail. [Update 10](UPDATE-10.md) covers the lake. [Update 9](UPDATE-9.md) covers home routes and evening post. [Update 8](UPDATE-8.md) covers school and art club. [Update 7](UPDATE-7.md) covers courtyard friendships. [Update 6](UPDATE-6.md) covers the timetable and kite. [Update 5](UPDATE-5.md) covers market signs. [Update 4](UPDATE-4.md) covers the courtyard, [Update 3](UPDATE-3.md) covers the reading circle and [Update 2](UPDATE-2.md) covers the curriculum and market. The notes below describe the first prototype.

**Playable prototype, release gate open.** Use [the master brief](BRIEF.md) and [M0 audit, recovery and plan](AUDIT.md). Work is on dev/saykanda-3d, game source commit 8a83c39c1062b1e73c953a700642f1a1eecce5eb. Later documentation commits carry evidence only. The starting point is GitHub main 93cec1cd97ac18b4bfd0b7e7f37655b61733c570. No merge, no rewrite, no PR. Changes are additive under village and docs/3d. No pending legacy modifications. Continue on the development branch. Do not regenerate or overwrite the independent archive or move its refs.

## Run and reproduce

The ZIP contains Saykanda.html, serve.py, PLAY.txt, THREE-LICENSE.txt and FFLATE-LICENSE.txt. See [startup, controls and quest walkthrough](../../village/PLAY.txt). Keep a fixed origin for localStorage. Direct file loading was blocked by the Chromium administrator policy here. The distribution's optional Python launcher listens only on 127.0.0.1:8174, never serves the checkout and has no upload endpoint. The game itself is one self-contained HTML file. It was tested on local HTTP without internet dependencies. Loading this from a public host does not install a service worker.

From a clean clone with Node 24, npm and Python 3

    npm ci
    python3 tools/build.py --check
    cd village
    npm ci
    npm run build
    node physics.test.mjs
    node verify.mjs
    python3 serve.py

Run python3 offline.py against this launcher. For the remaining Python browser tests use a separate test-only localhost server in village, with Python Playwright and /usr/bin/chromium

    python3 -m http.server 8173 --bind 127.0.0.1

Run navigation.py, journey.py, simulation.py, devices.py, reference.py and performance.py individually. The older firefox.mjs test requires Puppeteer Core 26.3 in the Node resolution path, FIREFOX_BIN set to the Firefox executable and a working GL display. The package lock includes build dependencies only. No browser binaries are shipped. A clean npm cache under /tmp resolved a read-only default cache in this environment.

The distribution HTML is 3,438,208 bytes with SHA256 2a90dd10e756196fd36dd1e90c40324eab47d95b5837750aa4c4219d46c58b63. Repackage with zip -X Saykanda-3D.zip Saykanda.html PLAY.txt serve.py THREE-LICENSE.txt FFLATE-LICENSE.txt from village. The generated 3D HTML is ignored. The legacy offline index remains tracked at its original checksum.

## Original gate snapshots

The remaining sections describe early prototypes. For current progress see [Milestone 6](UPDATE-33.md) and [Milestone 7](UPDATE-34.md).

| Milestone | Status | Evidence and next acceptance condition |
| --- | --- | --- |
| 0 | Tested | ed00199. Fresh restore and GitHub SHA checks passed. Enforce administrator tag protection separately. |
| 1 | Tested subset | [1ce4413](M1.md). Navigation, WebGL2, camera switching, desktop controls and contact checks. Need real device coverage, input mapping beyond the current presets, streaming, LOD and sustained performance. |
| 2 | Integrated subset | [a8aaefe](M2.md). Schema-9 XP/SRS, two forms, a welcome phrase, one generated sentence. No full School award. Require multi-stage coverage and speech before release. |
| 3 | Tested subset | [d79b062](M3.md). One delivery, shop, friendship, cosmetic and home loop with separate save. Need broader economy, furniture, inventory, quest data and achievements. |
| 4 | Prototype | [4460f13](M4.md). Active clock, weather, seasonal light, time advance, ambient routes, donkey, five buildings and lake edge. Missing vehicles, full schedules, occupations and believable movement transitions. |
| 5 | Prototype | [1f3de68](M5.md). Searchable references, signs, controller/menu work, effects, generated assets. Production models, clothing, interactions, varied interiors and audio remain open. |
| 6 | In development | School courtyard, market and reading circle only. The gated follow-up introduces Muhammad Jan and Medina after meeting Bilal. Still need the complete arrival arc, environmental puzzles, hills, library interior activities, privacy-aware homes, broader cast and customs. |
| 7 | In development | Build, local launcher, selected regression, software profiling and browser checks. Missing release qualification, sustained profiling, human playthrough and language review. |
| 8 | Not started | Defer regional planning until the starting village and preceding gates pass. |

## Implementation boundaries

* Legacy data and engines are loaded by bridge.mjs from the compiler output and source modules at build time. Run the root sync check whenever inputs change. school.ts owns the adapter. quest.ts uses the actual form results to qualify for the shelf. The note uses the generated sentence evaluator, without additional mastery. The invitation requires both the delivery and an evaluated welcome response. The proof of concept can earn 20 initial practice XP. It stays at the Newcomer level until real curriculum gates are integrated. No story flag should override these gates.
* [Objectives](objectives.csv) preserve planned topic and teacher links for all 14 stages. Only the two Day 1 labels and one phrase have active practice here. The base dictionary and grammar journal confer no learning status. Current adaptation considers failed responses, due time and stage. Listening, reliance on hints, granular error types and assessment pacing remain open. The full legacy 14-day test is separate.
* save.ts stores a fresh education record inside a 3D envelope. The key is pashto-quest:3d:prototype-1 with :previous for recovery. Web Locks give one game tab exclusive access and compare-before-write detects changed bytes. Never touch old saves. Back up before testing prototype changes. Structural validation and quest invariants do not detect every plausible edit. Prototype snapshots are not authenticated. No guarantee of continued browser storage, quota headroom, cross-version compatibility or crash-proof multi-write recovery. Export regularly.
* All meshes, text signs and effects are generated locally. No music. [Four current voice requests](../../village/voices.json) are missing. [Preserved recording inventory](recordings.csv) includes reference forms. Text approval has no bearing on speech, generated inflections or contextual appropriateness. No native certification. Microphone use is voluntary self-listening only. No speaker samples are persisted. A human must confirm language and distribution rights before enabling takes.

## Evidence and risk

[School approach](evidence/final.jpg), [inside](evidence/school.jpg), [dictionary](evidence/lex.jpg), [study](evidence/label.jpg), [ride](evidence/ride.jpg), [night](evidence/night.jpg) and [home](evidence/home.jpg) are automated screenshots from successive builds. The controller and microphone tests use synthetic inputs. The software benchmark is an engineering smoke test on two virtual CPUs. [Measurements](evidence/software.log) cover 30 stationary frame intervals per tier, Chrome-family Chromium 154 on Linux SwiftShader, about 1.28 seconds to the initial dialog, 3.79 FPS medium at 820 × 600 and 8.37 FPS low at 451 × 330. P95 frame times were 317 and 167 ms. No improvement established over [M3](evidence/baseline.log). The renderer is too slow here for normal real-time play. Do not extrapolate to a Windows GPU. Movement uses a capped frame delta and slows noticeably below 13 FPS.

[Legacy regression evidence](evidence/curriculum.log) covers build sync, approval-status.test.mjs and .py, form-lifecycle, story-consistency and full-curriculum.test.mjs. All ten normal/skip profiles passed, including 350 visits, 140 assessments and 6,161 observed generated surfaces. This is mechanical evidence only. The full root verify.py suite was not repeated because no legacy source, data, persistent contract or generated release changed. Full cross-browser regression remains necessary before a primary-release switch. [Controls and offline results](evidence/controls.log) supplement the [final journey](evidence/final-journey.log), which passed through recovery, the invitation and a second reload. Firefox's headless WebGL failed. Xvfb with Mesa succeeded through the school answer choices on the earlier prototype. Recheck the final build in Firefox. No physical Windows, Edge, Chrome, microphone or controller testing and no independent human playtesting.

## Next working session

1. Start with the existing branch and rerun the local distribution. Test a clean journey and a restored one. Verify no legacy writes by seeding both saved namespaces with known test data. Add sustained save churn, interrupted write and quota tests. Freeze a public schema only after representative 14-stage snapshot sizes are known.
2. Resolve performance before increasing density. Profile draw calls and shader time, spatially batch static meshes by chunk, instance repeating props, frustum-cull animated actors, measure low tier without precipitation and add asset disposal tests. Measure loading, memory, p50/p95 and dropped frames across 30-minute walks on two physical machines.
3. Extract authored stage definitions and the remaining onboarding, lesson, challenge and skip snapshots. Wire the other three Day 1 locations and reserve lesson completion for every required card and generated task. Test the School gate, locked forms, due review after time advance, frozen selection and single-award semantics. Only then expand the remaining [objectives](objectives.csv).
4. Commission native review and licensed recordings in parallel. Test exact IDs, speaker attribution, missing device speech, stop, replay and consent. Add human-reviewed content without editing the historical approvals.
5. Add character-specific navigation and interaction schedules, visible shop closure, vehicle controls, occupational animations, distinct homes and culture-reviewed gathering places. Review scale, clipping, reactions and accessibility with actual players. Keep M8 deferred.

## Windows owner acceptance checklist

On Windows 10 and 11, use current Chrome, Edge and Firefox with clean profiles. Record CPU, GPU, driver, browser, viewport, scaling and power mode. Target 1080p medium at 60 FPS on a mid-range desktop and low at 30 on a modern laptop. Repeat offline using the launcher. Confirm RTL shaping and text scaling, both cameras at each doorway, movement and action rebinding, real gamepad reconnection, keyboard-only interaction, voice cancellation, denied microphone and audio levels. Try an incorrect label, retry, reload mid-journey, purchase once, move the lamp, wait through opening hours and finish the invitation twice. Confirm ten coins after one purchase and one invitation. Verify export, invalid import, second tab, recovery and old save isolation. Capture defects with steps and screenshots. No owner decision is needed to continue development. Release and merge require separate approval.
