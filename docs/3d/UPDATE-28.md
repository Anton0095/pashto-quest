# Saykanda · Update 28 · An evening of stories

[Game commit bbfbd91](https://github.com/Anton0095/pashto-quest/commit/bbfbd917285301e00c6781e1ae1f84260a99acd3) · [Previous build](UPDATE-27.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-28/tests.log)

![Bilal and Medina seated at the open book](evidence/update-28/guests28.jpg)

## Hosting the circle

Pass the Stage 1 library challenge. Choose [Show the way to Bilal](evidence/update-28/unlock28.jpg) on the result screen or **Track reading circle** in the [Journal](evidence/update-28/plan28.jpg). Stage 2 is still available at school.

1. Follow the compass past Edris to Bilal. Check the meaning of Medina’s welcome sign.
2. If you need a lamp, visit Deena with eight coins. When her stall is closed, choose **Journal → Timetable & wait → Market opens**. The [map](evidence/update-28/route28.jpg) leads to your south door. Look for the [red sign](evidence/update-28/sign28.jpg).
3. Place the lamp if needed and interact again to [host](evidence/update-28/host28.jpg). From 17:00 through 17:59 the guests join immediately. Earlier arrivals can rest until 17:00. From 18:00 the offer is for tomorrow.
4. Help Medina read the cover. After [her story](evidence/update-28/ending28.jpg), interact at home to decorate or browse studied cards.

The plan survives reloads. Before checking the sign, the route selection lasts for the session. Once planned, the route resumes on reload even if paused. Selecting a workshop pauses the route. Active lessons, deliveries and the tracked worker errand take priority. Switching from the worker errand to the circle keeps the errand’s progress.

## Design and scope

This milestone 6 increment connects the existing evening event to the curriculum. It keeps the current save format, approved language content, question evaluation and rewards.

- itinerary.ts adds the invitation on the first challenge pass. gathering.ts, main.ts, theme.css and PLAY.txt provide the checklist, route controls, activity selection and hosting prompts.
- circle.ts and newcomer.ts derive directions from the sign, lamp and lesson state. The first walk from the library stopped inside Edris’s interaction zone. The compass now continues until Bilal is reachable without opening the cycle menu. The old exact-minute timing could skip almost a day just after 17:00. The hosting window now lasts a village hour.
- signs.ts reuses the existing welcome card and writing preferences for the temporary sign. game.ts and room.ts cache a seated pose for each guest and fit the stools to their proportions. The camera frames the readers, book and lake picture. Guests still move into position when hosting begins. Their journey to the house is not animated.

## Verification and reproduction

Build with npm run build in village using Node 24. Run course.test.mjs market and course.test.mjs market skip with Node to create the early-stage fixtures. The checks include arrival overlap, lamp ownership, routing priority and the clock at both ends of the hosting window. The visibility, batches, architecture, path, physics, shifts, storage, gait, rounds and verify checks also passed.

Use Python, Playwright and Chromium with village served on loopback port 8173 and serve.py on 8174.

- circle_route.py starts at the library with a passed Stage 1 save at 19:30. A simulated controller follows the visible dial. It checks the route, closed market, timetable wait, lamp, pause, reloads, retries, hosting and unchanged learning records. The browser test uses accelerated frame timestamps.
- workshops.py used separate station fixtures and passed all four workshops, the 15-question challenge and the new button leading to Bilal. evening.py verified the reading shelf, decorating, reloading and reward state. tracking.py verified the existing worker errand. The full node course.test.mjs simulation passed all 14 stages.
- offline.py checked local startup, dictionary and camera access. upgrade.py with the 27 and 28 ZIPs and --friends --notes --story preserved an order, the worker story, field notes, friendships, kite and learning records.
- The five archived files matched the build byte for byte. The SHA-256 of Saykanda-3D-Update-28.zip is `b3f87e471e2e79c8401513d4b85a1e2e7365bec535aa289e74962b446b80dba6`.

## Performance and handoff

One 80-frame run of route_profile.py with the Update 28 ZIP and --delivery on Linux Chromium 154 with SwiftShader reached the expected market endpoint on both presets.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 19.02 | 77.6 ms | 39 |
| Low | 451 × 330 | 50.73 | 37.7 ms | 36 |

These short software-rendered measurements vary with host load. Physical Windows performance, physical controllers and a human full-campaign playthrough remain unverified. For a desktop check, try the route with a lamp already placed, approach from the library, host just after 17:00 and reload with guests present.

Proposed Update 29 work is to give Bilal and Medina a visible arrival at home, including safe resumption after leaving or reloading. No owner input required. Development remains on dev/saykanda-3d without a merge or pull request.
