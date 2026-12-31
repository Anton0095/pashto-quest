import * as T from "three";
import { ridgeVertex } from "./physics";
import { paint } from "./batches";

function surface() {
  const pos: number[] = [],
    colors: number[] = [];
  const face = (a: number[], b: number[], c: number[], tone: number) => {
    pos.push(...a, ...b, ...c);
    const color = new T.Color(tone);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  };
  function mesh() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return new T.Mesh(geo, paint);
  }
  return { face, mesh };
}

export function terrain() {
  const landscape = new T.Group();
  // A single top surface avoids drawing the ground, then each intersecting road.
  const floor = surface();
  const xs = [-85, -27, -24, -16, -12, -10, -3, 3, 10, 16, 27, 85];
  const zs = [-85, -23, -15, -9, -1, 5, 12, 15, 18, 23, 85];
  function fill(x: number, z: number, X: number, Z: number) {
    const mx = (x + X) / 2,
      mz = (z + Z) / 2;
    const road =
      (Math.abs(mz) < 23 && [-13, 0, 13].some((a) => Math.abs(mx - a) < 3)) ||
      (Math.abs(mx) < 27 && [-12, 2, 15].some((b) => Math.abs(mz - b) < 3));
    const point = (a: number, b: number) => [a, ridgeVertex(a, b), b];
    const nw = point(x, z),
      sw = point(x, Z),
      se = point(X, Z),
      ne = point(X, z);
    const tone = road ? 0xeac18a : 0xafbb69;
    floor.face(nw, sw, se, tone);
    floor.face(nw, se, ne, tone);
  }
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < zs.length; j++) {
      const x = xs[i - 1],
        z = zs[j - 1],
        X = xs[i],
        Z = zs[j];
      if (x < -12 && Z > 5) {
        const dx = X <= -24 ? X - x : 1,
          dz = z >= 15 ? Z - z : 1;
        for (let a = x; a < X; a += dx)
          for (let b = z; b < Z; b += dz) fill(a, b, a + dx, b + dz);
      } else fill(x, z, X, Z);
    }
  const ground = floor.mesh();
  ground.receiveShadow = true;
  ground.renderOrder = 2;
  landscape.add(ground);
  // Folded rock faces share a skyline. Each face looks inward.
  const ridge = surface();
  const polar = (i: number, r: number, h: number) => {
    const a = (i * Math.PI) / 36;
    return [r * Math.cos(a), h, r * Math.sin(a)];
  };
  const peaks = Array.from({ length: 72 }, (_, i) =>
    polar(
      i,
      54 + 4 * Math.cos(i * 1.84),
      9 + 5 * Math.sin(i * 1.7) + 9 * Math.abs(Math.cos(i * 2.14)),
    ),
  );
  for (let i = 0; i < 72; i++) {
    const a = peaks[i],
      b = peaks[(i + 1) % 72];
    const l = polar(i, 42, -1),
      r = polar(i + 1, 42, -1);
    const m = polar(i + 0.44, 46, Math.min(a[1], b[1]) * 0.63);
    const snow = (v: number[]) => (v[1] > 18 ? 0xffefdc : 0xaa8891);
    const blend = (p: number[], q: number[], f: number) =>
      p.map((v, j) => v + (q[j] - v) * f);
    const cap = blend(a, b, 0.5);
    for (const [top, left, right, tone] of [
      [a, l, m, 0x967d85],
      [a, m, cap, 0xb39592],
      [b, cap, m, 0x826c87],
      [b, m, r, 0x786880],
    ] as const) {
      const x = blend(top, left, 0.23),
        y = blend(top, right, 0.23);
      ridge.face(top, x, y, snow(top));
      ridge.face(x, left, right, tone);
      ridge.face(x, right, y, tone);
    }
    ridge.face(l, r, m, i % 2 ? 0x736882 : 0x81737d);
  }
  const mountains = ridge.mesh();
  mountains.renderOrder = 3;
  landscape.add(mountains);
  return landscape;
}
