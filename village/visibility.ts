import * as T from "three";

// Each rectangle lies entirely inside a solid wall. A box is hidden only
// when all eight corners project inside the SAME rectangle. Never bridge
// the open southern entrance, or combine partial coverage from two walls.
export function wallPanels(houses: number[][]) {
  return houses.flatMap(([x, z]) => [
    { side: false, depth: z - 2.6, left: x - 3.48, right: x + 3.48 },
    ...[-1, 1].flatMap((sign) => [
      { side: true, depth: x + sign * 3.4, left: z - 2.73, right: z + 2.73 },
      {
        side: false,
        depth: z + 2.6,
        left: x + sign * 2.22 - 1.37,
        right: x + sign * 2.22 + 1.37,
      },
    ]),
  ]);
}
export function covered(
  eye: T.Vector3,
  box: T.Box3,
  panels: ReturnType<typeof wallPanels>,
) {
  const { min, max } = box;
  for (const { side, depth, left, right } of panels) {
    const start = side ? eye.x : eye.z;
    // Leave room for the near clip plane when brushing against a wall.
    if (Math.abs(start - depth) < 0.15) continue;
    const near = side ? min.x : min.z,
      far = side ? max.x : max.z;
    if (!((start < depth && depth < near) || (start > depth && depth > far)))
      continue;
    const u = side ? eye.z : eye.x;
    const lo = (side ? min.z : min.x) - u,
      hi = (side ? max.z : max.x) - u;
    const a = (depth - start) / (near - start),
      b = (depth - start) / (far - start);
    if (
      u + Math.min(lo * a, lo * b) < left ||
      u + Math.max(hi * a, hi * b) > right
    )
      continue;
    const bottom = min.y - eye.y,
      top = max.y - eye.y;
    if (
      eye.y + Math.min(bottom * a, bottom * b) > 0.02 &&
      eye.y + Math.max(top * a, top * b) < 3.18
    )
      return true;
  }
  return false;
}

// Three has updated world matrices at this point, but has not yet built
// its draw list. Keep the original visibility flags for the simulation.
export function screenVillage(
  scene: T.Scene,
  paint: T.Material,
  houses: number[][],
) {
  const panels = wallPanels(houses);
  const hidden: T.Mesh[] = [],
    bounds = new T.Box3(),
    frustum = new T.Frustum(),
    matrix = new T.Matrix4();
  scene.onBeforeRender = (renderer, _, camera) => {
    if (
      renderer.shadowMap.enabled &&
      (renderer.shadowMap.autoUpdate || renderer.shadowMap.needsUpdate)
    )
      return;
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    scene.traverseVisible((o) => {
      if (
        !(o instanceof T.Mesh) ||
        o.material !== paint ||
        o.children.length ||
        !o.frustumCulled
      )
        return;
      const geo = o.geometry;
      if (geo.attributes.position.usage !== T.StaticDrawUsage) return;
      if (!geo.boundingBox) geo.computeBoundingBox();
      bounds.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);
      if (
        !frustum.intersectsBox(bounds) ||
        covered(camera.position, bounds, panels)
      ) {
        o.visible = false;
        hidden.push(o);
      }
    });
  };
  scene.onAfterRender = () => {
    for (const o of hidden) o.visible = true;
    hidden.length = 0;
  };
}
