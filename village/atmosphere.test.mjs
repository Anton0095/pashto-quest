import assert from "node:assert/strict";
import { calendar, atmosphere } from "./calendar.ts";

const clear = { clouds: 0, drops: 0 };
const storm = { clouds: 1, drops: 1 };
assert.deepEqual(atmosphere(0), storm);
assert.deepEqual(atmosphere(714), clear);
assert.deepEqual(atmosphere(720), { clouds: 0.5, drops: 0 });
assert.deepEqual(atmosphere(723), { clouds: 0.84375, drops: 0.5 });
assert.deepEqual(atmosphere(726), storm);
assert.deepEqual(atmosphere(957), atmosphere(723));
assert.deepEqual(atmosphere(966), clear);

const kinds = new Set();
for (let boundary = 240; boundary <= 1440 * 12; boundary += 240) {
  let previous = atmosphere(boundary - 7);
  for (let step = -69; step <= 70; step++) {
    const time = boundary + step / 10;
    const { weather } = calendar(time);
    kinds.add(weather);
    const current = atmosphere(time);
    for (const key of ["clouds", "drops"]) {
      assert(current[key] >= 0 && current[key] <= 1);
      assert(Math.abs(current[key] - previous[key]) <= 0.0251);
    }
    if (weather === "Clear") assert.equal(current.drops, 0);
    if (Math.abs(step) >= 60)
      assert.deepEqual(current, weather === "Clear" ? clear : storm);
    previous = current;
  }
}
assert.deepEqual(kinds, new Set(["Clear", "Rain", "Snow"]));
console.log("PASS 72 weather boundaries, all seasons, midnight, rain and snow");
