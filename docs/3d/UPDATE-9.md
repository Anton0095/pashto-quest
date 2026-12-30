# Saykanda · Evening post

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 0b2a03c](https://github.com/Anton0095/pashto-quest/commit/0b2a03c5520646495d6668c79c1e77ba4d8fa5ef) · [Previous build](UPDATE-8.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

This build continues milestone 4 with home routines, a delivery between friends and an indoor rendering change. The wider release gates remain open.

![The three selected words under the player's mural design](evidence/update-9/frame9.jpg)

## Follow the pupils home

Choose 05:30 in the timetable to find the pupils at two existing eastern houses. They leave in stages, gathering at school before the 06:30 reading group. After art club the first pupil sets off at 18:00. [The map](evidence/update-9/houses9.jpg) marks home positions in purple and walks in blue.

After making the school mural, visit Garden house between lessons from 19:00 until 20:00. Enter under the green and red diamond. Speak to Nayab, Sara or Omar and [pick three studied words](evidence/update-9/stamps9.jpg) in print order. Go around the east side of the house and head north to the blue diamond at Lakeside house. Read the meanings in order to Afiya or Sanaa. You can resume the delivery the next evening. The print on your own east wall uses the three chosen words and your mural sky.

## Engineering notes

- village/rounds.ts connects the pupils' existing school positions to two houses. Morning start times are calculated backwards from staggered seat arrivals. The reverse walks begin three village minutes apart. court.ts, chart.ts, timetable.ts and neighbors.ts handle indoor placement, map status, waiting and conversations. The housing groups are a design choice for these routines. They make no assumptions about family relationships. Pupils are offstage from 20:00 to 05:30.
- post.ts and save.ts keep three distinct studied IDs in order plus a delivery flag. No XP, new Pashto material, educational state changes or repeat reward. Selecting fewer than three stamps or leaving halfway through reading resets that attempt. The complete postcard survives reloading. studio.ts renders the framed copy using existing script and Roman display settings. Export before changing versions. Earlier builds can reject records with the new field.
- world.ts and batches.ts separate the buildings from exterior scenery. A camera inside the walls checks the [door opening](evidence/update-9/door9.jpg) against its viewing frustum. When the door is out of frame, the renderer hides the exterior group, shortens the far plane and uses one sun depth comparison for shadows. The full scene returns when looking out, flying or refreshing the shadow map. Shadow edges can look sharper inside. The two houses also received matching decorative textiles and doorway signs.

## Checks and reproduction

Follow [setup](HANDOFF.md) in village with Node 24, Python 3, Chromium and Playwright. Run npm run build and serve village on localhost port 8173. Run node on rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market with and without skip. Run post.py, timetable.py, studio.py and courtyard.py. The postcard and courtyard tests share walking.py. For distribution checks, run offline.py with the extracted launcher on port 8174 and upgrade.py with the Update 8 and 9 ZIP paths followed by --friends.

- Both market layouts passed full-day sampling at 0.1-minute intervals. The minimum centre distance among the six scheduled residents was 0.81 metres. Local clearance checks covered 1,823 outdoor positions in each travel mode. Time jumps, reload, school departure, walking home and next-day preparation passed. Sampled positions do not rule out every crowd collision.
- Rejected malformed, unstudied and repeated IDs, wrong-house actions and duplicate delivery. The model test crossed into the next evening. Browser testing used a completed mural fixture and walked between both houses with keyboard input. A wrong answer, retry, reload and unchanged education snapshot passed. The screenshot of the framed reward uses the resulting save repositioned in the player’s home.
- The first browser run reported icon requests returning 404. The game now embeds a tab icon in shell.html and the test seeds its origin without loading the server directory listing. The rerun passed, including the door visibility switch. Both school prints, the shelf interaction and offline startup passed. The Update 8 cargo order, five friendships, paper kite and education survived the upgrade.
- The courtyard regression passed through three matches, star kite, five friendships, evening lights and market dialogue. The original release, schema and learning engines were untouched. The full 14-stage campaign and legacy suite were not repeated for this focused village change.

[Checks and measurements](evidence/update-9/tests.log) · ZIP SHA-256 `4e3bb31d20d2b4ca649b340d5fb21cca0bf7b461ee696f4de8c1fcba255490e1`

## Rendering results and next work

Run profile_village.py separately with each distribution ZIP followed by --school. This run used Linux Chromium 154 and SwiftShader. Each sample covered 30 frame intervals after warmup at the same indoor position during art club with the Sunrise mural.

| Setting | Update 8 FPS | Update 9 FPS | Median draw calls, old → new |
| --- | ---: | ---: | ---: |
| Medium, 820 × 600 | 3.40 | 19.35 | 61 → 10 |
| Low, 451 × 330 | 31.58 | 56.25 | 52 → 10 |

The view faces away from the door. These short software-rendered samples do not establish outdoor, sustained or Windows GPU performance. Medium remains below 30 FPS here. Next, measure longer equal-distance routes and doorway transitions, inspect shadow edges and test Firefox and physical controls. Native language and voice review remain open. No PR or merge. Main and the verified legacy backup remain at 93cec1c. No owner action needed to continue.
