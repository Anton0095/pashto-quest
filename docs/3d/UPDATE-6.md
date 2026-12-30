# Saykanda · A kite for the courtyard

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit](https://github.com/Anton0095/pashto-quest/commit/75ced2bfede84ac3fa176a2c4707cd7edc229ae1) · [Play guide](../../village/PLAY.txt) · [Previous build](UPDATE-5.md) · [Master brief](BRIEF.md)

This prototype advances the world simulation in milestone 4. The update number counts playable builds. Production presentation and release review remain open.

## Two things to try

1. Press J and choose Timetable & wait. Look outside the school at 07:21 or follow the pupils back from the courtyard at 16:00. Blue map dots show arrivals and departures. Six event buttons advance the clock to the next occurrence, including tomorrow. Waiting leaves the player in place.
2. Invite Medina, study five distinct cards and finish the lesson. In the courtyard between 08:00 and 16:00, play Find the Word with the pupils. Three matches earn a paper kite. On foot there between lessons, choose Fly kite in the Journal. Steer through three gold rings to earn a star design. Press E to land. The kite remains available outside game hours.

[School walk](evidence/update-6/school6.jpg) · [Timetable](evidence/update-6/hours6.jpg) · [Paper kite](evidence/update-6/paper6.jpg) · [Star design](evidence/update-6/star6.jpg)

## Implementation

- In village/rounds.ts the village clock determines where five pupils and Zamir are on precomputed paths. Staggering departures in both directions resolved crowding during development. Quest interactions still use the existing activity hours. court.ts and chart.ts separate moving residents from interaction targets. calendar.ts exposes formatted time to timetable.ts.
- neighbors.ts grants the paper kite. flight.ts simulates steering, drag and gusts on a plane facing a fixed courtyard camera. kite.ts builds the fabric, frame, tether, moving bows, ring and star in Three.js at first launch. controls.ts, main.ts, theme.css and world.ts connect movement, menus and rendering. The clock continues while flying.
- save.ts accepts an optional paper or star reward after the invitation. No XP, language approvals or study records change. Flight progress and unfinished rounds are temporary. Previous wins were never recorded, so returning players need to win once in this build. Export before switching builds. Older versions can reject the new reward field.

## Checks and reproduction

Use [the setup instructions](HANDOFF.md) and run npm run build in village with Node 24. Run node on rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market with and without the skip argument. Serve village on loopback at 8173. Run courtyard.py, timetable.py, labels.py, simulation.py and performance.py with Playwright and Chromium. Run upgrade.py with the Update 5 and 6 ZIP paths, then offline.py against the extracted launcher on 8174. Test copies used 8213 and 8214 to avoid occupied ports.

- Two full simulated days sampled at 0.1-minute intervals cover both market layouts. Minimum centre separation among the six residents was 1.24 metres. The check includes wall, stall and tree clearance. Earlier route drafts bunched up near the school.
- All 16 combinations of four frame rates and four aspect ratios completed the rings and stayed inside the flight bounds. Browser play covered the three matches, flight, landing, reload, saved star and unchanged learning record. Timetable testing covered departures, opening, five map markers at closing, restored return walks and next-day trading.
- The extracted build launched without other network requests and supported offline dictionary and camera use. A cargo order saved by Update 5 loaded and paused in Update 6 with unchanged learning data. The ZIP integrity check and byte comparison with the built HTML passed.
- The first labels.py run observed 07:01 after browser automation resumed. Test commit 6705e2e captures the first rendered clock directly. All six starts then showed 07:00, including the forced early frame. The four signs, reload and tea reward passed. Rebinding, riding, rain, reloading and offline time advance also passed.

[Results and first timing failure](evidence/update-6/tests.log) · ZIP SHA-256 `93afa2b5e46087c0f37f5796bd89496b03f6a8e81f27d0188a98d4a084bc4aec`

## Performance and outstanding work

Linux Chromium 154 with SwiftShader took 1.33 seconds to display the arrival control. Over 30 stationary frame intervals per setting at the starting location, medium averaged 4.75 FPS at 820 × 600 and low averaged 12.00 FPS at 451 × 330. These software-rendered results are slow and cannot establish Windows GPU performance or sustained flight performance.

Next, measure moving routes and kite flight on hardware, check physical gamepads and large text, and extend collision avoidance to the player and other actors. The tested paths cover six people. Waiting or unlocking the market can reposition them instantly. Off-duty indoor routines and a fully simulated wind field remain open. The bench and focused tests did not repeat the entire 14-stage campaign or legacy suite. Native review, recordings and broader release QA are pending.

Changes from the preserved 93cec1c baseline remain under village and docs/3d. The legacy bundle verified successfully. No PR or merge. No owner input needed for continued development.
