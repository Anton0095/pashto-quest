import * as T from "three";
import type { part } from "./world";

// Horizontal elliptical sections, bottom to top. A flat panel faces forward.
// Width and depth measure the distance between opposing panels.
type Ring = [number, number, number, number?];
function shape(...rings: Ring[]) {
  const xyz: number[] = [],
    faces: number[] = [];
  const n = 8,
    step = (2 * Math.PI) / n,
    d = 2 * Math.cos(step / 2);
  for (const [j, [y, w, h, z = 0]] of rings.entries()) {
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * step;
      xyz.push((w * Math.sin(a)) / d, y, z + (h * Math.cos(a)) / d);
      const u = j * n + i,
        v = j * n + ((i + 1) % n);
      if (j) faces.push(u - n, v - n, u, u, v - n, v);
    }
  }
  const top = (rings.length - 1) * n;
  for (let i = 1; i < n - 1; i++)
    faces.push(0, i + 1, i, top, top + i, top + i + 1);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setIndex(faces);
  return geo;
}
const face = shape(
  [1.337, 0.15, 0.21, 0.025],
  [1.425, 0.352, 0.338, 0.014],
  [1.562, 0.41, 0.392],
  [1.68, 0.384, 0.364],
  [1.758, 0.245, 0.26],
);
const shirt = shape(
  [0.5, 0.546, 0.428],
  [0.85, 0.405, 0.321],
  [1.15, 0.46, 0.34],
  [1.215, 0.357, 0.29],
  [1.26, 0.178, 0.207],
);
const trim = shape([0.53, 0.542, 0.424], [0.558, 0.531, 0.418]);
const vest = shape(
  [0.805, 0.45, 0.37],
  [1.13, 0.479, 0.376],
  [1.208, 0.408, 0.322],
  [1.243, 0.25, 0.27],
);
const cap = shape(
  [1.696, 0.471, 0.439],
  [1.746, 0.47, 0.44],
  [1.82, 0.424, 0.412],
  [1.846, 0.247, 0.25],
);
const rim = shape([1.689, 0.48, 0.458], [1.752, 0.49, 0.458]);
const wrap = shape(
  [1.17, 0.546, 0.36, -0.058],
  [1.31, 0.52, 0.365, -0.043],
  [1.63, 0.502, 0.398, -0.048],
  [1.762, 0.424, 0.37, -0.022],
  [1.822, 0.202, 0.247, -0.014],
);
const hairline = shape(
  [1.559, 0.433, 0.317, -0.062],
  [1.655, 0.44, 0.42, -0.008],
  [1.743, 0.419, 0.401, -0.012],
  [1.79, 0.266, 0.32, -0.015],
);
const gem = new T.IcosahedronGeometry(0.5);
const stitch = new T.PlaneGeometry(1, 1);
const bead = new T.OctahedronGeometry(0.5);
const midnight = 0x263449,
  ochre = 0xeaa749,
  flax = 0xffdfa1,
  dark = 0x251f28;
export const sleeve = shape(
  [-0.262, 0.137, 0.151],
  [-0.095, 0.159, 0.181],
  [0.029, 0.15, 0.152],
  [0.062, 0.074, 0.084],
);
export const cuff = shape([-0.177, 0.128, 0.144], [0.022, 0.144, 0.161]);
export const thigh = shape(
  [-0.284, 0.171, 0.183],
  [-0.131, 0.231, 0.241],
  [0.018, 0.18, 0.193],
);
export const shin = shape(
  [-0.269, 0.123, 0.136],
  [-0.191, 0.177, 0.202],
  [-0.081, 0.198, 0.226],
  [0.021, 0.168, 0.18],
);
export const shoe = shape(
  [-0.073, 0.181, 0.315, 0.05],
  [-0.035, 0.19, 0.326, 0.05],
  [0.03, 0.175, 0.295, 0.046],
  [0.077, 0.14, 0.173, -0.012],
);

