import * as T from "three";
import { part } from "./world";
import { rig } from "./batches";
import { yard, pupils } from "./rounds";
import type { Save } from "./save";

// One soft sprite texture for the whole string. No additional shadow maps.
function halo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [
    [0, 1],
    [0.25, 0.54],
    [0.5, 0.16],
    [1, 0],
  ])
    glow.addColorStop(r, "rgba(255,255,255," + a + ")");
  c.fillStyle = glow;
  c.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
function string(scene: T.Scene) {
  const root = new T.Group();
  root.position.set(yard.x, 0, yard.z - 3.78);
  scene.add(root);
  const brass = 0xd39542,
    wood = 0x562833;
  const height = (x: number) => 3.6 + 0.032 * x * x;
  for (const x of [-4.7, 4.7]) {
    part(root, x, 3.64, -0.42, 0.17, 1.1, 0.17, wood);
    part(root, x, 4.22, -0.42, 0.29, 0.21, 0.29, brass);
    part(root, x, 4.28, -0.21, 0.075, 0.075, 0.5, brass);
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.5;
    part(root, x, height(x), 0, 0.514, 0.03, 0.03, wood).rotation.z = x * 0.064;
  }
  rig(root);
  const map = halo();
  const lamp = pupils.map((id, i) => {
    const color = [0xff4340, 0xffcb41, 0x28baff, 0xff8224, 0x39efae][i];
    const g = new T.Group(),
      x = (i - 2) * 1.88;
    root.add(g);
    g.position.set(x, height(x), 0);
    const shell = new T.CylinderGeometry(0.31, 0.31, 0.54, 8);
    const cap = new T.CylinderGeometry(0.14, 0.34, 0.16, 8);
    part(g, 0, -0.11, 0, 0.029, 0.22, 0.029, wood);
    for (const sign of [-1, 1]) {
      part(g, 0, -0.65 + 0.35 * sign, 0, 1, 1, 1, brass, cap).rotation.z =
        sign < 0 ? Math.PI : 0;
      part(
        g,
        0,
        -0.65 + 0.26 * sign,
        0,
        0.67,
        0.049,
        0.67,
        wood,
        new T.CylinderGeometry(0.5, 0.5, 1, 8),
      );
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      part(
        g,
        0.31 * Math.sin(a),
        -0.65,
        0.31 * Math.cos(a),
        0.033,
        0.55,
        0.033,
        wood,
      );
      const b = a + Math.PI / 8;
      const gem = part(
        g,
        0.294 * Math.sin(b),
        -0.65,
        0.294 * Math.cos(b),
        0.132,
        0.132,
        0.022,
        brass,
      );
      gem.rotation.order = "YXZ";
      gem.rotation.y = b;
      gem.rotation.z = Math.PI / 4;
    }
    for (let k = -2; k <= 2; k++)
      part(
        g,
        k * 0.038,
        -1.19,
        0,
        0.028,
        0.26 - 0.043 * Math.abs(k),
        0.029,
        k % 2 ? color : brass,
      );
    rig(g);
    const paper = new T.MeshBasicMaterial({ color });
    const shade = new T.Mesh(shell, paper);
    shade.position.y = -0.65;
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    glow.position.set(0, -0.65, 0.17);
    glow.scale.setScalar(2.4);
    g.add(shade, glow);
    return { g, id, paper, glow, color };
  });
  root.traverse((o) => (o.castShadow = false));
  return { root, lamp };
}
export function lanterns(scene: T.Scene, p: Save) {
  let lights: ReturnType<typeof string> | undefined;
  return () => {
    if (!p.friends) return;
    const near =
      Math.hypot(p.x - yard.x, p.z - yard.z) < (p.options.low ? 14 : 24);
    if (!near) {
      if (lights) lights.root.visible = false;
      return;
    }
    lights ??= string(scene);
    lights.root.visible = true;
    const t = p.minutes % 1440;
    const dusk = T.MathUtils.clamp((Math.abs(t - 720) - 355) / 45, 0, 1);
    lights.lamp.forEach(({ g, id, paper, glow, color }, j) => {
      g.visible = p.friends!.includes(id);
      if (!g.visible) return;
      g.rotation.z = 0.057 * Math.sin(t * 0.84 + j * 0.63);
      paper.color.setHex(color).multiplyScalar(0.49 + 0.8 * dusk);
      glow.visible = dusk > 0;
      glow.material.opacity = dusk * (0.88 + 0.08 * Math.sin(t * 2.7 + j));
    });
  };
}
