# Saykanda · An evening of stories

**Development build, M6 and M7 in progress.** Continue on [dev/saykanda-3d](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d), game commit 292c7741e9d138bdc04928ea44125a33184dcb54. Evidence follows in a documentation commit. No pending implementation edits or PR. Main and the preserved release remain separate. [Master specification](BRIEF.md) · [Update 2](UPDATE-2.md) · [Play guide](../../village/PLAY.txt)

## Play the new chapter

After passing Stage 1, visit Bilal between lessons. Read the sign, place Deena’s lamp at home, then host the group. Hosting advances the clock to the next 17:00. Press E to help Medina start her story. Leaving the room early returns the gathering to the planning step. The story grants one reputation point, an illustration and a shelf for voluntary practice. Press E at home to choose a rug, hang or store the picture, review cards or continue lessons via Other activities.

[Guests at home](evidence/update-3/guests.jpg) · [Decorated room](evidence/update-3/shelf.jpg) · [Shelf review](evidence/update-3/cards.jpg) · [Stage 14 result](evidence/update-3/week14.jpg)

- In village, circle.ts checks the story conditions and retrieves acknowledged forms and phrases. gathering.ts uses the existing question evaluator and two previously introduced expressions. The story and shelf do not award educational XP or change spaced repetition. No new Pashto approvals, recorded voices or music.
- room.ts builds the book, cushions, lake illustration, shelf and rugs from original geometry. game.ts reuses the existing character models, scales Medina and updates Deena’s hair. main.ts coordinates the encounter. theme.css hides the header while guests are present because it obscured Bilal in the first browser capture.
- orders.ts, market.ts and course.ts allow an order to pause in the journal. The list and cargo stay intact. Resuming waits for open lessons or tests to finish. save.ts validates optional story, decor and order fields alongside the same education contract. Keep exports before upgrading. Do not open an updated snapshot in an older build.
- Earlier ZIPs and the backup bundle were retained. Bundle verification passed. No changes under legacy src, content, tests, tools or index.html. Focused 3D checks were run because the shared legacy engine and educational schema were unchanged.

## Reproduce the checks

Follow [setup](HANDOFF.md) and run these commands from village. Use a second terminal for the local server. Browser scripts target Linux Chromium, Python Playwright and disposable profiles.

    npm run build
    node verify.mjs
    node physics.test.mjs
    node storage.test.mjs
    node course.test.mjs
    node course.test.mjs skip weekly
    python3 -m http.server 8173 --bind 127.0.0.1

Run journey.py, delivery.py, evening.py and weekly.py with Python 3. Run upgrade.py with the paths of the Update 2 and Update 3 ZIPs in that order after evening.py creates the fixture. Run performance.py alone. For offline.py start serve.py in the extracted folder. Existing local servers occupied the usual ports, so temporary script copies used 8183 and 8184. No shipped port change.

[Actual results](evidence/update-3/tests.log)

- Both model routes passed 14 stages with 245 submissions each. Peak combined primary and recovery storage measured 1,594,350 characters on the full path and 836,943 on the shortcut. Stage 1 shelf counts were 27 and 3. Negative checks rejected invalid decorations, a repeated story reward, resumption during a lesson and delivery while paused.
- Chromium checked the opening quest and recovery. The market test paused after one pickup, reloaded, resumed and completed one payout. The home test used a passed-stage fixture and set position between locations. It exercised wrong responses, purchase, placement, restoring the visitors, decorating, reloading and browsing without learning writes. The opening and delivery tests ran during development before final decor polish.
- weekly.py loaded shortcut assessment fixtures for Stages 7 and 14, used the engine’s expected answers, reloaded after 12 responses and passed both 25/25. Each included 11 choices, eight tile tasks and six typed answers. Both final journal states survived reload. These checks exercise controls and persistence, not independent language validation or an uninterrupted 14-stage browser journey.
- The previous ZIP wrote an order that the new ZIP loaded and paused with identical cargo list and learning data. The extracted HTML matched the build, passed ZIP integrity checks and loaded the dictionary and camera without further network requests.

ZIP SHA-256 `892d75e030f832ef89d516f62c5c084aa873561df361f6512bf2ae216ec5b87e`

## Release risks and next steps

The [stationary 30-frame benchmark](evidence/update-3/performance.log) on Linux Chromium 154 SwiftShader measured 1.65 seconds to the opening dialog, 4.63 FPS medium at 820 × 600 and 14.29 FPS low at 451 × 330. P95 frame times were 283 and 100 ms. Short software samples vary. No hardware performance improvement is established. Windows, physical devices, Firefox and native language review remain outstanding for this build.

1. Profile long walks on real hardware, especially lighting, shadows and movement at low frame rates. Check indoor clipping, controller focus and legibility at larger text sizes.
2. The gathering currently stages the guests when hosting starts and returns them to their usual stations when the event ends. Add animated arrival, departures and more character-specific schedules. Audit teaching assignments and story chronology against the original cast specification. The community narrative remains incomplete.
3. Expand the shelf with filtering and review context, exercise more seeds and all market pairings, and test large imports on other browsers. Keep recording work subject to consent and review. No owner input needed to continue. M8 and merge remain deferred.
