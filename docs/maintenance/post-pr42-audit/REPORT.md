# Pashto Quest: independent post-PR42 audit

This is an audit-only review of main `85dcd24b9c61f481aadbfb513a9d097eea1df4e6`. No remediation, merge, approved-language edit or architectural replacement was performed. Recommendation: **Requires corrections before internal playtesting**, principally the incorrect context-free grading and assessed semantic contradictions below. No P0 defect has been established. This does not certify absence of P0 defects.

**Coverage qualification:** this is a substantial but incomplete technical audit against the requested comprehensive scope. Every one of the 520 baseline tracked files is enumerated with a disposition, hash and inspection limitation in `tracked-file-inventory.csv`. Category 8 explicitly identifies files without adequate individual review. Model-generated examples are not presented as rendered public-route observations. Remaining gaps are listed below. Do not describe this deliverable as an exhaustive source, language or device audit.

## Prioritised findings

| ID | Severity | Classification | Finding |
|---|---|---|---|
| PQ-001 | P1 | Reproduced defect | Context-free homographs and alternate Sell translations are graded as one identity |
| PQ-002 | P1 | Reproduced defect | Generated assessed actions conflict with an object’s stated result state |
| PQ-003 | P2 | Confirmed defect | Coordinated practice clauses are joined without a semantic relationship |
| PQ-004 | P2 | Reproduced defect | Completed Day 7 still offers “Sleep — Begin next day” |
| PQ-005 | P2 | Reproduced defect | Assessment result claims saving before persistence resolves |
| PQ-006 | P2 | Reproduced defect | RPG benchmark measures empty assessments behind the School gate |
| PQ-007 | P2 | Confirmed defect | Bilal’s optional Day 5 dialogue assumes an earlier optional conversation |
| PQ-008 | P2 | Design decision requiring owner input | Medina is taught before the Hills story introduction |

### PQ-001 — Context-free homographs and alternate Sell translations are graded as one identity

**Severity:** P1

**Classification:** Reproduced defect

**Files and baseline lines:** src/question-engine.js:95; src/questions.js:38; content/LIBRARY_LEXICON.json:462,11204,15536,21852

**Evidence:** ambiguities.json records all 11 repeated base spellings and five repeated English-target groups. Door rejects Gate for دروازه; Table rejects Desk for مېز. Both To sell citation cards reject the other active Pashto translation. Go/Weigh alone carries explicit recall scenes.

**Expected:** A recall prompt provides sufficient context to select one approved sense, or accepts the explicitly approved equivalents appropriate to the prompt.

**Observed:** Without a recallContext, the evaluator compares only this card’s gloss/acceptedEnglishAnswers or this card’s Pashto. Existing distractor exclusions help selection but do not resolve context-free typed recall.

**Reproduction:** Run node /workspace/audit-evidence/ambiguity.mjs from the audited worktree. Enable the relevant typing language; study/reference the affected identity and enter the other active meaning/translation in its recall prompt. The evaluator returns false. The attached model examples reproduce the grading decision without requiring a random assessment draw.

**Impact:** Learners can be marked wrong for another active listed meaning/translation, with score and SRS consequences. Same-Pashto cards are excluded as distractors, so this evidence does not claim every pair appears as two choices.

**Established cause:** Lexical identity is used as the answer boundary without universal sense-disambiguation context.

**Proposed correction:** Editorially decide context and accepted alternatives for each listed pair; reuse the scoped Go/Weigh pattern where senses differ. Do not merge identities or automatically approve synonyms.

**Complexity:** Medium; editorial decisions required

**Regression risk:** Medium: grading, choices, save proof compatibility

**Required validation / proposed regression:** Independently authored context/answer fixtures for both directions, typed answers, Library/lesson/challenge surfaces and frozen attempts; verify the alternative cannot become a distractor.


### PQ-002 — Generated assessed actions conflict with an object’s stated result state

**Severity:** P1

**Classification:** Reproduced defect

**Files and baseline lines:** src/sentence-engine.js:419; src/sentence-engine.js:424; content/SENTENCE_FRAMES.json

**Evidence:** result-state-examples.json: four target questions in the 140 seeded model assessments. Pace 12, normal Day 3 Q3: دینه خلاصه دروازه خلاصوي. / “Deena opens the open door.” Shortcut Day 3 Q3: “He/she opens an open book.”

**Expected:** New isolated teaching tasks avoid an action whose object is already described in that action’s result state.

**Observed:** Form/feature compatibility admits Open + open object. Four reproductions occur as assessed targets, not merely unused catalog entries.

**Reproduction:** Run probe.mjs with assessment seed 12345; inspect seeded-samples.json at pace=12, skip=false, day=3, questions[2]. The target is a construction task, so available choices are indexed tiles rather than a choiceOrder list. Full card/proof is preserved.

**Impact:** Assessed material teaches semantically incoherent combinations despite mechanically valid morphology.

**Established cause:** Slot licensing/feature unification lacks the relevant result-state admission rule.

**Proposed correction:** Add the bounded state/predicate exclusion proposed on the semantic branch, subject to editorial approval; retain old exact proof reconstruction for saved questions.

**Complexity:** Small to medium

**Regression risk:** Medium: pool size, generation snapshots, saved proofs

**Required validation / proposed regression:** Negative open/open, close/closed, clean/clean fixtures; positive close/open fixture; all 140 day/pace/route assessments and distractors; old snapshot restoration.


### PQ-003 — Coordinated practice clauses are joined without a semantic relationship

