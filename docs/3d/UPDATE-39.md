# Saykanda · Update 39 · Wardrobe and graphics recovery

[Game commit 5e21744](https://github.com/Anton0095/pashto-quest/commit/5e21744b42fe3630b90f4932a64e7718ae7f5b99) · [Previous build](UPDATE-38.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-39/tests.log)

![Village after restoring graphics](evidence/update-39/resumed39.png)

**Milestone 7 remains open.** This desktop development build keeps the Update 37 save format and the existing curriculum. Work is on dev/saykanda-3d. No merge or pull request.

## Wardrobe

The renderer used to rebuild and read back a portrait every time the player turned or changed an option. game.ts now remembers the four most recent views in the open wardrobe. The key includes facing direction, tunic, skin, hair and cap. Each new combination still uses the 3D character and lighting. portrait.ts and world.ts return the rendered pixels and release temporary GPU resources. At 360 × 500 and four bytes per pixel, the cache holds up to 2.75 MiB of pixel data. Closing or replacing the menu makes its cache eligible for collection.

| Test after viewing all four sides | Update 38 | Update 39 |
|---|---:|---:|
| GPU readbacks for 12 turns | 12 | 0 |
| GPU readbacks for 12 cap toggles | 12 | 1 |
| Total synchronous time for 12 turns | 203.2 ms | 1.2 ms |
| Total synchronous time for 12 cap toggles | 179.2 ms | 11.7 ms |

Each time is a single batch of scripted clicks on a warm preview. Measurements exclude the initial four renders and subsequent browser paint. The readback counts are the more repeatable result. All seven sampled views matched the previous build pixel for pixel. The fixed-camera control held at 68 geometries and six textures after each of 12 wardrobe sessions.

## Graphics recovery

If WebGL stops, main.ts pauses the simulation and the autosave loop, clears movement input, stops speech and recording, and shows a [recovery dialog](evidence/update-39/pause39.png). The underlying menu stays in place. After Three rebuilds the context, world.ts resizes the buffer, requests fresh shadows and draws again. The frame clock restarts without applying elapsed downtime.

If graphics remain unavailable, Export progress downloads normal JSON. Save and reload requests confirmation and tries to write the current progress before reloading. Pending answers and outfit edits survive automatic recovery only. A failed write leaves the recovery screen and underlying draft available.

The Chromium test used WEBGL_lose_context to interrupt the [initial outfit](evidence/update-39/outfit39.png), walking, dictionary search, reduced graphics and a [partially typed lesson](evidence/update-39/draft39.png). It checked that Escape could not unpause a lost context, the clock and position stayed fixed, the held movement key cleared, export worked, the camera switched after restoration and the dictionary kept its Pashto query. It also cancelled and then confirmed a save and reload while graphics were unavailable. During the lesson a simulated quota failure left the draft intact and the completed answer was accepted after restoration.

## Reproduction and limits

Follow [setup](HANDOFF.md) in village. Use Node 24, Python Playwright, Chromium and the loopback launchers. Set ZIP38 and ZIP39 to the two archives.

    npm run build
    python preview_profile.py "$ZIP38" "$ZIP39"
    python wardrobe_check.py "$ZIP39"
    python context_check.py "$ZIP39"
    python boot_checks.py "$ZIP39"
    python offline.py

The offline, startup denial, high-DPI and reduced buffer checks passed. The log includes animation, visibility, physics, save and education checks. These automated tests used Chromium 154 on Linux with SwiftShader, disposable profiles and sandboxing disabled in the isolated runner. Keep normal security settings for play. Simulated WebGL loss does not cover a browser process crash or guarantee that a device will restore its context.

Milestone 7 still needs real Windows hardware, Chrome, Edge and Firefox validation with standard security settings, a human playthrough and qualified Pashto and audio review. See the [manual checklist](UPDATE-34.md). Next, test interrupted sessions during assessment, travel and tab switching and verify keyboard and gamepad focus after recovery. No owner decision is needed to continue. Development stays on dev/saykanda-3d with no pull request or merge.
