# Saykanda 3D handoff · 1.0.0-rc.1

**Milestone 7 autonomous work is concluded. Stop here.** [Final report](M7-FINAL.md) · [Acceptance checklist](rc1/OWNER-CHECKLIST.txt) · [Regression evidence](evidence/m7-final/tests.log) · [Release notes](rc1/RELEASE-NOTES.txt)

The owner accepts performance on their hardware. No further graphics optimisation, incremental update or regional work is queued. The private candidate is ready for owner evaluation. Public approval, actual Windows browser coverage, genuine play, physical inputs, qualified language and cultural review, and mandatory dialogue recordings remain open. The [final register](M7-FINAL.md#inherited-definition-of-done-and-final-limitations-register) records remediation. Reopen development only on a new direction. No production publication, PR, merge, legacy change or Milestone 8 start is authorised.

## State and distribution

- Work stays on `dev/saykanda-3d`. Runtime source `8a83c39`, reviewed Update 48 tree `27f3f6e`, RC packaging and evidence `ce0cc24`. The closing documentation commit adds the report and this handoff. Use git log for its exact ID.
- Local handoff file `/workspace/Saykanda-1.0.0-rc.1.zip`. [Archive hash](evidence/m7-final/Saykanda-1.0.0-rc.1.zip.sha256) and [file hashes](evidence/m7-final/SHA256SUMS.txt). The binary is outside Git. The [packager](rc1.py) checks the runtime hash and includes the matching launcher, instructions, two licences and checksums.
- [Install, controls and backup](rc1/START-HERE.txt) · [Walkthrough](rc1/PLAY.txt) · [Limits](rc1/KNOWN-LIMITATIONS.txt). Extract the ZIP, run python3 serve.py or py -3 serve.py, then open http://127.0.0.1:8174/ in a desktop browser with WebGL 2, locks and storage. Keep the same profile and address. Export before changing builds.
- The 3D record uses `pashto-quest:3d:prototype-1` and a `:previous` slot. Protect both. The legacy game uses separate storage. The original `93cec1cd97ac18b4bfd0b7e7f37655b61733c570` tree, preservation refs, independent bundle and earlier ZIPs are preserved. See [audit and recovery](AUDIT.md). Do not rewrite or regenerate archival material.

## Run and reproduce

For an authorised reproduction use Node 24, npm and Python 3. Start at the repository root with the locked dependencies. Use an empty output directory. The following builds a candidate locally without publishing anything.

    npm ci
    python3 tools/build.py --check
    cd village
    npm ci
    npm run build
    cd ..
    python3 docs/3d/rc1.py /tmp/saykanda-rc1
    cd /tmp/saykanda-rc1
    sha256sum -c Saykanda-1.0.0-rc.1.zip.sha256

Compare against the tracked hashes. ZIP compression can vary by toolchain. The payload hashes are the authoritative byte comparison. The generated 3D HTML stays ignored. Never edit either generated HTML by hand.

For test reproduction, use disposable storage and the exact commands in the [log](evidence/m7-final/tests.log). Root engine tests run from the repository root. Run village tests from village. Generate the current weekly fixture with node course.test.mjs weekly travel before the Stage 14 pressure or endurance tests. The simulation writes temporary fixtures under /tmp. Use python3 serve.py on 8174 and, separately for test scripts only, python3 -m http.server 8173 --bind 127.0.0.1 in village. campaign.py accepts the archive path. The log uses the byte-identical Update 48 runtime. Keep normal browser security for play.

The isolated Linux test environment used Playwright for Python, Puppeteer Core 24 via NODE_PATH, Chromium with SwiftShader and Firefox ESR via FIREFOX_PATH with software WebGL on Xvfb. The test runner relaxed sandbox settings. Keep the Firefox environment separate from Chromium. No browser binaries ship in RC1. Endurance writes are simulated, and the automated 14-stage test is distinct from the fresh browser campaign.

## Architecture and retained evidence

The Three.js village, controls and world simulation share one local HTML build. The bridge consumes compiled source data and the authoritative learning, assessment, progression and validation engines. Formal learning stays independent of village flags. In future authorised work call changingEducation before mutating learning data so travel checkpoints cannot reuse stale JSON. Respect [approval boundaries](../../LANGUAGE_REVIEW.md), [curriculum planning](objectives.csv), [recording inventory](recordings.csv) and the [master brief](BRIEF.md).

Historical prototype descriptions and older next-step suggestions are superseded by the final report. The [previous handoff](https://github.com/Anton0095/pashto-quest/blob/27f3f6ea7f4a1665c8adda0016da223071a61dc6/docs/3d/HANDOFF.md), [foundation](M1.md), [education](M2.md), [RPG](M3.md), [simulation](M4.md), [presentation](M5.md), [connected campaign](UPDATE-33.md) and all numbered reports and evidence remain available. [Update 48](UPDATE-48.md) is the final runtime update.
