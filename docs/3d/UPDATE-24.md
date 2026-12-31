# Saykanda · Market delivery routes

[Game commit 6eb5f8f](https://github.com/Anton0095/pashto-quest/commit/6eb5f8f04d96743e57224fee40d3ab5cf69d3c27) · [Previous build](UPDATE-23.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-24/tests.log)

![An order from Edris](evidence/update-24/order24.jpg)

## Play

After Stage 1, meet Edris west of Bilal between lessons. Take an order. Follow the [gold route](evidence/update-24/outbound24.jpg) on foot or press **R** near Edris to borrow the cargo cycle. Press **E** at the [first counter](evidence/update-24/firstStand24.jpg) and [choose the English meaning](evidence/update-24/pack24.jpg) of the requested Pashto word. A wrong choice counts as one review attempt. Read the [feedback](evidence/update-24/feedback24.jpg) and try again. Visiting another stand leaves the order and learning record untouched.

Each correct answer updates the cargo and compass. Follow the [second leg](evidence/update-24/second24.jpg), then [return to Edris](evidence/update-24/return24.jpg) for the existing [five-coin reward](evidence/update-24/delivered24.jpg). Pause in the Journal to keep supplies and resume a tracked story. Completing the delivery also restores that story.

## Design and acceptance

This milestone 6 increment reuses Update 23 navigation. There are no new save fields, translations or rewards.

- orders.ts derives the next stop from the saved order and packed count. Each pickup targets the accessible side of its counter. placards.ts shares the same interaction radius. The map and compass use the same goal in chart.ts and compass.ts. main.ts and story.ts keep an active delivery ahead of the story without changing the player's tracking preference.
- Routing directly to the correct stand would let players pack by following an arrow alone. market.ts now asks for the meaning of the Pashto word at the counter. Choices come from available goods. Each submitted choice goes through the existing learning transaction. The list, prompts and feedback use theme.css and the selected writing systems. PLAY.txt describes the change.
- path.test.mjs ran all 12 ordered pairs of different goods using each movement width, including the trip back. course.test.mjs checked both early progression paths, failed answers, pause and resumption, story priority and duplicate delivery prevention.

## Verification and reproduction

Use Node 24 from village. Run npm run build, then run path.test.mjs, physics.test.mjs, shifts.test.mjs, storage.test.mjs and verify.mjs with Node. Run node course.test.mjs market skip and node course.test.mjs market. Use Python, Playwright and Chromium with village served on loopback port 8173 for the browser tests.

- delivery.py starts after a real stage pass, uses a simulated analog stick to follow the visible arrow for all three legs, checks map endpoints, submits a wrong answer and a retry, reloads with cargo, pauses, resumes and delivers once.
- counter.py verifies that a mistaken stop on foot leaves education and cargo intact. It checks [Roman-only packing](evidence/update-24/roman24.jpg) at 680 × 540 and maximum text size.
- Run tracking.py for the original story. Run serve.py on port 8174 for offline.py. Run upgrade.py with the Update 23 and 24 ZIPs and --friends --notes --story. The packaged upgrade preserved an active order, story delivery, five friendships, field notes, kite and learning records. Offline startup, dictionary and camera passed.

All five files passed ZIP integrity and byte comparison. SHA-256 for Saykanda-3D-Update-24.zip is `f65556a20a75bc6c005e9409ed66de7de640eef455848617f504753120c4cd22`.

## Performance and handoff

One 80-frame street run per tier with an active order using route_profile.py and the Update 24 ZIP with --delivery. Chromium 154 used SwiftShader on Linux.

| Tier | FPS | p95 frame time | Median draw calls |
| --- | ---: | ---: | ---: |
| Medium 820 × 600 | 15.38 | 91.4 ms | 41 |
| Low 451 × 330 | 28.96 | 64.3 ms | 38 |

The low sample fell below 30 FPS. Physical Windows performance, the full campaign and human playtesting remain unverified. For a Windows check, extract to a fresh folder, follow PLAY.txt, export a backup, try one order with a pause and reload, and compare street frame pacing on both tiers.

Navigation covers market orders and the storybook errand. Crowds may cross the route. The 12-pair checks used movement simulation. The browser playthrough covered one complete order and a separate on-foot pickup.

Next proposed Update 25 work is to profile crowded street rendering and improve frame pacing, with repeat measurements under matching conditions. No owner input is required. Development remains on dev/saykanda-3d without a merge or pull request.
