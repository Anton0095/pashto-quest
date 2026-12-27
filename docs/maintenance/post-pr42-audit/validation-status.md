# Current baseline validation results

Baseline: `85dcd24b9c61f481aadbfb513a9d097eea1df4e6`.

- `npm ci`: passed; no dependency manifest changes.
- Default `python3 tools/verify.py`: completed, exit 1, **190 passing nonbrowser commands and 49 browser commands failed**. All 49 failing logs contain the sandbox loopback-server `EPERM` failure. No application assertion failure is established by those failures.
- Independent network-enabled runner, using exactly the verifier’s 49-browser list: **49 passed, zero failed**, concurrency two. See browser-run.log and browsers/results.json, with complete individual logs.
- `node tools/delivery-audit.mjs --write` and `--check`: both passed after all model/browser checks. They ran in the isolated worktree; refreshed reports and overwritten tracked screenshots were copied into regenerated-tracked and restored to baseline afterward.
- Combined final evidence: 190 nonbrowser passes + 49 browser passes + two delivery passes = **241 passing command outcomes across the full invocation and authorised rerun**, not a claim that the original verifier exited 0.
- The 190 nonbrowser passes include npm typecheck, offline build --check, curriculum audit --check, district inventory --check, vocabulary/generation checks, source/release syntax and all registered models.
- Current rendered educational matrix: 6,162 compiler-generated observations; 350 visits; 140 assessments; 14 days × five paces × both routes. This is not native semantic certification.
- Current public Week 1: desktop normal 5,410 XP; mobile-emulated shortcut 2,432 XP; both graduated and passed their reload/reward-lock assertions. These histories differ from the separate reward-table probe and need not have identical totals.
- Semantic candidate: focused generated-dialogue model passed; both documented Day 7 browser cases passed; 140 comparative model profiles retained question counts; independently created main Day 3/7 paused snapshots restored exactly. A complete new full verifier was not run on that unmerged branch.
- No imposed check timeout, omitted failing assertion or source/test weakening. Physical-device/native review, the explicit category-8 review gaps and the other report limitations remain unverified.

## Complete authorised browser outcomes

| Suite | Exit | Elapsed seconds |
|---|---:|---:|
| form-dialogue-browser | 0 | 181.8 |
| tutorial-typing-default-browser | 0 | 17.4 |
| typing-languages-browser | 0 | 60.5 |
| locked-guidance-browser | 0 | 27.6 |
| school-first-browser | 0 | 495.9 |
| hills-entrances-browser | 0 | 78.5 |
| hills-expansion-browser | 0 | 179.8 |
| typing-bilal-browser | 0 | 246.8 |
| rpg-transitions-browser | 0 | 22.2 |
| sleep-conversations-browser | 0 | 296.9 |
| lesson-progression-fixes-browser | 0 | 50.3 |
| character-names-browser | 0 | 38.6 |
| character-expansion-browser | 0 | 68.5 |
| quest-improvements-browser | 0 | 87.8 |
| assessment-randomness-browser | 0 | 28.2 |
| location-assessment-browser | 0 | 37.2 |
| construction-completion-browser | 0 | 42.7 |
| practical-assessment-browser | 0 | 171.4 |
| choice-quality-browser | 0 | 12.5 |
| approved-flow-browser | 0 | 9.1 |
| concurrent-save-browser | 0 | 15.8 |
| audit-teaching-browser | 0 | 18.0 |
| audit-tabs | 0 | 50.8 |
| narrative-feedback | 0 | 22.1 |
| p1-browser | 0 | 32.1 |
| cleanup-browser | 0 | 33.0 |
| generated-learning | 0 | 12.9 |
| resume-behaviour | 0 | 10.6 |
| challenge-disclosure | 0 | 16.1 |
| independent-browser | 0 | 37.9 |
| full-curriculum | 0 | 237.3 |
| rpg-browser | 0 | 370.2 |
| phaser-browser | 0 | 40.4 |
| rpg-concurrent-browser | 0 | 31.2 |
| save-fence-browser | 0 | 3.3 |
| rpg-foundation-browser | 0 | 13.2 |
| rpg-week1-browser | 0 | 751.2 |
| rpg-overhaul-browser | 0 | 63.8 |
| rpg-early-exam-browser | 0 | 46.2 |
| portraits-browser | 0 | 10.9 |
| house-sleep-dream-browser | 0 | 125.6 |
| tutorial-profile-browser | 0 | 13.0 |
| rpg-maintenance-browser | 0 | 16.3 |
| daily-flow-browser | 0 | 63.0 |
| daily-lesson-browser | 0 | 51.5 |
| two-column-browser | 0 | 45.2 |
| fullscreen-learning-browser | 0 | 52.6 |
| lesson-cleanup-browser | 0 | 67.5 |
| village-redesign-browser | 0 | 25.8 |

## File coverage

Baseline inventory: 520 files. Categories are inspection dispositions, not correctness guarantees.

| Disposition | Files |
|---|---:|
| 1 | 21 |
| 2 | 67 |
| 3 | 2 |
| 4 | 105 |
| 5 | 164 |
| 6 | 2 |
| 7 | 1 |
| 8 | 158 |

Category 8 is explicit incomplete individual inspection, not missing files. New audit deliverables are excluded from the baseline inventory to avoid recursive inventory growth.
