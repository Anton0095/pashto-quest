import assert from "node:assert/strict";
import { Ground } from "./physics.ts";
const g = new Ground();
g.wall(-2, 0, 2.5, 0.4);
g.wall(2, 0, 2.5, 0.4);
let p = { x: 0, z: 2 };
g.move(p, 0, -4);
assert.ok(p.z < -1.9);
p = { x: 2, z: 2 };
g.move(p, 0, -5);
assert.ok(p.z > 0.5 && p.z < 0.62);
assert.ok(g.boom(p, 0, -1) < 0.3);
g.move(p, 1, -1);
assert.ok(p.x > 2.9 && p.z > 0.5);
console.log("Pass: doorway, swept movement, wall slide and camera");
import { calendar, shiftAt } from "./calendar.ts";
assert.equal(calendar(540).weather, "Clear");
assert.equal(calendar(900).weather, "Rain");
assert.equal(calendar(9 * 1440).weather, "Snow");
assert.equal(calendar(1440).light, 0);
assert.notDeepEqual(shiftAt(540, 0), shiftAt(900, 0));
assert.deepEqual(shiftAt(540, 0), shiftAt(1980, 0));
assert.ok(!g.free(24, 1));
const mount = { x: -7, z: 13 };
g.move(mount, 0, -4, true);
assert.ok(mount.z >= 12.28);
console.log("Pass: weather, seasons, schedule, lake and riding boundary");
import { elevation, ridgeVertex, tilt } from "./physics.ts";
for (let x = -26; x <= 26; x++)
  for (let z = -22; z <= 22; z++) {
    assert.equal(elevation(x, z), ridgeVertex(x, z));
    if (x >= -12 || z <= 5) assert.equal(elevation(x, z), 0);
    for (const [u, v] of [
      [0.2, 0.75],
      [0.75, 0.2],
      [0.5, 0.5],
    ]) {
      const h = elevation(x + u, z + v);
      assert(h >= 0 && h <= 4.800001);
      assert(Math.abs(h - elevation(x + u + 0.001, z + v)) < 0.00061);
      assert(Math.abs(h - elevation(x + u, z + v + 0.001)) < 0.00073);
    }
  }
assert.equal(elevation(-25, 17), 4.8);
assert(tilt(-18, 16, -Math.PI / 2).pitch < 0);
assert(tilt(-18, 16, Math.PI / 2).pitch > 0);
console.log("PASS ridge heights, terrain bounds and mount direction");
