import { elevation, tilt } from "./physics";
import { courtHeight } from "./rounds";
import * as T from "three";
import { person, part, type world } from "./world";
import { rig, stationary } from "./batches";
import { counterX, depotZ, goods, merchant, type Good } from "./orders";
import type { Save } from "./save";
const brown = 0x864425,
  gold = 0xd48842,
  iron = 0x344352,
  white = 0xffebbe,
  teal = 0x24766b;
const sphere = new T.DodecahedronGeometry(0.5),
  jar = new T.CylinderGeometry(0.32, 0.48, 1, 10);
function produce(g: T.Group, item: Good, x: number, y: number, z: number) {
  if (item === "bread") {
    part(g, x, y + 0.08, z, 0.49, 0.17, 0.32, 0xf3ac52, sphere);
    for (const s of [-1, 0, 1])
      part(g, x + s * 0.09, y + 0.15, z, 0.025, 0.015, 0.14, 0xbe7736);
  } else if (item === "apple") {
    part(g, x, y + 0.115, z, 0.25, 0.25, 0.25, 0xe24020, sphere);
    part(
      g,
      x + 0.04,
      y + 0.244,
      z,
      0.14,
      0.055,
      0.08,
      0x538731,
      sphere,
    ).rotation.z = 0.36;
  } else {
    const c = item === "water" ? 0x389ed1 : 0xfff9db;
    part(g, x, y + 0.18, z, 0.275, 0.36, 0.275, c, jar);
    part(g, x, y + 0.397, z, 0.12, 0.086, 0.12, c, jar);
    part(
      g,
      x,
      y + 0.45,
      z,
      0.138,
      0.06,
      0.138,
      item === "water" ? 0x155786 : 0xc14b38,
    );
    part(
      g,
      x,
      y + 0.175,
      z,
      0.237,
      0.08,
      0.237,
      item === "water" ? white : teal,
      jar,
    );
  }
}
const smallFruit = new T.IcosahedronGeometry(0.5);
function distantProduce(g: T.Group, item: Good, x: number, z: number) {
  if (item === "bread")
    part(g, x, 1.03, z, 0.49, 0.17, 0.32, 0xf3ac52, smallFruit);
  else if (item === "apple")
    part(g, x, 1.065, z, 0.25, 0.25, 0.25, 0xe24020, smallFruit);
  else {
    const water = item === "water";
    part(g, x, 1.13, z, 0.23, 0.36, 0.23, water ? 0x389ed1 : 0xfff9db);
    part(g, x, 1.37, z, 0.13, 0.12, 0.13, water ? 0x155786 : 0xc14b38);
  }
}
export function stall(item: Good, distant = false) {
  const g = new T.Group();
  g.position.set(counterX(item), 0, depotZ);
  part(g, 0, 0.49, 0, 3.5, 0.92, 1.23, brown);
  for (let j = 0; j < 4; j++)
    part(g, 0, 0.16 + j * 0.23, 0.64, 3.52, 0.19, 0.08, gold);
  for (const s of [-1, 1]) {
    part(g, s * 1.67, 1.34, -0.46, 0.13, 2.68, 0.13, brown);
    part(g, s * 1.58, 0.56, 0.704, 0.13, 0.99, 0.1, brown);
  }
  for (let j = -4; j <= 4; j++) {
    const c =
      j % 2 ? white : [0xcd672d, 0xbe4942, 0x3486ad, teal][goods.indexOf(item)];
    part(g, j * 0.44, 2.59, 0, 0.44, 0.11, 1.97, c).rotation.x = 0.15;
    part(
      g,
      j * 0.44,
      2.33,
      0.96,
      0.44,
      0.31,
      0.11,
      c,
      distant ? smallFruit : sphere,
    );
  }
  for (let j = -2; j <= 2; j++)
    for (const s of [-1, 1]) {
      if (distant) distantProduce(g, item, j * 0.58, s * 0.26);
      else produce(g, item, j * 0.58, 0.95, s * 0.26);
    }
  rig(g);
  return g;
}
function trike() {
  const g = new T.Group(),
    wheels: T.Group[] = [];
  const rim = new T.TorusGeometry(0.31, 0.046, 6, 20);
  for (const x of [-0.49, 0, 0.49]) {
    const wheel = new T.Group();
    wheel.position.set(x, 0.36, x === 0 ? 0.71 : -0.65);
    part(wheel, 0, 0, 0, 1, 1, 1, 0x272737, rim).rotation.y = Math.PI / 2;
    for (let i = 0; i < 6; i++)
      part(wheel, 0, 0, 0, 0.024, 0.59, 0.022, 0xc6cbcb).rotation.x =
        (i * Math.PI) / 6;
    part(wheel, 0, 0, 0, 0.14, 0.12, 0.12, iron);
    wheels.push(wheel);
    g.add(wheel);
  }
  part(g, 0, 0.36, -0.65, 1, 0.08, 0.08, iron);
  part(g, 0, 0.5, 0, 0.105, 0.13, 1.35, teal);
  part(g, 0, 0.76, 0.64, 0.09, 0.86, 0.09, iron).rotation.x = -0.19;
  part(g, 0, 1.17, 0.56, 0.7, 0.08, 0.09, brown);
  part(g, 0, 0.72, 0.01, 0.1, 0.52, 0.1, iron);
  part(g, 0, 0.96, 0, 0.38, 0.13, 0.37, brown, sphere);
  part(g, 0, 0.77, -0.73, 1.06, 0.1, 0.74, brown);
  for (const s of [-1, 1]) {
    part(g, s * 0.5, 0.91, -0.73, 0.08, 0.27, 0.74, gold);
    part(g, 0, 0.91, -0.73 + s * 0.34, 0.99, 0.27, 0.07, teal);
  }
  rig(g);
  return { g, wheels };
}
export function cargo(sim: ReturnType<typeof world>, p: Save) {
  const edris = person(0x47628e, 0xa7643c, true);
  stationary(edris.g);
  edris.g.position.set(merchant.x, 0, merchant.z);
  const { g, wheels } = trike();
  const bazaar = new T.Group();
  bazaar.add(
    g,
    edris.g,
    ...goods.map((item) => sim.landmark(stall(item), stall(item, true))),
  );
  sim.scene.add(bazaar);
  const boxes = goods.map((item) => {
    const box = new T.Group();
    produce(box, item, 0, 0, 0);
    rig(box);
    g.add(box);
    return box;
  });
  let velocity = 0,
    solid = false;
  return {
    scale(dt: number, moving: boolean) {
      if (!p.errand?.cycling) {
        velocity = 0;
        return p.riding ? 1.95 : 1;
      }
      velocity = moving ? Math.min(2.35, velocity + dt * 3) : 0;
      return velocity;
    },
    draw(moved: number) {
      bazaar.visible = !!p.education.challenges[1]?.passed && p.quest.invited;
      if (bazaar.visible && !solid) {
        for (const item of goods)
          sim.ground.wall(counterX(item), depotZ, 3.55, 1.4);
        solid = true;
      }
      const a = p.errand;
      g.visible = !a?.cycling || !p.view.first;
      if (a?.cycling) {
        g.position.set(p.x, courtHeight(p.x, p.z) + elevation(p.x, p.z), p.z);
        const yaw = sim.player.g.rotation.y;
        const { pitch, roll } = tilt(p.x, p.z, yaw);
        g.rotation.set(pitch, yaw, roll, "YXZ");
        for (const wheel of wheels) wheel.rotation.x += moved / 0.35;
      } else {
        g.position.set(merchant.x - 1.4, 0, merchant.z);
        g.rotation.set(0, 1.9, 0);
      }
      boxes.forEach((box, j) => {
        const n = a?.order.indexOf(goods[j]) ?? -1;
        box.visible = !!a && n >= 0 && n < a.packed;
        box.position.set(n === 0 ? -0.235 : 0.235, 0.955, -0.73);
      });
    },
  };
}
