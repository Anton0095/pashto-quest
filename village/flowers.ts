import * as T from "three";
import { part, person, type world } from "./world";
import { rig, restSwitch } from "./batches";
import { gardener, nursery, growTime, remaining } from "./garden";
import { yieldSpace } from "./clearance";
import type { Save } from "./save";
import type { Point } from "./physics";

const teal = 0x166668,
  clay = 0xb34b2a,
  wood = 0x75412b,
  cream = 0xffe6ad;
const petal = new T.IcosahedronGeometry(0.5);
const round = new T.DodecahedronGeometry(0.5),
  pot = new T.CylinderGeometry(0.5, 0.35, 1, 10);
const colors = [0xe74a34, 0xffac13, 0xffdfb4, 0xc64268];
function flower(
  root: T.Group,
  x: number,
  z: number,
  h: number,
  i: number,
  blooms = root,
) {
  part(root, x, h / 2, z, 0.026, h, 0.026, 0x376038);
  for (const side of [-1, 1]) {
    part(
      root,
      x + side * 0.072,
      h * 0.43 + side * 0.05,
      z,
      0.23,
      0.083,
      0.094,
      side < 0 ? 0x376847 : 0x729533,
      petal,
    ).rotation.z = side * 0.57;
  }
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    part(
      blooms,
      x + 0.088 * Math.sin(a),
      h + 0.076 * Math.cos(a),
      z - 0.045 * Math.cos(a),
      0.125,
      0.122,
      0.104,
      colors[i % 4],
      petal,
    );
  }
  part(
    blooms,
    x,
    h + 0.016,
    z + 0.038,
    0.12,
    0.112,
    0.11,
    i % 4 === 1 ? 0x813821 : 0xfabe20,
    petal,
  );
}

