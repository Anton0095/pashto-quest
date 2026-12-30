import { writeFileSync } from "node:fs";
import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import assert from "node:assert/strict";
const code = (
  await build({
    stdin: {
      contents:
        "export * from './orders';export * from './school';export * from './course';export * from './save';export * from './physics';export * from './quest'",
      resolveDir: process.cwd(),
    },
    write: false,
    plugins: [plugin],
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const {
  orders,
  Ground,
  store,
  initial,
  quest,
  school,
  book,
  fresh,
  welcome,
  course,
  stage,
  stops,
  validEducation,
  validCourse,
} = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => memory.set(k, v),
};
const db = store(new Ground());
let p = initial(),
  track = course(p);
p.education.library.requestedDailyTarget = Number(process.env.PACE || 24);
const s = school(p.education),
  r = quest(p.quest, s);
assert(!track.available("school"));
s.begin();
for (const id of [book, fresh, welcome]) {
  s.ack(id);
  s.answer(id, s.card(id).en);
}
r.pickup("The book is new.");
r.deliver();
r.invite();
if (process.argv.includes("fixture")) {
  writeFileSync("/tmp/circle.json", JSON.stringify(p));
  process.exit(0);
}
const skip = process.argv.includes("skip");
p.options.type = skip;
const checkpoint = () => {
  try {
    db.save(p);
  } catch (e) {
    console.error(
      "validation",
      validEducation(p.education),
      validCourse(p),
      p.visit,
      p.education.activeChallenge?.index,
    );
    throw e;
  }
  peak = Math.max(
    peak,
    Array.from(memory.values()).reduce((a, s) => a + s.length, 0),
  );
  p = db.load();
  track = course(p);
};
let submitted = 0,
  peak = 0;
for (let day = 1; day <= 14; day++) {
  assert.equal(stage(p), day);
  assert(!track.available("challenge"));
  assert.throws(() => track.start("nature"));
  for (const place of skip ? ["school"] : stops.slice(0, 4)) {
    track.start(place);
    assert(!track.available("challenge"));
    checkpoint();
    let size = 0;
    while (p.visit?.phase === "study") {
      const c = track.study();
      if (size === 0) checkpoint();
      track.acknowledge();
      size++;
      assert(size < 200, c.id);
    }
    checkpoint();
    for (let i = 0; i < size; i++) {
      const q = track.question(),
        c = track.card(q.id);
      if (!i) {
        assert(!track.submit("wrong").correct);
        assert.equal(track.position()[0], 1);
      }
      if (q.answerFormat === "build") assert(track.tiles(q).length);
      if (q.answerFormat === "select")
        assert(q.choiceOrder.includes(c.en), JSON.stringify([q, c.en]));
      assert(track.submit(q.kind === "construct" ? c.ps : c.en).correct);
    }
    assert(!p.visit);
    assert(!track.available(place));
    checkpoint();
  }
  for (let attempt = day === 1 ? 0 : 1; attempt <= 1; attempt++) {
    track.start("challenge");
    const snap = JSON.stringify(p.education.activeChallenge.questions);
    checkpoint();
    assert.equal(JSON.stringify(p.education.activeChallenge.questions), snap);
    assert.throws(() => track.start("challenge"));
    let j = 0;
    while (track.current()) {
      const q = track.question(),
        c = track.card(q.id);
      if (q.answerFormat === "build") assert(track.tiles(q).length);
      const answer = q.direction === "ps-en" ? c.en : c.ps;
      if (q.answerFormat === "select")
        assert(q.choiceOrder.includes(answer), JSON.stringify([q, answer]));
      const result = track.submit(attempt ? answer : "wrong");
      assert.equal(result.correct, Boolean(attempt));
      submitted++;
      if (++j === 3) checkpoint();
    }
    checkpoint();
    if (!attempt) assert.equal(stage(p), day);
  }
  if (day === 1) {
    writeFileSync(
      "/tmp/market-" + (skip ? "skip" : "normal") + ".json",
      JSON.stringify(p),
    );
    const task = orders(p);
    assert(task.begin());
    assert(!task.deliver());
    assert(!task.take(p.errand.order[1]));
    assert(task.take(p.errand.order[0]));
    assert(task.take(p.errand.order[1]));
    assert(task.deliver());
    assert(!task.deliver() && !task.begin());
    checkpoint();
    if (process.argv.includes("market")) {
      console.log("PASS market");
      process.exit(0);
    }
  }
  console.log(day, submitted, JSON.stringify(p).length, p.education.xp);
}
assert.equal(stage(p), 15);
console.log("Max storage characters (current plus recovery)", peak);
assert(peak < 2400000);
console.log("PASS", skip ? "skip" : "normal");
