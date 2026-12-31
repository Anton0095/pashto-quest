export const buildings = [
  [0, -6],
  [-7, 9],
  [8, 9],
  [-14, -5],
  [14, -5],
];
export type Point = { x: number; z: number };
export const clearance = (riding: boolean) => (riding ? 0.58 : 0.31);
export const indoorBounds = buildings.map(([x, z]) => [
  x - 3.7,
  z - 3.28,
  x + 3.7,
  z + 3.28,
]);
export class Ground {
  constructor() {
    for (let j = -5; j <= 5; j++)
      this.wall(29, 1 + j, 16 * Math.sqrt(1 - (j / 6) ** 2), 1.05);
  }
  outdoors(x: number, z: number) {
    return !indoorBounds.some(
      ([l, n, h, s]) => x > l && x < h && z > n && z < s,
    );
  }
  walls: number[][] = [];
  wall(x: number, z: number, w: number, d: number) {
    this.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  }
  free(x: number, z: number, r = 0.31) {
    return (
      Math.abs(x) < 26 &&
      Math.abs(z) < 22 &&
      !this.walls.some(
        ([l, n, h, s]) =>
          Math.hypot(
            x - Math.max(l, Math.min(x, h)),
            z - Math.max(n, Math.min(z, s)),
          ) < r,
      )
    );
  }
  move(p: Point, dx: number, dz: number, riding = false) {
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
    for (let i = 0; i < count; i++) {
      if (
        this.free(p.x + dx / count, p.z, clearance(riding)) &&
        (!riding || this.outdoors(p.x + dx / count, p.z))
      )
        p.x += dx / count;
      if (
        this.free(p.x, p.z + dz / count, clearance(riding)) &&
        (!riding || this.outdoors(p.x, p.z + dz / count))
      )
        p.z += dz / count;
    }
  }
  boom(p: Point, s: number, c: number) {
    let d = 0;
    while (
      d < 4.4 &&
      !buildings.some(
        ([x, z]) =>
          Math.abs(p.x - s * (d + 0.08) - x) < 1.1 &&
          Math.abs(p.z + c * (d + 0.08) - z - 2.6) < 0.34,
      ) &&
      this.free(p.x - s * (d + 0.08), p.z + c * (d + 0.08), 0.19)
    )
      d += 0.08;
    return d;
  }
}

// The southwest ridge joins flat ground before the houses and the west market.
// The renderer and movement sample the same two triangles in each metre square.
function smooth(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}
export function ridgeVertex(x: number, z: number) {
  return 4.8 * smooth((-x - 12) / 12) * smooth((z - 5) / 10);
}
export function elevation(x: number, z: number) {
  if (x >= -12 || z <= 5) return 0;
  const a = Math.floor(x),
    b = Math.floor(z),
    u = x - a,
    v = z - b;
  const nw = ridgeVertex(a, b),
    se = ridgeVertex(a + 1, b + 1);
  return u < v
    ? (1 - v) * nw + (v - u) * ridgeVertex(a, b + 1) + u * se
    : (1 - u) * nw + (u - v) * ridgeVertex(a + 1, b) + v * se;
}
export function tilt(x: number, z: number, yaw: number) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  const rise = (a: number, b: number) =>
    elevation(x + a * 0.5, z + b * 0.5) - elevation(x - a * 0.5, z - b * 0.5);
  return { pitch: -Math.atan(rise(s, c)), roll: Math.atan(rise(c, -s)) };
}
