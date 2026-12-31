import assert from "node:assert/strict";
import * as T from "three";
import { covered, wallPanels, screenVillage } from "./visibility.ts";

const eye = new T.Vector3(0, 1.6, 0);
const panels = wallPanels([[0, 0]]);
const box = (x, y, z, size = 1) =>
  new T.Box3().setFromCenterAndSize(
    new T.Vector3(x, y, z),
    new T.Vector3().setScalar(size),
  );
assert(covered(eye, box(0, 1, -8), panels));
assert(covered(eye, box(-5, 1, 0), panels));
assert(covered(eye, box(4, 1, 6), panels));
assert(!covered(eye, box(0, 1, 6), panels)); // doorway
assert(!covered(eye, box(2, 1, 6), panels)); // straddles jamb
assert(!covered(eye, box(0, 5, -5), panels)); // above wall
assert(!covered(eye, box(0, 1, -2.6), panels));
assert(!covered(new T.Vector3(0, 1, -2.59), box(0, 1, -6), panels));

// Check conservative bounds against explicit camera rays to all corners.
let seed = 25;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
let hidden = 0;
for (let i = 0; i < 4000; i++) {
  const origin = new T.Vector3(
    random() * 16 - 8,
    random() * 5,
    random() * 16 - 8,
  );
  const b = box(
    random() * 20 - 10,
    random() * 4,
    random() * 20 - 10,
    random() * 3,
  );
  if (!covered(origin, b, panels)) continue;
  hidden++;
  assert(
    panels.some(({ side, depth, left, right }) => {
      const d = side ? "x" : "z",
        u = side ? "z" : "x";
      for (const x of [b.min.x, b.max.x])
        for (const y of [b.min.y, b.max.y])
          for (const z of [b.min.z, b.max.z]) {
            const point = new T.Vector3(x, y, z);
            const t = (depth - origin[d]) / (point[d] - origin[d]);
            if (!(t > 0 && t < 1)) return false;
            point.lerp(origin, 1 - t);
            if (
              point[u] < left ||
              point[u] > right ||
              point.y <= 0.02 ||
              point.y >= 3.18
            )
              return false;
          }
      return true;
    }),
  );
}
assert(hidden > 100);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, 1, 0.035, 140),
  paint = new T.MeshBasicMaterial();
camera.position.copy(eye);
camera.updateMatrixWorld();
function mesh(z) {
  const m = new T.Mesh(new T.BoxGeometry(), paint);
  m.position.set(0, 1, z);
  scene.add(m);
  return m;
}
const back = mesh(-8),
  front = mesh(-2),
  behind = mesh(8),
  dynamic = mesh(-8),
  disabled = mesh(-8);
disabled.visible = false;
dynamic.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
scene.updateMatrixWorld();
screenVillage(scene, paint, [[0, 0]]);
const shadowMap = { enabled: true, autoUpdate: false, needsUpdate: true };
scene.onBeforeRender({ shadowMap }, scene, camera);
assert(back.visible && behind.visible);
scene.onAfterRender();
shadowMap.needsUpdate = false;
scene.onBeforeRender({ shadowMap }, scene, camera);
assert(!back.visible && !behind.visible && front.visible && dynamic.visible);
scene.onAfterRender();
assert(back.visible && behind.visible && !disabled.visible);
console.log(
  "Wall, doorway, frustum, shadow and restoration checks passed.",
  hidden,
  "occluded boxes verified by ray tests.",
);

// Repeated frames can reuse bounds only while both transform and buffer match.
function drawn(mesh) {
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  scene.onBeforeRender({ shadowMap }, scene, camera);
  const visible = mesh.visible;
  scene.onAfterRender();
  return visible;
}
assert(!drawn(back));
back.position.z = -1;
assert(drawn(back));
const original = back.geometry;
back.geometry = new T.BoxGeometry().translate(0, 0, -7);
assert(!drawn(back));
back.geometry = original;
assert(drawn(back));
camera.rotation.y = Math.PI;
assert(!drawn(back));
assert(drawn(behind));
camera.rotation.y = 0;
assert(drawn(back));
camera.far = 0.3;
camera.updateProjectionMatrix();
assert(!drawn(back));
console.log(
  "Visibility cache follows transforms, geometry swaps, turns and clipping changes.",
);
