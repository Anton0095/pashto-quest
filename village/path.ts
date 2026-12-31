import {
  clearance,
  indoorBounds,
  buildings,
  type Point,
  type Ground,
} from "./physics";

const scale = 4,
  width = 52 * scale + 1,
  height = 44 * scale + 1,
  size = width * height;
const cell = (x: number, z: number) => z * width + x;
const point = (i: number) => ({
  x: (i % width) / scale - 26,
  z: Math.floor(i / width) / scale - 22,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
type Box = number[];
const square = (n: number) => n * n;
function gap(p: Point, [l, n, h, s]: Box) {
  return (
    square(Math.max(0, l - p.x, p.x - h)) +
    square(Math.max(0, n - p.z, p.z - s))
  );
}

// Separating axes of a rectangle and a line segment. For rounded clearance,
// also test the endpoints against the box and its corners against the line.
function clear(a: Point, b: Point, boxes: Box[], radius: number) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    len = dx * dx + dz * dz;
  const minX = Math.min(a.x, b.x),
    maxX = Math.max(a.x, b.x),
    minZ = Math.min(a.z, b.z),
    maxZ = Math.max(a.z, b.z);
  const pad = radius + 0.105;
  for (const box of boxes) {
    const [l, n, h, s] = box;
    if (minX > h + pad || maxX < l - pad || minZ > s + pad || maxZ < n - pad)
      continue;
    const centre = dx * (n + s - 2 * a.z) - dz * (l + h - 2 * a.x);
    const extent = Math.abs(dx) * (s - n) + Math.abs(dz) * (h - l);
    if (
      minX <= h &&
      maxX >= l &&
      minZ <= s &&
      maxZ >= n &&
      Math.abs(centre) <= extent
    )
      return false;
    if (!radius) continue;
    // A player already beside a wall can still move away from it.
    const limit = Math.min(square(pad), gap(a, box), gap(b, box));
    if (limit + 1e-9 < square(radius)) return false;
    for (const x of [l, h])
      for (const z of [n, s]) {
        const t = (x - a.x) * dx + (z - a.z) * dz;
        if (
          t > 0 &&
          t < len &&
          square((x - a.x) * dz - (z - a.z) * dx) < (limit - 1e-9) * len
        )
          return false;
      }
  }
  return true;
}

function grid(ground: Ground, riding: boolean) {
  const radius = clearance(riding);
  const doors = riding ? indoorBounds : [];
  const visible = (a: Point, b: Point) =>
    clear(a, b, ground.walls, radius) && clear(a, b, doors, 0);
  // Rasterise only the footprints, with a blocked rim to prevent row wrap.
  const blocked = new Uint8Array(size),
    parent = new Int32Array(size),
    queue = new Int32Array(size);
  blocked.fill(1, 0, width);
  blocked.fill(1, size - width);
  for (let i = 0; i < size; i += width) blocked[i] = blocked[i + width - 1] = 1;
  function mark([l, n, h, s]: Box, pad: number) {
    const left = Math.max(0, Math.ceil((l + 26 - pad) * scale)),
      right = Math.min(width - 1, Math.floor((h + 26 + pad) * scale));
    if (left > right) return;
    for (
      let z = Math.max(0, Math.ceil((n + 22 - pad) * scale));
      z <= Math.min(height - 1, Math.floor((s + 22 + pad) * scale));
      z++
    )
      blocked.fill(1, cell(left, z), cell(right, z) + 1);
  }
  // Extra space beyond the physical radius. The mounted west lane runs
  // 0.65 m from the library wall at the closest quarter-metre grid point.
  for (const box of ground.walls) mark(box, radius + (riding ? 0.055 : 0.12));
  for (const box of doors) mark(box, 0.06);
  function anchor(p: Point) {
    const x = Math.round((p.x + 26) * scale),
      z = Math.round((p.z + 22) * scale);
    let best = -1,
      dist = Infinity;
    for (let j = Math.max(1, z - 5); j <= Math.min(height - 2, z + 5); j++)
      for (let i = Math.max(1, x - 5); i <= Math.min(width - 2, x + 5); i++) {
        const id = cell(i, j);
        if (blocked[id]) continue;
        const q = point(id),
          d = distance(p, q);
        if (d < dist && visible(p, q)) {
          dist = d;
          best = id;
        }
      }
    return best;
  }
  // Four-way breadth-first search keeps the path from cutting blocked corners.
  function search(a: Point, b: Point) {
    const start = anchor(a),
      end = anchor(b);
    if (start < 0 || end < 0) return [];
    parent.fill(-1);
    parent[start] = start;
    queue[0] = start;
    let count = 1;
    const offsets = [1, -1, width, -width];
    for (let head = 0; head < count && parent[end] < 0; head++) {
      const u = queue[head];
      for (const offset of offsets) {
        const v = u + offset;
        if (!blocked[v] && parent[v] === -1) {
          parent[v] = u;
          queue[count++] = v;
        }
      }
    }
    if (parent[end] < 0) return [];
    const chain = [b];
    for (let i = end; ; i = parent[i]) {
      chain.push(point(i));
      if (i === start) break;
    }
    const path: Point[] = [];
    let from = a;
    // The chain is reversed. Take the farthest reachable bend at every step.
    for (let i = chain.length - 1; i >= 0; ) {
      let j = 0;
      while (j <= i && !visible(from, chain[j])) j++;
      if (j > i) return [];
      from = chain[j];
      path.push(from);
      i = j - 1;
    }
    return path;
  }
  return { visible, search };
}

export function navigatorFor(ground: Ground) {
  let mesh: ReturnType<typeof grid> | undefined,
    walls = -1,
    mounted = false;
  let path: Point[] = [],
    origin: Point | undefined,
    destination: Point | undefined;
  function route(p: Point, target: Point, riding: boolean): Point[] {
    if (!mesh || walls !== ground.walls.length || mounted !== riding) {
      mounted = riding;
      walls = ground.walls.length;
      mesh = grid(ground, riding);
      path = [];
    }
    const end = { x: target.x, z: target.z };
    if (mesh.visible(p, end)) return (path = [end]);
    if (
      path.length > 1 &&
      origin &&
      destination &&
      distance(origin, p) < 2 &&
      distance(destination, end) < 0.85 &&
      mesh.visible(path[path.length - 2], end)
    ) {
      path[path.length - 1] = end;
      while (path.length > 1 && mesh.visible(p, path[1])) path.shift();
      if (mesh.visible(p, path[0])) return path;
    }
    origin = { x: p.x, z: p.z };
    destination = end;
    // Aim through the centre of an open doorway whenever the approach is clear.
    const room =
      !riding &&
      buildings.find(
        ([x, z]) => Math.abs(p.x - x) < 3.2 && Math.abs(p.z - z) < 2.4,
      );
    if (room) {
      const exit = { x: room[0], z: room[1] + 3.5 };
      if (mesh.visible(origin, exit)) {
        const outside = mesh.visible(exit, end)
          ? [end]
          : mesh.search(exit, end);
        if (outside.length) return (path = [exit, ...outside]);
      }
    }
    path = mesh.search(origin, end);
    return path;
  }
  return route;
}
export type Navigator = ReturnType<typeof navigatorFor>;
export function lengthOf(from: Point, path: Point[]) {
  let length = 0;
  for (const p of path) {
    length += distance(from, p);
    from = p;
  }
  return length;
}
