import assert from "node:assert/strict";
import { runtime, reset, study } from "./runtime-fixture.mjs";
const t = runtime();
reset(t);
for (let d = 1; d <= 13; d++) {
  t.state.day = d;
  for (const p of t.content.zoneKeys) study(t, d, p);
  t.progression.completeChallengeOnce(t.state.progress, d, d === 7 ? 25 : 15);
}
const pool = t.learning.availableSentences(13),
  pairs = t.S.dialogues(pool, t.content.LIBRARY_DATA, 12);
const families = new Set(),
  equal = (a, b, slot) =>
    assert.equal(
      a.generated.slots[slot].formId,
      b.generated.slots[slot].formId,
    );
for (const pair of pairs) {
  const { prompt: q, answer: a } = pair;
  assert.equal(a.generated.origin, "productive_engine");
  if (!q) {
    assert.equal(pair.family, "guided_scene");
    assert(pair.scene.includes(a.en));
    continue;
  }
  families.add(pair.family);
  assert.equal(q.generated.origin, "productive_engine");
  assert.equal(pair.scene, "Scene: " + a.en);
  if (pair.family === "what_object_question") {
    equal(q, a, "subject");
    equal(q, a, "verb");
    assert(
      q.generated.subjects.every((s) => s.person === 3),
      "Question/response must not silently switch first-person referents",
    );
  } else if (pair.family === "who_subject_question") {
    equal(q, a, "noun");
    equal(q, a, "verb");
    const r = a.generated.slots.subject;
    assert.equal(t.content.libraryEntries[r.lemmaId].partOfSpeech, "noun");
  } else {
    equal(q, a, "noun");
    if (pair.family === "which_question") equal(q, a, "adjective");
    if (pair.family === "whose_question") equal(q, a, "demonstrative");
    if (pair.family === "how_many_question") equal(q, a, "location");
  }
  for (const card of [q, a])
    for (const r of Object.values(card.generated.slots))
      assert(
        t.state.progress.library.acquired[r.lemmaId].availableFormIds.includes(
          r.formId,
        ),
      );
}
assert.deepEqual(
  [...families].sort(),
  [
    "where_question",
    "which_question",
    "whose_question",
    "how_many_question",
    "what_object_question",
    "who_subject_question",
  ].sort(),
);
const composites = pool.filter(
  (c) => c.generated.family === "coordinated_present",
);
assert(composites.length > 1);
for (const c of composites) {
  assert.equal(c.generated.slots.left_noun.formId, c.generated.slots.right_noun.formId);
  assert(c.generated.subjects.some((s) => s.person === 1 || s.person === 2));
  assert(c.ps.includes(" او "));
  assert(c.en.includes(", and "));
  const restored = t.S.restoreCard(
    t.content.LIBRARY_DATA,
    t.content.LIBRARY_DATA.sentenceFrames,
    c,
  );
  assert.equal(restored.ps, c.ps);
}
const data = t.content.LIBRARY_DATA, frames = data.sentenceFrames;
const buyPen = "generated:sov:lemma:universal:pronouns-0:citation|lemma:v-buy:present:0|lemma:n-pen:form:0";
const seeBook = "generated:sov:lemma:universal:pronouns-1:citation|lemma:v-see:present:1|lemma:n-book:form:0";
const oldPair = t.S.restoreId(data, frames, "generated:coordinate-present:" + buyPen + "&" + seeBook);
assert.equal(oldPair.ps, "زه قلم اخلم او ته کتاب وینې.");
assert(!pool.some(card => card.id === oldPair.id), "Separate valid actions on different objects do not make a new joined question");
assert.deepEqual(t.S.restoreCard(data, frames, oldPair), oldPair, "Previously frozen joins retain the exact proof");

const openDoors = t.S.restoreId(data, frames,
  "generated:attributive-sov:lemma:universal:pronouns-1:citation|lemma:v-open:present:1|lemma:n-door:variant:1|lemma:a-open-state:licensed:2");
assert.equal(openDoors.en, "You open open doors.");
assert(!pool.some(card => card.id === openDoors.id));
const closeDoor = pool.find(card => card.en === "He/she closes the open door.");
assert(closeDoor, "Closing an open door still admits its adjective");
const candidates = [openDoors, oldPair, closeDoor];
const selected = t.S.select(t.state.progress, {...data, generatedCatalog:candidates}, frames, 13, 3, 1);
assert.deepEqual(Array.from(selected, card => card.id), [closeDoor.id]);
t.content.registerGenerated(openDoors);
for (let draw = 0; draw < 50; draw++)
  assert(!t.questions.distractors(closeDoor).includes(openDoors.en), "A restored option never rejoins the fresh distractor pool");
console.log(
  "PASS generated dialogue: six Pashto question/reply families with matching referents, predicates, objects, owners/count/location; no first-person role flip; early guided scenes; licensed whole-clause coordination and AST replay",
);
