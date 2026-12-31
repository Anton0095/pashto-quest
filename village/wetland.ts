import { duckPosition } from "./field";
import * as T from "three";
import { part } from "./world";
import { rig } from "./batches";
import type { Save } from "./save";

const oval = new T.SphereGeometry(0.5, 12, 8);
const pad = new T.CylinderGeometry(0.5, 0.5, 1, 14);
const gold = 0xffb039,
  ink = 0x241d27,
  white = 0xffedc8;
function duck(chick: boolean) {
  const g = new T.Group();
  const body = chick ? 0xffce5b : 0xdfd3b5;
  const head = chick ? 0xffdb70 : 0x126855;
  part(g, 0, 0.19, 0, 0.56, 0.44, 1.04, body, oval);
  part(
    g,
    0,
    0.225,
    -0.46,
    0.36,
    0.18,
    0.54,
    chick ? gold : 0x433139,
    oval,
  ).rotation.x = 0.34;
  part(g, 0, 0.25, 0.3, 0.46, 0.44, 0.48, chick ? gold : 0x853e28, oval);
  if (!chick) part(g, 0, 0.43, 0.32, 0.36, 0.074, 0.35, white, pad);
  part(g, 0, 0.58, 0.34, 0.44, 0.45, 0.47, head, oval);
  part(g, 0, 0.535, 0.6, 0.23, 0.089, 0.3, gold, oval);
  part(g, 0, 0.51, 0.6, 0.2, 0.055, 0.27, 0xd57829, oval);
  for (const s of [-1, 1]) {
    part(g, 0.2 * s, 0.63, 0.413, 0.068, 0.082, 0.082, ink, oval);
    part(g, 0.23 * s, 0.65, 0.428, 0.022, 0.023, 0.023, white, oval);
    part(
      g,
      0.219 * s,
      0.255,
      -0.1,
      0.165,
      0.285,
      0.71,
      chick ? 0xf7b643 : 0x80685a,
      oval,
    ).rotation.x = 0.125;
    if (!chick) {
      part(g, 0.29 * s, 0.23, -0.17, 0.035, 0.09, 0.27, 0x304b92, oval);
      part(g, 0.288 * s, 0.275, -0.17, 0.034, 0.025, 0.27, white, oval);
    }
  }
  rig(g);
  g.scale.setScalar(chick ? 0.46 : 1);
  return g;
}
function bloom() {
  const g = new T.Group();
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    part(
      g,
      0.49 * Math.sin(a),
      0.004 * i,
      0.49 * Math.cos(a),
      0.72,
      0.028,
      0.64,
      i % 2 ? 0x41855b : 0x68903b,
      pad,
    );
  }
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 6 + (i >= 12 ? 0.25 : 0);
    const tilt = i < 12 ? 0.99 : 0.58,
      r = i < 12 ? 0.22 : 0.135;
    const petal = part(
      g,
      r * Math.sin(a),
      i < 12 ? 0.145 : 0.2,
      r * Math.cos(a),
      0.19,
      0.57,
      0.112,
      i < 12 ? 0xe86089 : 0xffa7ad,
      oval,
    );
    petal.rotation.order = "YXZ";
    petal.rotation.y = a;
    petal.rotation.x = tilt;
  }
  part(g, 0, 0.31, 0, 0.23, 0.21, 0.23, gold, oval);
  rig(g);
  return g;
}
function fish() {
  const g = new T.Group();
  part(g, 0, 0, 0, 0.38, 0.48, 1.04, 0xfe7727, oval);
  part(g, 0, -0.09, 0.09, 0.35, 0.32, 0.8, 0xffc558, oval);
  part(g, 0, 0.18, -0.09, 0.065, 0.3, 0.42, 0xd84927, oval);
  for (const s of [-1, 1]) {
    part(g, 0.15 * s, 0.048, 0.282, 0.07, 0.102, 0.1, ink, oval);
    part(g, 0.18 * s, 0.067, 0.29, 0.019, 0.035, 0.035, white, oval);
    part(
      g,
      0.185 * s,
      -0.057,
      0.027,
      0.074,
      0.153,
      0.33,
      0xe34e29,
      oval,
    ).rotation.y = -0.42 * s;
  }
  rig(g);
  const tail = new T.Group();
  for (const s of [-1, 1])
    part(
      tail,
      0,
      0.086 * s,
      -0.123,
      0.085,
      0.202,
      0.42,
      0xff6324,
      oval,
    ).rotation.x = s * 0.56;
  rig(tail);
  g.add(tail);
  tail.position.z = -0.43;
  return { g, tail };
}
function landscape() {
  const g = new T.Group();
  // These narrow highlights and reed tips are only a few pixels across.
  const glint = new T.OctahedronGeometry(0.5);
  const reed = new T.IcosahedronGeometry(0.5);
  let seed = 71;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 130; j++) {
    const x = (rand() - 0.5) * 14,
      z = (rand() - 0.5) * 10;
    if ((x * x) / 64 + (z * z) / 36 < 0.93)
      part(
        g,
        29 + x,
        0.062,
        1 + z,
        0.034,
        0.009,
        0.16 + rand() * 0.5,
        j % 3 ? 0x68b7bb : 0xa9d5c6,
        glint,
      );
  }
  for (const [x, z] of [
    [23, -2.85],
    [25.9, -3.65],
    [28, -1.4],
    [28.5, 2.45],
    [26.2, 5.44],
    [22.9, 4.4],
    [32, 1],
  ]) {
    for (let j = 0; j < 13; j++) {
      const a = x + rand() * 0.82,
        b = z + rand() * 0.8,
        h = 0.42 + rand() * 0.75;
      part(g, a, h * 0.5, b, 0.045, h, 0.045, j % 2 ? 0x64893d : 0x9aa43a);
      part(
        g,
        a,
        h * 0.34,
        b + 0.09,
        0.046,
        h * 0.57,
        0.06,
        0x54814a,
        reed,
      ).rotation.x = 0.44;
      if (j % 3 === 0) part(g, a, h, b, 0.083, 0.265, 0.083, 0x874127, reed);
    }
  }
  rig(g);
  return g;
}
function build(scene: T.Scene) {
  const root = new T.Group(),
    adult = duck(false),
    chicks = [duck(true), duck(true)],
    lotus = bloom(),
    carp = fish();
  root.add(landscape(), adult, ...chicks, lotus, carp.g);
  const ripples = [adult, carp.g, ...chicks].map((_, j) => {
    const ring = new T.Mesh(
      new T.RingGeometry(0.47, 0.5, 32),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        color: 0xb4efff,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    root.add(ring);
    return ring;
  });
  root.traverse((o) => (o.castShadow = false));
  scene.add(root);
  return {
    root,
    move(t: number, complete: boolean) {
      const bird = duckPosition(t);
      adult.position.set(bird.x, 0.071 + 0.018 * Math.sin(2 * t), bird.z);
      adult.rotation.y = 0.48 * Math.cos(t * 0.72);
      adult.rotation.x = 0.045 * Math.sin(t * 1.7);
      chicks.forEach((bird, i) => {
        bird.visible = complete;
        bird.position.set(
          25.34 + 0.35 * i,
          0.077 + 0.019 * Math.sin(3 * t + i),
          adult.position.z - 0.89 - i * 0.55,
        );
        bird.rotation.y = 0.2 * Math.cos(t - i);
      });
      lotus.position.set(24.75, 0.084 + 0.01 * Math.sin(t * 1.5), -1.91);
      lotus.rotation.z = 0.026 * Math.cos(t * 1.4);
      carp.g.position.set(
        24.9 + 0.21 * Math.sin(t),
        0.162 + 0.081 * Math.sin(t * 2),
        4 + 0.4 * Math.sin(t * 0.9),
      );
      carp.g.rotation.y = Math.PI + 0.29 * Math.sin(t * 2.5);
      carp.g.rotation.x = -0.29 * Math.cos(t * 2);
      carp.tail.rotation.y = 0.53 * Math.sin(t * 5);
      [adult, carp.g, ...chicks].forEach((bird, i) => {
        const ring = ripples[i],
          u = (t * 0.61 + i * 0.4) % 1;
        ring.visible = bird.visible;
        ring.material.opacity = 0.65 * (1 - u);
        ring.position.set(bird.position.x, 0.079, bird.position.z);
        ring.scale.set(0.51 + u, 0.97 + u, 1).multiplyScalar(i > 1 ? 0.52 : 1);
      });
    },
  };
}
export function wetland(scene: T.Scene, p: Save) {
  let objects: ReturnType<typeof build> | undefined;
  return () => {
    if (Math.hypot(p.x - 23, p.z - 1) > 18) {
      if (objects) objects.root.visible = false;
      return;
    }
    objects ??= build(scene);
    objects.root.visible = true;
    objects.move(p.minutes / 2, p.notes?.length === 3);
  };
}
