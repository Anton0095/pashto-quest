import assert from "node:assert/strict";
import { shiftAt, shifts } from "./calendar.ts";
import { Ground, buildings } from "./physics.ts";
const g = new Ground();
for (const [x, z] of buildings) g.wall(x, z, 7.2, 5.5);
for (const x of [-7, 7]) {
  g.wall(x, -2.3, 3.9, 1);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) g.wall(x + i * 1.9, -3 + j * 0.94, 0.12, 0.12);
}
for (const x of [-22, -16, -9, -4, 4, 10, 16, 22]) g.wall(x, 4.55, 0.46, 0.46);
for (const [i, s] of shifts.entries()) {
  let prev;
  for (let t = 0; t < 1440; t += 0.125) {
    const r = shiftAt(t, i);
    assert.deepEqual(r, shiftAt(t + 1440, i));
    if (r) {
      assert(g.free(r.x, r.z), JSON.stringify({ t, r }));
      if (prev) assert(Math.hypot(prev.x - r.x, prev.z - r.z) < 0.14);
      assert.equal(r.lunch, t >= 720 && t < 765);
    }
    prev = r;
  }
  console.log(
    "PASS",
    s.name,
    "daily path, repeatability, speed, clearance and lunch",
  );
}
assert.equal(shiftAt(540, 0).place, "West stall");
assert.equal(shiftAt(540, 1).place, "Library");
assert.equal(shiftAt(600, 1).place, "School");
assert.equal(shiftAt(792, 0).place, "East stall");
assert.equal(shiftAt(1100, 1), undefined);
for (let t = 420; t < 1055; t += 0.125) {
  const a = shiftAt(t, 0),
    b = shiftAt(t, 1);
  assert(Math.hypot(a.x - b.x, a.z - b.z) > 0.7, "paths intersect at " + t);
}
console.log("PASS workers maintain separation through lunch and both commutes");