**Severity:** P2

**Classification:** Confirmed defect

**Files and baseline lines:** src/sentence-engine.js:583; src/sentence-engine.js:596

**Evidence:** The production picker joins modular positions (i*17) and (i*29+1) from compatible transitive clauses. It imposes no shared object/activity constraint. Independent seed 12345, pace 8 normal Day 4 Q8 produces “I have a house, and you carry bread.” / زه کور لرم او ته ډوډۍ وړې. All four actual choice values are preserved in disconnected-clause-examples.json. Fifty targets have different object identities; that count alone does not declare every pair linguistically invalid. Editorial judgement remains necessary.

**Expected:** Joined teaching clauses form an intelligible scene under the stated coherent-story requirement.

**Observed:** Morphologically permitted independent propositions are sufficient for coordination; an object or activity link is not required.

**Reproduction:** Inspect coordinated_present targets in seeded-samples.json and the slot IDs; compare the distinct objects/predicates. Reconstruct their IDs through SentenceEngine.restoreId. Structural proof validity alone is not semantic coherence.

**Impact:** Recurring distracting or implausible compound examples; undermines the connection between sentence meaning and story.

**Established cause:** Deterministic positional pairing substitutes for a semantic join policy.

**Proposed correction:** Use bounded linked-action/shared-object admission, with native/editorial review of the relationships. Preserve frozen historical proofs.

**Complexity:** Medium

**Regression risk:** Medium: reduced pools and family coverage

**Required validation / proposed regression:** Disconnected negative pairs; linked positive pairs; every pace/day/route; no excessive shortage; exact old-proof restore.


### PQ-004 — Completed Day 7 still offers “Sleep — Begin next day”

**Severity:** P2

**Classification:** Reproduced defect

**Files and baseline lines:** src/rpg/ui.ts:170; src/rpg/ui.ts:486; src/rpg/ui.ts:385

**Evidence:** day7-guidance-confirmed.json and PNG assert the DAY 7 heading and show the button after Level 10/New Resident. The completion screen also assigns next-day text unconditionally. Sleep itself checks chapters.next() and correctly refuses unregistered continuation.

**Expected:** Graduation offers review/exploration/dreams and candidly states the current story boundary.

**Observed:** Quick Travel and completion wording encourage an unavailable next day. This is misleading guidance, not a demonstrated Day 8 access bypass.

**Reproduction:** Pass the Day 7 examination, return to the world and expand Quick travel. The attached asserted Day 7 disposable fixture reproduces the button; inspect showCompletion for the unconditional results text.

**Impact:** Players follow an action that cannot deliver the promised chapter.

**Established cause:** Labels test passedChallenge rather than availability of an eligible registered successor.

**Proposed correction:** Derive action labels/results guidance from the existing chapter director’s successor availability; keep the Day 8 registration boundary.

**Complexity:** Small

**Regression risk:** Low

**Required validation / proposed regression:** Public graduation, Quick Travel, NPC guidance, bed/sleep and reload at Day 7; positive transition Days 1–6; inactive Day 8 fixture stays inaccessible.


### PQ-005 — Assessment result claims saving before persistence resolves

**Severity:** P2

**Classification:** Reproduced defect

**Files and baseline lines:** src/challenge-ui.js:355; src/challenge-ui.js:400; src/storage.js:105; src/app.js:35

**Evidence:** save-repro.json: while the actual origin lock is held, storage.pending=true and resultNext says “Progress saved.” After a simulated quota failure, the warning reports failure but resultNext still says “Progress saved.” PNGs preserve both states.

**Expected:** Success wording follows a confirmed durable write; pending/failure states remain consistent.

**Observed:** finishChallenge calls storage.save() without awaiting it and immediately reads the previous persistenceProblem. The later warning updates a different node. The default RPG overwrites resultNext in its completion presentation, limiting exposure of this particular result string; the shared educational surface demonstrably renders it.

**Reproduction:** Run save-repro.mjs. It holds the real storage lock, finishes a disposable Day 1 assessment, records text, then releases the lock with Storage.setItem throwing QuotaExceededError.

**Impact:** Contradictory save status can mislead a learner closing the tab. This test proves misleading messaging, not spontaneous data loss.

**Established cause:** An asynchronous save is treated as a completed save when rendering results.

**Proposed correction:** Render pending/confirmed/failed persistence state from the storage API and update it on settlement; preserve Retry/Export and fail-closed coordination.

**Complexity:** Small to medium

**Regression risk:** Medium: asynchronous UI lifecycle

**Required validation / proposed regression:** Delayed success, quota failure, denied storage, lock failure and competing tab; no success claim before durable write; default RPG and educational result surfaces.


### PQ-006 — RPG benchmark measures empty assessments behind the School gate

**Severity:** P2

**Classification:** Reproduced defect

**Files and baseline lines:** tools/rpg-performance.mjs:55; tools/rpg-performance.mjs:57; tools/rpg-performance.mjs:63; src/progression.js:160

**Evidence:** Both benchmark profiles hash questions to 4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945, the SHA-256 of []. challenge timings are near zero. The fixture sets tutorialDone but never completes current School before activateChallenge/selectChallenge.

**Expected:** A reported assessment-creation sample generates the documented 15/25 items and measures that work.

**Observed:** The benchmark reports success while measuring the guard-return path; Day 1 sentence pool is also zero.

**Reproduction:** Run node tools/rpg-performance.mjs --release index.html --output work/check.json --samples 20. Compare questionSha256 to SHA256("[]"). assessment-perf.mjs separately completes School and asserts real lengths.

