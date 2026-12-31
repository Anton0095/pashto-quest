# Saykanda · Gul’s nursery

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit fb9b851](https://github.com/Anton0095/pashto-quest/commit/fb9b851a8053a7243ccb8184cc9a052672fbac18) · [Previous build](UPDATE-15.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

![The flower bed after three hours](evidence/update-16/bloom16.jpg)

## Play

After inviting Medina, open **J → Gul’s nursery** between lessons. Review the [four words](evidence/update-16/guide16.jpg) and track the [bed](evidence/update-16/nursery16.jpg) east of Garden house, south of the lake. Approach from the south on foot. Press E by the west tray, then the middle, then the east. Choose soil, seed and water. A [miss](evidence/update-16/hint16.jpg) explains the chosen word and lets you retry.

Come back to the middle after three village hours and choose flower. The Journal’s six-hour wait works too. The [bouquet](evidence/update-16/vase16.jpg) stays on the west wall inside your house. Gul works from 07:00 until 17:00. Signs keep the activity available after closing. The [map](evidence/update-16/map16.jpg) and timetable show the new location and schedule. Reloading keeps the planting stage. Select tracking again to restore the direction arrow.

## Implementation

- village/garden.ts shares one clock and route across chart.ts, timetable.ts and flowers.ts. Gul walks from Garden house at 06:40 and returns by 17:20. The commute follows a fixed path, with local avoidance in the scene. Off duty, Gul disappears. The map shows the scheduled position, which can differ slightly during avoidance.
- village.ts and flowers.ts add a solid bed, a tilting watering can with one particle stream, growing stems, petals and a shelf vase. The flowers face into the room after a visual check showed the original bouquet edge-on. Growth uses elapsed village time independent of weather. The one-time harvest leaves the bed flowering.
- nursery.ts, main.ts, theme.css and PLAY.txt cover discovery, clues and feedback. Practice reuses four existing dictionary entries and leaves XP and review scheduling alone. No new Pashto translations, music or recordings.
- save.ts accepts an optional stage and the watering time for the last two stages. Older positions inside the bed move just south on load or import, accounting for the larger mounted radius. Export before updating. Older builds may reject saves with new fields.

## Verification

Use Node 24 and Python with Playwright and Chromium. From village, run npm run build and run rounds.test.mjs, storage.test.mjs, physics.test.mjs, pass.test.mjs, flight.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. Both course modes passed, including the 179 and 180 minute boundaries, invalid saves, access checks and repeat reward prevention. Gul’s daily route passed 14,400 schedule samples.

Start python -m http.server 8173 --bind 127.0.0.1 and run garden.py, timetable.py and simulation.py. The nursery test starts with a Stage 1 fixture south of the bed, walks between trays and reloads after each step. Separate fixtures check the vase and an old position inside the new bed after hours. Timetable, mounted travel, weather and offline time checks passed.

Extract Update 16 and run its serve.py on 8174. From village run offline.py, upgrade.py with the Update 15 and 16 ZIPs followed by --friends --notes, and reset.py. Archive integrity, served HTML comparison and offline dictionary and camera passed. The upgrade retained the order, learning record, five friendships, kite and lake notes. Journal reset passed cancellation, export, failed write, retry, clearing the garden, preserving settings and importing the pre-reset backup. [Test output](evidence/update-16/tests.log)

ZIP SHA-256 `28055b4b93f77210258547987d82ce83c335b5a775708b7a63b3997396ab2991`

The [Roman-only prompt](evidence/update-16/roman16.jpg) and guide passed the maximum font size check at 680 × 540 with no horizontal overflow.

## Outdoor performance

Chromium 154 with SwiftShader on Linux. Run route_profile.py with each ZIP path, then profile_village.py with the Update 16 ZIP and --garden. The street test walks east at z = 2.5 for 80 frames after eight warmup frames. Each simulation step is 75 ms. Frame times use real elapsed time. The separate 30-frame nursery sample faces a full bed at 09:00.

| Scene | Resolution | FPS | p95 frame time | Median draw calls |
| --- | --- | ---: | ---: | ---: |
| Full nursery | 820 × 600 | 10.84 | 116.7 ms | 48 |
| Full nursery | 451 × 330 | 24.32 | 66.7 ms | 44 |
| Street 15 | 820 × 600 | 13.03 | 97.2 ms | 44 |
| Street 16 | 820 × 600 | 8.60 | 172.5 ms | 45 |
| Street 15 | 451 × 330 | 40.50 | 47.9 ms | 40 |
| Street 16 | 451 × 330 | 33.50 | 56.9 ms | 40 |
| Street 15 repeat | 820 × 600 | 12.78 | 103.6 ms | 44 |
| Street 16 repeat | 820 × 600 | 11.76 | 110.7 ms | 45 |
| Street 15 repeat | 451 × 330 | 44.06 | 45.3 ms | 40 |
| Street 16 repeat | 451 × 330 | 38.66 | 47.4 ms | 40 |

Both comparisons showed lower street FPS in Update 16. The size of the difference varied substantially. These short software-renderer runs leave the cause and physical GPU impact unresolved. Low is the better starting setting on slower machines.

## Handoff

Next, profile outdoor rendering with the nursery and gardener independently enabled and disabled. Check visibility and geometry cost near the lake, then repeat the street and nursery measurements before adding more residents. The full campaign and complete legacy suite remain outside this pass. Original game paths match 93cec1c. Main and the preserved legacy branch remain at that commit. No PR or merge. No owner decision needed.

Physical Windows, hardware controller and native-language release checks remain open. Windows checklist for a separate browser profile

1. Extract the ZIP, run py -3 serve.py and open http://127.0.0.1:8174/ in Edge or Chrome.
2. Import a test save after Medina’s invitation. Visit the bed near opening and closing. Check the walk, watering animation and after-hours sign.
3. Try large text and controller navigation. Water, reload, wait six hours and collect the bouquet. Check the west wall at home.
4. Compare both graphics settings outdoors. Export the test save before trying Journal reset and importing the backup.
