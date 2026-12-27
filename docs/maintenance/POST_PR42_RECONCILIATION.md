# Post-PR42 findings in draft PR #43

[Original audit at 6d77aa0](https://github.com/Anton0095/pashto-quest/blob/6d77aa02bbf76c51720feb211b5787ebd9e0698e/docs/maintenance/post-pr42-audit/REPORT.md) evaluated the merged PR #42 baseline. This follow-up records which changes came from the existing draft and which came from the audit.

| Finding | Disposition | Player impact and verification |
|---|---|---|
| PQ-001 | Added in follow-up | Context distinguishes shared spellings and English labels such as the noun and verb “lock”. Both recorded Pashto answers for “To sell” count in English-to-Pashto word recall only. Separate lexical IDs and construction grading remain intact. The recall test covers 11 spelling pairs and five English pairs on both card types. |
| PQ-002 | Existing draft | Sentence filters exclude conflicting actions. Review the remaining task cues for naturalness. |
| PQ-003 | Existing draft | Joined clauses must pass additional checks for a meaningful connection. Automated checks cannot establish that every pairing sounds natural. |
| PQ-004 | Existing draft | Day 7 guidance reflects completion and review instead of sending the player to sleep for another playable day. |
| PQ-005 | Added in follow-up | The result screen waits for storage confirmation. A browser test holds the write lock and checks both successful release and quota failure with retry guidance. |
| PQ-006 | Added in follow-up | Generation runs after School in a separate educational browser. Reject empty pools, missing question IDs and wrong assessment sizes. Retire pre-activation timings as described in the test README. |
| PQ-007 | Existing draft | Bilal’s Day 5 exchange accommodates players who skipped the earlier conversation. Dialogue remains optional. |
| PQ-008 | Provisional editorial decision | School can introduce Medina’s name before the invitation. The Hills encounter remains the first physical meeting. Keep the schedule and internal ID unchanged unless the name itself should be a surprise. |

## Evidence and remaining decisions

The [delivery report](../grammar/INSTRUCTIONAL_DELIVERY_REPORT.md) covers 6,135 observed generated sentence surfaces in 350 visits and 140 assessments. The educational harness covers Days 1–14 at five paces on normal and School-only routes. The public RPG covers Days 1–7.

A separate model run with seed 12345 covered 140 assessments. All 1,542 selection questions offered four unique choices with one accepted answer. This run did not exercise a shortage of choices. The corrected browser benchmark produced 15, 25 and 25 questions on Days 1, 7 and 14 respectively on desktop and simulated mobile. These checks establish sample validity only.

Before promotion, review the [four Bilal drafts](../language-review/WEEK1_SEMANTIC_COHERENCE.md), the recall cues, early Fish exposure and Medina’s introduction. Keep native-language approval separate from automated results. Run the full verifier on a clean checkout and check physical devices. Longer profiling, broader seed coverage and historical save permutations remain open.
