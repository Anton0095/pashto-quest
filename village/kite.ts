import * as T from "three";
import { flight } from "./flight";
import { yard } from "./rounds";
import type { Save } from "./save";

const pitch = 0.64;
function model(scene: T.Scene) {
  const sky = new T.Group(),
    sail = new T.Group(),
    target = new T.Group();
  sky.position.set(7, 1.65, -11.55);
  sky.rotation.x = pitch;
  scene.add(sky);
  sky.add(sail, target);
  const solid = (color: number) =>
    new T.MeshBasicMaterial({ color, side: T.DoubleSide });
  const paper = solid(0xffdf85),
    teal = solid(0x096e76),
    red = solid(0xdf4c32),
    ink = solid(0x563329),
    gold = solid(0xffbd24);
  function triangle(
    parent: T.Group,
    material: T.Material,
    ...points: number[]
  ) {
    const shape = new T.BufferGeometry();
    shape.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    parent.add(new T.Mesh(shape, material));
  }
  // Four fabric panels share a raised central spine.
  for (const sign of [-1, 1]) {
    triangle(
      sail,
      sign > 0 ? red : teal,
      0,
      0.98,
      0,
      sign * 0.81,
      0.19,
      0,
      0,
      0.12,
      0.14,
    );
    triangle(
      sail,
      sign > 0 ? teal : red,
      0,
      -1.02,
      0,
      sign * 0.81,
      0.19,
      0,
      0,
      0.12,
      0.14,
    );
  }
  const frame = new T.Line(
    new T.BufferGeometry().setFromPoints(
      [
        [0, 0.98, 0],
        [0.81, 0.19, 0],
        [0, -1.02, 0],
        [-0.81, 0.19, 0],
        [0, 0.98, 0],
        [0, 0.12, 0.145],
        [0, -1.02, 0],
      ].map((v) => new T.Vector3(...v)),
    ),
    new T.LineBasicMaterial({ color: 0x4a3025 }),
  );
  sail.add(frame);
  const rosette = new T.Mesh(new T.CircleGeometry(0.255, 12), paper);
  rosette.position.set(0, 0.12, 0.15);
  sail.add(rosette);
  const star = new T.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    triangle(
      star,
      ink,
      0,
      0,
      0,
      0.225 * Math.sin(a),
      0.225 * Math.cos(a),
      0,
      0.105 * Math.sin(a + 0.9),
      0.105 * Math.cos(a + 0.9),
      0,
    );
  }
  star.position.set(0, 0.12, 0.158);
  sail.add(star);
  for (const [radius, width, mat] of [
    [0.73, 0.05, gold],
    [0.798, 0.018, ink],
    [0.67, 0.018, paper],
  ] as const) {
    target.add(new T.Mesh(new T.TorusGeometry(radius, width, 6, 48), mat));
  }
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI * 0.25;
    const dot = new T.Mesh(new T.OctahedronGeometry(0.102), paper);
    dot.position.set(0.84 * Math.sin(a), 0.84 * Math.cos(a), 0);
    target.add(dot);
  }
  const ribbon = Array.from({ length: 7 }, (_, j) => {
    const bow = new T.Group();
    for (const s of [-1, 1])
      triangle(
        bow,
        [red, paper, teal][j % 3],
        0,
        0,
        0,
        s * 0.15,
        0.07,
        0,
        s * 0.15,
        -0.07,
        0,
      );
    sky.add(bow);
    return bow;
  });
  function cord(count: number) {
    const shape = new T.BufferGeometry();
    shape.setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array(count * 3), 3),
    );
    const line = new T.Line(
      shape,
      new T.LineBasicMaterial({ color: 0x543821 }),
    );
    line.frustumCulled = false;
    sky.add(line);
    return shape.attributes.position;
  }
  const string = cord(17),
    tail = cord(8);
  const top = new T.Vector3(),
    tip = new T.Vector3();
  return {
    sky,
    update(s: ReturnType<ReturnType<typeof flight>>, won: boolean) {
      const { time: t, x, y, vx, vy } = s;
      target.visible = s.hits < 3;
      target.position.set(s.tx, s.ty, -8.45);
      target.rotation.z = t * 0.5;
      star.visible = won;
      sail.position.set(x, y, -8.1 + 0.14 * Math.sin(t * 1.1));
      sail.rotation.set(
        -0.12 + 0.055 * vy,
        0.085 * vx + 0.09 * Math.sin(t * 1.8),
        -0.107 * vx + 0.09 * Math.cos(t * 2),
      );
      sail.updateMatrix();
      top.set(0, 0.12, 0.15).applyMatrix4(sail.matrix);
      tip.set(0, -1.02, 0).applyMatrix4(sail.matrix);
      for (let j = 0; j <= 16; j++) {
        const f = j / 16;
        string.setXYZ(
          j,
          top.x * f - 0.16 * (1 - f),
          top.y * f - 0.48 * (1 - f) - 0.9 * f * (1 - f),
          top.z * f,
        );
      }
      string.needsUpdate = true;
      tail.setXYZ(0, tip.x, tip.y, tip.z);
      ribbon.forEach((bow, j) => {
        const bend = 0.38 * Math.sin(t * 3 - j * 0.77) - 0.14 * vx;
        tip.x += 0.22 * Math.sin(bend);
        tip.y -= 0.22 * Math.cos(bend);
        tip.z -= 0.055;
        tail.setXYZ(j + 1, tip.x, tip.y, tip.z);
        bow.position.copy(tip);
        bow.rotation.z = bend;
      });
      tail.needsUpdate = true;
    },
  };
}
export function kite(p: Save, scene: T.Scene, save: () => boolean) {
  let object: ReturnType<typeof model> | undefined,
    run: ReturnType<typeof flight> | undefined;
  const enabled = () =>
    p.kite &&
    Math.hypot(p.x - yard.x, p.z - yard.z) < 5 &&
    !p.riding &&
    !p.errand?.cycling &&
    !p.visit &&
    !p.education.activeChallenge;
  function info() {
    if (!p.kite) return "";
    return (
      "<hr><small>" +
      (p.kite === "star" ? "★ STAR KITE" : "PAPER KITE") +
      "</small>" +
      (enabled()
        ? '<p>Use movement controls to steer through three gold rings. Interact to land. Your kite stays in your pack.</p><button id="launchKite" class="primary">Fly kite</button>'
        : "<p>Visit the courtyard on foot between lessons to fly your kite.</p>")
    );
  }
  function bind() {
    const b = document.getElementById("launchKite");
    if (b)
      b.onclick = () => {
        if (!enabled()) return;
        object ??= model(scene);
        object.sky.visible = true;
        run = flight();
        document.body.classList.add("flying");
        document.querySelector("dialog")!.close();
      };
  }
  function land() {
    run = undefined;
    if (object) object.sky.visible = false;
    document.body.classList.remove("flying");
  }
  function update(dt: number, side: number, up: number) {
    if (!run || !object) return "";
    const s = run(dt, side, up, innerWidth / innerHeight);
    if (s.hits === 3 && p.kite !== "star") {
      p.kite = "star";
      save();
    }
    object.update(s, p.kite === "star");
    return s.hits === 3
      ? "★ Star kite · Free flight"
      : "Fly through the gold rings　" + s.hits + " / 3";
  }
  return {
    active: () => !!run,
    info,
    bind,
    land,
    update,
    view: { x: 7, y: 1.65, z: -11.55, pitch },
  };
}
