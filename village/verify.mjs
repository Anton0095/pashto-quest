import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import assert from "node:assert/strict";
const code = (
  await build({
    stdin: {
      contents:
        "export * from './school';export * from './quest';export * from './save';export * from './physics'",
      resolveDir: process.cwd(),
    },
    write: false,
    plugins: [plugin],
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const {
  Ground,
  store,
  initial,
  quest,
  school,
  validEducation,
  freshEducation,
  welcome,
  book,
  fresh,
} = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const p = freshEducation(),
  s = school(p);
console.log(s.concept);
s.begin();
console.log(Object.keys(p.library.grammar));
for (const id of [book, fresh]) {
  s.preview(id);
  assert(!s.stat(id).totalAttempts);
  assert.throws(() => s.answer(id, "book"));
  s.ack(id);
  assert(!s.answer(id, "wrong").correct);
  assert.equal(s.stat(id).stage, 0);
  assert(s.answer(id, s.card(id).en).correct);
  assert.equal(s.stat(id).stage, 1);
  const xp = p.xp;
  assert.equal(s.answer(id, s.card(id).en).gain, 0);
  assert.equal(xp, p.xp);
  assert(validEducation(JSON.parse(JSON.stringify(p))));
}
console.log("passed", s.sentence()?.en, s.choices(book));
const state = initial();
state.education = p;
const r = quest(state.quest, s);
assert(!r.deliver() && !r.buy());
assert(!r.pickup("The book is used."));
assert(r.pickup("The book is new.") && !r.pickup("The book is new."));
assert(r.deliver() && !r.deliver());
assert.equal(r.coins(), 12);
assert(r.buy() && !r.buy());
assert.equal(r.coins(), 4);
assert(!r.invite());
s.ack(welcome);
assert(!s.answer(welcome, "Goodbye").correct);
assert(!r.invite());
assert(s.answer(welcome, "Welcome!").correct);
assert(r.invite() && !r.invite());
assert.equal(r.coins(), 10);
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => memory.set(k, v),
};
const db = store(new Ground()),
  conflicting = store(new Ground());
db.save(state);
assert.throws(() => conflicting.save(initial()));
assert.deepEqual(db.load(), JSON.parse(JSON.stringify(state)));
assert.throws(() =>
  db.validate({ ...state, quest: { ...state.quest, delivered: false } }),
);
assert.throws(() => db.validate({ ...state, version: 2 }));
assert.throws(() => db.validate({ ...state, education: { ...p, xp: -1 } }));
console.log(
  "passed quest, reward identity, reload, invalid import and stale writer",
);
import { pack } from "./voices.mjs";
import { readFileSync } from "node:fs";
const list = JSON.parse(readFileSync("voices.json"));
const bank = pack(list);
for (const card of [s.card(book), s.card(fresh), s.sentence(), s.card(welcome)])
  assert.equal(bank[card.id].ps, card.ps);
assert.throws(() => pack([...list, list[0]]));
assert.throws(() => pack([{ ...list[0], status: "reviewed" }]));
console.log("Voice manifest and incomplete review rejection passed");
