import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import assert from "node:assert/strict";
const code = (
  await build({
    stdin: {
      contents:
        "export * from './save';export * from './physics';export * from './checkpoint'",
      resolveDir: process.cwd(),
    },
    write: false,
    plugins: [plugin],
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const { Ground, store, initial, key, packPrevious, unpackPrevious } =
  await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
let fail = "";
const memory = new Map([
  ["pashto-town-days-v1", "original"],
  ["pashto-quest-rpg-world-v1", "legacy world"],
]);
globalThis.localStorage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => {
    if (k === fail) throw Error("quota");
    memory.set(k, v);
  },
};
const open = () => store(new Ground());
const db = open(),
  p = db.load();
for (let j = 0; j < 120; j++) {
  p.minutes += 0.5;
  db.save(p);
}
const safe = memory.get(key);
p.minutes++;
for (const k of [key + ":previous", key]) {
  fail = k;
  assert.throws(() => db.save(p), /quota/);
  assert.equal(memory.get(key), safe);
}
fail = "";
memory.set(key, "broken");
const recovery = open();
assert.throws(() => recovery.load());
assert.equal(memory.get(key), "broken");
recovery.save(JSON.parse(memory.get(key + ":previous")));
assert.equal(memory.get(key), safe);
assert.equal(memory.get(key + ":previous"), safe);
const large = JSON.stringify({ ps: "کتاب نوی دی.".repeat(90000) });
assert.equal(unpackPrevious(packPrevious(large)), large);
assert(packPrevious(large).length < large.length / 10);
assert.equal(memory.get("pashto-town-days-v1"), "original");
assert.equal(memory.get("pashto-quest-rpg-world-v1"), "legacy world");
console.log(
  "PASS: 120 writes, two interrupted writes, protected recovery, RTL compression and legacy isolation",
);

const trailGround = new Ground();
trailGround.wall(-19, 14, 0.84, 0.84);
const imported = store(trailGround);
for (const [z, riding, expected] of [
  [14, false, 15.15],
  [14.85, false, 14.85],
  [14.85, true, 15.15],
]) {
  const raw = JSON.stringify({ ...initial(), x: -19, z, riding });
  assert.equal(imported.decode(raw).z, expected);
}
console.log("PASS old save import at a post, nearby or mounted");
