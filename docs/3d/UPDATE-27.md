# Saykanda · Update 27 · A place in Saykanda

[Game commit ee80304](https://github.com/Anton0095/pashto-quest/commit/ee8030403c9f705cacfa742e8f6501947836313b) · [Previous build](UPDATE-26.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-27/tests.log)

![The reading room checklist after the first delivery](evidence/update-27/lampJournal27.jpg)

## Play from arrival

Begin a new journey and follow the [gold arrow to Ms Hameed](evidence/update-27/start27.jpg). Check the two school labels, collect the book inside and [follow the arrow out](evidence/update-27/bilal27.jpg). Give Bilal the book. Visit Deena for a lamp and open **Journal → Map** to see the [turns leading to your south door](evidence/update-27/lampMap27.jpg). If the market is closed, choose **Timetable & wait → Market opens**. Dismount before entering the house.

Place the lamp, learn Muhammad Jan’s greeting and [invite Medina](evidence/update-27/invite27.jpg). The [Journal](evidence/update-27/stageJournal27.jpg) now distinguishes the invitation from hosting the group. Return to Ms Hameed for the [first workshop](evidence/update-27/lesson27.jpg). Pass the Stage 1 library challenge and talk to Bilal between lessons to arrange the evening gathering.

## Design

The original distance arrow pointed directly at interior objects. Walking toward it could lead straight into the back wall of the house. It also described the circle as complete as soon as Medina accepted. This milestone 6 increment addresses both transitions.

- newcomer.ts chooses reachable approaches, including a stopping point outside each door when riding. Actual interaction range determines arrival. compass.ts and chart.ts reuse the same route planner and show the next bend, destination and nearby action.
- game.ts, quest.ts, main.ts and theme.css add a five-goal Journal checklist, arrival instructions and the handoff to Stage 1. The checklist uses existing progress and retires after the first challenge pass. It adds no rewards, translations or save fields.
- itinerary.ts uses the current workshop, selected Journal stop or next available lesson. Active story tracking and courtyard directions take precedence over automatic directions. Subsequent stages retain the existing guidance.
- PLAY.txt explains the route. journey.py checks the updated invitation wording. newcomer.py and path.test.mjs cover steering, doorway access, dismounts and opening times.

## Verification

Run npm run build from village with Node 24. Run path.test.mjs, visibility.test.mjs, batches.test.mjs, architecture.test.mjs, physics.test.mjs, shifts.test.mjs, storage.test.mjs and verify.mjs with Node. These passed, including a simulation of both travel widths through the newcomer stops. Run node course.test.mjs market skip and node course.test.mjs market for both opening progression paths.

With Python, Playwright and Chromium, serve village on loopback port 8173 and run serve.py on 8174.

- journey.py on Update 26 established the original route with scripted coordinates. On Update 27, newcomer.py started in an empty browser, created a character, used the compass angle to steer a simulated controller, made wrong choices and retried, checked map markers and reached the school again after the invitation. It resumed the lesson after reload. The test uses accelerated animation timestamps.
- workshops.py used a separate post-invitation save and moved the character between stations. It passed all four Stage 1 workshops, a retry and a reload during the library challenge, scoring 15/15 and opening Stage 2. The full node course.test.mjs simulation completed all 14 stages.
- offline.py passed offline startup, dictionary and camera checks. upgrade.py with the 26 and 27 ZIPs and --friends --notes --story preserved the active order, learning records, story, friendships, notes and kite. reset.py covered cancellation, export, failed storage, retry, progress reset, retained settings, legacy isolation and restoration from backup.
- All five archived files matched the build byte for byte. SHA-256 for Saykanda-3D-Update-27.zip is `75265df74dce6317e9ac03b9b2d8eba286c447e3d113816e7df1ba3c99175203`.

## Performance and limitations

One run of route_profile.py with the Update 27 ZIP and --delivery used Chromium 154 and SwiftShader on Linux. The 80-frame morning market route finished at the expected destination on both presets.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 19.40 | 76.5 ms | 39 |
| Low | 451 × 330 | 44.16 | 46.3 ms | 36 |

These results vary with host load. Physical controllers, Windows GPU performance and a complete human playthrough remain unverified. The route planner accounts for permanent obstacles. Villagers can cross the path. On desktop, check the doorway approaches at different camera angles, save during a lesson and try resuming from the Journal map.

Proposed Update 28 work is to connect the first challenge pass to Bilal’s evening gathering, including preparing the home and finding the group. No owner input required. Work remains on dev/saykanda-3d with no merge or pull request.
