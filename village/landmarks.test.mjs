import assert from "node:assert/strict";
import { build } from "esbuild";
import { plugin } from "./bridge.mjs";

const result = await build({
  stdin: {
    contents: `
    export { court } from "./court";
    export { stall } from "./cargo";
    export { goods } from "./orders";
    export { landmarkDetail } from "./batches";
    export { PerspectiveCamera } from "three";
  `,
    resolveDir: process.cwd(),
  },
  plugins: [plugin],
  write: false,
  bundle: true,
  format: "esm",
});
const { court, stall, goods, landmarkDetail, PerspectiveCamera } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].text).toString("base64")
);
const camera = new PerspectiveCamera(60);
for (const name of [...goods, "court"]) {
  const make = (low) => (name === "court" ? court(low) : stall(name, low));
  const near = make(false),
    far = make(true);
  assert(near.position.equals(far.position));
  const select = landmarkDetail(near, far);
  const mesh = near.children[0],
    full = mesh.geometry,
    simple = far.children[0].geometry;
  for (const group of [near, far]) {
    assert.equal(group.children.length, 1);
    const g = group.children[0].geometry;
    for (const attribute of Object.values(g.attributes))
      assert(attribute.array.every(Number.isFinite));
    g.computeBoundingBox();
  }
  assert(full.boundingBox.min.distanceTo(simple.boundingBox.min) < 0.05);
  assert(full.boundingBox.max.distanceTo(simple.boundingBox.max) < 0.05);
  assert(simple.index.count < full.index.count * 0.51);
  function at(gap, low = true, fov = 60) {
    camera.position.copy(near.position);
    camera.position.y = 1.6;
    camera.position.z += full.boundingBox.max.z + gap;
    camera.fov = fov;
    select(camera, low);
    return mesh.geometry;
  }
  for (let j = 0; j < 100; j++) {
    assert(at(15) === full);
    assert(at(17) === simple);
    assert(at(15) === simple);
    assert(at(13) === full);
    assert(at(30) === simple);
    assert(at(30, false) === full);
    assert(at(30) === simple);
    assert(at(30, true, 40) === full);
  }
  console.log(
    "PASS",
    name,
    "one mesh, stable bounds, 100 switches, zoom, normal quality, triangles",
    full.index.count / 3,
    simple.index.count / 3,
  );
}
