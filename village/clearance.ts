import type { Ground, Point } from "./physics";

// Choose the closest safe space around the player. A small preference for
// the last rendered position keeps a passer-by on the same side at crossings.
export function yieldSpace(
  r: Point,
  p: Point,
  ground: Ground,
  riding: boolean,
  others: Point[],
  last?: Point,
) {
  const radius = riding ? 1.15 : 0.78;
  const distance = Math.hypot(r.x - p.x, r.z - p.z);
  if (distance > radius + 0.64) return;
  const clear = (x: number, z: number) =>
    others.every((o) => Math.hypot(o.x - x, o.z - z) >= 0.61);
  if (distance >= radius && clear(r.x, r.z)) return;
  let angle = Math.atan2(r.x - p.x, r.z - p.z);
  if (
    last &&
    distance < radius &&
    Math.hypot(last.x - p.x, last.z - p.z) < radius + 0.32
  ) {
    const prev = Math.atan2(last.x - p.x, last.z - p.z);
    const diff = angle - prev;
    angle =
      prev +
      Math.max(
        -0.29,
        Math.min(0.29, Math.atan2(Math.sin(diff), Math.cos(diff))),
      );
  }
  for (let i = 0; i < 24; i++) {
    const a = angle + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 12;
    const x = p.x + radius * Math.sin(a),
      z = p.z + radius * Math.cos(a);
    if (
      Math.hypot(x - r.x, z - r.z) > radius + 0.3 ||
      !clear(x, z) ||
      !ground.free(x, z, 0.29) ||
      !ground.free((r.x + x) / 2, (r.z + z) / 2, 0.29)
    )
      continue;
    r.x = x;
    r.z = z;
    return;
  }
}
