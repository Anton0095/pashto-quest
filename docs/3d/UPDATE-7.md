# Saykanda · Lights for the courtyard

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit d041e6b](https://github.com/Anton0095/pashto-quest/commit/d041e6bcfce2dd514b12bf7d440506002f1491ec) · [Previous build](UPDATE-6.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

Update 7 is a development build covering relationships, world simulation and environmental art. The milestone 4 simulation gate remains open.

![The five lanterns after dark](evidence/update-7/lanterns7.jpg)

## How to play

Earn the paper kite by winning Find the Word. The star upgrade is optional. Visit the courtyard between lessons from 08:00 until 16:00. Press J and choose **Gather lantern makers**. The pupils form a circle. Talk to each with E and choose **Make a lantern together**. Help read a tag by picking its English meaning. If you miss, try again. You can also approach pupils individually without gathering them.

Each pupil becomes a friend and adds a different lantern to the north wall. The [Journal portraits](evidence/update-7/friends7.jpg) show progress. The [tag activity](evidence/update-7/tag7.jpg) uses previously studied cards. There is no XP or change to review dates. Each friendship can be earned once. After a reload the group resumes its usual schedule and you can call everyone together again.

Look north from the south edge of the tiles. Choose **Timetable & wait → Market closes** to see the lamps at 19:00. Use V for first person, drag up to look higher and press H to hide the HUD. The sky shows stars in clear weather.

## Systems and decisions

- village/friendship.ts, neighbors.ts, save.ts and theme.css provide the activity, personal responses and progress display. A validated optional list of unique pupil IDs records friends and determines which lamps appear. The existing shelf filters for study acknowledgements. Distinct cards supply the tags and distractors. A player who used a shortcut may need to study more cards before earning the kite. This activity adds no Pashto forms or approval claims.
- lanterns.ts builds brass frames, coloured panels, tassels and soft glows near the courtyard on the first visit with a friend. They share a texture and follow the clock. The glow is visual and does not cast light onto surrounding geometry. village.ts adds one star field and skips distant walker updates.
- clearance.ts, village.ts, main.ts and court.ts let the six scheduled characters and two ambient walkers adjust locally around the player. They use the same list of nearby walkers, check wall clearance and allow more space for a mount. This preserves the route clock and leaves the player in control. Map positions follow scheduled paths. They can differ from local sidesteps.
- The current friendship state has two levels for each pupil. Higher ranks, more relationship quests and broader social consequences remain future work. Export before changing versions. Older builds may reject the new field.

## Verification

Use the [development setup](HANDOFF.md) with Node 24, Python 3, Playwright and Chromium. In village run npm run build and serve the directory on localhost port 8173. Run node on rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market with and without skip. Run courtyard.py, labels.py, timetable.py and simulation.py. Run offline.py against the extracted serve.py on port 8174. Pass both ZIP paths to upgrade.py in version order and the new ZIP to profile_village.py.

- Both market layouts passed schedule checks. The six scheduled residents maintained at least 1.24 metres between centres on unadjusted sampled routes. Additional checks placed a player at 1,752 outdoor route positions for each travel mode. They checked clearance for walking and riding, a straight crossing and a second nearby resident. This is local avoidance. Tight groups at doorways can still overlap if no candidate is free.
- Model checks covered malformed records, closed hours, missing kite, insufficient cards, retry and duplicate friendship prevention. Browser play covered a full three-match round, the star kite, a wrong tag followed by a correct answer, two saved friends, reload, three more friends and the five lanterns after another reload. The education snapshot remained identical.
- ZIP integrity and HTML byte comparison passed. The launcher needed no extra requests. The offline dictionary and camera worked. An order written with Update 6 loaded and paused with its contents and learning data preserved. Legacy bundle verification passed. No changes to the original source, generated release or curriculum.
- Market signs and tea reward, opening boundaries, timetable waits, riding, weather, offline time advance, interrupted saves and stale writer checks passed. See the [test log](evidence/update-7/tests.log). This iteration changed the separate village save format and UI. The 14-stage campaign and legacy suite were not rerun. The shared learning engines and schema are unchanged.

ZIP SHA-256 `289b3dc504b3955a108615b852f2359777e3446c56e3171ad8bdf7311e98b869`

## Performance

The [packaged benchmark](evidence/update-7/profile.log) uses Linux Chromium 154 and SwiftShader, with a fresh page per scene and tier. Each sample measures 30 frame intervals after warmup. The walk holds W toward the north wall and the flight holds left. Because frame rate changes how far the player travels during the sample, the routes differ in length. The benchmark records end positions.

| Scene | Medium FPS at 820 × 600 | Low FPS at 451 × 330 |
| --- | ---: | ---: |
| Market | 4.99 | 37.50 |
| Courtyard | 4.46 | 38.30 |
| Walk from z = −10.90 | 5.42 | 40.91 |
| Evening lanterns | 6.92 | 46.15 |
| Kite flight | 24.32 | 39.13 |

The medium walk ended at z = −18.65 by the wall and the low walk reached −13.70. Medium performance remains poor on software rendering. These short samples do not demonstrate sustained desktop GPU performance.

## Next work

Test longer equal-distance routes, crowded doors, physical gamepads, large text, Firefox and Windows GPU performance. Prioritize indoor routines and later friendship quests. Native review, licensed voice recording and full campaign regression remain outstanding. The original main branch and backup still point to 93cec1c. No PR or merge. No owner input needed to continue development.
