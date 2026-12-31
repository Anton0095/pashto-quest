# Saykanda · Characters, wardrobe and movement

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 27651a0](https://github.com/Anton0095/pashto-quest/commit/27651a057a653b1852a43e3c2dc5189635520ea4) · [Update 17](UPDATE-17.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

![First arrival with outfit preview](evidence/update-18/welcome18.jpg)

## Play

Select a tunic, skin tone, hair colour and cap. Press **Turn** to inspect the [back](evidence/update-18/back18.jpg) or sides. Try [Clay without the cap](evidence/update-18/clay18.jpg). Existing players can use **J → Wardrobe → Change outfit**. Escape discards pending choices. The [Iris tunic](evidence/update-18/iris18.jpg) still unlocks after Bilal’s delivery. Silver hair is now visibly silver. Previous choices and the delivery requirement use the same save fields.

Visit [Bilal](evidence/update-18/bilal18.jpg) and [Ms Hameed](evidence/update-18/teacher18.jpg) in first person. In third person compare [walking](evidence/update-18/walk18.jpg), [running](evidence/update-18/run18.jpg), [standing](evidence/update-18/idle18.jpg) and [riding](evidence/update-18/ride.jpg).

## Implementation

- village/tailoring.ts builds original faceted meshes from elliptical sections. The new profiles shape the jaw, hair, cap, scarf, vest, tunic, sleeves, trousers and shoes. Stronger trouser contrast keeps the legs visible against sunlit roads. court.ts adjusts pupil hair and Zamir’s beard. flowers.ts uses the common rig for Gul.
- world.ts and gait.ts use travelled distance, speed and the actor’s scale to advance a two-leg cycle. A two-link solution rotates each hip and knee and compensates at the ankle. The supporting foot travels backward relative to the body while the other lifts. Running adds a flight interval. Elbows bend for running and carrying, and arms move slightly at rest. Sitting preserves existing seat heights. Mounted and seated poses have their own joint settings.
- batches.ts combines the player's moving limbs in one reusable geometry. On visible third-person frames it updates positions and normals in player space, keeping colours and indices fixed. NPCs retain their articulated and cached poses. This adds CPU work and per-frame buffer uploads.
- game.ts, portrait.ts, theme.css and PLAY.txt add the preview. It renders the actual dressed model on demand in the same WebGL context. A temporary target keeps the main camera and scene intact. Edits stay in the form until confirmed. There are no new save fields, translations, audio or learning rules.

## Performance

Chromium 154 on Linux with SwiftShader. Two short runs per build in order 17, 18, 17, 18. The first baseline was taken before implementation. Each cell lists the two results. The measured candidate HTML matched the final ZIP byte for byte.

| Scene | 17 FPS | 18 FPS | 17 p95 ms | 18 p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Street medium | 17.83 / 19.47 | 14.08 / 14.91 | 82.6 / 70.8 | 111.4 / 102.5 |
| Street low | 46.96 / 44.80 | 34.79 / 43.28 | 44.5 / 46.7 | 57.3 / 44.9 |
| Nursery medium | 16.82 / 10.84 | 18.37 / 11.11 | 83.3 / 150.1 | 83.3 / 133.3 |
| Nursery low | 20.23 / 19.35 | 29.51 / 23.38 | 83.3 / 83.4 | 66.6 / 100.0 |

Medium uses 820 × 600 and low uses 451 × 330. The first candidate raised street draw calls from 44 to 48 on medium and 40 to 44 on low. Batching the limbs brought them down to 39 and 35. **Street FPS still fell in both comparisons.** The nursery measurements varied widely. Its medium triangle count rose from 48,322 to 49,604. The street test uses 80 frames at fixed simulated steps and the first-person nursery uses 30 measured frames. These samples do not qualify Windows hardware or establish a sustained rate.

## Verification

Use Node 24 and Python with Playwright and Chromium. Run from village. [Test output](evidence/update-18/tests.log)

1. Run npm run build, then use Node to run gait.test.mjs, batches.test.mjs, rounds.test.mjs, storage.test.mjs, physics.test.mjs, pass.test.mjs, flight.test.mjs and verify.mjs. Run node course.test.mjs market skip and node course.test.mjs market. Both course modes and the focused tests passed. The gait test checks 30,000 sampled poses, including symmetry, ankle clearance and planted positions at full stride on level ground. The batch test compares 90 nested poses to the unbatched positions and normals.
2. Start python -m http.server 8173 --bind 127.0.0.1. Run stride.py and outfit.py. Travel matched 2.85 m/s and 5.4 m/s at 40 ms per step. Both cameras and stopping passed. A donkey obscured the initial running screenshot. The second route starts farther east for visibility. Appearance changes, four turns, cancelling, reload, unlocked Iris, large text at 680 × 540 and unchanged learning records passed.
3. Run simulation.py, reading.py and relay.py. Travel, rain, mounted reload, dismount, offline wait, [reading](evidence/update-18/board18.jpg), [painting](evidence/update-18/painting18.jpg), the [market ledger](evidence/update-18/market18.jpg), Roman labels, throwing, retries and exit checks passed.
4. Extract the ZIP and run its serve.py on 8174. From village run offline.py, upgrade.py with the Update 17 and 18 ZIPs followed by --friends --notes, and reset.py. Archive integrity and HTML byte comparison passed. The offline dictionary and camera worked without extra requests. The upgrade retained an order, notes, friendships, kite and learning. Reset preserved settings, recovered from a failed write and restored the backup.
5. Run route_profile.py with each ZIP path and profile_village.py with each ZIP followed by --garden. The timing samples above used the same game HTML as the package.

ZIP SHA-256 `9abd0d3966b4b859cd9526c37b3b05e24bdda3be9f78ce9ba1bdb5a6fabc1b4c`

Additional browser checks passed. Run garden.py for the nursery, after-hours sign, bouquet and reloads. For a fresh delivery I used the opening of journey.py through the duplicate delivery check. I captured [the book in the player’s hands](evidence/update-18/book18.jpg) after leaving the school, then selected Iris in the Wardrobe and verified the saved coat after reload.

## Remaining work

These are stylised procedural characters. They share a facial structure. Selecting individual facial features, more hairstyles and accessories, cloth simulation and detailed hand contact remain open. The gait assumes level ground. Short transitions, slopes, tight turns and low frame rates may still show foot sliding. Human visual and cultural review remains necessary. The full campaign, legacy suite and other browsers were outside this focused graphics pass. Original game paths, main and the legacy branch remain at the preserved baseline. No PR or merge. No owner decision is needed.

For Update 19, profile the street with the moving pose buffer and complex costumes independently enabled before increasing architectural detail. Keep a repeatable indoor and outdoor camera route for new building and furniture work.

Physical Windows checklist

1. Extract the ZIP, run py -3 serve.py and open http://127.0.0.1:8174/ in Edge or Chrome.
2. Rotate the model, toggle the cap and inspect all skin and hair colours. Cancel a wardrobe change and check the saved appearance after reload.
3. Try the market road at both graphics levels with keyboard and controller. Compare walk, run, carrying and riding. Check slopes, shadows and feet in both camera modes.
4. Inspect pupils during reading and painting. Check the shoulder and wrist poses. Record sustained frame times and memory on a laptop and a mid-range GPU.
