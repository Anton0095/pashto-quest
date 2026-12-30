# Saykanda · Medina’s field notes

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 3dc3e62](https://github.com/Anton0095/pashto-quest/commit/3dc3e62ba1c6633cb30fbd547dab98843b29b330) · [Previous build](UPDATE-9.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

This development build adds an optional nature activity and changes outdoor shadow rendering. World simulation and release testing remain in progress.

![The three sightings unlock the ducklings](evidence/update-10/family10.jpg)

## Visit the lake

After inviting Medina, walk to the [western shore](evidence/update-10/shore10.jpg) between lessons. Press E near her or open the Journal. Choose [Medina’s field notes](evidence/update-10/guide10.jpg), read the three entries and choose Watch the lake. Use A and D or the movement stick to pan. Release when the ring turns gold and press E. Pick the label corresponding to the sighting.

The [flower](evidence/update-10/flower10.jpg) is on the left, the [duck](evidence/update-10/duck10.jpg) in the middle and the [fish](evidence/update-10/fish10.jpg) on the right. Collect all three and return to the duck. Two ducklings follow her. J exits to the Journal. Settings also exits the viewer.

## Implementation

- village/field.ts reads three existing approved base entries through school.ts. A wrong choice explains the selected label and permits a retry. This is a dictionary reference activity, available before formal study. It never grants XP, marks words studied, unlocks forms or changes review dates. No new Pashto text or recordings were introduced.
- save.ts validates an optional list of distinct observations after the invitation. It stores only completed sightings. The viewing angle resets when reopening. Export before switching versions as older builds may reject the new field.
- wetland.ts and village.ts create the reeds, water highlights, ripples, floating flower, fish and ducks on approach. They use procedural meshes and a repeating motion cycle. The animals do not have independent food, weather or migration behaviours. main.ts and world.ts run a fixed shoreline camera while keeping village time moving. The UI in shell.html and theme.css uses a gold ring and text. Early screenshots showed a dark mask obscuring the animals. The final viewer uses a wider clear area and follows the duck near the centre.
- batches.ts replaces the outdoor shader’s standard 17 shadow comparisons with four interpolated depth comparisons. The enclosed indoor path keeps its single comparison. Shadow edges can appear sharper. Low settings continue to disable shadow maps.

## Reproduce

Follow [development setup](HANDOFF.md) in village. Run npm run build with Node 24 and serve the working directory on localhost port 8173. Run node on rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market with and without skip. Run lake.py and journey.py with Python 3, Chromium and Playwright. Run offline.py against the extracted launcher on 8174. Pass Update 9 and Update 10 ZIP paths to upgrade.py followed by --friends.

- Node checks covered location, riding and lesson gates, approved label lookup, wrong answers, repeat attempts, malformed records, identical education state, schedules, motion, flight and interrupted saves.
- Browser checks starting from the Stage 1 fixture covered opening the guide through Medina, labelling, retrying, reloading two sightings, completing all three, inspecting a duplicate, leaving through both Journal and Settings, and retaining position and education. The duckling reward was visually inspected. The physical controller and non-Chromium browsers were not tested.
- ZIP integrity, extracted HTML byte comparison and offline startup passed. The new client loaded an order saved by Update 9, paused it and retained the five friendships, paper kite and education snapshot.

ZIP SHA-256 `c3c97c44b654fc52e6e67ae062d17a76f30dfd823749a0ac772e2106aac5b1b0`

The fresh-player journey passed through the school, book delivery, market, home, recovery and Medina’s one-time invitation reward. [Results and route timings](evidence/update-10/tests.log) cover the changed village systems. The separate legacy game and shared curriculum engines were unchanged. The 14-stage campaign and legacy suite were not repeated.

## Outdoor performance

Run route_profile.py with each distribution ZIP separately after creating the normal Stage 1 fixture. The browser holds D for 80 frames on a north-facing walk from (−10, 2.5) to (7.1, 2.5) along the market. The simulation advances 75 ms per frame for a consistent 17.1-metre path. The benchmark uses real elapsed frame times, with eight warmup frames. Each build ran separately in Linux Chromium 154 using SwiftShader.

| Setting | Update 9 FPS | Update 10 FPS | Update 9 / 10 p95 frame time |
| --- | ---: | ---: | ---: |
| Medium, 820 × 600 | 3.46 | 6.57 | 412 / 220 ms |
| Low, 451 × 330 | 18.86 | 26.51 | 163 / 68 ms |

Medium remains slow. These short software-rendered samples do not establish sustained hardware performance. Low skips shadow maps so the low-tier difference cannot be attributed to the new shadow filter. Median draw calls stayed at 60 medium and 55 low.

Next, profile terrain overdraw and moving characters, repeat under hardware acceleration and check gamepad navigation and large text at the lake. The simulation and native language release gates remain open. No PR or merge. Main and the verified legacy backup remain at 93cec1c. No owner input needed to continue.