export function tailor(
  draw: typeof part,
  g: T.Group,
  coat: number,
  skin: number,
  hat: boolean,
  hair: number,
  scarf: boolean,
) {
  const shell = (geometry: T.BufferGeometry, color: number) =>
    draw(g, 0, 0, 0, 1, 1, 1, color, geometry);
  const accent = coat === 0x297876 || coat === 0x3775a2 ? 0x183c48 : midnight;
  shell(shirt, coat);
  shell(trim, ochre);
  shell(vest, accent);
  draw(g, 0, 1.294, 0, 0.165, 0.213, 0.172, skin);
  shell(face, skin);
  shell(hairline, hair);
  draw(g, 0, 1.544, -0.14, 0.387, 0.286, 0.154, hair, gem);
  // A short placket, brass fasteners and woven back yoke.
  draw(g, 0, 1.02, 0.197, 0.057, 0.417, 0.02, coat, stitch);
  for (let j = 0; j < 3; j++)
    draw(g, 0, 1.112 - 0.09 * j, 0.202, 0.028, 0.028, 0.012, flax, bead);
  draw(g, 0, 1.107, -0.19, 0.186, 0.021, 0.014, ochre);
  draw(g, 0, 1.066, -0.193, 0.061, 0.061, 0.013, flax).rotation.z = Math.PI / 4;
  for (const side of [-1, 1]) {
    draw(g, side * 0.046, 1.02, 0.196, 0.014, 0.402, 0.012, ochre, stitch);
    draw(
      g,
      side * 0.104,
      0.606,
      0.216,
      0.04,
      0.04,
      0.013,
      flax,
      stitch,
    ).rotation.z = Math.PI / 4;
    draw(g, side * 0.197, 1.49, 0, 0.081, 0.123, 0.086, skin, gem);
    draw(g, side * 0.079, 1.54, 0.196, 0.067, 0.044, 0.018, 0xffedcf, gem);
    draw(g, side * 0.077, 1.54, 0.206, 0.039, 0.05, 0.014, dark, gem);
    draw(g, side * 0.07, 1.55, 0.214, 0.012, 0.013, 0.006, 0xfff7dc, stitch);
    draw(
      g,
      side * 0.08,
      1.592,
      0.198,
      0.078,
      0.019,
      0.016,
      hair,
      stitch,
    ).rotation.z = -side * 0.12;
    draw(
      g,
      side * 0.024,
      1.423,
      0.188,
      0.056,
      0.014,
      0.012,
      0x6f3130,
      stitch,
    ).rotation.z = side * 0.16;
  }
  draw(g, 0, 1.485, 0.193, 0.056, 0.091, 0.077, skin, bead);
  if (scarf) {
    shell(wrap, coat);
    for (const side of [-1, 1]) {
      draw(
        g,
        side * 0.212,
        1.476,
        0.079,
        0.099,
        0.567,
        0.243,
        coat,
        gem,
      ).rotation.z = side * 0.077;
      draw(
        g,
        side * 0.1,
        1.26,
        0.162,
        0.398,
        0.107,
        0.149,
        coat,
        gem,
      ).rotation.z = side * 0.34;
    }
    draw(g, 0, 1.236, 0.241, 0.054, 0.054, 0.019, ochre).rotation.z =
      Math.PI / 4;
  } else if (hat) {
    shell(cap, flax);
    shell(rim, accent);
    for (const side of [-1, 1])
      for (const j of [-1, 0, 1])
        draw(
          g,
          j * 0.063,
          1.721,
          side * 0.231,
          0.034,
          0.034,
          0.009,
          ochre,
          stitch,
        ).rotation.set(0, side === 1 ? 0 : Math.PI, Math.PI / 4);
  } else {
    for (const side of [-1, 1])
      draw(g, side * 0.178, 1.601, 0.102, 0.083, 0.16, 0.109, hair, gem);
    draw(g, -0.061, 1.697, 0.163, 0.28, 0.135, 0.114, hair, gem).rotation.z =
      0.23;
  }
}
