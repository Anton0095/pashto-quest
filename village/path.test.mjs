import {
  guestPose,
  arrivalDuration,
  farewellDuration,
  seatX,
  seatZ,
  seatYaw,
} from "./arrival.ts";
import { build } from "esbuild";
import assert from "node:assert/strict";
import { plugin } from "./bridge.mjs";
const out = await build({
  stdin: {
    contents:
      "export {newcomerStop} from './newcomer';export {goods,merchant,deliveryStop,counterX,depotZ} from './orders';export {house} from './architecture';export {part} from './world';export {buildings,Ground} from './physics';export {navigatorFor,lengthOf} from './path';export {shiftAt} from './calendar'",
    resolveDir: process.cwd(),
  },
  plugins: [plugin],
  bundle: true,
  write: false,
  format: "esm",
});
const {
  newcomerStop,
  goods,
  merchant,
  deliveryStop,
  counterX,
  depotZ,
  house,
  part,
  buildings,
  Ground,
  navigatorFor,
  lengthOf,
  shiftAt,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(out.outputFiles[0].text).toString("base64")
);
const ground = new Ground(),
  route = navigatorFor(ground);
const pt = (x, z) => ({ x, z });
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
for (const [i, [x, z]] of buildings.entries()) house(part, ground, x, z, i);
for (const x of [-7, 7]) {
  ground.wall(x, -2.3, 3.9, 1);
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      ground.wall(x + i * 1.9, -3 + j * 0.94, 0.12, 0.12);
}
for (const x of [-22, -16, -9, -4, 4, 10, 16, 22])
  for (const z of [-11, 4.55, x <= -9 ? 23 : 17]) ground.wall(x, z, 0.46, 0.46);
