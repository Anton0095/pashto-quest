import * as T from "three";
import { rig } from "./batches";
import type { part } from "./world";
import type { Ground } from "./physics";

const ivory = 0xffe5ae,
  gold = 0xe9a333,
  cedar = 0x80442c,
  walnut = 0x512d28,
  red = 0xb64029,
  jade = 0x18665d,
  blue = 0x28456a,
  water = 0x439ba3;
const pot = new T.CylinderGeometry(0.5, 0.35, 1, 8),
  stone = new T.IcosahedronGeometry(0.5),
  pane = new T.PlaneGeometry(),
  disk = new T.CircleGeometry(0.5, 16);
const styles = [
  { kind: "school", tone: 0xeeb776, trim: jade, rug: 0x984330 },
  { kind: "home", tone: 0xffc587, trim: 0xa4492e, rug: 0x8f3332 },
  { kind: "garden", tone: 0xe4a069, trim: 0x21645e, rug: jade },
  { kind: "library", tone: 0xe39d73, trim: blue, rug: 0x225658 },
  { kind: "lake", tone: 0xf1c68b, trim: 0x29456e, rug: blue },
] as const;

// Static shells and furnishings have separate visibility. All positions below
// are local to the building. Preserve old wall, jamb and desk footprints.
export function house(
  draw: typeof part,
  ground: Ground,
  x: number,
  z: number,
  index: number,
) {
  const { kind, tone, trim, rug } = styles[index];
  const shell = new T.Group(),
    room = new T.Group();
  shell.position.set(x, 0, z);
  room.position.copy(shell.position);
  let group = shell;
  const box = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    color: number,
    geo?: T.BufferGeometry,
  ) => draw(group, u, y, v, w, h, d, color, geo);
  function wall(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    box(u, y, v, w, h, d, color);
    ground.wall(x + u, z + v, w, d);
  }
  function panel(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    color: number,
    angle = 0,
  ) {
    box(u, y, v, w, h, 1, color, pane).rotation.z = angle;
  }
  const diamond = Math.PI / 4;
  const sides = [-1, 1];
  const family = kind === "garden" || kind === "lake";
  // Matched doorway and wall weavings mark the two households.
  function weaving(outside: boolean) {
    const scale = outside ? 0.36 : 1,
      y = outside ? 2.86 : 1.94,
      v = outside ? 3.02 : -2.34;
    const accent = kind === "garden" ? 0xe15436 : 0x45b0ba;
    box(0, y, v, 2.62 * scale, 1.82 * scale, 0.037, walnut);
    panel(0, y, v + 0.022, 2.49 * scale, 1.7 * scale, ivory);
    panel(0, y, v + 0.026, 2.39 * scale, 1.6 * scale, trim);
    for (const sign of sides) {
      for (let j = -4; j <= 4; j++)
        panel(
          0.24 * j * scale,
          y + sign * 0.66 * scale,
          v + 0.03,
          0.11 * scale,
          0.11 * scale,
          j % 2 ? ivory : accent,
          diamond,
        );
      panel(
        sign * 0.84 * scale,
        y,
        v + 0.031,
        0.4 * scale,
        0.4 * scale,
        accent,
        diamond,
      );
      panel(
        sign * 0.84 * scale,
        y,
        v + 0.036,
        0.22 * scale,
        0.22 * scale,
        ivory,
        diamond,
      );
      box(
        0,
        y + sign * 0.93 * scale,
        v,
        2.83 * scale,
        0.09 * scale,
        0.063,
        cedar,
      );
    }
    [ivory, accent, trim, ivory].forEach((c, j) => {
      const size = (0.76 - 0.18 * j) * scale;
      panel(0, y, v + 0.034 + j * 0.005, size, size, c, diamond);
    });
  }
  for (const s of sides) {
    wall(s * 3.4, 1.6, 0, 0.4, 3.2, 5.5, tone);
    wall(s * 2.22, 1.6, 2.6, 2.78, 3.2, 0.4, tone);
    wall(s * 0.86, 1.24, 2.81, 0.16, 2.48, 0.21, trim);
    box(s * 2.22, 0.235, 2.8, 2.78, 0.47, 0.16, cedar);
    box(s * 3.43, 1.75, 2.84, 0.24, 3.4, 0.21, trim);
    for (const y of [0.48, 2.65, 3.03])
      box(s * 3.43, y, 2.86, 0.32, 0.095, 0.26, ivory);
    const u = s * 2.19;
    box(u, 1.62, 2.835, 1.45, 1.67, 0.14, trim);
    panel(u, 1.62, 2.912, 1.23, 1.43, 0x293c48);
    panel(u, 1.95, 2.918, 1.21, 0.68, 0x456372);
    for (const i of [-1, 0, 1])
      panel(u + i * 0.3, 1.62, 2.926, 0.047, 1.45, ivory);
    for (const i of sides) {
      panel(u, 1.62 + i * 0.28, 2.931, 1.23, 0.044, ivory);
      box(u + i * 0.858, 1.63, 2.858, 0.23, 1.53, 0.11, trim);
      for (const h of [1.12, 1.64, 2.16])
        panel(u + i * 0.858, h, 2.919, 0.116, 0.116, gold, diamond);
    }
    box(u, 2.49, 2.975, 1.93, 0.119, 0.44, walnut).rotation.x = 0.13;
    box(u, 0.81, 2.94, 1.72, 0.13, 0.34, cedar);
    if (kind === "garden" || kind === "home") {
      box(u, 0.968, 2.97, 1.32, 0.24, 0.27, red);
      for (let j = -2; j <= 2; j++) {
        box(
          u + j * 0.25,
          1.124,
          2.975,
          0.23,
          0.2,
          0.204,
          j % 2 ? 0x668738 : jade,
          stone,
        );
        box(
          u + j * 0.25,
          1.238,
          3.006,
          0.126,
          0.146,
          0.127,
          j % 2 ? gold : ivory,
          stone,
        );
      }
    }
    box(s * 0.864, 2.33, 2.95, 0.252, 0.158, 0.218, ivory);
    box(s * 1.07, 2.05, 2.904, 0.076, 0.72, 0.1, walnut);
    box(s * 1.07, 1.874, 2.964, 0.2, 0.302, 0.19, gold, pot);
    box(s * 1.07, 2.05, 2.964, 0.274, 0.082, 0.256, walnut);
  }
  wall(0, 1.6, -2.6, 7, 3.2, 0.36, tone);
  box(0, 2.84, 2.6, 2, 0.72, 0.4, tone);
  box(0, 2.5, 2.86, 2.15, 0.22, 0.3, trim);
  box(0, 3.26, 0, 7.65, 0.26, 6.12, walnut);
  box(0, 3.55, 0, 7.24, 0.42, 5.68, tone);
  box(0, 3.51, 2.863, 7.29, 0.205, 0.095, trim);
  box(0, 3.76, 0, 7.49, 0.1, 5.94, ivory);
  for (let j = -5; j <= 5; j++) box(j * 0.62, 3.1, 3, 0.18, 0.2, 0.58, cedar);
  for (let j = -8; j <= 8; j++)
    panel(j * 0.414, 3.51, 2.919, 0.108, 0.108, j % 2 ? gold : ivory, diamond);
  if (family) weaving(true);
  if (kind === "school" || kind === "library") {
    // A clock above the school and a pair of open pages above the library.
    box(0, 4.124, 2.54, 2.55, 1.012, 0.58, tone);
    box(0, 4.63, 2.54, 2.82, 0.115, 0.8, trim);
    for (const s of sides) {
      box(s * 1.66, 3.926, 2.54, 0.83, 0.32, 0.58, tone);
      box(s * 1.66, 4.1, 2.54, 0.86, 0.086, 0.637, trim);
    }
    if (kind === "school") {
      box(0, 4.204, 2.841, 0.766, 0.766, 1, trim, disk);
      box(0, 4.204, 2.851, 0.628, 0.628, 1, ivory, disk);
      for (let j = 0; j < 12; j++)
        panel(
          0.264 * Math.sin((j * Math.PI) / 6),
          4.204 + 0.264 * Math.cos((j * Math.PI) / 6),
          2.86,
          0.021,
          0.04,
          walnut,
          (-j * Math.PI) / 6,
        );
    } else
      for (const s of sides) {
        panel(s * 0.353, 4.15, 2.846, 0.71, 0.464, trim, s * 0.17);
        panel(s * 0.336, 4.2, 2.855, 0.644, 0.397, ivory, s * 0.17);
        for (const i of [-1, 0, 1])
          panel(
            s * 0.336,
            4.19 + i * 0.092,
            2.864,
            0.458,
            0.026,
            cedar,
            s * 0.17,
          );
      }
  } else if (kind === "garden") {
    for (let j = -2; j <= 2; j++)
      box(j * 1.38, 4.14, 1.8, 0.118, 0.88, 0.118, cedar);
    box(0, 4.49, 1.8, 5.99, 0.14, 0.19, walnut);
    for (let j = -6; j <= 6; j++)
      box(
        j * 0.46,
        4.49,
        1.83,
        0.76,
        0.44 + 0.19 * Math.cos(j * 4),
        0.82,
        j % 2 ? 0x52763b : 0x779634,
        stone,
      );
  } else if (kind === "lake") {
    for (let j = -4; j <= 4; j++)
      box(j * 0.819, 3.97, 2.57, 0.54, 0.35, 0.45, trim);
  } else {
    for (const s of sides)
      box(s * 0.755, 3.91, 2.59, 1.62, 0.182, 0.91, cedar).rotation.z =
        -s * 0.27;
    box(-2.46, 4.06, -1.6, 0.604, 0.84, 0.71, tone);
    box(-2.46, 4.49, -1.6, 0.732, 0.114, 0.84, walnut);
  }
  group = room;
  box(0, 0.027, 0, 6.45, 0.05, 5, 0xc58855);
  box(0, 0.068, 0, 3, 0.046, 3, rug);
  function pattern(
    u: number,
    v: number,
    w: number,
    d: number,
    y: number,
    c: number,
    angle = 0,
  ) {
    box(u, y, v, w, d, 1, c, pane).rotation.set(-Math.PI / 2, 0, angle);
  }
  for (const s of sides) {
    pattern(s * 1.313, 0, 0.086, 2.72, 0.095, ivory);
    pattern(0, s * 1.313, 2.72, 0.086, 0.095, ivory);
    for (let j = -3; j <= 3; j++)
      pattern(j * 0.32, s * 1.107, 0.117, 0.117, 0.099, gold, diamond);
    box(s * 3.175, 0.39, 0, 0.057, 0.72, 4.85, trim);
    box(s * 3.149, 0.78, 0, 0.106, 0.095, 4.85, cedar);
    box(s * 3.132, 1.84, 0, 0.115, 2.3, 0.15, cedar);
  }
  for (let j = 0; j < 4; j++)
    pattern(
      0,
      0,
      1.27 - 0.317 * j,
      1.27 - 0.317 * j,
      0.095 + j * 0.003,
      [gold, ivory, trim, red][j],
      diamond,
    );
  box(0, 0.39, -2.391, 6.41, 0.72, 0.065, trim);
  box(0, 0.78, -2.345, 6.41, 0.084, 0.131, cedar);
  for (let j = -2; j <= 2; j++)
    box(0, 3.019, j * 1.05, 6.42, 0.212, 0.165, cedar);
  // The desktop stays at 0.81 m for the player's earned tea service.
  ground.wall(x - 2, z - 1.65, 1.8, 0.82);
  box(-2, 0.748, -1.65, 1.8, 0.124, 0.82, cedar);
  for (const s of sides)
    for (const f of sides)
      box(-2 + s * 0.745, 0.378, -1.65 + f * 0.3, 0.114, 0.71, 0.114, walnut);
  box(-2, 0.607, -1.319, 1.627, 0.192, 0.097, walnut);
  for (const s of sides) {
    box(-2 + s * 0.39, 0.602, -1.263, 0.748, 0.157, 0.04, cedar);
    box(-2 + s * 0.39, 0.602, -1.23, 0.093, 0.062, 0.056, gold);
  }
  if (family) weaving(false);
  const spines = [red, blue, gold, jade, ivory, 0x6f3841];
  function books(
    u: number,
    v: number,
    base: number,
    count: number,
    seed: number,
  ) {
    for (let j = 0; j < count; j++) {
      const h = 0.293 + 0.114 * Math.abs(Math.cos(j * 1.74 + seed));
      box(
        u + 0.148 * j,
        base + h / 2,
        v,
        0.139,
        h,
        0.184,
        spines[(j + seed) % 6],
      );
      panel(u + 0.148 * j, base + 0.075, v + 0.096, 0.114, 0.024, gold);
    }
  }
  if (kind === "library") {
    for (let k = 0; k < 3; k++) {
      const u = -2 + k * 2;
      box(u, 1.775, -2.372, 1.91, 2.125, 0.08, walnut);
      for (const s of sides)
        box(u + 0.907 * s, 1.775, -2.286, 0.11, 2.18, 0.25, cedar);
      for (let j = 0; j < 5; j++) {
        box(u, 0.809 + j * 0.492, -2.278, 1.91, 0.065, 0.262, cedar);
        if (j < 4) books(u - 0.743, -2.23, 0.845 + j * 0.492, 11, k + j);
      }
      box(u, 2.855, -2.272, 1.994, 0.122, 0.279, walnut);
    }
    for (const s of sides) {
      box(
        -1.864 + s * 0.221,
        0.866,
        -1.604,
        0.46,
        0.053,
        0.596,
        red,
      ).rotation.z = s * 0.16;
      box(
        -1.864 + s * 0.221,
        0.906,
        -1.604,
        0.417,
        0.046,
        0.556,
        ivory,
      ).rotation.z = s * 0.16;
    }
    // Ink strokes and small geometric chapter markers follow the page slope.
    for (const side of sides) {
      const centre = -1.864 + side * 0.221;
      for (let j = 0; j < 6; j++) {
        const length = j === 5 ? 0.176 : 0.284;
        const delta = side * (0.284 - length) * 0.5;
        box(
          centre + delta,
          0.932 + delta * side * Math.tan(0.16),
          -1.673 + j * 0.047,
          length,
          0.003,
          0.012,
          blue,
        ).rotation.z = side * 0.16;
      }
      box(centre, 0.933, -1.775, 0.069, 0.003, 0.069, red).rotation.set(
        0,
        diamond,
        side * 0.16,
        "ZXY",
      );
    }
    box(-2.567, 0.838, -1.64, 0.313, 0.056, 0.313, walnut, pot);
    box(-2.567, 1.02, -1.64, 0.205, 0.38, 0.205, gold, pot);
    box(-2.567, 1.26, -1.64, 0.449, 0.22, 0.449, jade, pot);
  } else if (kind === "school") {
    books(-2.699, -1.69, 0.81, 5, 1);
    box(-1.52, 0.864, -1.64, 0.33, 0.111, 0.283, walnut);
    box(-1.52, 1.067, -1.64, 0.052, 0.397, 0.052, gold);
    box(-1.52, 1.254, -1.64, 0.493, 0.493, 0.493, water, stone);
    for (const s of sides)
      box(
        -1.52 + s * 0.084,
        1.262 + s * 0.074,
        -1.45,
        0.203,
        0.157,
        0.094,
        0x779438,
        stone,
      );
    // Recessed teaching board sits behind the timed reading board and mural.
    panel(1.233, 2.269, -2.401, 3.67, 1.43, cedar);
    panel(1.233, 2.269, -2.396, 3.54, 1.311, 0x245154);
    // Three groups of chalk shapes above one, two and three tally strokes.
    for (let j = 0; j < 3; j++) {
      const u = 0.14 + j * 1.074;
      for (let k = 0; k <= j; k++) {
        const shift = k - j / 2;
        box(
          u + shift * 0.275,
          2.427,
          -2.39,
          0.193,
          0.193,
          1,
          [ivory, gold, 0x87d1cf][j],
          j === 0 ? disk : pane,
        ).rotation.z = j === 2 ? diamond : 0;
        panel(u + shift * 0.135, 2.014, -2.39, 0.031, 0.22, ivory, -0.1);
      }
      panel(u, 2.213, -2.39, 0.79, 0.016, ivory);
    }
    box(1.242, 1.516, -2.341, 3.736, 0.062, 0.158, walnut);
    box(2.31, 1.57, -2.314, 0.184, 0.039, 0.041, ivory);
  } else if (kind === "home") {
    books(-2.735, -1.778, 0.81, 5, 2);
    // The recessed textile stays behind the earned bookshelf and picture.
    panel(0, 1.754, -2.397, 1.66, 1.78, walnut);
    panel(0, 1.754, -2.39, 1.589, 1.717, ivory);
    panel(0, 1.754, -2.384, 1.499, 1.629, blue);
    for (const s of sides) {
      for (let j = -3; j <= 3; j++)
        panel(
          j * 0.185,
          1.754 + s * 0.706,
          -2.378,
          0.076,
          0.076,
          gold,
          diamond,
        );
      panel(s * 0.466, 1.754, -2.372, 0.259, 0.259, ivory, diamond);
      panel(s * 0.466, 1.754, -2.366, 0.155, 0.155, red, diamond);
    }
    for (const turn of [0, diamond]) {
      panel(0, 1.754, -2.362, 0.657, 0.657, ivory, turn);
      panel(0, 1.754, -2.355, 0.596, 0.596, red, turn);
      panel(0, 1.754, -2.349, 0.41, 0.41, gold, turn);
    }
    panel(0, 1.754, -2.343, 0.259, 0.259, jade, diamond);
    // High transom and textile rail leave space for both picture positions.
    box(0, 2.827, -2.333, 6.344, 0.102, 0.151, walnut);
    for (let j = -6; j <= 6; j++)
      panel(0.46 * j, 2.824, -2.25, 0.064, 0.064, ivory, diamond);
    for (const s of sides) {
      box(s * 2.884, 1.724, -2.309, 0.291, 1.944, 0.12, trim);
      for (let j = 0; j < 6; j++)
        panel(s * 2.884, 1.013 + j * 0.279, -2.235, 0.12, 0.12, ivory, diamond);
    }
  } else if (kind === "garden") {
    for (const s of sides) {
      const u = -2 + s * 0.426;
      box(u, 1.006, -1.646, 0.505, 0.402, 0.505, red, pot);
      box(u, 1.162, -1.646, 0.533, 0.065, 0.533, ivory, pot);
      for (let i = -2; i <= 2; i++)
        box(
          u + i * 0.085,
          1.345 + 0.11 * Math.cos(i),
          -1.61 + 0.1 * Math.sin(i),
          0.176,
          0.613,
          0.202,
          i % 2 ? jade : 0x81a138,
          stone,
        ).rotation.z = -i * 0.429;
    }
  } else {
    for (const s of sides) {
      const u = -2 + s * 0.402,
        h = 0.68 + 0.18 * s;
      box(
        u,
        0.81 + h / 2,
        -1.655,
        0.519,
        h,
        0.519,
        s === 1 ? water : blue,
        stone,
      );
      box(u, 0.81 + h * 0.916, -1.655, 0.22, 0.176, 0.22, ivory, pot);
      box(u, 0.81 + h, -1.655, 0.29, 0.09, 0.29, blue, pot);
    }
  }
  rig(shell);
  rig(room);
  room.traverse((o) => (o.castShadow = false));
  // Add the pivots after merging the shell, keeping both hands independent.
  function clockFace() {
    const hands = [0.172, 0.239].map((length, j) => {
      const pivot = new T.Group();
      pivot.position.set(0, 4.204, 2.871 + 0.01 * j);
      draw(
        pivot,
        0,
        length * 0.42,
        0,
        j ? 0.024 : 0.039,
        length,
        1,
        j ? red : walnut,
        pane,
      );
      rig(pivot);
      pivot.traverse((o) => (o.castShadow = false));
      shell.add(pivot);
      return pivot;
    });
    return (minutes: number) => {
      hands[0].rotation.z = (-(minutes % 720) * Math.PI) / 360;
      hands[1].rotation.z = (-(minutes % 60) * Math.PI) / 30;
    };
  }
  return { shell, room, clock: kind === "school" ? clockFace() : undefined };
}
