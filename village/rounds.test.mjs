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
for (const id of pupils) {
  for (const t of [390, 430, 1020, 1079.99]) {
    const r = residentAt(id, t, true);
    assert.equal(r.phase, "school");
    assert(Math.abs(r.x) < 3.1 && Math.abs(r.z + 6) < 2.35);
    assert.deepEqual(r, residentAt(id, t + 1440, true));
  }
  assert.equal(residentAt(id, 329.99, true), undefined);
  assert.equal(residentAt(id, 1200, true), undefined);
  for (const t of [330, 1140, 1199.99]) {
    const r = residentAt(id, t, false);
    assert.equal(r.phase, "home");
    assert.deepEqual(r, residentAt(id, t + 1440, true));
  }
}
console.log("PASS school hours, indoor positions and daily repeatability");
import { Ground, buildings } from "./physics.ts";
import { gardener, nursery } from "./garden.ts";
const world = new Ground();
world.wall(nursery.x, nursery.z, nursery.width, nursery.depth);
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
        if (b) {
          min = Math.min(min, Math.hypot(r.x - b.x, r.z - b.z));
          assert(min > 0.6, JSON.stringify({ t, i, r, b }));
        }
    });
    last = actors;
  }
  assert(phases.every((s, i) => s.size === (people[i] === "zamir" ? 3 : 7)));
  console.log("Minimum centre separation", min);
  assert(min > 0.6);
}
console.log(
  "PASS inbound and outbound routes, walls, doorways, separation and trading hours",
);

import { yieldSpace } from "./clearance.ts";
for (const riding of [true, false]) {
  const radius = riding ? 1.15 : 0.78;
  let tested = 0;
  for (let t = 375; t <= 1200; t += 2) {
    for (const id of people) {
      const r = residentAt(id, t, true);
      if (
        !r ||
        !world.outdoors(r.x, r.z) ||
        !world.free(r.x, r.z, riding ? 0.58 : 0.31)
      )
        continue;
      const player = { x: r.x, z: r.z };
      yieldSpace(r, player, world, riding, []);
      assert(world.free(r.x, r.z, 0.29));
      assert(Math.hypot(player.x - r.x, player.z - r.z) >= radius - 1e-6);
      tested++;
    }
  }
  console.log(
    "PASS player at route centre",
    riding ? "mounted" : "walking",
    tested,
  );
  const player = { x: 7, z: -15 };
  let prev;
  for (let i = -100; i <= 100; i++) {
    const r = { x: 7 + i * 0.02, z: -15 };
    yieldSpace(r, player, world, riding, [], prev);
    assert(Math.hypot(player.x - r.x, player.z - r.z) >= radius - 1e-6);
    if (prev) assert(Math.hypot(prev.x - r.x, prev.z - r.z) < 0.36);
    prev = r;
  }
  const pair = [
    { x: 7, z: -15 },
    { x: 7, z: -15 },
  ];
  pair.forEach((r, i) =>
    yieldSpace(r, player, world, riding, pair.slice(0, i)),
  );
  assert(Math.hypot(pair[0].x - pair[1].x, pair[0].z - pair[1].z) >= 0.61);
}
console.log("PASS continuous sidestep and shared space");

import { seatDrop, seatWeight, studyMotion } from "./rounds.ts";
for (let j = 0; j < pupils.length; j++) {
  const id = pupils[j];
  let last = 0,
    starts = 0,
    ends = 0;
  for (let frame = 0; frame < 14400; frame++) {
    const t = frame / 10;
    const r = residentAt(id, t, true);
    const sitting = r?.seated ?? 0;
    assert(sitting >= 0 && sitting <= 1);
    assert(Math.abs(sitting - last) < 0.085);
    if (sitting > 0 && !last) starts++;
    if (!sitting && last) ends++;
    if (sitting > 0) assert(!r.walking && r.phase === "school");
    if ([390, 430, 1020].includes(t)) assert.equal(sitting, 1);
    // Opposing hip and knee bends keep the lower leg vertical.
    const foot =
      0.65 -
      seatDrop(sitting) -
      0.262 * Math.cos((sitting * Math.PI) / 2) -
      0.388;
    assert(Math.abs(foot) < 1e-10);
    last = sitting;
  }
  assert.equal(starts, 2);
  assert.equal(ends, 2);
  assert.deepEqual(studyMotion(390, j), studyMotion(1830, j));
  for (let t = 390; t < 401; t += 0.01) {
    const { page, lift, dab, sweep } = studyMotion(t, j);
    assert(
      [page, lift, dab].every((v) => v >= 0 && v <= 1) && Math.abs(sweep) <= 1,
    );
  }
}
assert.equal(seatWeight(2, 2, 7), 0);
console.log(
  "PASS five seated schedules, 72000 posture samples, fixed foot height, page and brush motion",
);

let previousGul;
for (let i = 0; i < 14400; i++) {
  const t = i / 10,
    g = gardener(t);
  assert.equal(!!g, t >= 400 && t < 1040);
  if (!g) continue;
  assert.equal(g.working, t >= 420 && t < 1020);
  assert(world.free(g.x, g.z, 0.31));
  if (previousGul)
    assert(Math.hypot(previousGul.x - g.x, previousGul.z - g.z) < 0.09);
  previousGul = g;
}
assert.deepEqual(gardener(542), gardener(1982));
console.log("PASS Gul's commute and rounds at 14400 times");
