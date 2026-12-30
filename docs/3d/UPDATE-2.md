# Saykanda development handoff · Update 2

**Playable development build. Release gates remain open.** Continue on [dev/saykanda-3d](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d). The game source is at bf835f5b668ca931d7534df3074f32b11f3b3c7e. Documentation follows in a separate commit. No PR or merge. The legacy branch, main and dereferenced legacy tag still point to 93cec1c. The independent backup bundle verified locally. Keep the original ZIP, branch, tag and bundle.

[Master brief](BRIEF.md) · [Original audit](AUDIT.md) · [Earlier build and acceptance checklist](HANDOFF.md) · [Controls and walkthrough](../../village/PLAY.txt)

## What changed

- **Rendering, b3eacba.** village/batches.ts, village.ts and world.ts group rigid parts by pivot and scenery by region, cull distant detail and light vertices in a custom shader. This trades surface detail for fewer submissions. The poses, shadows and weather still need visual review.
- **Learning, 6d615dc.** bridge.mjs loads the original planner, evaluator and question logic. course.ts and itinerary.ts attach four workshops and a library challenge to each of 14 stages after the invitation. School opens the remaining stops. A successful early challenge skips visits without recording study of skipped cards. Progress uses the original education record. The optional visit cursor tracks unfinished study and recall. Challenge selection lives in the frozen assessment. The workshops reuse existing places and characters. They do not implement every narrative scene.
- **Recovery.** save.ts and checkpoint.ts keep the primary snapshot as JSON and compress large previous copies with fflate. Keep both dependency licenses in distributions. Export before changing versions. Storage quotas, incompatible snapshots and interrupted multi-key writes are still risks.
- **Side quest, bf835f5.** orders.ts and market.ts select two available forms from four grocery items, favouring due reviews. Each stand choice goes through lesson review. One completed order per passed stage earns five coins. cargo.ts adds Edris, the cycle and stocked stands. chart.ts shows the player's heading, doors and western approach. An accepted order must be finished before the next workshop. Dismounting returns the cycle to Edris. Steering follows walking input and has no independent braking or pedal simulation.
- **Language work.** Keep [the static inventory](recordings.csv) and [voice status](../../village/voices.json). From village, run `node recording-queue.mjs Saykanda.json > generated.json` with local exported saves. The tool validates the snapshots and lists generated practice and current assessment lines with their contexts. Repeated copies of the same Stage 1 fixture produced the same ten missing entries. An invalid record was rejected. This is a sample of reachable lines, not exhaustive coverage of all seeds or past assessments. Reconcile speakers and duplicates with the inventory before recording. Obtain language review, permission, performer attribution and independent playback review before packing audio. No verified recordings added, no native certification and no music.

## Reproduction and verification

Use the setup in the earlier handoff, including npm ci in village. Run the following from village. Browser scripts assume Python Playwright, Chromium at /usr/bin/chromium and disposable local profiles on Linux.

    npm run build
    node verify.mjs
    node physics.test.mjs
    node storage.test.mjs
    node course.test.mjs
    node course.test.mjs skip
    python3 -m http.server 8173 --bind 127.0.0.1

In another terminal in village, run each of journey.py, workshops.py, delivery.py and performance.py with Python 3. For offline.py use serve.py from the extracted distribution, restarting it after any rebuild. The launcher caches the HTML at startup. The package check used port 8175 in temporary copies of both scripts because the earlier launcher occupied 8174. The shipped default remains 8174.

[Results](evidence/update-2/tests.log) · [Tile question](evidence/update-2/tiles.jpg) · [Stage 2](evidence/update-2/stage2.jpg) · [Order](evidence/update-2/order.jpg) · [Cargo cycle](evidence/update-2/market.jpg) · [Map](evidence/update-2/route.jpg)

- Both model runs passed Stage 14 with 245 assessment responses each, including a deliberate Stage 1 failure and retry. Maximum combined primary and recovery sizes observed were 1,587,924 characters on the full route and 846,408 with shortcuts. These are sample sizes. Storage checks covered 120 writes, both failure points, corruption, RTL and legacy isolation.
- Chromium completed the opening quest, purchase, home, tab exclusion, restore, recovery, invitation and reload. A post-invitation fixture moved between locations for workshops. It answered 4, 13, 11 and 12 items, retried an error, resumed study and a frozen challenge, scored 15/15 and opened Stage 2. Later stages have model coverage only.
- The initial delivery script timed out at handoff. It assumed fixed goods and did not assert the second pickup. The revised test reads the order, rides to each stand and confirms both. From a Stage 1 pass fixture it reloaded with cargo aboard, returned, verified payment once and opened the map. The original failure was not conclusively isolated. The final HUD hides the market-centre distance among the stands.
- Build, physics, quest, stale writer, voice rejection and ZIP integrity checks passed. The extracted HTML matched the build and ran with only one loopback request, then offline dictionary and camera. Shared legacy files are unchanged. The full root regression suite was not repeated. Direct file startup remains unverified.

ZIP SHA-256 `e6afc01c9bb04ee90032891a7762c88120c8e0a87291a196ea6a086bd8b51173`

HTML SHA-256 `631a6f1bdd0b3551d86104b89b8ebe2357023efaa11bc2179dd4cf98f1b2effe`

## Performance and next work

[Before](evidence/update-2/before.log) and [final isolated run](evidence/update-2/after.log) used Chromium 154, Linux SwiftShader and 30 stationary intervals per tier. Two overlapping runs were discarded. Startup measured 2.25 seconds in the final run. FPS moved from 3.44 to 3.88 at 820 × 600 medium and 8.82 to 10.06 at 451 × 330 low. Final median / p95 times were 250 / 350 ms and 100 / 150 ms respectively. Short runs vary. Both tiers are too slow here and frame delta limiting slows travel. These results cannot qualify Windows hardware.

1. Profile a sustained route through busy locations on physical Windows desktops and laptops. Measure GPU cost, memory, startup and long frames. Recheck Chrome, Edge and Firefox, gamepads, audio and microphone permissions. Preserve the earlier acceptance checklist.
2. Expand automated browser coverage to weekly and final challenges, different seeds, hints and typing. Test every pair of market items and an accessible way to abandon an order without repeat rewards. Check movement, camera collisions and in-world legibility with players.
3. Continue the community storyline beyond the reading circle. Add distinct scheduled activities, relationship consequences, home options and reviewed cultural detail. Complete the art and voice pipeline with human review. Keep regional expansion deferred.
4. No owner input needed for continued development. Native review, hardware testing and explicit merge approval are outstanding. No pending code edits at handoff.
