import assert from "node:assert/strict";
import * as T from "three";
import {
  landscape,
  rig,
  restMesh,
  limbBatch,
  shareCastGeometry,
  paint,
} from "./batches.ts";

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

// Compare the moving geometry to the same two rigid segments under a
// transformed parent. A second pose must reuse the original buffer.
const player = new T.Group(),
  arm = new T.Group(),
  hand = new T.Group();
player.position.set(18, 1, 3);
player.rotation.y = 0.71;
player.add(arm);
arm.position.set(0.3, 1, 0);
arm.add(hand);
hand.position.y = -0.24;
arm.add(new T.Mesh(cube, material));
hand.add(new T.Mesh(cube, material));
rig(player);
const update = limbBatch(player, [arm]);
const batch = player.children.at(-1);
const positions = batch.geometry.attributes.position;
assert(!arm.visible);
for (let i = 0; i < 90; i++) {
  arm.rotation.x = 0.7 * Math.sin(i * 0.1);
  hand.rotation.z = -0.9 * Math.cos(i * 0.11);
  update();
  player.updateMatrixWorld(true);
  assert.equal(batch.geometry.attributes.position, positions);
  const expected = restMeshFromSources();
  function restMeshFromSources() {
    arm.visible = true;
    batch.visible = false;
    const mesh = restMesh(player);
    arm.visible = false;
    batch.visible = true;
    return mesh.geometry;
  }
  for (const attribute of ["position", "normal"]) {
    const reference = expected.attributes[attribute].array;
    assert.equal(
      batch.geometry.attributes[attribute].array.length,
      reference.length,
    );
    batch.geometry.attributes[attribute].array.forEach((n, j) =>
      assert(Math.abs(n - reference[j]) < 1e-5),
    );
  }
}
console.log(
  "PASS 90 articulated poses match source positions and normals in one buffer",
);

// Mesh transforms belong to actors. Only equal, immutable geometry can share.
function castPart() {
  const group = new T.Group();
  const mesh = new T.Mesh(indexed.clone(), paint);
  group.add(mesh);
  return { group, mesh };
}
const cast = Array.from({ length: 9 }, castPart);
const [
  base,
  twin,
  repainted,
  animated,
  reordered,
  changed,
  partial,
  custom,
  separate,
] = cast.map((c) => c.mesh);
twin.position.y = 4;
twin.rotation.z = 0.5;
twin.visible = false;
repainted.geometry.attributes.color.setX(0, 0.12);
animated.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
reordered.geometry.index.setX(0, 1 + reordered.geometry.index.getX(0));
changed.geometry.attributes.normal.setX(0, 0.25);
partial.geometry.setDrawRange(0, 3);
custom.material = material;
shareCastGeometry(cast.slice(0, -1).map((c) => c.group));
shareCastGeometry([cast.at(-1).group]);
assert.equal(base.geometry, twin.geometry);
assert.equal(base.position.y, 0);
assert.equal(base.visible, true);
assert.equal(twin.position.y, 4);
assert.equal(twin.rotation.z, 0.5);
assert.equal(twin.visible, false);
for (const o of [
  repainted,
  animated,
  reordered,
  changed,
  partial,
  custom,
  separate,
])
  assert.notEqual(base.geometry, o.geometry);
console.log(
  "PASS resident geometry reuse, independent poses, attribute/index differences, dynamic buffers and pool lifetime",
);
