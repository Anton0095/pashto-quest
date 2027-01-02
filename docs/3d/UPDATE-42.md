# Saykanda · Update 42 · Saving when storage is full

[Game commit d21533f](https://github.com/Anton0095/pashto-quest/commit/d21533f44cdb99be7511d84468a08388b4ad63a4) · [Previous build](UPDATE-41.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-42/tests.log)

**Milestone 7 remains open.** This development build keeps the existing save format and curriculum. The original game and the Update 41 archive are unchanged.

## Recovering a failed save

When normal gameplay or a Journal save hits the browser’s storage limit, play pauses. Keep the tab open and choose **Export current progress**. The JSON file includes applied lesson or quest changes. Unsubmitted answers and wardrobe edits are excluded. Closing the tab before exporting or successfully saving can lose progress.

If more space becomes available, choose **Retry save**. The game checks the stored record again before writing. It can then resume without replaying the last action. If the record changed, the existing conflict screen takes over. Avoid clearing site data. If space is still unavailable, import the export through the Journal in a browser with space.

![Firefox after retrying a lesson save while storage was still full](evidence/update-42/firefoxFull42.jpg)

## Browser results

Firefox ESR 153.8.0 and Chromium 154 passed these automated checks in separate disposable Linux profiles.

- Enter the village, change camera and graphics quality, approach Ms Hameed and [study the Pashto label](evidence/update-42/firefoxLabel42.jpg).
- Fill local storage to the real per-origin quota after clearing only the disposable fixture’s previous slot. Submit the answer and [retry while full](evidence/update-42/chromiumFull42.jpg). The primary record remained byte-for-byte intact. Remove the test filler, retry, continue the lesson and verify learning state after reload.
- Detect a stale writer, recover the previous checkpoint after deliberate damage, exclude a competing game tab and transfer play to it after the active tab closes.

In Chromium, a separate offline run injected a primary write failure after the backup succeeded. It verified the backup, exported the active journey, retried and compared the complete decoded save to that export. A second failure followed by an external replacement triggered conflict protection. No extra network requests were needed. Tab navigation, graphics recovery, reset and backup import also passed.

## Reproduction and limits

Follow [setup](HANDOFF.md) in village. Build with npm run build. Start python serve.py on 8174 and python -m http.server 8173 --bind 127.0.0.1 separately. Set ZIP42 to the archive path. Expose Puppeteer Core 24, FIREFOX_PATH and Python Playwright. The tests use fresh profiles and must never run on personal saves.

    node engines.cjs firefox
    node engines.cjs chromium
    python offline.py
    python tabs.py
    python context_check.py "$ZIP42"
    python reset.py

Firefox ran on Xvfb with software GL, WebGL forced on and its content sandbox disabled in this isolated runner. Chromium ran headless with SwiftShader and sandboxing disabled. Keep normal security settings for play. Local storage quota tests do not reproduce operating system disk failure or browser process eviction.

Next, test long-session storage pressure with advanced coursework and repeated checkpoint recovery. Physical Windows tests, human playthrough, qualified Pashto review and audio verification remain open. See the [manual checklist](UPDATE-34.md). Work remains on dev/saykanda-3d without a pull request or merge.
