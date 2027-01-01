# Saykanda · Update 31 · The village in the water

[Game commit ef79040](https://github.com/Anton0095/pashto-quest/commit/ef79040a851cb5665af8317c1bf19f106ea97788) · [Previous build](UPDATE-30.md) · [Play guide](../../village/PLAY.txt) · [Test log](evidence/update-31/tests.log)

![Medina’s lake story with the two Pashto labels](evidence/update-31/illustration31.jpg)

## Play the follow-up

1. Finish the evening reading circle. If the Journal already says Story keeper, your existing save is ready.
2. Select **Journal → Track story page**. Follow the compass to [Bilal under the red awning](evidence/update-31/sketch31.jpg). Read the first label. A wrong answer gives a clue and leaves the sketch with Bilal.
3. Take the sketch east to [Medina beside the lake](evidence/update-31/caption31.jpg). Reload on the way to check that the route resumes. Match the second label to see [the stars in the reflection](evidence/update-31/bound31.jpg).
4. Select **Read the illustrated story** at home or in the Journal. Visit the two friends again to hear what the village children did next.

## Design and save behaviour

This milestone 6 follow-up gives the player a way to share Medina’s story with younger readers. The illustration is the reward. Answering the two questions leaves coins, reputation, language progress and review dates alone.

- lake-page.ts draws the skyline, reflection and ripples as inline SVG. It reuses Medina’s existing story and the approved house and door entries. gathering.ts presents the encounters, directions and reading view. theme.css places the picture beside the text on wide screens and stacks them on smaller screens.
- circle.ts checks the current stop, lesson availability, proximity and answers with the existing evaluator. Journal tracking is optional. Lessons and deliveries retain route priority. game.ts updates the Journal and return conversations.
- save.ts adds an optional lakePage field. The sketch and bound states require a hosted circle. Missing data is valid for previous clients’ saves. Once a sketch is collected, pausing its route lasts until reload. PLAY.txt includes the walkthrough.

## Verification

From village with Node 24, run npm run build and node course.test.mjs market. Serve village on loopback port 8173 and python serve.py on 8174. The browser scripts use Python, Playwright and Chromium.

- course.test.mjs checked the follow-up with normal and skipped Stage 1 study, including malformed saves, location, wrong answers, duplicate attempts and unchanged education records. The normal 14-stage simulation passed.
- circle_route.py used the compass and map from the library through the evening gathering to both story stops. It checked retries, reloads, recognition and access through both menus. The final home check used saved coordinates. evening.py covered the original story, decoration and studied-card shelf.
- upgrade.py with both ZIPs and --friends --story --notes --hosted checked that the new route opens for an existing Story keeper with a decorated home. offline.py checked local launch and offline interaction.
- Path, batch, architecture, gait, rounds, visibility, physics, shift, storage and verify checks passed. Validation focused on the 3D client. The original game and curriculum were unchanged.
- The ZIP passed integrity checks and all five files matched the build byte for byte. SHA-256 for Saykanda-3D-Update-31.zip is `ec8916886cb3603cc1b7fd711404dc82192e16a88b94cefb458fa476d171f8c7`.

## Performance and handoff

One 80-frame run of route_profile.py with the ZIP and --delivery reached the expected endpoint on both presets on Linux Chromium 154 with SwiftShader.

| Preset | Resolution | FPS | p95 frame time | Median draw calls |
|---|---|---:|---:|---:|
| Default | 820 × 600 | 19.45 | 72.6 ms | 39 |
| Low | 451 × 330 | 48.71 | 41.9 ms | 36 |

These software-rendered measurements vary with host load and describe the market route only. The illustrated view was inspected at 920 × 680. Smaller displays can require scrolling. Physical Windows and controller tests and a full human playthrough remain open. Saves containing the new field have only been tested with the current client.

Proposed Update 32 brings the finished page to the school morning reading group so players can share it with pupils. No owner input required. Work stays on dev/saykanda-3d without a pull request or merge.