ground.wall(18.5, 10, 6.4, 1.5);
ground.wall(7, -19.2, 10.3, 0.43);
for (const leaving of [false, true]) {
  const duration = leaving ? farewellDuration : arrivalDuration;
  let minGap = Infinity;
  for (let i = 0; i <= duration * 120; i++) {
    const t = i / 120;
    const pair = [-1, 1].map((side) => {
      const p = guestPose(side, t, leaving);
      assert(ground.free(p.x, p.z), JSON.stringify(p));
      if (i) {
        const prev = guestPose(side, (i - 1) / 120, leaving);
        assert(distance(prev, p) < 2 / 120);
        const angle = p.yaw - prev.yaw;
        assert(Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) < 0.1);
      }
      if (p.sit > 0) {
        const thigh = 0.262 * (side < 0 ? 1 : 0.78),
          offset = thigh * (1 - Math.sin((p.sit * Math.PI) / 2));
        assert(
          distance(
            p,
            pt(
              seatX(side) + offset * Math.sin(seatYaw(side)),
              seatZ + offset * Math.cos(seatYaw(side)),
            ),
          ) < 1e-6,
        );
      }
      if (t === (leaving ? 0 : duration)) assert.equal(p.sit, 1);
      if (leaving && t === duration)
        assert(p.x > -3.45 && Math.sin(p.yaw) > 0.99);
      if (leaving && t > 4.2)
        assert(p.distance < guestPose(side, (i - 1) / 120, true).distance);
      return p;
    });
    minGap = Math.min(minGap, distance(...pair));
  }
  assert(minGap > 0.7);
  console.log(
    leaving
      ? "PASS departure clearance"
      : "PASS arrival clearance, motion and seating at 120 Hz, minimum separation",
    minGap,
  );
}
function check(start, end, ride, detour = false) {
  const path = route(start, end, ride);
  const title = JSON.stringify({ start, end, ride, path });
  assert(path.length > (detour ? 1 : 0), title);
  assert(distance(path.at(-1), end) < 0.001, title);
  const p = { ...start };
  for (const q of path) {
    const n = Math.max(1, Math.ceil(distance(p, q) / 0.08));
    const dx = (q.x - p.x) / n,
      dz = (q.z - p.z) / n;
    for (let i = 0; i < n; i++) ground.move(p, dx, dz, ride);
    assert(distance(p, q) < 0.001, title + JSON.stringify(p));
  }
  return path;
}
for (const [x, z] of buildings) {
  const p = pt(x, z),
    end = shiftAt(540, 0);
  console.log("door", x, check(p, end, false, true)[0]);
  assert.equal(route(p, end, true).length, 0);
}
for (const ride of [false, true]) {
  for (const [start, end] of [
    [pt(-7, -7), pt(-7, 1)],
    [pt(25, -5.5), pt(25, 7.5)],
    [pt(0, -12), pt(0, 1)],
    [pt(17, 13), pt(17, 7)],
    [pt(0, 4.55), pt(8, 4.55)],
  ])
    check(start, end, ride, true);
  for (let t = 420; t < 1055; t += 17)
    for (const index of [0, 1]) check(pt(24, -7), shiftAt(t, index), ride);
  console.log(
    "PASS market, lake, school, nursery, trees and both workers across shifts",
    ride ? "mounted" : "on foot",
  );
}
const market = pt(-6, -6);
const shortcut = check(market, shiftAt(540, 0), true, true);
console.log("Mounted west lane", shortcut, lengthOf(market, shortcut));
assert(lengthOf(market, shortcut) < 12);
for (const g of goods) ground.wall(counterX(g), depotZ, 3.55, 1.4);
for (const riding of [false, true]) {
  for (const first of goods)
    for (const second of goods) {
      if (first === second) continue;
      const player = {
        ...merchant,
        education: {},
        errand: { order: [first, second], packed: 0 },
      };
      for (const item of [first, second, undefined]) {
        const goal = deliveryStop(player);
        assert(!goal.arrived);
        assert.equal(goal.x, item ? counterX(item) : merchant.x);
        check(player, goal, riding);
        player.x = goal.x;
        player.z = goal.z;
        assert(deliveryStop(player).arrived);
        player.errand.packed++;
      }
    }
  console.log(
    "PASS 12 ordered pairs from Edris through both stands and back",
    riding ? "mounted" : "on foot",
  );
}
const arrival = {
  x: 0,
  z: 5,
  minutes: 540,
  quest: { invited: false },
  education: {},
};
for (const riding of [false, true]) {
  let current = { ...arrival, riding };
  for (const key of [
    "hameed",
    "shelf",
    "bilal",
    "saleha",
    "home",
    "muhammad-jan",
    "mina",
    "hameed",
  ]) {
    const stop = newcomerStop(current, key, key);
    check(current, stop, riding);
    current = { ...current, x: stop.x, z: stop.z };
    const here = newcomerStop(current, key, key);
    assert(here.arrived, key);
    if (riding && (key === "home" || key === "shelf")) {
      assert.match(here.action, /Dismount/);
      const inside = newcomerStop({ ...current, riding: false }, key, key);
      check(current, inside, false);
    }
  }
  console.log(
    "PASS newcomer stops, school and home",
    riding ? "with dismounts" : "on foot",
  );
}
for (const minutes of [419, 420, 1139, 1140, 1440 + 420]) {
  const stop = newcomerStop(
    { ...arrival, x: 7, z: 0, minutes },
    "saleha",
    "lamp",
  );
  assert.equal(
    stop.action.includes("07:00"),
    minutes % 1440 < 420 || minutes % 1440 >= 1140,
  );
}
console.log("PASS market opening boundaries");
const a = pt(-20, 1),
  b = pt(-20, 6);
assert.equal(check(a, b, false).length, 1);
ground.wall(-20, 3, 2, 1);
check(a, b, false, true);
ground.wall(0, 0, 60, 1);
assert.deepEqual(route(pt(1, 1), pt(1, -1), false), []);
console.log(
  "PASS new wall invalidates cache and sealed route returns no bearing",
);
// A narrow gap is walkable but the donkey and cycle must go around.
const gate = new Ground();
gate.wall(-3, 0, 5, 1);
gate.wall(3, 0, 5, 1);
const find = navigatorFor(gate),
  south = pt(0, 2),
  north = pt(0, -2);
assert.equal(find(south, north, false).length, 1);
assert(find(south, north, true).length > 1);
assert.equal(find(south, north, false).length, 1);
assert.deepEqual(south, pt(0, 2));
assert.deepEqual(north, pt(0, -2));
console.log(
  "PASS switching travel mode changes the route and preserves player and target coordinates",
);
