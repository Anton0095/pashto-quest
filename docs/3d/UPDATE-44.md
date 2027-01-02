# Saykanda · Update 44 · Travel autosaves

[Game commit b543cca](https://github.com/Anton0095/pashto-quest/commit/b543ccafa8c19d539000cbe1f5bbe31cb818dadc) · [Previous build](UPDATE-43.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-44/tests.log)

**Milestone 7 remains open.** The eight-second autosave interval, curriculum and file format are unchanged. The original game and Update 43 archive are intact.

## Why travel saves were slow

The Stage 14 player carried around 1.38 million characters of course data. Update 43 encoded that entire history to check whether it had changed. Nine encodes consumed 130.2 ms of the 173.2 ms spent in nine autosaves in the first run.

The timer in main.ts now calls saveTravel in save.ts. It reuses the validated JSON only when the current learning record still has the same in-memory revision. School, workshop, assessment and market practice invalidate that revision before changing learning state. Replacements get a fresh revision. A failed commit also prevents reuse. World data, its relationship to learning progress and external save conflicts are still checked each time. Manual saves, visibility changes, imports, recovery and lesson saves still encode the current record.

For future development, call changingEducation before any new learning transaction. The revision lives in a WeakMap in school.ts and is never exported. Direct edits that bypass this call could leave the travel timer with stale data.

## Timing

Each run used the same Stage 14 fixture, reduced graphics and a repeating street crossing in headless Linux Chromium 154 at 820 × 600. Each archive ran separately. The second pair reversed the order. The profiler wrapped the eight-second timer and counted calls to JSON.stringify on learning state. A frame interval spanning a timer start includes rendering and scheduling costs too.

| Run | Build | Saves | Course encodes | Median save | Mean FPS | 95th percentile frame |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 72 seconds, first | 43 | 9 | 9 | 18.6 ms | 36.6 | 50.1 ms |
| 72 seconds, second | 44 | 9 | 0 | 4.4 ms | 27.9 | 83.3 ms |
| 36 seconds, first | 44 | 4 | 0 | 3.8 ms | 32.0 | 66.7 ms |
| 36 seconds, second | 43 | 4 | 4 | 28.9 ms | 33.1 | 66.7 ms |

Save callbacks took less time in both comparisons. Overall rendering was slower on the first Update 44 run. In the reverse pair both builds had a 66.7 ms 95th percentile even after excluding intervals containing a save start. Update 44 had 110 of 1,187 remaining intervals over 50.5 ms, compared with 84 of 1,231 on Update 43. These runs do not establish a frame rate improvement. Investigate the remaining long frames separately.

The first comparison reduced the median save callback by 76%. JavaScript heap after forced collection ranged from 17.37 to 17.60 MiB for Update 43 and 14.66 to 14.94 MiB for Update 44. Results reflect short software-rendered runs on a shared host. Use hardware measurements to judge playability.

## Learning and recovery

The Node course simulation used travel saves at every checkpoint. Both paths completed all 14 stages. Learning data matched the pre-save JSON at 270 normal and 102 shortcut checkpoints. The storage suite also checked school transactions, manual saves, replaced learning objects, failed writes, invalid positions and competing records.

The Chromium assessment completed 17 selection questions and eight sentence builds under storage pressure. It restored the previous copy after questions 6, 12, 18 and 24, then verified the final plain JSON export. Offline retry, tab hiding during mounted travel and fresh controller input on return passed.

![Final assessment after four recoveries](evidence/update-44/assessment.jpg)

## Reproduction and remaining work

Use [setup](HANDOFF.md) in village. Build with npm run build and run python serve.py and python -m http.server 8173 --bind 127.0.0.1 separately. Set ZIP43 and ZIP44 to the corresponding archives and generate the weekly fixture if needed. Run the four timing tests sequentially.

    node course.test.mjs weekly
    python soak.py "$ZIP43"
    python soak.py "$ZIP44" --reuse
    python soak.py "$ZIP44" --short --reuse
    python soak.py "$ZIP43" --short
    node storage.test.mjs --large
    node course.test.mjs travel
    node course.test.mjs travel skip
    python weekly.py --pressure
    python offline.py
    node lifecycle.mjs

The isolated runner used SwiftShader and disabled Chromium sandboxing. Keep normal browser security settings for play. Firefox was last checked on Update 43. Next, profile rendering outside save intervals and repeat the travel checks in Firefox. The [Windows checklist](UPDATE-34.md), human playthrough, qualified Pashto review and audio verification remain open. Development remains on dev/saykanda-3d. No owner decision is needed for the next pass.
