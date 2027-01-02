import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import assert from "node:assert/strict";
const code = (
  await build({
    stdin: {
      contents:
        "export * from './save';export * from './physics';export * from './checkpoint';export * from './school'",
      resolveDir: process.cwd(),
    },
    write: false,
    plugins: [plugin],
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const {
  school,
  book,
  Ground,
  store,
  initial,
  key,
  checkpointCache,
  packPrevious,
  unpackPrevious,
} = await import(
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
const bad = structuredClone(p);
bad.education.library.attemptSequence = -1;
assert.throws(() => db.save(bad));
assert.equal(memory.get(key), safe);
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

const beds = new Ground();
beds.wall(18.5, 10, 6.4, 1.5);
const nurseryStore = store(beds);
for (const [z, riding, expected] of [
  [10, false, 11.55],
  [11.2, false, 11.2],
  [11.2, true, 11.55],
]) {
  const raw = JSON.stringify({ ...initial(), x: 18.5, z, riding });
  assert.equal(nurseryStore.decode(raw).z, expected);
}
console.log("PASS older foot and mounted saves at the nursery");
const session = open();
const existing = session.load();
existing.avatar.created = true;
existing.options.size = 24;
assert.throws(() => session.validate({ ...existing, steady: "enabled" }));
existing.steady = true;
existing.view.map.ride = "KeyF";
existing.view.sensitivity = 1.7;
existing.view.yaw = 1.5;
session.save(existing);
const beforeReset = memory.get(key);
for (const k of [key + ":previous", key]) {
  fail = k;
  assert.throws(() => session.reset(existing), /quota/);
  assert.equal(memory.get(key), beforeReset);
}
fail = "";
const stale = open();
session.reset(existing);
const next = open().load();
assert.equal(next.avatar.created, false);
assert.equal(next.steady, true);
assert.equal(next.view.yaw, 0);
assert.equal(next.view.map.ride, "KeyF");
assert.equal(next.view.sensitivity, 1.7);
assert.deepEqual(next.options, existing.options);
assert.equal(unpackPrevious(memory.get(key + ":previous")), beforeReset);
assert.throws(() => stale.reset(existing), /Another copy/);
assert.equal(memory.get("pashto-town-days-v1"), "original");
assert.equal(memory.get("pashto-quest-rpg-world-v1"), "legacy world");
console.log(
  "PASS reset, settings, checkpoint, interrupted writes, stale writer and legacy isolation",
);
globalThis.window = globalThis;
const cache = checkpointCache();
cache.schedule(large);
const fallback = cache.get(large);
assert.equal(unpackPrevious(fallback), large);
let native = fallback;
for (let i = 0; i < 40 && native === fallback; i++) {
  await new Promise((r) => setTimeout(r, 50));
  native = cache.get(large);
}
assert(native !== fallback);
assert.equal(unpackPrevious(native), large);
assert.equal(unpackPrevious(cache.get(large + " ")), large + " ");
delete globalThis.window;
console.log(
  "PASS changed education rejected, prepared and fallback backup round trips",
);

// Whitespace and key order in imported data must never be
// interpreted as a cached range in a save encoded by this session.
const input = initial();
memory.set(key, JSON.stringify(input, null, 2));
const formatted = open();
const loaded = formatted.load();
loaded.minutes++;
formatted.save(loaded);
assert.deepEqual(
  JSON.parse(memory.get(key)),
  JSON.parse(JSON.stringify(loaded)),
);
const baseline = memory.get(key);
const invalid = structuredClone(loaded);
invalid.education.saveSchemaVersion = 8;
assert.equal(JSON.stringify(invalid).length, baseline.length);
assert.throws(() => formatted.save(invalid));
assert.equal(memory.get(key), baseline);
loaded.minutes++;
formatted.save(loaded);
assert.equal(unpackPrevious(memory.get(key + ":previous")), baseline);
console.log(
  "PASS formatted import, same-length mutation rejected, record assembly and previous snapshot",
);

// Opt in after generating /tmp/week-14.json with course.test.mjs weekly.
if (process.argv.includes("--large")) {
  const { readFileSync } = await import("node:fs");
  const fixture = JSON.parse(readFileSync("/tmp/week-14.json", "utf8")).state;
  const plain = JSON.stringify(fixture);
  memory.set(key, plain);
  const fallbackStore = open();
  const first = fallbackStore.load();
  first.minutes++;
  fallbackStore.save(first);
  assert.deepEqual(JSON.parse(memory.get(key)).education, fixture.education);
  globalThis.window = globalThis;
  const late = open();
  const data = late.load();
  async function compactAfterChange() {
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 80));
      data.minutes++;
      late.save(data);
      if (typeof JSON.parse(memory.get(key)).education === "string") return;
    }
    assert.fail("Learning record did not compact");
  }
  await compactAfterChange();
  const packed = memory.get(key);
  assert(packed.length < plain.length / 3);
  assert.deepEqual(open().load().education, fixture.education);
  const other = open();
  const staleData = other.load();
  data.minutes++;
  fail = key;
  assert.throws(() => late.save(data), /quota/);
  fail = "";
  assert(memory.get(key) === packed);
  data.education.typingPreferences.ps = true;
  late.save(data);
  assert(memory.get(key + ":previous") === packed);
  assert.equal(open().load().education.typingPreferences.ps, true);
  assert.throws(() => other.save(staleData), /Another copy/);
  await compactAfterChange();
  assert.deepEqual(open().load().education, data.education);
  assert.deepEqual(late.decode(packed).education, fixture.education);
  const corrupt = JSON.parse(packed);
  corrupt.education = "gzip1:invalid!";
  assert.throws(() => late.decode(JSON.stringify(corrupt)));
  const invalid = structuredClone(data.education);
  invalid.saveSchemaVersion = 8;
  corrupt.education = packPrevious(JSON.stringify(invalid));
  assert.throws(() => late.decode(JSON.stringify(corrupt)), /Invalid/);
  late.reset(data);
  assert.equal(open().load().education.xp, 0);
  assert.deepEqual(
    late.decode(memory.get(key + ":previous")).education,
    data.education,
  );
  delete globalThis.window;
  console.log(
    "PASS Stage 14 fallback, compact reload, quota, mutation, stale writer, malformed data, schema, reset and backup",
  );
}

if (process.argv.includes("--large")) {
  const { readFileSync } = await import("node:fs");
  const fixture = JSON.parse(readFileSync("/tmp/week-14.json", "utf8")).state;
  const seed = JSON.stringify({
    ...fixture,
    education: packPrevious(JSON.stringify(fixture.education)),
  });
  const write = localStorage.setItem;
  for (const mode of ["fits", "full", "race", "denied"]) {
    memory.set(key, seed);
    const session = open();
    const course = session.load();
    const prefs = course.education.typingPreferences;
    prefs.ps = !prefs.ps;
    const attempts = [];
    localStorage.setItem = (slot, value) => {
      if (slot === key) {
        attempts.push(value.length);
        if (mode === "denied") throw new DOMException("blocked", "SecurityError");
        if (mode === "race") memory.set(key, "replacement");
        if (value.length > 350000 || mode === "full")
          throw new DOMException("full", "QuotaExceededError");
      }
      write(slot, value);
    };
    if (mode === "fits") {
      session.save(course);
      assert.deepEqual(open().load().education, course.education);
      assert.equal(memory.get(key + ":previous"), seed);
      const first = memory.get(key);
      prefs.ps = !prefs.ps;
      session.save(course);
      assert.equal(memory.get(key + ":previous"), first);
      assert.deepEqual(open().load().education, course.education);
      assert.deepEqual(attempts.map(n => n > 350000), [true, false, false]);
      console.log("Stage 14 primary write lengths", attempts);
    } else {
      assert.throws(() => session.save(course), mode === "race" ? /Another copy/ :
        mode === "full" ? /QuotaExceededError/ : /SecurityError/);
      assert.equal(attempts.length, mode === "full" ? 2 : 1);
      assert.equal(memory.get(key), mode === "race" ? "replacement" : seed);
    }
    localStorage.setItem = write;
  }
  if (process.argv.includes("--endurance")) {
    // Exercise two hours' worth of 8-second saves without waiting for
    // wall-clock timers. Reopen from the preceding snapshot every 100.
    memory.set(key, seed);
    let session = open();
    let course = session.load();
    const initialTime = course.minutes;
    let peak = 0;
    for (let i = 1; i <= 900; i++) {
      course.minutes += 0.5;
      session.save(course);
      const previous = memory.get(key + ":previous");
      peak = Math.max(peak, previous.length + memory.get(key).length);
      if (i % 100 !== 0) continue;
      const expected = course.minutes - 0.5;
      memory.set(key, "damaged");
      session = open();
      assert.throws(() => session.load());
      session.save(session.decode(unpackPrevious(previous)));
      session = open();
      course = session.load();
      assert.equal(course.minutes, expected);
      assert.deepEqual(course.education, fixture.education);
    }
    assert.equal(course.minutes, initialTime + (900 - 9) * 0.5);
    assert(peak < 700000);
    console.log("PASS 900 accelerated Stage 14 writes, nine restores, peak combined characters", peak);
  }
  const oversized = "پ".repeat(3 * 1024 * 1024 + 1);
  assert.equal(packPrevious(oversized), oversized);
  console.log("PASS compact retry, repeated changes, both writes refused, conflict, non-quota denial and UTF-8 size limit");
}

// Only the travel timer is allowed to skip encoding. Count actual calls
// on the active education object, independent of elapsed time and machine.
{
  memory.delete(key);
  const session = open();
  const player = session.load();
  session.save(player);
  const lesson = school(player.education);
  const stringify = JSON.stringify;
  let calls = 0;
  JSON.stringify = (value, ...args) => {
    if (value === player.education) calls++;
    return stringify(value, ...args);
  };
  try {
    for (let i = 0; i < 10; i++) {
      player.minutes++;
      session.saveTravel(player);
    }
    assert.equal(calls, 0);
    assert.equal(JSON.parse(memory.get(key)).minutes, player.minutes);
    for (const edit of [
      () => lesson.begin(),
      () => lesson.preview(book),
      () => lesson.ack(book),
      () => lesson.answer(book, "book"),
    ]) {
      edit();
      calls = 0;
      session.saveTravel(player);
      assert(calls > 0);
      assert.deepEqual(JSON.parse(memory.get(key)).education,
        JSON.parse(stringify(player.education)));
    }
    calls = 0;
    session.save(player);
    assert(calls > 0);
    player.education = structuredClone(player.education);
    calls = 0;
    session.saveTravel(player);
    assert(calls > 0);
    player.minutes++;
    fail = key;
    assert.throws(() => session.saveTravel(player), /quota/);
    fail = "";
    calls = 0;
    session.saveTravel(player);
    assert(calls > 0);
    player.minutes = -1;
    assert.throws(() => session.saveTravel(player), /Invalid/);
    player.minutes = 540;
    memory.set(key, "external");
    assert.throws(() => session.saveTravel(player), /Another copy/);
    assert.equal(memory.get(key), "external");
  } finally {
    JSON.stringify = stringify;
  }
  console.log("PASS travel reuse, school edits, manual checks, replacement, failure, world validation and conflict");
}