**Impact:** Misleading performance evidence can conceal assessment latency regressions.

**Established cause:** Synthetic benchmark setup predates the enforced prerequisite, with no nonempty-result assertion.

**Proposed correction:** Prepare prerequisite-complete profiles through existing APIs and assert question count/material before collecting samples. Relabel older affected figures; preserve historical reports as historical.

**Complexity:** Small

**Regression risk:** Low: diagnostic tooling only

**Required validation / proposed regression:** Fail benchmark on zero questions; 15 on Day 1, 25 on Days 7/14; exact profile and release metadata; cold/warm distinction.


### PQ-007 — Bilal’s optional Day 5 dialogue assumes an earlier optional conversation

**Severity:** P2

**Classification:** Confirmed defect

**Files and baseline lines:** content/RPG_WORLD.json:5644; src/rpg/conversations.ts:5; src/rpg/ui.ts:270

**Evidence:** Day 5 correct response says “We have also talked about that unusual fish.” Conversation eligibility requires School/Lake/pass, not Day 4 Bilal success. Day 4 can be entirely skipped. Semantic branch removes the unearned reference.

**Expected:** Optional daily dialogue remains coherent when earlier optional exchanges were skipped.

**Observed:** A claim of a previous shared discussion is unconditional. Current response/continuation actions reach it without the earlier flag.

**Reproduction:** Skip Bilal on Day 4; complete Day 5 School; talk to Bilal and choose the authored intended answer. The correct event is bilal-day-5-correct irrespective of Day 4 success.

**Impact:** False narrative memory; optional content appears to assume required interactions.

**Established cause:** Unconditional authored line, independent of optional-story flags.

**Proposed correction:** Owner-review the branch’s standalone draft, or condition the retrospective sentence on recorded history. Do not add a compulsory Bilal prerequisite.

**Complexity:** Small; owner language review

**Regression risk:** Low to medium: narrative snapshot/text changes

**Required validation / proposed regression:** Day 5 with and without Day 4 exchange, greeting/reaction/ending reload, no learning/XP changes; human review of changed Pashto.


### PQ-008 — Medina is compulsory School vocabulary before her Hills story introduction

**Severity:** P2

**Classification:** Design decision requiring owner input

**Files:** content/LEARNING_CURRICULUM.json:386; content/LIBRARY_LEXICON.json:71604 (lemma:person:mina); src/library-engine.js:515

**Evidence:** medina-before-introduction.json: the ordinary Day 6 School required pool contains مدینه / Medina and records formallyIntroducedDay=6. Physical Medina placement still correctly requires day6-hills-invited.

**Expected / owner decision:** Owner must decide whether the promised first story introduction also excludes prior named vocabulary exposure.

**Observed:** School must precede the invitation, so a learner can be taught Medina’s name before meeting her. The authored participants metadata is not itself proof that her portrait is displayed; content.peopleAt has no identified production consumer.

**Reproduction:** Complete Days 1–5; begin Day 6 School before accepting Deena’s invitation. Inspect its required vocabulary cards. medina-probe.mjs reproduces the ordinary lesson pool through the existing API.

**Impact:** Possible spoiler and mismatch between narrative introduction and teaching order; no incorrect grade or physical duplicate NPC established.

**Cause:** Educational form/day gates and world invitation flags are independent authorities.

**Proposed correction:** Obtain owner decision; if unintended, align existing story/teaching timing without adding compulsory optional encounters or silently changing approved forms. Preserve the separate authorities unless evidence requires a minimal coordination change.

**Complexity:** Small to medium after owner decision

**Regression risk:** Medium: first-person-plural lesson material, challenge activation and early routes

**Required validation:** School before/after invitation, standard/early route, lesson-name card and portrait separately, frozen form plans and no new compulsory story gate.

## Baseline, isolation and release verification

The original workspace checkout was clean at `af3bf57d6d512ce1d7fff8f2dcab11bd9687c8df`; it was not used as the audit baseline. GitHub independently reported the expected main SHA. The initial sandboxed Git fetch failed because its proxy was unavailable; a direct unproxied attempt also failed DNS. Network-enabled `git fetch origin main fix/week1-semantic-coherence` then succeeded. Main had not advanced: no intervening main commits.

A separate branch/worktree `audit/comprehensive-post-pr42-review` at `/workspace/pashto-audit` isolates the audit. `/workspace/pashto-semantic` is detached at the requested comparison head. `git merge-tree --write-tree` was used only to test mergeability; no branch was merged. The original worktree and protected language approvals remain untouched.

Environment: Linux x86-64 kernel 6.18.64; Node v24.19.0; npm 11.9.0; Python 3.12.14. Locked direct packages: Phaser 4.2.1 (MIT), esbuild 0.28.2 (MIT), TypeScript 7.0.2 (Apache-2.0). Six packages installed with `npm ci`. This is not a complete transitive vulnerability or legal review.

Original release SHA-256: `29a06f7180edf106e63efeb4d04622139407a79dfde75d7f5cd77a241290d155`. The original committed release stays available through `git show 85dcd24:index.html`; `build.py --check` checks both RPG bundling and offline assembly against those bytes, rather than accepting a regenerated release. Temporary builds and browser outputs remain under isolated work/evidence directories.

Interfaces were inspected before use: build/curriculum/inventory support `--check`; verifier defaults to all suites, with distinct `--quick`/`--rpg` modes. This audit invoked the full default verifier, not quick mode. Its exact current outcome is recorded in `validation-status.md` and raw logs. No historical “241 checks passed” claim is reused as a current pass.

