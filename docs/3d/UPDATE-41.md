# Saykanda · Update 41 · One game tab at a time

[Game commit dfe59bc](https://github.com/Anton0095/pashto-quest/commit/dfe59bc9c6b6ed775926ae4f6a73669b2b121846) · [Previous build](UPDATE-40.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-41/tests.log)

**Milestone 7 remains open.** This build retains the existing save format, curriculum and original game. Development stays on dev/saykanda-3d.

## Opening a second tab

The game already required an exclusive Web Lock. A [waiting tab](evidence/update-41/blocked41.png) now offers Try again. Save and close the other game first. Retrying requests the lock again and starts the game from storage only after acquiring it. If lock access fails, the game explains how to use the local launcher.

## Recovering a journey

The active game checks the live record on storage notifications, focus, visibility restoration and page display. The store still compares the record before writing. A changed, removed or unreadable save pauses play. Export the active tab’s progress before choosing Reload from storage. Cancelling keeps the conflict screen open. Reloading discards unsaved changes and unfinished answers. A removed record opens character creation. A damaged record opens the existing recovery menu.

![Save conflict over the Field journal](evidence/update-41/conflict41.png)

## Evidence

- Two Chromium tabs shared one disposable profile. Repeated attempts while occupied left the second game inactive. Navigating away let the waiting tab start without reloading. Back returned the first tab to the waiting screen.
- A test page directly replaced the record while the Journal was open, bypassing the normal game lock. Export captured the active journey. Cancelling and then confirming reload preserved the replacement and previous copy byte for byte. The clock reflected the replacement after reload.
- A simulated persisted page display detected a removed record without a storage event. Navigation left it absent. A simulated lock request rejection also recovered on retry.
- The [lesson run](evidence/update-41/chromiumLabel41.jpg) checked both cameras, low graphics, RTL study, an answer and reload. A deliberately damaged record survived a stale save attempt. Restoring the previous copy recovered the expected educational state.
- Mounted travel, graphics interruptions, offline launch, startup failures, high DPI, reset, export and import checks passed. The Update 40 ZIP retained its original checksum.

## Reproduction and limits

Follow [setup](HANDOFF.md) in village. Build with npm run build. Run python serve.py on 8174 and python -m http.server 8173 --bind 127.0.0.1 in separate terminals. Set ZIP41 to the archive path. Use Python Playwright and expose Puppeteer Core 24 for the engine test.

    python tabs.py
    node engines.cjs chromium
    node lifecycle.mjs
    python boot_checks.py "$ZIP41"
    python context_check.py "$ZIP41"
    python offline.py
    python reset.py

Automated checks used headless Linux Chromium 154 and SwiftShader in disposable profiles with the sandbox disabled in the isolated runner. Keep normal security settings for play. Back navigation was real. The persisted page event was simulated, so browser cache eviction and restoration still need device testing. The lock coordinates cooperating game tabs on one origin. Other software can still change browser data.

Next, repeat the tab and recovery checks in Firefox and test offline recovery with limited storage. The [Windows checklist](UPDATE-34.md), human playthrough, qualified Pashto review and audio verification remain open.
