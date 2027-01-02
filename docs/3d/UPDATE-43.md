# Saykanda · Update 43 · Advanced lessons in limited storage

[Game commit d750bf0](https://github.com/Anton0095/pashto-quest/commit/d750bf08e80c42c227b1885c17ea64cbb0f8e122) · [Previous build](UPDATE-42.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-43/tests.log)

**Milestone 7 remains open.** The change uses the existing compact format. It needs no migration. The curriculum, original game and Update 42 ZIP are unchanged.

## Saving a large lesson

When an answer changes a large learning record, the previous background compression result is no longer usable. The first write can exceed the browser quota even when a compressed record would fit. After that rejection, the game now compresses the current coursework, checks for a conflicting write again and tries the smaller record. After success it uses immediate compression for subsequent changes in that session. The normal asynchronous path remains available when space permits.

A second issue appeared after restoring a backup over damaged data. Reloading immediately could leave the replacement expanded. Large replacements now start compressed when compression reduces their size.

Compression takes time on the main thread. The fallback only retries a primary write rejected for insufficient storage. If the backup cannot fit or the smaller write also fails, export from the storage warning before closing. Journal exports remain plain JSON. The encoder also checks the decoder’s six MiB limit in UTF-8 bytes.

## Stage 14 results

The Chromium test used a disposable profile, a compressed starting record and 4,500,000 characters of filler in local storage. With this setup Update 42 paused on answer one. Update 43 passed 17 selection questions and eight sentence builds. Both slots together peaked at 426,246 characters across the 25 answer checkpoints.

After answers 6, 12, 18 and 24, the test made a second world save with the same learning state, damaged the primary and restored the previous copy. Each time the full learning state matched, including the frozen questions and index. After completion the plain JSON export matched the reloaded learning record.

![Completed Stage 14 assessment after four recoveries](evidence/update-43/pressure43.jpg)

In the controlled Node test the initial primary write measured 1,382,918 characters. Its compressed retry measured 210,363, a reduction of about 85%. The next change went straight to a compact write. Additional tests covered rejection of both writes, conflicting data between attempts, denied access and the UTF-8 size guard.

The accelerated run used 900 writes with a Stage 14 record and nine deliberate recoveries, checking exact learning state and the preceding world time. The two slots peaked at 420,728 characters, below the same 700,000-character test limit that exposed the expansion. This represents two hours of saves at eight-second intervals. A separate 72-second browser traversal before the final restore-only fix recorded nine autosaves, ten legs started and 17.49–17.66 MiB of JavaScript heap after garbage collection. Geometry and texture counts stayed at 73 and five. Concurrent software rendering and test workloads affected frame timing. The median autosave took 39.8 ms and the longest 155.3 ms. This sample cannot establish real GPU performance or rule out longer-term memory growth.

## Reproduction

Follow [setup](HANDOFF.md) in village. Build with npm run build. Start python serve.py and python -m http.server 8173 --bind 127.0.0.1 separately. Set ZIP43 to the archive path. Generate the weekly fixture if needed. The pressure test deliberately damages disposable data.

    node course.test.mjs weekly
    node storage.test.mjs --large --endurance
    python weekly.py --pressure
    python soak.py "$ZIP43"
    python offline.py
    python tabs.py
    node engines.cjs firefox
    node engines.cjs chromium

The advanced browser tests used Linux Chromium 154 headless with SwiftShader. Firefox ESR 153.8.0 on Xvfb and Chromium also ran the shorter lesson, quota, tab handoff and recovery checks. The isolated runner disabled Chromium sandboxing and Firefox’s content sandbox and forced software GL for Firefox. Retain normal browser security settings for play.

Next, isolate autosave timing on advanced coursework and investigate stalls before further performance changes. The [Windows checklist](UPDATE-34.md), human playthrough, qualified Pashto review and audio verification remain open. Work stays on dev/saykanda-3d.
