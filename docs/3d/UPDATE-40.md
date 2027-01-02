# Saykanda · Update 40 · Returning to Saykanda

[Game commit ea42cfb](https://github.com/Anton0095/pashto-quest/commit/ea42cfba08bd9c5e0e80c7c6770a8ef54862b0b6) · [Previous build](UPDATE-39.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-40/tests.log)

**Milestone 7 remains open.** This development build keeps the existing save format and curriculum. Work stays on dev/saykanda-3d. No pull request or merge.

## Returning to play

Losing focus pauses the simulation and clears movement and camera drags. Hiding the tab also stops speech and recording and requests a save. The clock resumes without advancing through time spent away. Release the gamepad buttons and centre both sticks after switching back, reconnecting a controller or recovering graphics. Press movement keys again to travel.

An open assessment keeps its unsubmitted draft while the page stays loaded. Reloading restores saved progress only. A browser crash, tab eviction or failed save can still lose unsaved changes.

## Checks

- Chromium froze and reactivated a tab during mounted travel. The stored position matched the rider at the pause. Holding the stick and Journal button had no effect on return. Fresh Journal, Back and movement commands worked.
- Both 25-question weekly fixtures passed, including a reload after 12 answers in each. On Stage 14, holding Confirm during focus loss and controller reconnection left the answer open. Pressing it again after release advanced exactly once.
- A simulated WebGL interruption after selecting the first word preserved the draft, focus on Check sentence and the saved educational state. The assessment continued to [completion](evidence/update-40/week14.jpg).
- The graphics recovery, offline launch, mock microphone, save and Journal reset checks passed. Reset testing included a failed write, retry, reload and restoration from an exported backup. No legacy source or curriculum changed.

![Partial sentence immediately after graphics recovery](evidence/update-40/draft40.png)

## Reproduction

Use the [setup instructions](HANDOFF.md) in village. Run npm run build, then start python serve.py and python -m http.server 8173 --bind 127.0.0.1 in separate terminals. Set ZIP40 to the downloaded archive path. Generate the weekly fixtures if needed.

    node course.test.mjs skip weekly
    node lifecycle.mjs
    python weekly.py --interrupt
    python context_check.py "$ZIP40"
    python devices.py
    python offline.py
    python reset.py

The local tests used Linux Chromium 154, SwiftShader and disposable profiles with sandboxing disabled in the isolated runner. Keep normal browser security settings for play. The travel test uses Chromium lifecycle controls and focus emulation. The assessment uses synthetic focus events, a simulated controller and WEBGL_lose_context. These checks cannot establish physical controller behaviour or hardware performance.

## Remaining work

Next, check browser navigation and recovery with multiple open tabs, especially stale saves after resuming. For the [Windows checklist](UPDATE-34.md), switch away while riding and while assembling a sentence, hold a controller button through return, release it and confirm once. Real Windows Chrome, Edge and Firefox checks, human playthrough, qualified Pashto review and audio verification remain open.
