# Saykanda redevelopment • M0 tested

[Owner brief](BRIEF.md) governs the new client. Remote main via git ls-remote was 93cec1cd97ac18b4bfd0b7e7f37655b61733c570 (PR 43), ahead of the workspace's af3bf57. Started dev/saykanda-3d from the live SHA. No main changes. Both local and GitHub legacy/saykanda-93cec1c and peeled annotated legacy-93cec1c point there. Keep these write-once. Tag object efce8e8b9468cf2e4d5c6b4b96bca49e9583c0e1. Git allows administrators to move refs, so add a no-update/no-deletion tag ruleset on GitHub and keep the independent bundle on read-only storage.

Recovery tested with complete history. Verify SHA256 a2b34d200a8caccb23e9b73922d8e3b65afc68fdab74168ff2761bdbb0def3e5 for legacy-93cec1c.bundle then run

    git bundle verify legacy-93cec1c.bundle
    git clone -b legacy/saykanda-93cec1c legacy-93cec1c.bundle restored
    cd restored
    git fsck --full
    git rev-parse HEAD
    sha256sum index.html

Use the GitHub clone URL in place of the bundle if necessary. Run verify from an existing Git repo. Fresh clone clean, fsck passed, release 26e4392381f024eb234571460e1503fdb2d934dfd29146d92972d35d7066e077 identical. Open index.html offline. npm ci and python3 tools/build.py --check passed on baseline as did node tests/form-lifecycle.test.mjs. No graphics changes or performance claims here.

## Inventory and authority

baseline.txt indexes all 530 tracked paths including byte sizes and Git blobs, tests, documentation and generated evidence. No external game files needed to run the HTML. The following migration boundaries follow the PR 43 code, build.py and live root specifications over archived counts and screenshots.

* LIBRARY_LEXICON has 400 district and 73 universal bases, all user_approved. Reconcile USER_LANGUAGE_APPROVALS through build.py including Week 1 corrections, Have and Parent retirement. DISTRICT_VOCABULARY_CANDIDATES has 60 unpromoted records. Preserve CURRICULUM_OVERRIDES (inactive), UNIVERSAL_TEACHING_TARGETS, VOCABULARY_REVIEW.csv, NOUN_MORPHOLOGY_RESEARCH and SOURCES, REVIEWED_LANGUAGE_UPDATES and docs/language-review as evidence. No blanket approval of morphology, transliteration variants, composition or voices.
* LEARNING_CURRICULUM, NARRATIVE_EXPRESSIONS, FIXED_PHRASES (18), TUTORIAL_PROMPTS (two context-bound) and SENTENCE_FRAMES feed content.js. Keep docs/grammar/attestations as compiler evidence and docs/reference historical. GRAMMAR_REFERENCE is read-only. CURRICULUM_AUDIT, GENERATION_AUDIT, INSTRUCTIONAL_DELIVERY_AUDIT and DISTRICT_INVENTORY_REPORT are reports, never question banks.
* Keep library-engine as sole per-form introduction, plan and SRS authority. sentence-engine requires licensed features and unlocked grammar. learning, question-engine, questions, assessment-content and progression own submission, accepted answers, challenge snapshots and once-only XP. Preserve schema 9 validation, leave storage.js Web Locks and src/rpg/persistence.ts world v1 untouched. New storage includes a fresh educational record. No migration.
* RPG_WORLD, CHARACTER_NAMES, CHARACTER_PORTRAITS, src/rpg/{chapters,story,activities,conversations,daily-flow,hills-art,house-art,world-data}.ts and narrative-ui preserve Days 1–7, tutorial, sleep, visits, Hills invitation and repeatable Bilal. Keep characterId including saleha (Deena), mina (Medina), bilal, muhammad-jan, hameed, edris, zamir, nayab, sara, omar, afiya and sanaa. Relationships must develop separately from lesson flags. Preserve public source images and assets/portraits crops/generated art with portrait metadata. No inferred redistribution rights for source references. Generate new meshes independently.
* Root npm/TypeScript/esbuild bundle Phaser 4.2.1 with EventEmitter3 notices in licenses. Python embeds validated datasets, portraits and generated/rpg.bundle.js into index.html. Keep release and its verification contract isolated. tests/README and tools/verify.py cover model, grammar, generation, browser routes, accessibility and persistence. docs/maintenance/POST_MERGE_MAIN_VERIFICATION predates PRs 42–43. RPG_ARCHITECTURE and DIALOGUE_MORPHOLOGY_OVERHAUL supersede early foundation plans.
* src/audio.js uses optional MP3 and device speech. No tracked recordings. recordings.csv enumerates 665 forms plus fixed phrases and tutorial questions, including reference-only material. Blank audio keys use stable_id. Filter eligibility before recording. Prioritise school, then each enabled quest. Obtain speaker consent and redistribution terms, record contextual Laghman Pashto WAV per speaker and ID, require independent dialect review, log reviewer/date/license/checksum before packaging compressed takes. Queue generated lines by exact surface and speaker when activated. No browser recognition guarantee across locales or offline, so use opt-in local self-comparison only.

## Migration and decision

objectives.csv maps all 56 workshops to prerequisite topics, teachers and capstones. Retain prior-stage challenge pass, explicit School concept then Home (household requests), Nature (field observation), Business (orders) in any order or deliberate challenge shortcut. Keep optional explanations independent from acknowledgement. Require real recall before quest rewards. Preserve Day 1 verb ban and Day 14 review. Start with School books. Remaining workshops and both assessment routes await integration.

Babylon offers built-in collisions, GUI and inspector, attractive for complex physics. Choose Three r180 provisionally for WebGL2, tree-shaken local bundles, native DOM/RTL menus, instancing, mesh merging and explicit deterministic kinematic collision on a flat pedestrian map. Cost is owning camera collision, simulation and asset lifecycle. Revisit for slopes or articulated vehicles after measurements. No comparative FPS claim. Optional WebGPU deferred. Separate strict TS package, one offline HTML, no service dependency. Use small atomic localStorage snapshots under an exclusive lock with a prior copy, switch to IndexedDB if serialized size or main-thread latency grows. Never store voice samples there.

## Ordered backlog and risks

Each row depends on the preceding gate. BRIEF sections 19–22 are acceptance criteria, including all subrequirements. Until evidenced, work remains open.

1. Two-view navigation, controller, quality and collision tests. Risk of camera clipping.
2. Real education transaction, errors, due review, reload, recording and privacy checks. Unverified speech blocks release.
3. Test delivery through reward and reload, validate conflicts, invalid imports and replay. Never infer mastery from collection.
4. Exercise schedules, climate, transport, interiors and restore across boundaries. Prevent schedule lockout.
5. Inspect authored procedural families, menus, RTL, sound and animation. Seek local cultural review and artist pass.
6. Build village arc only after connected systems work. Test newcomer to community member.
7. Chromium, Firefox, real Windows hardware, integrity suite, profiles and offline distribution. Software rendering cannot qualify performance.
8. Defer regional planning until village passes.
