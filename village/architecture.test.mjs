import { build } from "esbuild";
import assert from "node:assert/strict";
import { plugin } from "./bridge.mjs";

const code = (
  await build({
    stdin: {
      contents:
        "export {house} from './architecture';export {part} from './world';export {buildings,Ground} from './physics';export {readingDesk} from './desk'",
      resolveDir: process.cwd(),
    },
    plugins: [plugin],
    write: false,
    bundle: true,
    format: "esm",
  })
).outputFiles[0].text;
const { house, part, buildings, Ground, readingDesk } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const ground = new Ground(),
  baseline = new Ground();
const models = buildings.map(([x, z], i) => {
  for (const s of [-1, 1]) {
    baseline.wall(x + s * 3.4, z, 0.4, 5.5);
    baseline.wall(x + s * 2.22, z + 2.6, 2.78, 0.4);
    baseline.wall(x + s * 0.86, z + 2.81, 0.16, 0.21);
  }
  baseline.wall(x, z - 2.6, 7, 0.36);
  baseline.wall(x - 2, z - 1.65, 1.8, 0.82);
  return house(part, ground, x, z, i);
});
assert.deepEqual(ground.walls, baseline.walls);
for (const [i, [x, z]] of buildings.entries()) {
  const { room, shell, clock } = models[i];
  assert.equal(!!clock, i === 0);
  assert.equal(room.children.length, 1);
  assert.equal(room.children[0].castShadow, false);
  assert.equal(shell.children[0].castShadow, true);
  for (const group of [room, shell])
    group.traverse((o) => {
      if (!o.geometry) return;
      for (const a of Object.values(o.geometry.attributes))
        assert(a.array.every(Number.isFinite));
    });
  const p = { x, z: z + 4 };
  ground.move(p, 0, -5);
  assert(Math.abs(p.z - z + 1) < 1e-7);
  ground.move(p, 0, 5);
  assert(Math.abs(p.z - z - 4) < 1e-7);
}
console.log(
  "PASS identical five collision footprints, finite geometry, doorways and single furnishing batch per room",
);
const school = models[0];
const [hour, minute] = school.shell.children.slice(1);
for (const t of [0, 1, 185, 563, 720, 845, 1440, 2003]) {
  school.clock(t);
  const close = (v) =>
    assert(Math.abs(Math.sin(v)) < 1e-9 && Math.cos(v) > 0.99999);
  close(hour.rotation.z + (t * Math.PI) / 360);
  close(minute.rotation.z + (t * Math.PI) / 30);
}
console.log(
  "PASS school clock hour and minute hands, noon, midnight and next day",
);
const p = { x: -16, z: -5.4, education: {} };
assert(readingDesk(p).available());
for (const patch of [
  { visit: {} },
  { education: { activeChallenge: {} } },
  { riding: true },
  { errand: { cycling: true } },
  { z: -8.3 },
  { z: -2 },
  { x: -14 },
]) {
  assert(!readingDesk({ ...p, ...patch }).available(), JSON.stringify(patch));
}
console.log("PASS desk range, north wall, riding and lesson gates");
