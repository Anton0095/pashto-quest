# Saykanda · Update 35 · Late-game saves and rendering

[Game commit 884bd29](https://github.com/Anton0095/pashto-quest/commit/884bd2905b336f19315f0eb57ac195331d06d109) · [Previous build](UPDATE-34.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-35/tests.log)

**Milestone 7 remains in progress.** Update 35 reduces save time without changing the schema. Work is on dev/saykanda-3d. No merge or pull request. The legacy game and curriculum source are unchanged.

## Stage 14 measurements

The sequential Journal test used the same 1,374,737-character save, Chromium 154, an 800 × 600 window and reduced graphics. Each build saved ten times after 300 ms intervals with an immediate repeat after each save. These medians measure synchronous click handlers, excluding background compression.

| Median | Update 34 | Update 35 |
|---|---:|---:|
| Save after gameplay | 44.15 ms | 28.0 ms |
| Immediate repeat | 21.3 ms | 12.1 ms |

In save.ts, the game serializes learning history once and joins it to the separately serialized village record. After a successful write it compares the exact length and contents of that section within the previous save. An imported or loaded record gets full validation regardless of its formatting or field order. The previous copy still uses gzip when large. Both builds passed independent decompression and restored the same education data after deliberate corruption. Storage tests cover reformatted JSON, a same-length invalid schema change, interrupted writes and another writer changing the save.

## Repeated traversal

The new soak.py test walks east and west on the main street with a Stage 14 fixture, using real frame times, an 820 × 600 window and reduced graphics. It samples four times at 18-second intervals after requesting garbage collection. Each build completed nine autosaves without changing the learning history.

| Update 35 sample | JS heap MiB | DOM nodes | Listeners | Geometries | Textures |
|---|---:|---:|---:|---:|---:|
| 1 | 17.26 | 74 | 47 | 73 | 5 |
| 2 | 17.23 | 74 | 47 | 73 | 5 |
| 3 | 19.95 | 74 | 47 | 73 | 5 |
| 4 | 17.03 | 74 | 47 | 73 | 5 |

The route averaged 34.7 fps with a 66.7 ms p95 frame time. Autosave callbacks took 20–64.8 ms with a 46.9 ms median. The route runs briefly overlapped and collection can pause rendering. Use the sequential Journal test above for the comparison. These Linux SwiftShader samples are too short to exclude slow leaks, and JS heap excludes native and GPU memory. There can still be visible stalls during saves.

## Rendering checks

In batches.ts the shader omits the shadow-only color calculation and its vertex-to-fragment data when shadows are unavailable or disabled. A driver might already optimize this away. No frame-rate improvement is attributed to this edit.

![Market at the hour change](evidence/update-35/hour35.png)

See the same view with [shadows off](evidence/update-35/unlit35.png) and [reduced resolution](evidence/update-35/low35.png).

The current mode of shadow_check.py compared screenshots from both archives at a fixed in-game time. All three PNG pairs were byte-identical. The test also counted shadow passes through resize, hour changes, live toggles and reload.

## Gameplay checks

The normal curriculum simulation passed all 14 stages and the guided branch passed through the market. Both engines passed arrival, movement, both cameras, a right-to-left school lesson, save and reload, stale writer detection and confirmed recovery. Chromium also passed offline play, reset cancellation, retry after a failed write, and restoration from a pre-reset backup.

The Update 34 upgrade fixture preserved the active story, five friendships, kite, field notes, decoration and order. The new game loaded the existing Story keeper accomplishment. Automated browser testing used temporary profiles on Linux. Chromium ran headless with SwiftShader and its sandbox disabled. Firefox ESR 153.5.1 ran under Xvfb with forced software WebGL and its content sandbox disabled in the isolated runner. See Update 34 for the runner constraints and keep normal security settings for play. Puppeteer Core 24.43.1 and FIREFOX_PATH are needed for the engine checks.

## Reproduction and remaining release checks

Use the [setup instructions](HANDOFF.md) with Node 24, Chromium and Python Playwright. Start the launcher on 8174 and the test-only loopback server on 8173. Set ZIP34 and ZIP35 to the respective archive paths. Reuse the same generated fixture for both builds.

    npm run build
    node storage.test.mjs
    node course.test.mjs weekly
    node course.test.mjs market
    node course.test.mjs market skip
    python soak.py "$ZIP34"
    python soak.py "$ZIP35"
    python save_profile.py "$ZIP34" "$ZIP35"
    python shadow_check.py --current "$ZIP34" "$ZIP35"
    python upgrade.py "$ZIP34" "$ZIP35" --friends --story --notes --hosted --bound
    python reset.py
    python offline.py
    node engines.cjs firefox chromium

The [Windows checklist](UPDATE-34.md) still applies. Next, extend profiling across building transitions, weather, travel, menus and repeated avatar changes. Investigate outlying save times and compare longer runs on physical GPUs. Default-security Windows 10 and 11 browsers including Chrome and Edge, a human playthrough and qualified Pashto and audio review remain open. No owner input is needed to continue automated testing.