The sandbox rejects local listening sockets with EPERM. A preliminary screenshot invocation failed for that environmental reason; the eight-width run succeeded outside that sandbox. All browser suites also have a separate network-enabled runner using exactly the verifier’s browser list. Its results must be distinguished from the original full-verifier invocation. Every failure/interruption/unavailable check remains in the evidence logs.

## State ownership and architecture

| State/responsibility | Actual authority | Boundary observed |
|---|---|---|
| Composition and current services | `src/app.js` | Creates shared `state`; does not establish a second XP/SRS store |
| Campaign XP, rewards, results, access, level/title | `src/progression.js` | Persistent reward identities and contiguous Week 1 clears; educational access extends to 14 |
| Form/lemma acquisition, SRS, plans, availability | `src/library-engine.js` | Distinct acknowledged study versus challenge activation; frozen per-day plan |
| Practice submissions and instructional delivery | `src/learning.js` | Uses shared evaluator and library transactions |
| Answer correctness/normalisation | `src/question-engine.js` | Known spelling variants; per-card alternatives; no automatic synonym identity merge |
| Sentence proof/generation | `src/sentence-engine.js` + frames/evidence | Typed feature gates; semantic defects PQ-002/003 despite valid proofs |
| Question selection/frozen attempts | `src/questions.js`, assessment content, session/activeChallenge | Attempt questions authoritative on restore; fresh seeds only for new draws |
| Save shape/content proof validation | `src/save-schema.js` | Educational schema 9; no migration or silent repair |
| Durable educational writes | `src/storage.js` + RPG save fence | Web Locks, observed bytes, revision coordination; async settlement |
| World chapter/position/story/routines/lesson draft | `src/rpg/ui.ts`, chapter/routes/story/persistence services | World schema 1 separate from educational authority |
| DOM presentation, layouts, feedback, construction | Shared UI modules + RPG layout | Render outcomes; use shared transaction APIs |
| Audio | `src/audio.js` | One cancelable recording/speech service |

Factory APIs and explicit build ordering make the educational closure inspectable, but do not prove absence of circular dependencies, unused JavaScript bindings or excessive coupling. TypeScript has strict unused checks; plain JavaScript is primarily syntax checked. No complete dead-code or dynamic dependency analysis was completed. `ui.ts` coordinates many world, story, save and education concerns; this is a maintainability risk to test at these boundaries, not evidence requiring an architecture replacement.

Expansion is deliberately bounded today. Schema validation embeds day-1–14 limits/regexes; progression has seven-day XP floors/caps; planners stop at 14; public chapters register seven days. Extension to 30/60/90 days requires coordinated changes to these authorities and contract tests. This is an expansion constraint, not a current gameplay defect.

## Curriculum and vocabulary reconciliation

Runtime data independently extracted from the committed release matches **473 identities, 400 district + 73 universal, 665 recorded forms and 214 forms with composition.enabled**. District categories are 249 nouns, 98 verbs, 53 adjectives. The first exploratory counter used a nonexistent compositionEligible field and returned zero; this was corrected to the actual composition.enabled field in matrix.json. That zero is not a content finding.

Maximum-pace frozen planning yields **312 distinct district introductions** on Days 1–13 and none on Day 14. The remaining **88 district identities** split as follows:

| Dimension | Reserve |
|---|---|
| Grammatical category | 74 nouns; 13 verbs; 1 adjective |
| Teaching district | Market/business 74; Nature 13; Home/residential 1; School 0 |
| Primary semantic district (provenance) | Home 14; Nature 22; Market 23; School 29 |

Do not conflate teaching-district reserve with semantic provenance or assume 88 evenly usable extra days. Eligibility/form prerequisites further constrain capacity. Universal words, fixed phrases, inflections and reference-only forms are outside the district introduction quota.

Independent pace probe: all 300 combinations of one consecutive-day switch (switch before Days 2–13, each of five old and five new paces), generating 4,200 frozen plans, had no content gaps or repeated assigned identity. This covers low→high and high→low histories but not all 5^13 multi-switch histories, actual prior voluntary study, or every combination of partial frozen form/lesson plans. The existing school-first suite’s six-order/14-day/five-pace model was inspected; its current execution status is in the validation appendix. Do not infer it ran from the historical report.

Day 1 noun/adjective restriction, Day 2 action introduction, Day 5 plural gates, universal/reference separation, Day 14 no compulsory new material and frozen pace behavior are covered by existing model assertions and the independent plan/material samples. Full human review of all forms/grammar prerequisites remains outside this audit’s completed evidence.

The candidate archive’s active/inactive disposition is independently reconciled by joining all 360 candidate promotedLemmaId values against active lexical IDs (candidates.json): 300 active promotions, 59 previous exclusions plus retired Parent = 60 inactive. Candidate provenance must not be mistaken for active runtime content or upgraded approval. Native certification remains absent.

## Owner-approved PR42 changes

The current implementation report, scoped approval data and focused language regression source were examined. Tree wona; Bilal jheel; Brother wror; Flower gul; Wife merman; Purse همياني / humyani; separate Bag; separate Go/Weigh contextual recall; removed Parent; Mother/Father retained; approved کبان retained and rejected کبونه removed from playable forms are represented in the current source/release. The independent runtime inventory has no Parent identity; the Fish card’s exact form list and rejected-form proof handling are asserted by approved-sentences.test.mjs. Its current execution outcome must be read from validation-status.md.