export function flowers(sim: ReturnType<typeof world>, p: Save) {
  const { x, z, width, depth } = nursery;
  sim.ground.wall(x, z, width, depth);
  const bed = new T.Group(),
    blooms = new T.Group(),
    plants = new T.Group(),
    soil = new T.Group(),
    seeds = new T.Group(),
    vase = new T.Group();
  for (const g of [bed, blooms, plants, soil, seeds]) g.position.set(x, 0, z);
  for (const side of [-1, 1]) {
    part(bed, 0, 0.205, side * 0.71, width, 0.41, 0.085, clay);
    part(bed, 0, 0.416, side * 0.71, width, 0.056, 0.11, cream);
    part(bed, side * 3.14, 0.205, 0, 0.12, 0.41, 1.42, clay);
    for (let i = -9; i <= 9; i++)
      part(
        bed,
        i * 0.33,
        0.205,
        side * 0.761,
        0.15,
        0.15,
        0.025,
        i % 2 ? cream : teal,
      ).rotation.z = Math.PI / 4;
    const post = side * 3.07;
    part(bed, post, 1.43, -0.62, 0.116, 2.86, 0.116, wood);
    part(bed, post, 2.88, -0.62, 0.23, 0.25, 0.23, 0xffbd4b, round);
    part(bed, post, 0.63, 0.46, 0.36, 0.44, 0.36, teal, pot);
    flower(bed, post, 0.46, 1.12, side === 1 ? 0 : 1);
  }
  for (let j = -8; j <= 8; j++) {
    const u = j * 0.36,
      h = 2.49 + 0.023 * u * u;
    part(bed, u, h, -0.62, 0.38, 0.03, 0.03, wood).rotation.z = 0.046 * u;
    part(
      bed,
      u,
      h - 0.165,
      -0.62,
      0.36,
      0.32,
      0.05,
      [teal, cream, 0xdf753a][(j + 9) % 3],
      new T.CylinderGeometry(0.5, 0, 1, 4),
    );
  }
  for (let n = -1; n <= 1; n++) {
    const xx = 2 * n;
    part(bed, xx, 0.15, 0, 1.96, 0.22, 1.4, 0x955c40);
    part(soil, xx, 0.33, 0, 1.96, 0.145, 1.35, 0x583321);
    for (let i = 0; i < 10; i++) {
      const px = xx + ((i % 5) - 2) * 0.36,
        pz = i < 5 ? -0.32 : 0.24;
      part(seeds, px, 0.423, pz, 0.11, 0.09, 0.08, 0xf7c969, round);
      flower(
        plants,
        px,
        pz,
        0.5 + 0.34 * Math.abs(Math.sin(i * 4.2 + n)) + (i < 5 ? 0.31 : 0),
        i + n + 4,
        blooms,
      );
    }
  }
  // Narrow bracket shelf inside the west wall of the player's house.
  vase.position.set(-9.94, 1.13, 9.42);
  part(vase, 0, -0.055, 0, 0.52, 0.11, 0.85, wood);
  part(vase, 0, 0.24, 0, 0.39, 0.49, 0.39, teal, pot);
  part(vase, 0, 0.417, 0, 0.408, 0.064, 0.408, cream, pot);
  const bouquet = new T.Group();
  vase.add(bouquet);
  bouquet.rotation.y = Math.PI / 2;
  for (let i = -1; i <= 1; i++)
    flower(bouquet, i * 0.15, 0, 1 - Math.abs(i) * 0.16, i + 1);
  for (const g of [bed, blooms, soil, plants, seeds, vase]) {
    rig(g);
    g.traverse((o) => (o.castShadow = false));
    sim.scene.add(g);
  }
  blooms.position.y = plants.position.y = 0.399;
  const gul = person(0x2c7973, 0xad6941, true, 0x493126, false, true);
  const rest = restSwitch(gul.g, (held) =>
    gul.study(held ? 1 : 0, 0, 0, false),
  );
  const can = new T.Group();
  part(can, 0, 0, 0, 0.39, 0.36, 0.35, 0x4395a0, pot);
  part(can, 0, 0.15, 0, 0.41, 0.046, 0.38, cream, pot);
  part(can, 0, 0.066, 0.31, 0.079, 0.48, 0.082, 0x298090, pot).rotation.x =
    1.21;
  part(can, 0, 0.16, 0.55, 0.14, 0.125, 0.12, cream, round);
  part(
    can,
    0,
    0.18,
    0,
    1,
    1,
    1,
    0x276774,
    new T.TorusGeometry(0.164, 0.022, 5, 16),
  );
  rig(can);
  gul.g.add(can);
  gul.g.traverse((o) => (o.castShadow = false));
  sim.scene.add(gul.g);
  const stream = new T.BufferAttribute(new Float32Array(27), 3);
  const drops = new T.Points(
    new T.BufferGeometry().setAttribute("position", stream),
    new T.PointsMaterial({ color: 0x75dcf1, size: 0.07 }),
  );
  // Local envelope of every drop trajectory as the can tips.
  drops.geometry.boundingSphere = new T.Sphere(
    new T.Vector3(0, 0.63, 1.1),
    0.65,
  );
  gul.g.add(drops);
  const nozzle = new T.Vector3();
  let last = -1;
  return (occupied: Point[]) => {
    const t = p.minutes;
    vase.visible = p.garden?.stage === 4 && Math.hypot(p.x + 7, p.z - 9) < 7;
    const distance = Math.hypot(x - p.x, z - p.z),
      stage = p.garden?.stage ?? 0;
    bed.visible = distance < 22;
    soil.visible = bed.visible && stage > 0;
    seeds.visible = bed.visible && stage === 2;
    plants.visible = bed.visible && stage >= 3;
    blooms.visible = plants.visible && remaining(p) === 0;
    if (plants.visible) plants.scale.y = 1 - (0.91 * remaining(p)) / growTime;
    const r = gardener(t);
    if (!r || Math.hypot(r.x - p.x, r.z - p.z) > (p.options.low ? 11 : 17)) {
      gul.g.visible = false;
      last = -1;
      return;
    }
    const dt = last < 0 ? 0 : (t - last) / 2;
    last = t;
    gul.g.visible = true;
    yieldSpace(
      r,
      p,
      sim.ground,
      !!(p.riding || p.errand?.cycling),
      occupied,
      gul.g.position,
    );
    occupied.push(r);
    const d = Math.hypot(r.x - gul.g.position.x, r.z - gul.g.position.z);
    const tilt = 0.51 + 0.26 * Math.sin(t * 1.4);
    rest(!r.walking, !r.walking);
    can.visible = !r.walking;
    can.position.set(0, 0.77, 0.37);
    can.rotation.x = tilt;
    nozzle.set(0, 0.16, 0.55).applyEuler(can.rotation).add(can.position);
    drops.visible = can.visible && tilt > 0.4;
    if (drops.visible) {
      for (let j = 0; j < stream.count; j++) {
        const u = (t * 0.92 + j / 9) % 1;
        stream.setXYZ(
          j,
          0.055 * Math.sin(j * 4) * u,
          nozzle.y - (nozzle.y - 0.4) * u * u,
          nozzle.z + 0.46 * u,
        );
      }
      stream.needsUpdate = true;
    }
    gul.g.position.set(r.x, 0, r.z);
    const delta = r.yaw - gul.g.rotation.y;
    gul.g.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) *
      (dt > 0 && dt < 0.5 ? Math.min(1, dt * 12) : 1);
    if (r.walking) gul.animate(Math.min(dt, 0.08), Math.min(d, 0.15));
  };
}
