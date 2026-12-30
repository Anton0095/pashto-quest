# Saykanda · The wind at the market

**Development build.** Continue from [dev/saykanda-3d](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d), game commit c5aa4c5ad73c98814e2e1c7b91e43b7ae2bb6a53. Documentation and evidence follow separately. [Master specification](BRIEF.md) · [Previous handoff](UPDATE-4.md) · [Play guide](../../village/PLAY.txt)

## Play the new side quest

After passing Stage 1, open Journal between lessons and select Track market signs. Follow the marker to Zamir on his rounds of the four northern stands between 07:00 and 19:00. Help him put the signs back after the wind blew them down. At each counter, press E and choose Hang a sign. The new illustration shows what is on the counter even when the menu obscures the 3D view. Restored signs remain visible after reloading. Return to Zamir for friendship, one point of reputation and a ceramic tea service on the desk at home.

[Choosing a label](evidence/update-5/choice5.jpg) · [Restored signs](evidence/update-5/signs5.jpg) · [Tea service](evidence/update-5/tea5.jpg)

The assignment uses four existing food and drink forms available in the player's curriculum. Words unlocked through a shortcut without study include a translation. The activity leaves educational XP, study acknowledgements and review dates unchanged. It can coexist with a cargo run. The tracking preference lasts for the current session. The four signs and gift are persisted. Export before upgrading. The previous build cannot read snapshots with the new optional quest field.

## Systems and decisions

- village/main.ts starts simulation timing on the first animation timestamp. The previous code compared that timestamp with performance.now() during initialization. Under load the first delta could be negative. A 07:00 save sometimes loaded at 06:59, before the merchant arrived. The new clock starts at zero elapsed time and ignores backward ticks.
- placards.ts, market.ts, orders.ts, neighbors.ts and rounds.ts use the current schedule and the counter Zamir is inspecting. The northern market offers conversation explicitly alongside stall actions. The merchant stops to one side of each counter. Quest rules and save.ts reject duplicate labels, early claims and repeat rewards. Journal tracking updates as Zamir moves.
- signs.ts draws the correct label on each stall and caches sign textures across menu closes. game.ts, room.ts, world.ts and theme.css handle reputation, original procedural tea service, desk clearance and button contrast. Existing Pashto forms and review status are preserved. No new audio, certification or music.
- batches.ts, cargo.ts, court.ts and village.ts combine rigid rest poses into one mesh per character. Nearby walking residents retain articulated legs. Distant actors use simplified motion. Character roots still turn and move. The distant pose can appear to glide.
- Legacy content, source, tests, assets, build tools and generated index.html are unchanged. The independent backup bundle verified. Previous ZIPs remain available. No PR, merge or pending implementation edits. No owner decision is needed for continued work.

## Verification

See the [test log](evidence/update-5/tests.log). The opening-time test applies the same deliberately early first timestamp to both releases. Update 4 displayed 06:56 and no merchant button. Update 5 displayed 07:00 and offered the button. A natural failure at 06:59 was observed before the fix. Six new opening-time arrivals passed, including a forced early frame. The courtyard test also reached Zamir.

Chromium used a Stage 1 pass fixture, chose a wrong label, walked between counters, reloaded after two signs and received the reward once. The test repositioned the player to inspect the finished market and home. The normal and shortcut model fixtures checked guided versus studied state, education isolation, opening, location, invalid saves and reward identity. The upgrade check paused a cargo order written by Update 4 without changing its list or education. The extracted ZIP matched the built HTML and passed offline startup, dictionary and camera checks.

Use the [setup instructions](HANDOFF.md) and run these commands from village.

    npm run build
    node rounds.test.mjs
    node physics.test.mjs
    node storage.test.mjs
    node verify.mjs
    node course.test.mjs market
    node course.test.mjs market skip
    python3 -m http.server 8173 --bind 127.0.0.1

Run labels.py, courtyard.py and delivery.py with Python 3 and Playwright in another terminal. Pass the Update 4 and Update 5 ZIP paths in order to opening.py and upgrade.py. Run offline.py with the extracted launcher running. The test copies used 8203 and 8204 to avoid existing listeners. The packaged launcher still uses 8174. The full 14-stage campaign and legacy suite were not repeated. This iteration focused on the new 3D quest and shared village controls, time, rendering and saves.

ZIP SHA-256 `0082f2b1f7817ffcbb6946fbb2f325fb4775f3c9b8d2b63514f7bcfd202d39b1`

## Performance and next steps

Run profile_village.py once per distribution with the ZIP path after creating the Stage 1 fixture. Each view uses a fresh context and 30 stationary frame intervals. The market sample looks north from the central lane. The courtyard uses first person. Measurements are from Linux Chromium 154 with SwiftShader. [Update 4](evidence/update-5/before.log) and [Update 5](evidence/update-5/after.log) were run separately.

| View | Median draw calls, old → new | FPS, old → new |
| --- | --- | --- |
| Market medium | 94 → 64 | 4.96 → 5.06 |
| Market low | 90 → 60 | 36.74 → 40.91 |
| Courtyard medium | 61 → 47 | 4.27 → 4.01 |
| Courtyard low | 60 → 47 | 33.96 → 31.58 |

The [standard new game benchmark](evidence/update-5/start.log) in performance.py measured 1.48 seconds to startup, 4.60 FPS medium at 820 × 600 and 12.08 FPS low at 451 × 330. This test changes quality in the running client. The large difference between low-tier tests needs investigation. Fewer submissions did not consistently improve frame rates. Neither benchmark establishes sustained hardware performance.

1. Profile quality changes against fresh launches and longer moving routes. Measure motion and GPU memory on Windows hardware. Recheck Firefox and Edge, controller navigation and large text. The release performance gate remains open.
2. Improve distant animation, avoid actor overlap, add scheduled arrivals and departures and expand relationship consequences. Verify that other daily targets and seeds expose all four signs. The quest requires all four forms to be available. The default pace normal and shortcut paths were tested.
3. Keep native review, licensed recording work and full regression outstanding. The primary game and legacy backup remain separate. Merge requires owner approval.