Historical worksheets/dictionary evidence intentionally retain old forms and review baselines. Search hits there are not proof of active gameplay. Current generated card registration and save validation reconstruct exact content/proofs: affected old Parent/Fish/Purse snapshots are incompatible, preserved for export/reset rather than silently rewritten. This is the documented compatibility decision, not a newly recommended migration. A blanket assurance that every conceivable current-version saved attempt is retired-content free has not been independently established beyond these inventory/proof tests.

## Ambiguity and semantic review

`ambiguities.json` includes every repeated base spelling: Door/Gate; Open/Unpack; Table/Desk; Swim/Float; Go/Weigh; Watch/Check; He/she versus That/those; Curtain/Screen; Cook/Bake; Tidy/Correct; Box/Backpack. Repeated English targets are To sell, Lock, Tidy, Order and Correct (some span grammatical categories). These require item-level decisions; shared spelling alone does not imply the identities should merge.

Known Go/Weigh scenes are an implemented exception. The evaluator’s NFC/whitespace/punctuation handling preserves verb endings and explicitly maps مونږ/موږ and تاسو/تاسې. English trims/case-folds/trailing punctuation and handles only declared alternatives/atomic slash senses. Cross-category English labels also need context review; no new Pashto, synonym or native approval is supplied here.

The seeded model matrix uses seed 12345 across fourteen days × five paces × normal/School-only shortcut, preserving actual target cards/proofs and multiple-choice values in seeded-samples.json. Construction tasks have tile banks, not choiceOrder; this file does not claim to contain screenshots or every rendered instruction. A supplemental full-question-banks/seeded-samples.json records all 140 model draws with complete question metadata, every selection choice, each construction tile/dud and indexed order. It uses a fresh model history, so it supplements rather than overwrites the original reproduced examples. The semantic browser suite separately supplies actual rendered examples for two Day 7 routes; both passed. Native review is still required for collocations, person/register pragmatics, natural English/romanisation, question/reply felicity and all unapproved morphology.

## Day-by-day progression and character matrix

Expected educational teachers match teacherFor() in the current curriculum. Physical placements are conditional schedules; the full exported matrix.json includes all actors, schedules, flags and chapter requirements, not just their first placement.

| Day | Home teacher | Nature teacher | Market teacher | School teacher | Challenge/story |
|---|---|---|---|---|---|
| 1 | Muhammad Jan | Deena | Edris | Ms Hameed | Four-card tutorial → School; Jan hosts challenge/home grant |
| 2 | Muhammad Jan | Deena | Edris | Ms Hameed | School compulsory; Jan hosts challenge |
| 3 | Muhammad Jan | Deena | Edris | Ms Hameed | First-person day; Edris hosts |
| 4 | Muhammad Jan | Deena | Edris | Ms Hameed | Informal-you objective involving elder needs owner/register review; not automatically a programming defect |
| 5 | Muhammad Jan | Deena | Edris | Ms Hameed | Gathering after visits; Deena hosts; plurals begin |
| 6 | Deena | Deena | Muhammad Jan | Ms Hameed | Deena begins at Lake; invitation flag places sisters in Hills; early route must not require invitation |
| 7 | Muhammad Jan | Ms Hameed | Edris | Deena | Deena at School before its completion, later visiting Lake; Hameed at Lake until all lessons, then exam; 25/pass20 |
| 8–13 | Backend only | Backend only | Backend only | Backend only | 15/pass12; no registered public RPG chapters |
| 14 | Backend review | Backend review | Backend review | Backend review | 25/pass20; no compulsory new lemmas/forms |

Day 6 Home/Nature both being Deena and Day 7 Deena/Hameed swapping teaching sites are current intended curriculum assignments, not evidence of accidental replacement. Medina’s Day 6 physical schedule requires the invitation flag; her internal identity remains mina. Her name nevertheless appears in compulsory School vocabulary before the invitation (PQ-008). Stable saleha/mina IDs are not historical display-name bugs. Optional residents do not appear in required lesson/grade authority. Bilal’s authored-response fallback can supply the intended reply after School even when Fish has not been assigned at low paces; it grants no form mastery/XP. Such narrative vocabulary outside current study is an editorial exposure decision, distinct from assessed unlock leakage.

Guidance rendering matters: teacher interaction overlays dynamic School-first guidance, and after a pass replaces opening lines/messages with passed guidance. Therefore stale strings in content cannot all be classified as rendered defects. Each suspected Day 1 skip-all-visits or Day 7 School guidance string still needs an exact reachable rendering trace. This audit does not assert those untraced strings are live defects.

## Unmerged semantic branch

Comparison head: `7935e8bf76b2d1244281a567d52980f50cbdf17a`. Merge base with latest main: `052695cdf48c09d5195ca6ba82c5ffb84fe79ce2`. The merge base and current main have identical trees; main adds the PR42 merge commit. None of the semantic patch is already incorporated in main. All 18 changed paths are listed in `semantic-changed-files.txt`: runtime changes are confined to sentence admission/coordination, sentence distractors, and Bilal narrative data; the remainder is generated outputs, tests, audit tooling and reports. No unrelated feature or approval-file modification was identified in this diff.

The disposable merge-tree check exited 0, yielding tree `31326dba28b132d74d76487b1456d5e3e36890a2`; this does not merge a branch. The focused generated-dialogue model test passed independently. Both Day 7 browser cases passed independently: normal seed 2 at 20/day, 1280px; early seed 1 at 20/day, 375px. Each exercised 25 questions and frozen reload. Their earlier days are synthetic history, not a public seven-day playthrough. The branch's historic full-suite claim is not relabelled as a new full-suite result.

