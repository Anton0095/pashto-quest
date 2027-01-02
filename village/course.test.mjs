import { writeFileSync } from "node:fs";
import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import assert from "node:assert/strict";
const code = (
  await build({
    stdin: {
      contents:
        "export * from './story-class';export * from './lake-page';export * from './story';export * from './garden';export * from './reading';export * from './trail';export * from './field';export * from './post';export * from './mural';export * from './friendship';export * from './placards';export * from './circle';export * from './orders';export * from './school';export * from './course';export * from './save';export * from './physics';export * from './quest'",
      resolveDir: process.cwd(),
    },
    write: false,
    plugins: [plugin],
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const {
  deliveryStop,
  handOver,
  trackedWorker,
  nextWork,
  morning,
  storySession,
  canShare,
  classStop,
  houseLabel,
  doorLabel,
  tend,
  remaining,
  readingList,
  workbook,
  journal: lakeJournal,
  unlock: unlockTrail,
  markers,
  labels,
  observe,
  mail,
  project,
  lanternTask,
  placards,
  atZamir,
  studied,
  goods,
  counterX,
  circle,
  circleStop,
  hostingTime,
  shelf,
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
assert.throws(() => db.validate({ ...p, kite: "paper" }));
assert.throws(() => db.validate({ ...p, notes: ["duck"] }));
assert(!track.available("school"));
assert(!unlockTrail({ ...p, x: -14, z: 15 }, 0, "Tree"));
assert.throws(() => db.validate({ ...p, trail: ["tree"] }));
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
const travel = process.argv.includes("travel");
let travelChecks = 0;
const checkpoint = () => {
  const expected = travel ? JSON.stringify(p.education) : undefined;
  try {
    if (travel) db.saveTravel(p);
    else db.save(p);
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
  if (travel) {
    if (JSON.stringify(p.education) !== expected)
      throw Error("Stale learning record at checkpoint " + travelChecks);
    travelChecks++;
  }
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
    if (day === 2 && place === "school" && process.argv.includes("later")) {
      writeFileSync("/tmp/later.json", JSON.stringify(p));
      console.log("PASS Stage 2 school fixture");
      process.exit(0);
    }
  }
  for (let attempt = day === 1 ? 0 : 1; attempt <= 1; attempt++) {
    track.start("challenge");
    const snap = JSON.stringify(p.education.activeChallenge.questions);
    checkpoint();
    assert.equal(JSON.stringify(p.education.activeChallenge.questions), snap);
    assert.throws(() => track.start("challenge"));
    if (process.argv.includes("weekly") && day % 7 === 0) {
      const answers = p.education.activeChallenge.questions.map((q) => {
        const card = track.card(q.id);
        return q.direction === "ps-en" ? card.en : card.ps;
      });
      writeFileSync(
        "/tmp/week-" + day + ".json",
        JSON.stringify({ state: p, answers }),
      );
    }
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
    {
      const story = structuredClone(p);
      Object.assign(story, { x: -5.3, z: 4.5, minutes: 720 });
      const before = JSON.stringify(story.education);
      assert.equal(trackedWorker(story), undefined);
      for (const trackStory of [null, false, 1, "Laila", {}])
        assert.throws(() => db.validate({ ...story, trackStory }));
      assert.throws(() => db.validate({ ...initial(), trackStory: true }));
      assert.equal(nextWork(1100, 0).at, 1890);
      assert.equal(nextWork(1441, 1).at, 1910);
      assert.equal(nextWork(1439, 1).at, 1910);
      story.trackStory = true;
      assert.equal(trackedWorker(db.decode(JSON.stringify(story))), 0);
      const apple = "lemma:n-apple",
        bookLabel = "lemma:n-book",
        flower = "lemma:expansion:noun:flower";
      for (const invalid of [null, false, "done", ["apple"], {}, 3])
        assert.throws(() => db.validate({ ...story, story: invalid }));
      assert.throws(() => db.validate({ ...initial(), story: "friends" }));
      for (const patch of [
        { minutes: 1140 },
        { x: 8 },
        { riding: true },
        { errand: { cycling: true } },
        { education: { activeChallenge: true } },
        { visit: true },
        { quest: { invited: false } },
      ])
        assert(!handOver({ ...story, ...patch }, "Laila", apple));
      assert(!handOver(story, "Farid", apple));
      assert(!handOver(story, "Laila", flower));
      assert(handOver(story, "Laila", apple));
      assert.equal(db.decode(JSON.stringify(story)).story, "apple");
      assert.equal(trackedWorker(story), 1);
      assert(!handOver(story, "Laila", apple));
      Object.assign(story, { minutes: 1200, x: -3.85 });
      assert(!handOver(story, "Farid", bookLabel));
      story.minutes = 2160;
      assert(handOver(story, "Farid", bookLabel));
      assert.equal(db.decode(JSON.stringify(story)).story, "book");
      assert.equal(trackedWorker(story), 0);
      story.x = -5.3;
      assert(handOver(story, "Laila", flower));
      for (const choice of [apple, bookLabel, flower])
        assert(!handOver(story, "Laila", choice));
      assert.equal(db.decode(JSON.stringify(story)).story, "friends");
      assert(!("trackStory" in story));
      assert.throws(() => db.validate({ ...story, trackStory: true }));
      console.log(
        "PASS track validation, handoff targets, midnight waits and automatic removal",
      );
      assert.equal(JSON.stringify(story.education), before);
      console.log(
        "PASS story handoffs, missed shifts, retries, gates, validation, replay and education isolation",
      );
    }
    const plot = structuredClone(p);
    Object.assign(plot, { x: 16.5, z: 12 });
    db.validate(plot);
    for (const garden of [
      { stage: 0 },
      { stage: 2, watered: 0 },
      { stage: 3 },
      { stage: 3, watered: p.minutes + 1 },
      { stage: 4, watered: p.minutes },
      null,
      [],
    ])
      assert.throws(() => db.validate({ ...plot, garden }));
    for (const patch of [
      { riding: true },
      { errand: { cycling: true } },
      { visit: true },
      { education: { activeChallenge: true } },
      { quest: { invited: false } },
      { x: 18.5 },
      { z: 16 },
    ])
      assert(!tend({ ...plot, ...patch }, 0, "soil"));
    assert(!tend(plot, 0, "seed"));
    assert(!tend(plot, 1, "seed"));
    for (const [step, word] of ["soil", "seed", "water", "flower"].entries()) {
      plot.x = [16.5, 18.5, 20.5, 18.5][step];
      if (step === 3) {
        plot.minutes += 179;
        assert.equal(remaining(plot), 1);
        assert(!tend(plot, step, word));
        plot.minutes++;
      }
      assert(tend(plot, step, word));
      db.validate(plot);
      assert(!tend(plot, step, word));
    }
    assert.deepEqual(plot.education, p.education);
    console.log(
      "PASS nursery gates, invalid saves, growth boundary and one bouquet",
    );
    const ridge = structuredClone(p);
    db.validate(ridge);
    for (const trail of [[], ["sky", "sky"], ["cloud"], "tree", null])
      assert.throws(() => db.validate({ ...ridge, trail }));
    assert.deepEqual(
      markers.map((m) => m.word.en),
      ["Tree", "Mountain", "Sky"],
    );
    for (const i of [2, 0, 1]) {
      const { x, z, word } = markers[i];
      Object.assign(ridge, { x, z: z + 1.3 });
      for (const change of [
        { visit: {} },
        { x: 1 },
        { education: { ...p.education, activeChallenge: {} } },
      ])
        assert(!unlockTrail({ ...ridge, ...change }, i, word.en));
      assert(!unlockTrail(ridge, i, "Cloud"));
      assert(unlockTrail(ridge, i, word.en));
      assert(!unlockTrail(ridge, i, word.en));
      db.validate(ridge);
    }
    assert.deepEqual(ridge.education, p.education);
    console.log(
      "PASS trail access, order, retries, duplicate prevention, validation and education isolation",
    );
    const lake = structuredClone(p);
    Object.assign(lake, { x: 18.1, z: 1 });
    assert.deepEqual(
      labels.map((c) => c.en),
      ["Flower", "Duck", "Fish"],
    );
    for (const change of [
      { x: 0 },
      { z: 9 },
      { riding: true },
      { visit: {} },
      { errand: { cycling: true } },
    ])
      assert(!observe({ ...lake, ...change }, 0, labels[0].id));
    for (const notes of [[], null, "fish", ["duck", "duck"], ["goose"]])
      assert.throws(() => db.validate({ ...lake, notes }));
    for (const [i, c] of labels.entries()) {
      assert(!observe(lake, i, labels[(i + 1) % 3].id));
      assert(observe(lake, i, c.id));
      assert(!observe(lake, i, c.id));
      db.validate(lake);
    }
    assert.deepEqual(lake.education, p.education);
    console.log(
      "PASS lake gates, approved labels, wrong answers, duplicates and learning isolation",
    );
    // Simulate the focus ring while testing the camera without a renderer.
    const steady = { ...lake, steady: true };
    const scope = lakeJournal(
      steady,
      () => {},
      () => "",
    );
    const originalDocument = globalThis.document;
    globalThis.document = { body: { classList: { toggle() {} } } };
    try {
      scope.update(0.08, 1);
      const held = { ...scope.view };
      for (let frame = 0; frame < 100; frame++) {
        steady.minutes += 0.1;
        scope.update(0.08, 0);
        assert.deepEqual(scope.view, held);
      }
      for (let frame = 0; frame < 9; frame++) scope.update(0.08, 1);
      assert(scope.view.yaw > held.yaw + 0.5);
      assert.equal(scope.view.fov, held.fov);
      assert.equal(scope.view.pitch, held.pitch);
    } finally {
      if (originalDocument === undefined) delete globalThis.document;
      else globalThis.document = originalDocument;
    }
    console.log(
      "PASS steady lake holds framing for 100 frames and allows manual pan",
    );
    const marketState = structuredClone(p);
    const mission = placards(marketState);
    Object.assign(marketState, { x: -18, z: -17.4, minutes: 419 });
    assert(!atZamir(marketState) && !mission.begin());
    marketState.minutes = 420;
    assert(atZamir(marketState) && mission.begin() && !mission.begin());
    assert(!mission.finish() && !mission.place("apple"));
    for (const g of goods) {
      marketState.x = counterX(g);
      assert.equal(studied(marketState, g), !skip);
      assert(mission.place(g) && !mission.place(g));
      db.validate(marketState);
    }
    assert(!mission.finish());
    marketState.x = -18;
    assert(mission.finish() && !mission.finish());
    db.validate(marketState);
    assert.throws(() =>
      db.validate({
        ...marketState,
        placards: { placed: ["apple", "apple"], rewarded: false },
      }),
    );
    assert.throws(() =>
      db.validate({
        ...marketState,
        placards: { placed: ["apple"], rewarded: true },
      }),
    );
    assert.deepEqual(marketState.education, p.education);
    console.log(
      "PASS signed stalls, opening hours, duplicate rewards and learning isolation",
      skip ? "guided" : "recall",
    );
    for (const kite of ["paper", "star"]) db.validate({ ...p, kite });
    assert.throws(() => db.validate({ ...p, kite: "invalid" }));
    const sample = structuredClone(p);
    const lesson = school(sample.education);
    const story = circle(sample, lesson);
    for (const [now, at] of [
      [1019.9, 1020],
      [1020, 1020],
      [1020.1, 1020.1],
      [1079.9, 1079.9],
      [1080, 2460],
      [1439, 2460],
      [2492, 2492],
    ]) {
      assert.equal(hostingTime(now).at, at);
    }
    assert(!circleStop({ ...sample, x: -8.6, z: 1 }).arrived);
    assert(!circleStop({ ...sample, trackStory: true }));
    assert(!circleStop({ ...sample, errand: { order: ["bread", "apple"] } }));
    assert(!circleStop({ ...sample, visit: { place: "school" } }));
    sample.x = -5.8;
    sample.z = 1;
    assert(
      !story.plan("Goodbye") &&
        story.plan("Welcome!") &&
        !story.plan("Welcome!"),
    );
    assert.equal(circleStop(sample).name, "Deena’s stall");
    sample.x = -7;
    sample.z = 10;
    assert(!story.host());
    sample.quest.lamp = true;
    assert.match(circleStop(sample).action, /Choose a side/);
    sample.quest.placed = true;
    assert.match(circleStop(sample).action, /Today/);
    const during = structuredClone(sample);
    during.minutes = 1035.5;
    assert(circle(during, lesson).host());
    assert.equal(during.minutes, 1035.5);
    assert(!circleStop(during));
    console.log(
      "PASS circle hours, Edris overlap, route priority and lamp steps",
    );
    sample.minutes = 1185;
    assert(story.host());
    assert.equal(sample.minutes, 2460);
    db.validate(sample);
    assert(
      !story.finish("Door") && story.finish("Book") && !story.finish("Book"),
    );
    db.validate(sample);
    assert.throws(() =>
      db.validate({ ...sample, decor: { picture: "lost", rug: "pine" } }),
    );
    assert.throws(() => db.validate({ ...sample, circle: "planned" }));
    assert.throws(() => db.validate({ ...p, lakePage: "sketch" }));
    assert.throws(() => db.validate({ ...sample, lakePage: "unknown" }));
    assert(!story.caption("House"));
    assert.equal(circleStop(sample).name, "Bilal");
    Object.assign(sample, { x: -5.8, z: 1 });
    assert(
      !story.caption("Door") &&
        story.caption("House") &&
        !story.caption("House"),
    );
    db.validate(sample);
    assert.equal(circleStop(sample).name, "Medina");
    assert(!circleStop({ ...sample, trackStory: true }));
    Object.assign(sample, { x: 17, z: 0 });
    assert(
      !story.caption("House") &&
        story.caption("Door") &&
        !story.caption("Door"),
    );
    db.validate(sample);
    assert(!circleStop(sample));
    assert.deepEqual(sample.education, p.education);
    console.log(
      "PASS story page progression, location, retries, save validation and learning isolation",
    );
    const seated = { ...p, x: 0, z: -5, minutes: 390 };
    assert(morning(seated) && morning({ ...seated, minutes: 1830 }));
    for (const change of [
      { minutes: 389.999 },
      { minutes: 435 },
      { visit: {} },
      { quest: {} },
      { riding: true },
      { errand: { cycling: true } },
      { education: { activeChallenge: {} } },
      { x: 3.2 },
      { z: -3 },
    ]) {
      assert(!morning({ ...seated, ...change }));
    }
    const group = { ...sample, x: 0, z: -5, minutes: 390 };
    assert(!canShare({ ...group, lakePage: "sketch" }));
    assert(!classStop({ ...group, trackStory: true }));
    assert(!classStop({ ...group, errand: { order: ["bread"] } }));
    assert(classStop(group).arrived && !classStop(sample).arrived);
    assert.throws(() => db.validate({ ...group, classFrame: "blue" }));
    assert.throws(() =>
      db.validate({ ...group, lakePage: "sketch", classFrame: "gold" }),
    );
    const reading = storySession(group);
    assert(!reading.hang("gold") && !reading.choose(doorLabel));
    assert(reading.choose(houseLabel) && !reading.choose(houseLabel));
    group.minutes = 435;
    assert(!reading.choose(doorLabel));
    group.minutes = 434.99;
    assert(reading.choose(doorLabel));
    group.x = 17;
    assert(!reading.hang("teal"));
    group.x = 0;
    assert(reading.hang("teal") && !reading.hang("gold"));
    assert(!classStop(group) && !canShare(group));
    assert.equal(group.classFrame, "teal");
    db.validate(group);
    assert.deepEqual(group.education, p.education);
    console.log(
      "PASS class route priority, hours, order, retries, frame validation and education isolation",
    );
    const rows = shelf(p, school(p.education));
    if (!skip)
      writeFileSync(
        "/tmp/reading-shelf.json",
        JSON.stringify(rows.map((r) => r.card)),
      );
    const snapshot = structuredClone(p.education);
    const selected = readingList(rows, Date.now());
    assert(selected.every((c) => rows.some((r) => r.card === c)));
    const example = [0, 1, 2, 3, 4].map((i) => ({
      card: { ps: "p" + i, roman: "r" + i, en: "e" + i },
      stat: {
        stage: 1,
        totalAttempts: 4,
        correctAttempts: i === 3 ? 2 : 4,
        srsDueAt: i === 4 ? 1 : 200,
      },
    }));
    example[0].card.roman = example[4].card.roman;
    example[1].card.en = example[3].card.en.toUpperCase();
    const list = readingList(example, 100);
    assert.deepEqual(
      list,
      [4, 3, 2].map((i) => example[i].card),
    );
    const practice = workbook(list);
    assert(!practice.answer(list[1]) && !practice.answer(list[2]));
    for (const word of [...list, list[0]]) {
      assert.equal(practice.current(), word);
      assert(practice.answer(word));
    }
    assert.deepEqual(practice.progress(), {
      index: 4,
      count: 4,
      attempts: 6,
      repeats: 1,
    });
    assert(!practice.answer(list[0]));
    assert.deepEqual(p.education, snapshot);
    console.log(
      "PASS reading gates, distinct prompts, due and missed priority, one retry per word and learning isolation",
    );
    const collection = shelf(sample, lesson);
    if (!skip) {
      // Match the distinct prompts offered by neighbors.ts even on tied due dates.
      const cards = [];
      for (const { card } of collection) {
        if (!cards.some((c) => c.ps === card.ps || c.en === card.en))
          cards.push(card);
        if (cards.length === 12) break;
      }
      writeFileSync("/tmp/light-tags.json", JSON.stringify(cards));
      const yard = structuredClone(p);
      yard.minutes = 480;
      assert(!lanternTask(yard, "sara", cards));
      assert.throws(() => db.validate({ ...yard, friends: ["sara"] }));
      yard.kite = "paper";
      for (const friends of [[], ["omar", "omar"], ["zamir"], null, "omar"]) {
        assert.throws(() => db.validate({ ...yard, friends }));
      }
      assert(!lanternTask(yard, "omar", cards.slice(0, 4)));
      yard.minutes = 960;
      assert(!lanternTask(yard, "omar", cards));
      yard.minutes = 480;
      for (const id of ["nayab", "sara", "omar", "afiya", "sanaa"]) {
        const job = lanternTask(yard, id, cards);
        assert(!job.choose(job.choices.find((c) => c !== job.target)));
        assert(job.choose(job.target));
        assert(!job.choose(job.target));
        assert(!lanternTask(yard, id, cards));
        db.validate(yard);
      }
      Object.assign(yard, { x: 0, z: -4.62, minutes: 1020 });
      db.validate(yard);
      writeFileSync("/tmp/club.json", JSON.stringify(yard));
      assert.throws(() =>
        db.validate({ ...yard, mural: "sunrise", friends: ["sara"] }),
      );
      assert.throws(() => db.validate({ ...yard, mural: "rain" }));
      for (const change of [
        { minutes: 1019 },
        { minutes: 1080 },
        { z: -3 },
        { x: 3.6 },
        { friends: ["sara"] },
        { visit: {} },
      ]) {
        assert(!project({ ...yard, ...change }, cards));
      }
      const game = project(yard, cards);
      assert(!game.finish("moonlight"));
      assert(!game.match(cards[0], cards[1]));
      for (const card of game.cards) {
        assert(game.match(card, card));
        assert(!game.match(card, card));
      }
      assert(game.finish("moonlight"));
      assert(!game.finish("sunrise"));
      db.validate(yard);
      assert(!project(yard, cards));
      console.log(
        "PASS mural hours, location, lesson and friendship gates, matching, completion and save validation",
      );
      writeFileSync("/tmp/post.json", JSON.stringify(yard));
      const note = mail(yard, school(yard.education));
      const ids = cards.slice(0, 3).map((c) => c.id);
      assert(!note.write(ids));
      Object.assign(yard, { x: 7, z: 9, minutes: 1139 });
      assert(!note.write(ids));
      yard.minutes = 1140;
      assert(!note.write([ids[1], ids[1], ids[2]]));
      assert(note.write(ids) && !note.write(ids));
      const answers = note.words().map((c) => c.en);
      assert(!note.deliver(answers));
      db.validate(yard);
      for (const post of [
        null,
        {},
        { ids, delivered: 1 },
        { ids: [...ids, "bad"], delivered: false },
        { ids: ["unknown", ...ids.slice(1)], delivered: true },
      ]) {
        assert.throws(() => db.validate({ ...yard, post }));
      }
      assert.throws(() => db.validate({ ...yard, mural: undefined }));
      Object.assign(yard, { x: 13, z: -5, minutes: 1200 });
      assert(!note.deliver(answers));
      yard.minutes += 1380;
      assert(!note.deliver(answers.slice().reverse()));
      assert(note.deliver(answers) && !note.deliver(answers));
      db.validate(yard);
      console.log(
        "PASS post gates, malformed ids, next evening, one delivery and education isolation",
      );
      assert.deepEqual(yard.education, p.education);
      console.log(
        "PASS friendship gates, hours, retries, duplicate rewards, save shape and learning isolation",
      );
    }
    assert(collection.some((i) => i.card.id === book));
    assert.deepEqual(sample.education, p.education);
    console.log("PASS story, validation and shelf", collection.length);
    const task = orders(p);
    assert(task.begin());
    p.trackStory = true;
    assert.equal(trackedWorker(p), undefined);
    const firstStop = deliveryStop(p);
    assert.equal(firstStop.x, counterX(p.errand.order[0]));
    assert(!task.deliver());
    assert(!task.take(p.errand.order[1]));
    assert.deepEqual(deliveryStop(p), firstStop);
    assert(task.take(p.errand.order[0]));
    assert.equal(deliveryStop(p).x, counterX(p.errand.order[1]));
    const cargo = JSON.stringify(p.errand);
    assert(task.pause() && !task.pause() && track.available("school"));
    db.validate(p);
    assert.throws(() => task.take(p.errand.order[1]));
    assert.equal(deliveryStop(p), undefined);
    assert.equal(trackedWorker(p), 0);
    const copy = structuredClone(p);
    course(copy).start("school");
    db.validate(copy);
    assert(!orders(copy).resume());
    assert(!task.deliver() && task.resume() && !task.resume());
    assert.equal(JSON.stringify(p.errand), cargo);
    assert(task.take(p.errand.order[1]));
    assert.equal(deliveryStop(p).name, "Edris");
    assert(task.deliver());
    assert.equal(deliveryStop(p), undefined);
    assert.equal(trackedWorker(p), 0);
    delete p.trackStory;
    assert(!task.deliver() && !task.begin());
    console.log(
      "PASS market navigation, wrong answer, pause and story restoration",
    );
    checkpoint();
    if (process.argv.includes("market")) {
      console.log("PASS market");
      process.exit(0);
    }
  }
  console.log(day, submitted, JSON.stringify(p).length, p.education.xp);
}
assert.equal(stage(p), 15);
if (travel) console.log("PASS travel saves matching education after reload", travelChecks);
console.log("Max storage characters (current plus recovery)", peak);
assert(peak < 2400000);
console.log("PASS", skip ? "skip" : "normal");
