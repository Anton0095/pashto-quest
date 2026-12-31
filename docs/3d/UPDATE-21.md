# Saykanda · An apple for a story

[Game commit fa7f52a](https://github.com/Anton0095/pashto-quest/commit/fa7f52a8f73a455897ab0fda25ba0568ccd429a5) · [Update 20](UPDATE-20.md) · [Play guide](../../village/PLAY.txt) · [Recorded checks](evidence/update-21/tests.log)

![Choosing an apple label for Laila](evidence/update-21/retry21.jpg)

## Play

After inviting Medina, open **Journal → Timetable & wait** and choose lunch at noon. Walk just south of the red awning at the west stall. On foot between lessons, stand by Laila and press **E**. If another conversation takes priority, use **Meet Laila** in the Journal. Choose **An apple for a story**.

1. Label Laila’s apple and take it to Farid.
2. Choose the label for the storybook he sends back.
3. Find the word for the pressed flower that marks Laila’s page.

The [Journal](evidence/update-21/overnight21.jpg) gives the next destination. The pack keeps the delivery overnight. The map uses L and F during working hours. You can finish over several days or during one lunch. [Both workers become friends](evidence/update-21/friends21.jpg) and their gift appears on the desk at home.

![The carved apple and books on the home desk](evidence/update-21/gift21.jpg)

## Design and acceptance

This step toward milestone 6 uses the daily routes introduced in Update 20. The objective was a relationship quest that requires three Pashto decisions, survives missed shifts and gives a one-time world reward.

- story.ts and work.ts reuse existing approved dictionary entries and the player’s writing system settings. Errors reveal a meaning and permit a retry. The activity leaves formal study, XP and review scheduling unchanged.
- save.ts validates one optional story field after the invitation. The item in game.ts, dialogue and single gift in room.ts follow from that field. Completion closes the errand. No second inventory, reward counter or learning record is needed.
- main.ts puts the next step near the top of the Journal. timetable.ts puts the library wait in time order. PLAY.txt explains access and compatibility.
- Update 20 saves load in Update 21. Keep a backup before upgrading. Once the first handoff is saved, the older client will reject the new field.

## Verification

From village, use Node 24 and npm run build. Run shifts.test.mjs, physics.test.mjs, architecture.test.mjs, storage.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. Both paths passed the handoff checks, including invalid states, wrong worker, off-duty, mounted and lesson restrictions, duplicate attempts, save round trips and unchanged education. A test variable initially conflicted with an existing reading circle fixture. Scoping the new fixture separately fixed the test.

With Python, Playwright and Chromium, serve village on loopback port 8173. Run story.py after the normal market fixture is generated. The test starts by the west stall, retries each word, waits until evening, reloads, waits until the next noon, walks between workers, reloads with the book and walks home. The screenshots show the result.

Run serve.py on 8174 for reset.py and offline.py. Export, cancellation, simulated failed writes, confirmed reset, preserved preferences, legacy isolation and restoration of a backed-up storybook passed. Offline startup, dictionary and camera passed. Run upgrade.py with the two ZIP paths and --friends --notes for the existing club fixture.

All five files in Saykanda-3D-Update-21.zip passed CRC and byte comparison. SHA-256 is `f5d7a911af6c47218e8d14150e27791c819c6b8c71ae078952ac2a44224a5b41`.

The packaged upgrade preserved field notes, five existing friendships, kite, order and learning records. The street test used route_profile.py on the Update 21 ZIP in Chromium 154 with Linux SwiftShader. One 80-frame sample per tier produced the following readings.

| Tier | FPS | p95 frame time | Median draw calls |
| --- | ---: | ---: | ---: |
| Medium 820 × 600 | 12.26 | 125.7 ms | 41 |
| Low 451 × 330 | 35.89 | 55.5 ms | 38 |

## Handoff

Median draw calls matched Update 20. Both frame rates were lower in this sample. These short software-rendered tests cannot establish a regression or confirm Windows hardware targets. The full campaign and human playtesting remain open.

For Windows verification, extract to a fresh folder, follow PLAY.txt, export a backup, play through the errand across lunch and night, inspect the home desk and compare frame pacing on both tiers. The keepsake has a fixed position. Friendship unlocks new dialogue and the gift without changing the main reputation score.

Next proposed Update 22 work is optional quest tracking with directional guidance to moving residents and a clear off-duty fallback. No owner input is needed to continue. Development stays on dev/saykanda-3d. No merge or pull request.
