# Saykanda · Update 32 · A story for the class

[Game commit 0222680](https://github.com/Anton0095/pashto-quest/commit/022268098887f4e17be6b93e4778329b58dfcac9) · [Previous build](UPDATE-31.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-32/tests.log)

![Medina’s framed lake story above the school globe during morning reading](evidence/update-32/school32.jpg)

## Share the story

1. Complete the illustrated page with Medina at the lake. If you already did this in Update 31, open the Journal and choose **Track morning reading**.
2. Walk inside the school. Choose **Journal → Timetable & wait → Morning reading** to wait there until 06:30. The activity is available on foot before 07:15, between lessons.
3. In **Around Saykanda**, choose **Share the lake story**. [Nayab asks for the story](evidence/update-32/nayab32.jpg). Match the house and door labels for [Sara](evidence/update-32/retry32.jpg) and [Omar](evidence/update-32/omar32.jpg). Try a wrong label to see the hint.
4. [Afiya and Sanaa ask you to choose a frame](evidence/update-32/frames32.jpg). Closing the dialog before choosing lets you start over. Moon gold or [Lake teal](evidence/update-32/teal32.jpg) is permanent for that save. Look above the globe, leave and come back after class.

## Implementation

The player brings the story from the home reading circle to the school. The activity uses the existing illustration, approved dictionary labels and pupil portraits. It leaves the three-word practice session, friendship milestones, rewards and lesson records intact.

- story-class.ts checks classroom availability and the two labels in order. reading.ts shares the existing classroom boundary. gathering.ts adds the school route and the Journal status. main.ts and neighbors.ts connect the activity and the save callback.
- board.ts renders a single framed copy of the illustration as a texture. The first version covered part of the book sign. The revised print fits between that sign and the ceiling beam and stays visible after the timed reading board disappears.
- save.ts and circle.ts accept an optional classFrame only for a completed illustration. The choice is saved once. Unfinished turns stay in memory. theme.css lays out portraits and label choices. PLAY.txt explains the controls.

## Verification

Use Node 24 from village. Run npm run build and node course.test.mjs market to generate the game and Stage 1 fixtures. Serve village on loopback port 8173 and start python serve.py on 8174. Browser tests use Python, Playwright and Chromium.

- course.test.mjs checked normal and skipped Stage 1 study, route priority, classroom and timetable boundaries, retry order, duplicate completion, invalid saves and unchanged learning records. The normal 14-stage simulation passed.
- class_story.py tested the timetable, both frame choices, quitting midway, retries, reload, Roman-only display and 26 px text at 680 × 540. reading.py exercised the existing three-word activity and the school schedule.
- circle_route.py used the compass and map to reach the school from the lake, waited until morning and started the story. upgrade.py with the Update 31 and 32 archives and --friends --story --notes --hosted --bound checked access with a previously completed illustration and an older save’s other activities.
- offline.py checked local launch and offline interaction. The path, batch, architecture, gait, rounds, visibility, physics, shift, storage and verify checks passed. Tests focused on the 3D build. The original game and curriculum were unchanged.
- The ZIP passed integrity checks and all five entries matched the build byte for byte. SHA-256 for Saykanda-3D-Update-32.zip is `b0cc6b09c212acc90351407197157c0cd8f3d22688cf4b3145b89313d4ffd514`.

## Performance and handoff

The 80-frame market run of route_profile.py with --delivery reached the expected endpoint in Linux Chromium 154 with SwiftShader. The first run was slower than Update 31’s earlier measurement, so I ran both archives again on the same machine.

| Build | Default FPS at 820 × 600 | Default p95 | Low FPS at 451 × 330 | Low p95 |
|---|---:|---:|---:|---:|
| 32 first run | 14.58 | 111.4 ms | 41.31 | 45.9 ms |
| 31 comparison | 17.06 | 87.2 ms | 42.14 | 47.0 ms |
| 32 repeat | 17.48 | 83.5 ms | 30.77 | 60.9 ms |

Draw calls stayed at 39 and 36 respectively. These short software-rendered runs vary with host load and cover the market only. Low graphics offered better frame rates in both runs. Physical Windows, physical controllers, other browser engines and a full human campaign remain unverified.

Proposed Update 33 focuses on the milestone 6 release gate. Test a continuous new-player journey through school, the market, home, friendships and the classroom story. Fix navigation and progression gaps before starting milestone 7 release checks. No owner input required. Work stays on dev/saykanda-3d without a pull request or merge.
