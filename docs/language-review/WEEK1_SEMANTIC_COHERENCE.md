# Week 1 semantic coherence review

This branch starts from PR #42 at `052695cdf48c09d5195ca6ba82c5ffb84fe79ce2`. Day 1 and Day 5 now show an English task cue above Bilal’s speech. Day 1 explicitly asks the learner to choose the Pashto for “The water is cold,” preserving the licensed reply. Day 5 asks the learner to address Bilal and the villagers as a group, matching the existing polite/plural reply. The Day 5 spoken acknowledgment, redirection and conclusion work independently of the optional Day 4 exchange.

## Optional Pashto dialogue

| Scene | Pashto | Transliteration | Intended English |
| --- | --- | --- | --- |
| Day 3 conclusion | کب لرې لاړ. | kab lare laaṛ. | The fish went away. |
| Day 5 correct response | هو، موږ کب وینو. | ho, moong kab weeno. | Yes, we see a fish. |
| Day 5 redirection | په اوبو کې یو کب دی. | pu obo ke yaw kab dey. | There is a fish in the water. |
| Day 5 conclusion | کب اوس هم په اوبو کې دی. | kab os ham pu obo ke dey. | The fish is still in the water. |

The [PR #43 editorial review](CURRENT_REVIEW.md) retains these narrative drafts for optional play. The Day 3 ending uses “went away” so the event follows directly from the fish already being in the water. Day 5 does not refer to an earlier discussion. The changed lines carry `userVerified: false`.

## Generated questions and attempts

New joined clauses share the exact object form and describe a shared activity with different participants or an explicitly linked action sequence. For example, writing and then reading the same object is eligible. Two unrelated grammatical clauses have no admission path. The planner can use other eligible sentences and keeps its existing vocabulary and phrase shortage handling.

The generator excludes a literal opening action on an object described as open a closing action on an object described as closed, and a cleaning action on an object described as clean. Closing an open door still works. These checks use the licensed verb sense and the object adjective. Sentence choices draw from the filtered sentence pool and retain the existing accepted-answer exclusion. The semantic policy models these relationships and states explicitly. It provides a bounded editorial check for new combinations.

Schema 9, compiler proof reconstruction and scoring are unchanged. Two locked Day 7 baseline attempts containing the old joined clauses and conflicting choices loaded with their exact questions, options, score and storage bytes. Those cards remain recoverable as historical proof without entering the fresh question pool.

## Seeded Day 7 browser evidence

For each draw, a model-built prior history gets the game to the start of Day 7. The normal run studies School, Home, Lake and Market through the public RPG, then accepts the examination invitation. The early run studies School, then chooses the public early challenge. The paces remain at 20 and the seed is fixed only in the test harness. Each case uses the same baseline history before and after.

| Draw | Before | After |
| --- | --- | --- |
| Normal, seed 2 | Question 19 asked “Which Pashto expression means this?” for “You carry a book, and I have shops.” The incorrect option **هغه خلاص دوکان خلاصوي.** / `hagha khlaas dukaan khlaasawi.` meant “He/she opens the open shop.” | Question 18 asked “What does this sentence mean?” for **ته کتابونه لولې او زه کتابونه لولم.** / `ta kitaaboona lole aw za kitaaboona lolum.` The target was “You read books, and I read books.” |
| Early, seed 1 | Question 10 asked “Which Pashto expression means this?” for “Edris has fields.” The incorrect option **ته خلاصه دروازه خلاصوې.** / `ta khlaasa darwaaza khlaasawe.` meant “You open the open door.” | Question 10 kept the same prompt and target. Its choices meant “Edris has fields,” “Edris opens a new book,” “Medina has big houses” and “Muhammad Jan has a small house.” Question 19 linked buying and carrying a pen. |

Each route had 25 questions before and after, and every sentence selection displayed four choices. Generated targets changed from 16 to 15 on the normal route and from 15 to 18 on the early route. The four target sentence families stayed the same in both draws, including the Day 7 focus families `present_transitive`, `present_compound_transitive` and `coordinated_present`. The captured samples record actual prompt text, all options in display order, exact Pashto, transliteration, English, proof bindings and release hashes. [Rendered samples](WEEK1_SEMANTIC_SAMPLES.json)

- `npm ci`, typecheck, offline build and consistency check passed. The capacity audit and current generation digests were refreshed using the repository tools.
- `node tests/generated-dialogue.test.mjs` passed, including the exact disconnected pen/book example, the historic “You open open doors” proof, its fresh distractor exclusion and the positive “He/she closes the open door” case.
- `node tests/typing-bilal-browser.test.mjs` passed at 1280 and 390 pixels. The test played the earlier optional conversation, obtained its completion flag and checked Day 5 with and without it.
- `node tests/week1-semantics-browser.test.mjs` passed the matched 20-word profiles at 1280 and 375 pixels. Both scored 25/25 and resumed a locked question after reload.
- `python3 tools/verify.py` passed all 243 checks, including the full Week 1 RPG playthrough and the fourteen-day browser matrix across ten profiles. The refreshed audit verified 6,281 rendered generated sentence surfaces. [Instructional delivery report](../grammar/INSTRUCTIONAL_DELIVERY_REPORT.md)
- Physical-device pronunciation and independent language review remain pending.
