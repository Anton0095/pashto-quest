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

import { residentAt } from "./rounds.ts";
import { Ground, buildings } from "./physics.ts";
const world = new Ground();
for (const [x, z] of buildings) {
  for (const s of [-1, 1]) {
    world.wall(x + s * 3.4, z, 0.4, 5.5);
    world.wall(x + s * 2.22, z + 2.6, 2.78, 0.4);
    world.wall(x + s * 0.86, z + 2.81, 0.16, 0.21);
  }
  world.wall(x, z - 2.6, 7, 0.36);
  world.wall(x - 2, z - 1.65, 1.8, 0.82);
}
for (const x of [-7, 7]) {
  world.wall(x, -2.3, 3.9, 1);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) world.wall(x + 1.9 * s, -3 + 0.94 * j, 0.12, 0.12);
}
for (const x of [-22, -16, -9, -4, 4, 10, 16, 22])
  for (const z of [-11, 4.55, 17]) world.wall(x, z, 0.46, 0.46);
for (const x of [-18, -12, -6, 0]) world.wall(x, -20, 3.55, 1.4);
world.wall(7, -19.2, 10.3, 0.43);
for (const north of [true, false]) {
  const phases = people.map(() => new Set());
  let last = [],
    min = Infinity;
  for (let tick = 0; tick < 1440 * 10; tick++) {
    const t = tick / 10;
    const actors = people.map((id) => residentAt(id, t, north));
    actors.forEach((r, i) => {
      if (!r) return;
      phases[i].add(r.phase);
      assert.equal(r.phase === "active", !!position(people[i], t, north));
      assert(world.free(r.x, r.z, 0.29), JSON.stringify([t, people[i], r]));
      if (last[i])
        assert(
          Math.hypot(r.x - last[i].x, r.z - last[i].z) < 0.13,
          JSON.stringify([t, i, r, last[i]]),
        );
      for (const b of actors.slice(0, i))
        if (b) min = Math.min(min, Math.hypot(r.x - b.x, r.z - b.z));
    });
    last = actors;
  }
  assert(phases.every((s) => s.size === 3));
  console.log("Minimum centre separation", min);
  assert(min > 0.6);
}
console.log(
  "PASS inbound and outbound routes, walls, doorways, separation and trading hours",
);