The independent 140-profile model comparison retained the 15/25 question lengths and found zero result-state contradictions among branch targets under seed 12345. Maximum observed pool reduction was 194; minimum resulting pool was 6. Day 7 pool range changed from 470–4054 to 462–3940; Day 14 from 2782–20145 to 2783–19951 (replacement coordination can add valid pairs as well as remove invalid ones). These aggregate ranges do not certify adequate diversity for every possible future draw. Cross-pool comparison uses separately built normal/shortcut histories and the same requested pace/assessment seed, not identical random plan/session histories.

The filters use explicit English semantic bases/result-state values and exact object-form IDs; coordination restricts subjects to first/second-person singular pronouns, then keeps at most 32 linked pairs. This is a bounded policy with positive/negative tests, not general semantic understanding. Human review should confirm the permitted write→read, open→close, buy→carry and shared-activity relationships. Sentence distractors stop borrowing lexical backup and placeholder labels when the target is a sentence; small sentence pools can therefore yield fewer than four choices. The two independently run Day 7 cases kept four. Broader minimum-choice behavior should be explicitly approved/tested.

The reconstruction path intentionally continues to recover historical proofs rather than applying fresh-admission filters to stored questions. Independently created main Day 3/7 paused saves were loaded on the branch; see `branch-restore.json` for the exact-result status. This is narrower than all historical lesson/assessment combinations and does not prove every retired-content save is compatible.

Four changed narrative Pashto drafts await owner review: Day 3 conclusion and Day 5 correct/redirection/conclusion. Their `userVerified:false` status remains appropriately scoped. The Day 1/5 English task cues clarify the intended response; Day 3 no longer says a fish already in water went back into water; Day 5 no longer assumes an optional Day 4 discussion. These are plausible editorial corrections, not new independent linguistic approvals.

**Recommendation B: merge after specified corrections/review.** Obtain explicit owner/native editorial decisions on the four drafts and task cues; assert minimum-choice/shortage behavior across the full matrix; retain exact historical-proof restore tests; review pool diversity beyond two Day 7 draws. Address PQ-001 independently: this branch does not resolve lexical homograph/translation grading. Do not merge as part of this audit.

## XP, levels and rewards

The code implements 10 XP once per practice identity, 5 XP once per day/kind/direction/question identity, 25 for a nonempty first lesson completion, 75 on each first Week 1 challenge pass, plus a floor top-up. Tutorial model input is four once-only 10-XP interactions plus a 25-XP completion. Expressions do not earn normal lexical/challenge XP. Due review can earn 7 once per identity/UTC day; immediate replay should not be interpreted as an unconditional new reward. Different eligible generated sentences, formats, prior mistakes, form histories and due-state outcomes affect cumulative totals.

The independent reward probe fixes assessment seed 12345 and maximum pace; it uses actual submission functions and model School/lesson study helpers, with an explicit 65-XP tutorial input. It does not simulate public clicks for all those routes. The baseline library plan seed is freshly created, so table rows are examples, not invariant acceptance totals. “Minimum” and “early” both study compulsory School and submit only the pass mark; “normal” studies four locations and submits the pass mark; “perfect” studies all four and answers every assessment item correctly; “revision” adds one full location replay per day after a minimum passing normal route. These are five precise model definitions, not an assertion that the product independently specifies five fixed final totals.

Expected invariant minimum cumulative floors after first passes: Day 1 200; Day 2 400; Day 3 600; Day 4 800; Day 5 1200; Day 6 1600; Day 7 1800. Displayed caps are 2/3/4/5/7/9/10, contingent on contiguous passed days. Day 7 graduation requires an actual pass and Level 10, changing Newcomer to New Resident. Week 2 banks XP without a new approved level schedule.

| Day | Expected floor | Minimum passing | Normal passing | Perfect | Early challenge | Repeated revision |
|---|---|---|---|---|---|---|
| 1 | 200 | 325 | 655 | 670 | 325 | 683 |
| 2 | 400 | 675 | 1353 | 1355 | 675 | 1381 |
| 3 | 600 | 999 | 2125 | 2100 | 999 | 2153 |
| 4 | 800 | 1353 | 2906 | 2875 | 1353 | 2927 |
| 5 | 1200 | 1687 | 3748 | 3690 | 1687 | 3748 |
| 6 | 1600 | 2054 | 4616 | 4545 | 2054 | 4609 |
| 7 | 1800 | 2428 | 5491 | 5410 | 2428 | 5477 |

Observed totals exceed the independent floors and displayed caps match the contiguous days. This does **not** establish a complete independent numeric oracle for every normal action sequence; exact expected route totals and long time-advanced revision histories remain unverified. Higher final XP in one imperfect route than one perfect route is not automatically reward duplication: random generated identities and differing SRS/practice histories can change later rewards. Full replay-farming adjudication needs matched frozen histories and a clock-controlled independent oracle. No confirmed campaign XP duplication/data-loss exploit is reported here.

## Storage and save integrity

Current educational schema 9 and separate world schema 1 are intentional. The runtime retains incompatible bytes until explicit reset, uses Web Locks plus observed-value/revision comparison, and preserves active assessment questions/locks. Educational and world persistence are separate transactions: position/story/draft work can lag education on interruption. This limitation is documented; this audit does not recommend a new migration or a silent repair layer.

