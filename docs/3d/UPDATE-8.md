# Saykanda · A picture for our school

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit a81dc08](https://github.com/Anton0095/pashto-quest/commit/a81dc08fd84de4cec41a14546738736580a7093a) · [Previous build](UPDATE-7.md) · [Play guide](../../village/PLAY.txt) · [Brief](BRIEF.md)

This prototype extends milestone 4 with an indoor school routine and a quest unlocked by five friendships. The full village release remains in development.

![Moonlight print in the school](evidence/update-8/moonlight8.jpg)

## Play

Visit the school at 06:30 to see the [morning reading group](evidence/update-8/reading8.jpg). The five pupils leave in stages, then return from the courtyard after 16:00. Blue dots on the map indicate travel. Green dots mark pupils in the school.

Make all five courtyard lanterns and finish the current lesson. Stand on the school rug. Press J, choose Timetable & wait and select School art club. From 17:00 until 18:00, open the Journal inside school and choose Join art club below the portraits. The shelf remains available through its usual interaction.

[Match each studied word to its meaning](evidence/update-8/pairs8.jpg) and choose [Sunrise](evidence/update-8/sunrise8.jpg) or [Moonlight](evidence/update-8/moonlight8.jpg). Look beside the book sign on the north wall. The sky choice stays with the save. Closing the puzzle before choosing a sky resets the matches. The clock pauses during dialogue. The club repeats daily for players who miss it.

## Implementation and limits

- village/rounds.ts connects five indoor positions to the existing walks. Positions depend on village time, including after waits and reloads. chart.ts and timetable.ts expose the indoor phase. Wait buttons use village minutes as stable IDs. The group starts at school at 06:30 and disappears at 18:00. Home routes outside those hours remain open.
- court.ts, batches.ts and world.ts cache a separate carrying pose. studio.ts supplies books, palettes and brushes and draws the selected valley print on a canvas texture. Reading is an ambient activity. The group quest takes place through the Journal so it can coexist with the shelf.
- mural.ts, neighbors.ts, main.ts and theme.css use the existing study shelf and display preferences. Five distinct cards are selected from the same list as the courtyard game. Mismatches are retryable. There is no XP, change to the review schedule or additional Pashto content. The optional mural field in save.ts accepts one of two choices only with all five friendships. Export before changing versions. Older clients can reject newer records.
- controls.ts excludes disabled controls from gamepad navigation. The simulated device test covers basic input and mock recording. Physical hardware, a complete gamepad playthrough and native voice review remain outstanding.

## Checks and reproduction

Use the [development setup](HANDOFF.md) with Node 24 and Playwright. Run npm run build inside village and serve it on localhost port 8173. Run node on rounds.test.mjs, flight.test.mjs, physics.test.mjs, storage.test.mjs and verify.mjs. Run node course.test.mjs market with and without skip. Run studio.py, timetable.py, devices.py and courtyard.py. Run offline.py against the extracted launcher on port 8174. Run upgrade.py with the Update 7 and 8 ZIP paths, then repeat with --friends. Run profile_village.py with the new ZIP path followed by --school.

- Both market configurations passed a full day of route sampling at 0.1-minute intervals. Minimum sampled separation including the new indoor paths was 0.81 metres. School hours, room bounds, daily replay, player clearance, riding, flight, storage interruption and stale writer checks passed. These samples do not prove clearance in every crowd configuration.
- The first school-access test started 3.11 metres from the shelf, beyond its 2.9-metre radius. Moving the fixture from z = −4.20 to −4.62 put it in range. The unchanged shelf interaction then passed. Browser tests covered the morning group, five map dots, 17:00 wait, retry, all five pairs, both sky choices, reload, no repeat reward and identical learning data.
- The extracted HTML matched the build byte for byte. ZIP integrity and offline launch passed. Packaged upgrades retained an order with unchanged learning records, both with and without existing friendships. The second run also preserved all five friends and the kite.
- The full courtyard regression passed through the kite, friendships, evening lanterns and market dialogue. The original game and learning engines were unchanged. This iteration focused on village rendering, the new optional save field and the affected interactions. The entire 14-stage campaign and legacy suite were not repeated.

[Results including the initial test failure](evidence/update-8/tests.log) · ZIP SHA-256 `a9f6d3f80a773b8ca4948c97ee2ba0e28787a4dafd7121f0d2500f93c4db9376`

## Performance and next work

Linux Chromium 154 using SwiftShader measured 30 stationary frame intervals per setting at the school during art club with the Sunrise mural. Medium averaged 3.86 FPS at 820 × 600 with 61 median draw calls. Low averaged 36.01 FPS at 451 × 330 with 52 median draw calls. Medium remains slow under software rendering. The two sizes and short samples cannot establish sustained Windows GPU performance.

Prioritize indoor visibility culling and longer movement tests, then extend routes between school and home. Check physical controllers, large text and Firefox before release. No PR or merge. Main and the verified legacy backup remain at 93cec1c. No owner action needed to continue.
