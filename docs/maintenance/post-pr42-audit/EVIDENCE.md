# Evidence guide

Read REPORT.md and validation-status.md first. This is the evidence from a substantial but incomplete audit; the 158 category-8 dispositions must not be represented as completed individual review.

The baseline inventory covers exactly the 520 files tracked at 85dcd24. New files in this audit directory are deliverables, not additional baseline application files.

- baseline.json and file-manifest.json: original checkout/release metadata and hashes; all 164 images decoded and all baseline JSON parsed. csv-validation.json records all nine CSVs.
- verify.log and full-verifier-command-logs/: the actual original default verifier invocation, 190 passes and 49 environment failures. Every failed browser log contains EPERM from a blocked loopback listener.
- browser-run.log and browsers/: the same 49 browser suites rerun with loopback access; every suite passed. results.json records elapsed time and exit code. The browser runner is a local orchestration script, not a changed repository test.
- delivery-write.log, delivery-check.log, regenerated-tracked/ and regenerated-differences.json: fresh delivery output and tracked screenshots produced by checks, preserved here before restoring all 37 original tracked artifacts. No baseline generated artifact replacement is committed.
- seeded-samples.json: original 140 model assessment draws; selection choices and target proofs. Construction tile metadata is supplemented by full-question-banks/seeded-samples.json, which captures 140 full draws with every tile/dud and indexed ordering. Model histories are not browser playthrough claims.
- result-state-examples.json, disconnected-clause-examples.json, ambiguities.json, save-repro.json and medina-before-introduction.json: independent issue reproductions. All approval/editorial decisions remain open as stated in the register.
- semantic/: independent candidate branch model/browser outputs. semantic-comparison.json is a separate-history comparison under matching pace/assessment seed, not a controlled exact-profile performance comparison. branch-restore.json tests two exact main paused snapshots.
- rewards.json: precisely defined synthetic routes in rewards.mjs with an explicit 65-XP tutorial input. Plan seeds and SRS/history affect exact totals; these are not universal expected totals.
- rpg-performance.json: original instrumented browser benchmark. Its assessment timings are invalid because it generates [] (PQ-006); other reported measures are contended diagnostics. assessment-perf.json separately asserts real 15/25-item generation in Node; it is not browser/mobile latency.
- initial-*.png, village-*.png and tutorial-*.png: new eight-width runtime captures. Only the visually inspected captures identified in the report are signed off visually; all others remain capture evidence.
- day7-guidance-confirmed.json/.png: valid asserted Day 7 reproduction. The earlier day7-guidance.json/.png stayed in Day 1 and is retained only as a discarded fixture attempt; do not cite it as Day 7 evidence.
- pending-save.png and failed-save.png: real queued-write and injected quota failure on a disposable educational browser profile.

Audit probes use absolute imports for this Cloud workspace (/workspace/pashto-audit or /workspace/pashto-semantic) and write under /workspace/audit-evidence. To rerun elsewhere, substitute those workspace roots and execute from the corresponding exact-SHA worktree. They do not modify application source. Package installation, full verification and browser setup require the repository’s documented dependencies and a loopback-capable environment. Do not run report-generation or game-remediation changes as part of this audit.

No physical-device pronunciation, native certification, full source-review certification or unmerged-branch merge is implied by this evidence.
