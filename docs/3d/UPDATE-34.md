# Saykanda · Update 34 · Milestone 7 begins

[Game commit 1de3b1a](https://github.com/Anton0095/pashto-quest/commit/1de3b1a34d031aae7c0830a3c39351943848f8fb) · [Previous build](UPDATE-33.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-34/tests.log)

![Arrival in Chromium](evidence/update-34/chromiumVillage34.jpg)

**Development build.** The first release QA pass covers startup, persistence, two browser engines and graphics cost. The release gate remains open. Work stays on dev/saykanda-3d. No pull request or merge. No owner decision is needed for the next pass.

## What changed

- In checkpoint.ts and save.ts, the game starts preparing a gzip recovery copy 120 ms after loading or writing a verified large save. Only the commit writes storage. If preparation fails, the save changes, or the player saves too quickly, the existing encoder handles the previous copy synchronously. The game reuses the education validation result only when the serialized learning state matches the last verified snapshot. Village and course checks still run. Imports go through full validation.
- The existing JSON and gzip formats met the performance goal for this pass. A format change offered no demonstrated benefit. The learning source, identifiers and legacy game are unchanged.
- In main.ts, a [storage access failure](evidence/update-34/storage34.jpg) now offers retry. If [WebGL 2 fails](evidence/update-34/graphics34.jpg), the player can download any readable stored data before changing browsers. Chromium tests simulated both failures and checked retry and exact export bytes.
- In world.ts, the 3D buffer scales to the display aspect ratio within a pixel budget. At 1440 × 900 and device scale 2, it used 1821 × 1138 instead of 2160 × 1350, about 29% fewer pixels. At 2560 × 1440 in reduced mode it used 1280 × 720. Browser interface text keeps its normal resolution. Distant signs may soften on large displays.

## Measurements

The same Stage 14 fixture occupied 1,377,917 characters. Each run timed ten Journal save clicks after 300 ms intervals and ten immediate repeats. These are median synchronous handler times on Linux Chromium 154 with software rendering, excluding work between clicks. Timing varies with host load.

| Measure | Update 33 | Update 34 |
|---|---:|---:|
| Save after gameplay | 93.6 ms | 44.8 ms |
| Immediate repeat | 49.1 ms | 24.5 ms |
| Recovery copy | 208,762 characters | 149,402 characters |

Both ZIPs passed independent gzip decoding and restored identical learning data through the recovery dialog after deliberate active-save damage. The cache trades memory for lower latency. Changed learning data still needs validation and rapid edits may still cause hitches.

On the 80-frame delivery route, Chromium SwiftShader measured 11.2 fps at 820 × 600 with 141.4 ms p95 frame time and 39.9 fps at 451 × 330 with 52.8 ms p95. Both traversals ended at the same position. These small buffers fall below the new cap. Physical Windows performance remains unknown.

## Browser evidence

![Firefox ESR first-person lesson](evidence/update-34/firefoxLabel34.jpg)

Chromium 154 headless and Firefox ESR 153.5.1 on Xvfb both passed arrival, camera changes, reduced graphics, movement to Ms Hameed, RTL study, answering, reload, stale writer detection and confirmed recovery. See also [Firefox arrival](evidence/update-34/firefoxVillage34.jpg) and [Chromium lesson](evidence/update-34/chromiumLabel34.jpg). The sampled school approach and lesson show readable controls and joined Pashto lettering. Still images cannot establish animation quality.

These were automated Linux runs in temporary profiles. The Playwright Firefox download was unavailable, so Puppeteer Core 24.43.1 drove Debian Firefox ESR with software GL and WebGL forced on. Firefox content processes failed under the runner's namespace restrictions. Only in this isolated test environment, Firefox ran with the content sandbox disabled and Chromium with its no-sandbox option. Regular browser defaults, real GPUs, branded Chrome and Edge still require verification. Keep normal browser security settings when playing.

The normal simulation passed all 14 stages. The guided market path, offline boot and dictionary, reset cancellation, interrupted reset and export restoration also passed. Updating from 33 preserved the tested story, five friendships, field notes, home decorations and active order. This pass did not repeat the full browser campaign from Update 33.

## Reproduction

Follow [setup](HANDOFF.md) in village. Run npm run build and package Saykanda.html, serve.py, PLAY.txt and both licenses. Start serve.py on 8174 and a test-only loopback HTTP server on 8173 from village. Use Python Playwright with Chromium and expose Puppeteer Core 24 and FIREFOX_PATH for the engine test. The scripts below use temporary profiles and fixtures under /tmp.

    node storage.test.mjs
    node course.test.mjs weekly
    node course.test.mjs market skip
    node engines.cjs chromium firefox
    python boot_checks.py "$ZIP34"
    python save_profile.py "$ZIP33" "$ZIP34"
    python route_profile.py "$ZIP34" --delivery
    python offline.py
    python reset.py
    python upgrade.py "$ZIP33" "$ZIP34" --friends --story --notes --hosted --bound

Set ZIP33 and ZIP34 to the two archive paths. Generate the normal market fixture with node course.test.mjs market if needed. The test log also covers pathing, animation poses, visibility, physics, NPC shifts, interrupted storage writes, invalid learning changes, reward identity and approval boundaries.

## Remaining release checks

Next, profile long sessions for memory growth and frame stalls around autosaves, then repeat gameplay after any fixes. Complete the wider browser matrix, human playthrough and qualified Pashto review before release. Audio verification remains open. Track findings against the [master brief](BRIEF.md).

### Manual Windows checklist

- [ ] On Windows 10 and 11, record CPU, GPU, driver, display scaling and current Chrome, Edge and Firefox versions. Extract the ZIP, run python serve.py and visit http://127.0.0.1:8174/ in a fresh profile with default security settings.
- [ ] Create a player. Walk, ride, rebind controls and try a gamepad. Check both cameras through doorways and near NPCs. Inspect lighting, shadows, terrain, animation, clipping and legibility at 100% and 150% scaling.
- [ ] Study the school labels, make an error, retry and reload. Check RTL joining, meanings, lesson scheduling and single rewards. Follow the play guide through market, home, lake and the classroom story.
- [ ] Export, reload and import in a disposable profile. Test concurrent tabs, cancel and confirm Journal reset, then restore an export. Keep a separate backup. Disconnect the network and repeat launch and save using the local launcher.
- [ ] Record frame times and memory through a sustained delivery route in both graphics modes, including weather changes and late-game saves. Attach screenshots, console errors and reproduction steps for failures.
