import assert from "node:assert/strict";
import { pupils, position, people, yard, courtHeight } from "./rounds.ts";
const stops = new Set();
for (const north of [false, true]) {
  for (const id of people) {
    let previous = null,
      moved = 0,
      rested = 0;
    const merchant = id === "zamir";
    for (let t = 0; t < 1440; t += 0.25) {
      const r = position(id, t, north);
      assert.equal(!!r, merchant ? t >= 420 && t < 1140 : t >= 480 && t < 960);
      if (!r) continue;
      assert.deepEqual(r, position(id, t + 1440, north));
      if (previous)
        assert(Math.hypot(previous.x - r.x, previous.z - r.z) < 0.3);
      if (r.walking) moved++;
      else rested++;
      if (!merchant) {
        assert(courtHeight(r.x, r.z) > 0);
        assert(r.z > -18.65 && r.z < -11.8);
      } else if (north) {
        assert(r.z >= -18.35 && r.z <= -16.7);
        if (!r.walking && r.stop < 4) stops.add(r.stop);
      } else assert(r.x > 4 && r.z > -0.8);
      previous = r;
    }
    assert(moved && rested);
  }
}
assert.equal(stops.size, 4);
for (const id of pupils) {
  const a = position(id, 540, true, true);
  assert.deepEqual(a, position(id, 842, false, true));
  assert(Math.abs(Math.hypot(a.x - yard.x, a.z - yard.z) - 2.18) < 0.001);
}
console.log(
  "PASS six daily schedules at 15-second intervals, repeatability, movement bounds, market circuit and game positions",
);
