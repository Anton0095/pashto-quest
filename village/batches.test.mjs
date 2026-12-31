import assert from "node:assert/strict";
import * as T from "three";
import { landscape, rig, restMesh } from "./batches.ts";

const material = new T.MeshLambertMaterial({ color: 0x759819 });
const root = new T.Group();
const cube = new T.BoxGeometry();
for (const x of [-1, 1]) {
  const m = new T.Mesh(cube, material);
  m.position.x = x;
  m.scale.set(0.5, 3, 1);
  m.rotation.z = 0.6;
  root.add(m);
}
rig(root);
const indexed = root.children[0].geometry;
assert.equal(indexed.index.count, 72);
assert.equal(indexed.attributes.position.count, 48);
assert.equal(cube.attributes.position.count, 24);
assert(cube.attributes.uv);
const copy = restMesh(root).geometry.toNonIndexed();
const normals = copy.attributes.normal.clone();
copy.computeVertexNormals();
normals.array.forEach((value, i) =>
  assert(Math.abs(value - copy.attributes.normal.array[i]) < 1e-5),
);
console.log(
  "PASS indexed faces, reusable source, pose and transformed flat normals",
);

const land = new T.Group(),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera();
const tree = new T.Mesh(new T.DodecahedronGeometry(0.5), material);
tree.userData.crown = true;
const rock = new T.Mesh(cube, material);
rock.scale.setScalar(0.1);
land.add(tree, rock);
const show = landscape(land, scene);
const exterior = scene.children[0];
const [canopy, detail] = exterior.children;
const near = canopy.geometry;
function view(x, low = false, inside = false) {
  camera.position.x = x;
  show(camera, low, inside);
  return canopy.geometry;
}
const far = view(22);
assert(far.index.count < near.index.count);
assert(!detail.visible);
assert.equal(view(19), far);
assert(detail.visible);
assert.equal(view(18), near);
assert.equal(view(19), near);
assert.equal(view(19, true), far);
assert(!detail.visible);
assert.equal(view(11, true), near);
assert.equal(view(14, true), near);
assert.equal(view(15, true), far);
view(0, true, true);
assert(!exterior.visible);
view(0, true);
assert(exterior.visible && detail.visible);
console.log(
  "PASS near/far geometry reuse, hysteresis, detail distance and indoor exit",
);