PQ-005 independently reproduces a status inconsistency with a real queued save and simulated quota failure. The failure warning and Retry/Export controls appear; the stale success message survives. This is narrower than proving earned XP is lost in ordinary play. Existing current-save, retired-content, same-tab coalescing, competing-tab, interrupted-fence and browser restore tests are relevant evidence only when their current command outcomes are recorded as passed.

Unverified as independent exhaustive scenarios: every mid-tutorial/card/grammar/partial-sentence/feedback phase; every pair of simultaneous browser-tab actions; OS termination at every world/education commit boundary; all supported previous content revisions within schema 9; storage denial/quota in each physical browser; reload during every Library/dream/sleep transition. Do not confuse unsupported old schemas with a regression requiring migration.

## UI, accessibility and assets

Fresh Chromium runtime captures were made at 320, 375, 390, 430, 768, 1024, 1280 and 1920 CSS-pixel widths, with height 1000. Each includes initial, village and actual tutorial-card-one captures via public Quick Travel. `screens.json` records no initial-page horizontal overflow and no captured page errors. The 320px tutorial and 1280px village/Day 7 guidance were visually inspected; every other capture was retained but not individually visually signed off. No full-screen matrix of Library/profile/grammar/construction/feedback/results/recovery/dreams in both orientations has been completed by the independent sweep. Existing browser suites cover many such surfaces; consult their exact current results separately.

All 164 tracked PNG/WebP assets were mechanically decoded/verified with Pillow and have dimensions and SHA-256 in file-manifest.json; no decode errors. This includes historical screenshot evidence and source art, which are not all runtime assets. Decode success does not prove portrait/character correctness or appropriateness. The production portrait manifest and browser portrait suite provide additional reference/pixel checks; their pass cannot replace individual art judgement.

Pashto dialogue sets lang=ps/dir=rtl; romanisation is explicitly LTR. Shared indexed construction/feedback avoids separate scoring stores. Keyboard/focus/touch/overflow assertions in existing suites remain important, but no screen-reader, contrast, complete focus-order or physical touch-target certification is claimed. Desktop emulation does not establish mobile performance or Safari behavior. Narrow landscape and software-keyboard layouts remain explicit gaps.

## Audio and pronunciation

There are no committed native-reviewed MP3 recording assets. `audio.js` first uses an ID from the bundled recording set; otherwise it waits up to 700ms for an identified Pashto voice, preferring ps-AF/neural voices. It then requests explicit ps-AF synthesis even if no Pashto voice was identified, with a warning and no explicit unrelated voice selection. In that case the platform may fail, produce no sound or use an unsuitable fallback. It cannot promise authentic/intelligible Pashto. With no speech API and no recording, it displays the MP3-pack-needed message. Playback success text is based on actual recording onplay or speech onstart; initial status says playback has not started.

Repeated activation increments a request identity and cancels old audio/synthesis; delayed voice discovery removes its event listener/timer on completion. Navigation calls the shared stop service. Mocked voice tests cover delayed lists, selection, fallback and stale requests but do not measure pronunciation. The known 700ms window can miss a voice arriving later until a further user activation; test this on actual devices rather than fabricating a diagnosis.

Physical-device checklist (all currently unverified):

| Platform | Required real-device checks |
|---|---|
| iPhone / Safari | iOS/model/browser version; voice installation and ps-AF availability; first tap/user activation; delayed voices; silent mode; Bluetooth; screen lock/background; repeated playback; navigation cancellation; portrait/landscape and software keyboard |
| Android / Chrome | Android/model/TTS engine and downloaded language; offline voice behavior; first tap; fallback/error messaging; background and audio focus; repeat/cancel; headphone routing |
| Windows / Edge and Chrome | Installed voice name/lang/service; ps-AF detection; delayed voices; unsupported voice/fallback; offline behavior; native reviewer intelligibility |
| macOS / Safari and Chrome | Installed downloaded voice availability; voice changes after opening page; speech start/error/cancel; offline/local-file versus HTTP; native reviewer judgement |

For each record exact phrase ID, Pashto text, audible output, voice/lang, timings and reviewer decision. Neither browser emulation nor romanisation corrections substitute for this checklist.

## Performance evidence and limitations

`rpg-performance.json` records 20 samples per profile, cold isolated-page reloads, house transfers, frame intervals, forced-GC heap and actor counts. Environment/browser: Debian 13, Chromium 154.0.8037.57, Playwright 1.62.1. These measurements ran while other audit/model/browser work shared the host; scheduling contention is a material confounder. They are diagnostic observations, not a clean before/after performance regression comparison or physical phone measurement.

| Measurement | Desktop median / p95 | 375px with 4× CPU throttle |
|---|---|---|
| Initial navigation load | 1904 / 2764 ms | 3047 / 9466 ms; emulation only |
| Phaser ready | 2025 / 2996 ms | 3297 / 10098 ms |
| House entry | 132 / 172 ms | 404 / 631 ms |
| House exit | 135 / 159 ms | 493 / 638 ms |

Desktop village/house frame observations were approximately 60 FPS; they are requestAnimationFrame intervals, not GPU/mobile render benchmarks. Actor-object count stayed 17→17 in both profiles. Desktop forced-GC JS heap rose about 1.12 MB over 20 trips; samples at cycles 10/20 were 11.22/11.41 MB. Throttled samples were 11.13/11.32 MB. This bounded run does not establish a memory leak or prove no leak. No retained-object dominator analysis or hours-long revision soak was completed.

