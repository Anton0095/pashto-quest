# Saykanda · Reset Progress

[Development branch](https://github.com/Anton0095/pashto-quest/tree/dev/saykanda-3d) · [Game commit e2c2621](https://github.com/Anton0095/pashto-quest/commit/e2c2621d7eecde6c9a0167a410c78bfa03edd0c6) · [Previous build](UPDATE-11.md) · [Play guide](../../village/PLAY.txt)

Open the [Field journal](evidence/update-12/journal12.jpg) with J. Scroll below Import and choose Reset Progress. Cancel is focused first. Escape returns to the journal. Export a copy if you may want to restore this journey. Reset and start over returns you to character creation.

![Reset confirmation](evidence/update-12/reset12.jpg)

## Save behaviour

village/main.ts and theme.css provide the confirmation, backup download, keyboard focus and error message. save.ts creates a fresh world and learning record with the existing controls, sensitivity, first-person preference, audio and display options. This clears the avatar, lessons, review history, XP, quests, friendships, collections and position. recovery.ts shares the import reload guard so the old session cannot autosave over the new one. The normal previous-save checkpoint can be replaced by subsequent saves. Use the exported JSON for a lasting backup. Begin a journey and use Journal → Import to restore it. Legacy saves remain separate.

## Reproduction and results

Build from village using npm run build. Run node storage.test.mjs and node verify.mjs. Launch the extracted ZIP with python serve.py at http://127.0.0.1:8174/. From village run python reset.py and python offline.py using Chromium and Playwright. The tests use temporary profiles. [Results](evidence/update-12/tests.log) cover cancellation, export, a simulated storage failure and successful retry, persistence after reload, restored backup, settings, legacy isolation, stale writers, interrupted writes and offline startup. The browser test generated a Stage 1 save with friends, a kite, field notes and trail progress. All focused checks passed. ZIP integrity and served HTML equality passed.

ZIP SHA-256 `cab575ddba47111c9b6955066c2ddd7c848ef7c4a0eefed3e7e78a13a4dd3ec9`

No renderer changes or new frame measurements. See [Update 11](UPDATE-11.md) for the last benchmark. Full campaign, legacy suite, physical Windows and controller testing remain open. On Windows, export a temporary journey, cancel with the controller, reset, restart and import the export. Verify retained controls and restored XP. Next development work includes large-text and controller navigation and the terrain checks in Update 11. No owner decision needed. No PR or merge. Main and legacy remain at 93cec1c.
