# Saykanda · A day at work

[Game commit 11f1324](https://github.com/Anton0095/pashto-quest/commit/11f13242c3145f8419fe861c15cba8d61718f3f5) · [Previous build](UPDATE-19.md) · [Play guide](../../village/PLAY.txt) · [Test results](evidence/update-20/tests.log)

![Farid outside the library](evidence/update-20/Farid20.jpg)

## Find the workers

Open Journal → [Timetable & wait](evidence/update-20/hours20.jpg) and choose lunch at 12:00. Walk just south of the red awning. [Laila and Farid](evidence/update-20/Laila20.jpg) meet here for 45 village minutes. Stand on foot near either worker between lessons and press **E**. If another interaction takes priority, open the Journal and choose **Meet**. The [map](evidence/update-20/map20.jpg) marks their scheduled positions with L and F during shifts.

| Worker | Morning | Afternoon |
| --- | --- | --- |
| Laila, fruit packer | West stall from 07:30 | East stall from 13:12 until 17:25 |
| Farid, book courier | Library from 07:50, school from 09:41 | Library from 13:03 until 16:45 |

Each worker has a short conversation that changes with the route. Match the Pashto label for [an apple crate](evidence/update-20/LailaWords20.jpg) or [a book cover](evidence/update-20/FaridWords20.jpg). A wrong answer shows its meaning and leaves the other choices available. This is optional reference practice with existing base entries. It grants no XP and leaves study records and review dates alone.

## Implementation and acceptance

This increment advances village schedules and character interactions in milestones 4–6. It uses the existing village clock, rig, map, journal and learning display preferences. No save format, educational data, speech or legacy application files changed.

- calendar.ts replaces two offset copies of one walk with two daily schedules. Positions derive directly from time. village.ts hides distant workers beyond 22 units and skips repeated checks for half a village minute beyond 27 units. work.ts bakes a tray or books into the resting mesh for work stops.
- main.ts preserves quest priority and offers alternate access. An initial library test reached Edris when facing Farid. The final test reaches Edris first and opens Farid from the same menu. chart.ts, timetable.ts and PLAY.txt cover discovery.
- shifts.test.mjs samples every 7.5 village seconds. The first separation check found a near overlap after lunch. Farid now turns north before heading west. Both routes repeat, clear the tested buildings, stall counters, trees and lake, and stay over 0.7 units apart. physics.test.mjs checks the new schedule API.
- workers.py passed both encounters, retries, education isolation, midday wait, reload, night markers, Edris and Deena priority and Journal access. The existing school and market timetable checks passed through the next morning. The offline check and upgrade from Update 19 passed with friendships, field notes, kite and order preserved.

## Reproduce

From village with Node 24 and installed dependencies, run npm run build. Run shifts.test.mjs, physics.test.mjs, architecture.test.mjs, rounds.test.mjs, storage.test.mjs, pass.test.mjs, flight.test.mjs, gait.test.mjs, batches.test.mjs and verify.mjs with Node. Run node course.test.mjs market to create the browser fixture.

With Python, Playwright and Chromium, serve the directory on loopback port 8173 and run workers.py and timetable.py. Run serve.py on port 8174 for offline.py. The upgrade test uses upgrade.py with the two ZIP paths followed by --friends --notes and the existing club fixture. Run route_profile.py with each ZIP separately.

All five files in Saykanda-3D-Update-20.zip passed CRC and byte comparison. SHA-256 is `980ac54fdfbbc9f40169557392f8fe48b29bd4088158c88645cdb7eb927f592d`.

## Street performance

One 80-frame morning walk per tier and build on Linux, Chromium 154 and SwiftShader. Each walk ends at the same position. The earlier build ran first. Short software-rendered runs vary substantially, especially on low. These samples cannot establish sustained gains or hardware readiness.

| Tier | Build | FPS | p95 frame time | Median draw calls |
| --- | --- | ---: | ---: | ---: |
| Medium 820 × 600 | 19 | 13.98 | 104.6 ms | 42 |
| Medium 820 × 600 | 20 | 15.37 | 100.4 ms | 41 |
| Low 451 × 330 | 19 | 21.82 | 82.1 ms | 38 |
| Low 451 × 330 | 20 | 41.45 | 48.6 ms | 38 |

## Handoff

The release gate remains open. Physical Windows performance, live human play and the full campaign remain unverified in this pass. For a Windows check, extract to a new folder, follow PLAY.txt, try lunch on both graphics tiers, reach both workers beside other quest characters, reload and compare the timetable, then walk the market while monitoring frame pacing.

The workers disappear at their home thresholds after work. Their props appear at stationary work stops. Their friendship is conveyed through dialogue only. The map shows scheduled positions, which can differ slightly when workers step aside. Other residents may still cross their paths. Review character presentation and dialogue before release.

Next proposed Update 21 work is a shared errand connecting both jobs, with a route that can resume after a missed shift. No owner input is required for continued development. Work remains on dev/saykanda-3d. No merge or pull request.