**Discard the benchmark’s challenge timing and zero Day 1 sentence pool as invalid evidence (PQ-006).** Its Day 7/14 generation pools also omit current-day activation because School is not completed. Independent Node/VM assessment timing completes School through actual model helpers and asserts 15/25 questions before recording 20 samples: Day 1 median/p95 96/160 ms, Day 7 691/943 ms, Day 14 910/1190 ms. Corresponding progress JSON sizes were about 22.6/246.5/533.7 kB. These are synthetic Node measurements under contention, not browser input-latency or save-duration results. They identify meaningful work to measure in a corrected browser benchmark.

World-save metadata size, fence no-op timing and initial profile storage are in the raw benchmark. Library filtering, actual persisted write durations under quota pressure, long revision, fully studied Day 14 memory, cold OS-cache loading and a hardware-mobile session remain unmeasured independently. The existing bounded caches and compaction code should be preserved pending stronger profiling evidence.

## Documentation and test quality

README, AGENTS, current mechanics/curriculum/language instructions, owner implementation evidence and selected earlier architecture/audit reports were inspected. Their precedence is current specs plus source for implemented behavior; old review worksheets, morphology research, performance reports and screenshots keep their original baselines. The current README correctly states 400 district and 73 universal lemmas. The linked “254-noun audit” is historical research, not an assertion that current district nouns total 254. No discrepancy is filed merely for a historical count.

A repository Markdown relative-target scan found zero missing targets. This was not a complete GitHub-anchor/escaped-link parser or external-link check; document anchors remain unverified. Build interfaces and current save/pass-mark/boundary specifications agree in the inspected passages. Documentation must retain the distinction between a seven-day public RPG and fourteen-day backend, and between owner base approval and native certification.

Existing tests provide substantial mechanical coverage: strict TS, schemas, form/grammar permissions, compiler proof reconstruction, frozen state, public controls and broad model matrices. Their volume is not a language/semantic quality metric. The runtime fixture explicitly unlocks grammar through the current day and fabricates tutorial completion; it cannot independently prove every public prerequisite. Many expected answers come from the same content/proof engine being evaluated. Independent fixtures are still required for semantic coherence, homograph context and reward amounts. The reproduced assessed contradictions survive mechanical validity checks; this is direct evidence of the limitation.

Some retained RPG tests deliberately use historical Day 1 data; production Week 1 coverage comes from separately registered suites. This is an intentional fixture distinction, not dead production gameplay. Browser helpers that inspect saved questions are read-only answer oracles, whereas educational hooks mutate synthetic fixture state; do not describe both as independent human play. The benchmark’s empty-array success demonstrates why tools need assertions about the intended measured behavior.

## Coverage gaps and implementation roadmap

Remaining gaps are material: category-8 files lack complete individual review; not every source/tool/test line was independently inspected; no full manual fourteen-day language review; not every requested storage phase or viewport/screen/orientation was independently replayed; no complete exact expected-reward oracle; no all-history multi-switch proof; no complete dead-code/circular-dependency or transitive licence/vulnerability audit; no screen-reader/hardware-audio/mobile evidence; no long revision memory soak. Current test outcomes cannot close these gaps automatically. The successful fourteen-day browser matrix observed 6,162 generated sentence surfaces across 350 visits and 140 assessments; those are current observations, not a claim of native semantic validity.

Recommended work, only after owner review of this audit:

1. Resolve PQ-001 item-level contexts/accepted alternatives and add independent grading fixtures. Preserve lexical IDs and approvals.
2. Review the semantic branch’s drafts and admission policy; add full choice-count/shortage and snapshot compatibility validation, then separately approve any merge. Resolve PQ-002/003 and the optional-story defect PQ-007 without adding compulsory dialogue.
3. Correct terminal guidance and persistence-status consistency (PQ-004/005), then validate public sleep/graduation and delayed-write failures.
4. Correct benchmark prerequisites/assertions (PQ-006); rerun isolated repeated browser samples, Library/save timing and long-session profiling.
5. Complete the explicit category-8/source, all-screen/orientation, exact reward-oracle, multi-switch-with-study and physical-device/language-review gaps before claiming a comprehensive audit or readiness certification.

Systems to keep unchanged absent separately established evidence: four district identities; fourteen-day educational sequence and seven-day public boundary; School-first access; 15/12 and 25/20 thresholds; once-only XP identities, existing floor/cap rules and New Resident milestone; single form/SRS authority; scoped owner approvals and inactive candidate boundaries; saleha/mina stable IDs and sister/teacher relationships; shared evaluator/construction/feedback/audio services; frozen assessments and compiler-proof recovery; educational schema 9/world schema 1; preserve-incompatible-bytes plus explicit reset; Web Locks/revision coordination; zero-campaign-impact Library/dream review; Phaser navigation/scene lifecycle; existing architecture and current offline build authority.

**Owner decision:** requires corrections before internal playtesting of educational correctness. Controlled engineering reproduction can continue with known-issue annotations, but this report is not exhaustive release certification. No remediation is authorized or begun by this deliverable.

## Evidence navigation

[Current validation outcomes](validation-status.md) · [All 520 file dispositions](tracked-file-inventory.csv) · [Machine-readable findings](findings.json) · [Baseline metadata](baseline.json) · [Vocabulary reconciliation](vocabulary.json) · [Full actor and progression matrix](matrix.json) · [Semantic comparison](semantic-comparison.json) · [Browser results](browsers/results.json) · [Evidence guide](EVIDENCE.md).
