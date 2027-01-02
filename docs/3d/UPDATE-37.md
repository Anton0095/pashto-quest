# Saykanda · Update 37 · Late-game storage

[Game commit d4fb2d3](https://github.com/Anton0095/pashto-quest/commit/d4fb2d3021f59138f59039fa8e429b14e4b9a6cc) · [Previous build](UPDATE-36.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-37/tests.log)

**Milestone 7 is still in progress.** Update 37 reads existing 3D saves. Older builds cannot read the compact browser records. Use Journal → Export in Update 37 for a plain JSON file before switching back. Keep the backup separate from browser storage.

## What changed

- Large histories were being written in full even when only the player or the village clock had moved. In save.ts and checkpoint.ts, the browser now prepares a gzip copy of validated learning JSON of at least 524,288 characters between saves. Only an exact match can reuse it. Changed records undergo validation and can be saved immediately in plain form while the new copy is prepared.
- The active and previous slots each include a complete record. Either can be read alone. Recovery accepts earlier gzip backups and the new JSON records with a compressed education field. The normal Journal export still serializes the live, expanded game.
- Compression runs asynchronously when available. The final storage writes stay synchronous so the game can still check the previous value, report quota failures and save during page exit. This avoids an outstanding database transaction at shutdown. Full-size writes can still occur after a lesson change, on an early save, or if browser compression is unavailable.
- No changes to lesson content, learning rules or the legacy game. This work is on dev/saykanda-3d with no pull request or merge.

## Matched Stage 14 street runs

Each archive ran separately for four 18-second intervals on the same fixture in Chromium 154 with reduced graphics at 820 × 600. The script walked across the main street repeatedly and requested garbage collection after each interval. Both runs started 12 legs, made nine automatic saves and retained identical education data. The storage measurements time just the active slot's setItem call. Callback durations include validation, serialization, backup and active writes.

| Measure | Update 36 | Update 37 |
|---|---:|---:|
| Typical active length in characters | 1,382,950 | 150,646 |
| Median active write | 43.9 ms | 0.3 ms |
| Slowest active write | 109.9 ms | 1.9 ms |
| Median autosave callback | 69.2 ms | 20.2 ms |
| Slowest autosave callback | 130.8 ms | 41.3 ms |
| Frame rate | 22.4 fps | 27.4 fps |
| 95th percentile frame time | 100.0 ms | 83.3 ms |
| Final JS heap after collection | 17.42 MiB | 17.61 MiB |

These are single runs on Linux with SwiftShader. The frame rates are observations, not a general GPU speedup claim. Caching uses memory. Some autosaves still exceed a 16.7 ms frame budget. Both runs kept 73 geometries and five textures on the street.

## Reliability checks

The Stage 14 fixture was large enough to exercise the new path. An independent Python reader decoded the gzip and checked learning history against the original fixture. After deliberately corrupting the active slot, the browser restored the previous copy through the recovery dialog with the same history. The downloaded Journal export contained the original JSON education object. The upgrade test preserved the story, home decoration, five friendships, kite, two notes and active order.

The storage suite checked changed typing preferences, re-compression, malformed data, invalid compressed schema, stale writers, quota failure, reset, backup retention and the plain fallback without browser compression. A failed write leaves the last verified record available. Loading or importing a compact record always goes through full validation.

## Weekly assessments

![Stage 14 result following an assessment reload](evidence/update-37/week14.jpg)

Chromium resumed the [Stage 7](evidence/update-37/week7.jpg) and Stage 14 assessments from prepared fixtures. Each had 17 selections and eight word-building prompts. The script reloaded after 12 responses, checked the question order and index, answered using fixture keys, and verified completion again after reload. Both reached 25/25. This verifies the save and assessment flow. It does not certify Pashto quality.

The normal 14-stage simulation, guided market path, offline launch and dictionary checks passed.

## Repeated travel

One Stage 14 character completed 12 loops through the [school](evidence/update-37/school37.png), street, mounted travel, map, outfit changes and dictionary, then reloaded with the same education data. Timetable waits crossed all seasons including [spring rain](evidence/update-37/rain37.png) and [winter](evidence/update-37/winter37.png). The repeat mode uses scripted menu clicks and fixed animation steps. Other tests ran concurrently. This run measures retained resources, not real-time speed.

| Season | Renderer geometries across three loops | Final JS heap after collection |
|---|---|---:|
| Spring | 42, 53, 67 | 17.57 MiB |
| Summer | 69, 69, 69 | 17.77 MiB |
| Autumn | 74, 75, 76 | 17.89 MiB |
| Winter | 77, 79, 79 | 17.88 MiB |

The summer plateau was temporary. Textures stayed at three and listeners at 47, but geometry counts rose from 42 to 79. JavaScript heap excludes native and GPU allocations. The next step is to identify which objects acquire buffers, then repeat the entire seasonal cycle to distinguish first use from unreleased resources. Milestone 7 remains open.

## Reproduction

Use [setup](HANDOFF.md) with Node 24, Python Playwright, Chromium and loopback servers on 8173 and 8174. Set ZIP36 and ZIP37 to the archive paths. Use the same generated fixture for both street runs.

    npm run build
    node course.test.mjs weekly
    node course.test.mjs market skip
    node storage.test.mjs --large
    node verify.mjs
    python soak.py "$ZIP36"
    python soak.py "$ZIP37"
    python save_profile.py "$ZIP37"
    python transitions.py "$ZIP37" 12 --repeat
    python weekly.py
    python upgrade.py "$ZIP36" "$ZIP37" --friends --story --notes --hosted --bound
    python offline.py

The browser checks used temporary profiles with the Chromium sandbox disabled in this isolated runner. Keep normal browser security settings for play. Default-security Windows 10 and 11 verification, Firefox and Edge checks of the new format, a human playthrough and qualified Pashto and audio review remain open. See the [manual checklist](UPDATE-34.md). No owner input is needed for the next pass.
