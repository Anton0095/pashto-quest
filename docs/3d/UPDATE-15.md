# Saykanda · Morning reading

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 704fe4c](https://github.com/Anton0095/pashto-quest/commit/704fe4cb482f3ab29e7892408ed7b1fececfe7f3) · [Previous build](UPDATE-14.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

![Morning reading group and study board](evidence/update-15/board15.jpg)

## Play

After inviting Medina and studying three distinct words, walk into school between lessons. Open the Journal with J and choose Timetable & wait → Morning reading. At 06:30 the board shows three words. Choose **Read with the pupils** from the Journal before 07:15. The [question](evidence/update-15/question15.jpg) gives an English meaning. Select the corresponding word in Pashto or [Roman text](evidence/update-15/roman15.jpg). After a miss, the [hint](evidence/update-15/hint15.jpg) identifies the selected word. Correct it to continue. Each missed word returns for one extra turn before the [recap](evidence/update-15/recap15.jpg).

This is optional practice. It changes neither XP nor review dates. The round ends when the menu closes. The board uses the language display settings. Questions always show the English cue. If a mural is installed, the temporary board covers it during reading. At 17:00 the pupils use [palettes and brushes](evidence/update-15/painting15.jpg). During market hours, [Zamir checks the tally](evidence/update-15/market15.jpg) at stall stops.

## Changes

- village/rounds.ts derives the seated interval from each pupil’s actual arrival and departure, including the separate morning and evening walks. The hip descends with the thigh rotation while the opposite knee bend keeps the lower leg upright. Each pupil has a different page and brush phase. court.ts blends poses, stands pupils up near the player and resumes the existing routes. Props appear and disappear with the pose. There are no new permanent collision obstacles.
- world.ts, batches.ts and studio.ts keep the moving arm separate from the combined seated body. Pages rotate at the spine. The brush and pencil attach to the moving forearm. This is a procedural animation with approximate grip and surface contact. It does not simulate fingers or draw lasting strokes on the palette.
- neighbors.ts and reading.ts select only acknowledged shelf entries. Due cards take priority, then earlier mistakes and untested words. Ties use study stage and due time. Excluding duplicate script, Roman and English labels avoids indistinguishable options. The shortlist is held during that visit. Re-entering or reloading can refresh it. board.ts builds the wall texture. main.ts, theme.css and PLAY.txt cover discovery, display and controls. No new translations, recordings, music or save schema changes.

## Reproduce

Use Node 24, Python with Playwright and Chromium. From village, run npm run build and use Node to run rounds.test.mjs, physics.test.mjs, flight.test.mjs, pass.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market skip and node course.test.mjs market. Start python -m http.server 8173 --bind 127.0.0.1. Run reading.py with the generated club and shelf fixtures together. Run studio.py, labels.py, timetable.py and relay.py separately.

The first schedule comparison found a floating-point difference at the same fractional minute on consecutive days. Rounding the seat clock to a millionth of a village minute corrected it. The rerun passed all 72,000 posture samples, daily repeatability, route and separation checks. The recall and guided course fixtures passed the selection and gate checks. Two wrong choices on one word added exactly one later turn. The learning record matched after reload. Roman-only mode passed at size 26 in a 680 × 540 window. Both mural variants, six market openings, four sign repairs and the single merchant reward passed.

Extract Update 15 and run its serve.py on port 8174. Run offline.py from village, then upgrade.py with the Update 14 and 15 ZIP paths followed by --friends --notes. ZIP integrity, served HTML equality, offline dictionary and camera passed. The upgrade retained a market order, five friendships, the kite, lake notes and learning records. [Test output](evidence/update-15/tests.log)

ZIP SHA-256 `24bdc03906249b10ed978b730e22df22b0e918cd65396c0258878e3f322a720f`

## Performance

Run profile_village.py separately with each ZIP and --school. Linux Chromium 154 with SwiftShader measured 30 intervals after warmup from a fixed first-person position at 17:00 with the Sunrise mural.

| Setting | Update 14 FPS | Update 15 FPS | Median draw calls | p95 frame time |
| --- | ---: | ---: | ---: | ---: |
| Medium 820 × 600 | 27.27 | 30.00 | 10 → 18 | 66.7 → 50.1 ms |
| Low 451 × 330 | 60.00 | 59.99 | 10 → 18 | 16.8 → 16.7 ms |

The added props and articulated arms increase draw calls. These short indoor samples cannot establish sustained performance or a speed improvement. Outdoor routes require separate measurements.

## Handoff

Timetable travel, the next morning, market reopening and Pass the Word including retries, reload and closing time passed. The full campaign and legacy suite were outside this focused pass. Original game paths match 93cec1c. Main and the legacy branch remain at that commit. No PR or merge.

On a physical Windows machine run py -3 serve.py, open http://127.0.0.1:8174/ in Edge or Chrome, check sitting and departures around 07:15, try the reading choices on a controller, then inspect the classroom at 17:00 and Zamir at market opening. Hardware, controller and native language release verification remain open. Next work should extend occupational routines beyond the school and market and check crowded outdoor frame pacing. No owner decision is needed.
