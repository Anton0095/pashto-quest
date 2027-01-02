# Saykanda · Update 36 · Journal and travel

[Game commit d51f3b9](https://github.com/Anton0095/pashto-quest/commit/d51f3b97a3e2fa3028462a37fbfacf101f917fae) · [Previous build](UPDATE-35.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-36/tests.log)

![Returning from school in spring rain](evidence/update-36/rain36.png)

**Milestone 7 remains open.** This development build covers reference menus, save scheduling and repeated travel. All changes are on dev/saykanda-3d. No PR or merge. No changes to the original game, language data, XP rules or save format.

## Journal

In reference.ts, Show more now adds up to 20 rows without rebuilding earlier pages. This keeps open grammar examples expanded. main.ts releases closed menu contents and their keyboard handler, while preserving a new panel that has already opened. See the [dictionary](evidence/update-36/dictionary36.png).

| Packaged browser test | Update 35 | Update 36 |
|---|---:|---:|
| Dictionary entries reached | 473 | 473 |
| Child elements in closed dialog after full dictionary | 1,899 | 0 |
| Grammar concepts reached | 33 | 33 |
| Child elements in closed dialog after full grammar journal | 205 | 0 |
| First expanded example after Show more | Closed | Open |
| Synchronous work to append all dictionary pages | 205.7 ms | 18.0 ms |

The script clicked Show more repeatedly in a single task after the initial page. This comparison excludes painting, layout after the task and human input. Only one timed run per archive was used in the paired test. Host load varied and other tests were active. Element counts reflect the closed dialog, not total memory.

## Autosaves

An eight-second timer could expire immediately after a menu committed a large save, before the background recovery copy was ready. main.ts now starts a fresh eight-second interval after a successful save. Saving on menu close and page exit, stale writer checks and synchronous fallback remain in place.

The controlled deadline test used a Stage 14 save and intercepted only the eight-second interval. With a menu open, the callback skipped saving. Immediately after waiting six village hours and closing the menu, Update 35 still had the previous callback scheduled. Invoking it took 20.8 ms in this run. Update 36 had cancelled it. Both retained one timer and saved later movement of the clock. This removes a redundant callback in that case. It does not remove the cost of a necessary write to browser storage.

## Travel and memory

The new transitions.py test uses an isolated Stage 14 profile, first-person controls, normal resolution and sun shadows disabled. Each loop enters the [school](evidence/update-36/school36.png), waits for noon, returns to the street, mounts the donkey, rides to the west stall, checks the map, rides back, dismounts, turns the wardrobe preview, changes the cap, waits for the afternoon and browses the dictionary. Waits use the in-game timetable. The test requests garbage collection between loops.

Five loops spanned spring and summer, including rain and clear skies. The Stage 14 education record matched before and after reload. The separate upgrade test preserved the tested Update 35 story, decorations, friendships, field notes, kite and order.

| Loop | JS heap MiB | DOM nodes | Listeners | Geometries | Textures |
|---|---:|---:|---:|---:|---:|
| 1 | 16.81 | 78 | 47 | 43 | 3 |
| 2 | 17.12 | 78 | 47 | 52 | 3 |
| 3 | 17.39 | 78 | 47 | 54 | 3 |
| 4 | 17.50 | 78 | 47 | 62 | 3 |
| 5 | 17.53 | 79 | 47 | 62 | 3 |

A fixed-clock, fixed-camera control held at 68 geometries and six textures through 12 cap changes and preview rotations. The rise during travel warrants a longer run to distinguish newly visible resources from retained objects. The heap measurements exclude native and GPU memory.

**Remaining risk.** Six autosave writes to the active slot had a median synchronous localStorage.setItem time of 103.15 ms and a maximum of 161.7 ms. The 25 other active writes had a median of 23.1 ms. These times exclude validation and backup work. Multiple tests shared two CPU cores. Next, repeat in isolation and evaluate moving the large writes off the rendering thread while preserving recovery and tab conflict protection.

## Checks and reproduction

Use Node 24, Python Playwright and the launchers on ports 8173 and 8174 from [setup](HANDOFF.md). Set ZIP35 and ZIP36 to the archive paths. The weekly simulation prepares the Stage 14 input. Use the same fixture for both timer runs.

    npm run build
    node course.test.mjs weekly
    node course.test.mjs market skip
    node storage.test.mjs
    node verify.mjs
    python transitions.py "$ZIP36" 5
    python wardrobe_check.py "$ZIP36"
    python timer_check.py "$ZIP35" "$ZIP36"
    python reference_profile.py "$ZIP35" "$ZIP36"
    python reference.py
    python reset.py
    python offline.py
    python upgrade.py "$ZIP35" "$ZIP36" --friends --story --notes --hosted --bound

The normal simulation passed all 14 stages, and the guided path passed through the market. The browser tests covered offline dictionary searches in both scripts, no reference XP, reset cancellation, interrupted writes, recovery and pre-reset import. The baseline route initially hit a roadside tree. The test now turns onto the street before riding west. The earlier two-loop comparison used one dictionary page and the five-loop route used two.

All browser checks here used isolated Chromium 154 profiles on Linux with SwiftShader and the test sandbox disabled. Keep normal browser security settings for play. This pass did not retest Firefox. Physical Windows coverage, human gameplay and qualified language and audio review remain open. See the [manual checklist](UPDATE-34.md). No owner input is needed for further development.
