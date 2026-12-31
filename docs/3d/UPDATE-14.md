# Saykanda · Pass the Word

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit 5a9945b](https://github.com/Anton0095/pashto-quest/commit/5a9945b5b41f3a104896901fa05a6c946de619df) · [Previous build](UPDATE-13.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

This build advances the resident activities and character animations in milestones 4 and 5. The broader simulation and first playable release remain in development.

![Courtyard with three choices and two onlookers](evidence/update-14/relay14.jpg)

## Play

Invite Medina and study at least three words with distinct Pashto and English labels. Between lessons, visit the round courtyard north of school on foot from 08:00 to 16:00. Open the Journal with J or speak to a pupil and choose Pass the Word.

Read the word at the top. Choose the corresponding meaning with A or D and press E to throw. Alternatively click the answer or use the [left stick and controller A](evidence/update-14/pad14.jpg). The selected pupil waves. The ball travels to the pupil and back. Other pupils cheer for a [match](evidence/update-14/catch14.jpg). After a [miss](evidence/update-14/retry14.jpg), review the chosen pair and try again. Match three words for the [recap](evidence/update-14/matches14.jpg). J or Start leaves the game. Village time continues and the pupils return to school at 16:00.

## Implementation

- village/world.ts adds optional elbow joints and shoulder poses. court.ts uses them for greetings when the player approaches a resting resident, reaching for the ball and cheering. Animated characters switch back to their combined resting mesh when idle. The five pupils take fixed positions during the activity and resume the timetable on exit. The game camera cuts between views. The market vendor is hidden during this courtyard scene.
- neighbors.ts uses its existing distinct study shelf and shares shuffling with Find the Word. pass.ts checks the invitation, hours, location, lesson and transport state. It selects three targets without replacement. It computes a gravity arc with a 0.72-second flight each way and a 0.42-second hold. The ball follows calculated hand positions. Catching does not simulate finger contact or physical collisions.
- relay.ts draws the ball, seams and shadow and handles selection, feedback and return. main.ts and theme.css connect the camera, input and overlay. The round is temporary and ends on reload. No save schema change, XP, review updates, new translations, voices or music. Export before switching builds.

## Reproduction and results

Use Node 24, Python with Playwright and Chromium. From village run npm run build. Run pass.test.mjs, rounds.test.mjs, physics.test.mjs, storage.test.mjs, flight.test.mjs and verify.mjs with Node. Start python -m http.server 8173 --bind 127.0.0.1. Run node course.test.mjs market to generate the Stage 1 save and matching studied cards. Keep the fixtures together. Run relay.py, relay_pad.py and courtyard.py individually.

The model tests exercised 1,300 randomized decks and checked hours, invitation, lesson, position, mount gates, arc symmetry and contact. Browser checks covered both entry points, retry, rapid duplicate input, three matches, unchanged learning and position, camera restoration, leaving mid-throw, reload and closing time. A simulated controller used a vacant first slot, Roman text only and a 680 × 540 viewport. Keyboard and pointer play used 1040 × 740. The original courtyard game and three kite rings passed.

The extracted serve.py on port 8174 served the same HTML bytes as the development build. Run offline.py and upgrade.py with the latter taking the Update 13 and 14 ZIP paths followed by --friends --notes. Offline startup and the dictionary passed. The two packaged clients preserved the order, friends, kite, notes and learning records across upgrade. Archive integrity passed. [Test output](evidence/update-14/tests.log)

ZIP SHA-256 `0b05e2e16530365a2e449b611cf31c5bba01ace9d911797fc5a22393c8eb5dfe`

## Performance

Run profile_village.py with the Update 14 ZIP and --pass. Linux Chromium 154 on SwiftShader captured 30 frame intervals per scene after warmup. The practice sample starts with a throw.

| Scene | Resolution | FPS | Median draw calls | p95 frame time |
| --- | --- | ---: | ---: | ---: |
| Courtyard | Medium 820 × 600 | 11.04 | 47 | 116.7 ms |
| Courtyard | Low 451 × 330 | 48.65 | 42 | 33.4 ms |
| Pass the Word | Medium 820 × 600 | 13.53 | 31 | 100 ms |
| Pass the Word | Low 451 × 330 | 54.55 | 31 | 33.3 ms |

These short software-rendered samples cover different camera positions and durations. Medium remains slow. The tests also passed five lantern friendships, partial save restoration, evening lights, wall clearance and Zamir’s market dialogue. Full campaign and legacy tests were outside this focused pass. Legacy paths match 93cec1c.

## Next work

Continue character animation with seated reading and occupational gestures. Check transitions between school and courtyard poses, then profile the busiest scenes on hardware. On Windows, extract the ZIP, run py -3 serve.py and open http://127.0.0.1:8174/ in Edge or Chrome. Try the courtyard on a physical controller, check long labels in both display modes and verify the return to school after 16:00. Physical Windows, controller and language release verification remain open. No owner decision needed. No PR or merge. Main and legacy remain at 93cec1c.
