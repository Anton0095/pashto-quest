import * as T from "three";
import { part, type world } from "./world";
import { rig } from "./batches";
import { seatY, seatX, seatZ, seatYaw } from "./arrival";
import { gathering } from "./circle";
import type { Save } from "./save";

export function room(p: Save, sim: ReturnType<typeof world>) {
  const evening = new T.Group(),
    shelf = new T.Group();
  const wood = 0x713e2a,
    ivory = 0xffdd9c,
    rust = 0xb44d32,
    teal = 0x1a7776;
  const colors = [rust, teal, ivory, 0xe9a02e, 0x37476b];
  const service = new T.Group();
  service.position.set(-8.48, 0.83, 7.37);
  const cylinder = new T.CylinderGeometry(0.5, 0.45, 1, 14);
  const sphere = new T.DodecahedronGeometry(0.5, 1);
  const gold = 0xd79230;
  part(service, 0, 0.034, 0, 0.73, 0.055, 0.55, gold, cylinder);
  part(service, 0, 0.23, -0.09, 0.34, 0.33, 0.32, teal, sphere);
  part(service, 0, 0.25, -0.09, 0.334, 0.04, 0.325, ivory, cylinder);
  part(service, 0, 0.39, -0.09, 0.23, 0.04, 0.225, gold, cylinder);
  part(service, 0, 0.44, -0.09, 0.09, 0.08, 0.09, teal, sphere);
  part(service, 0.19, 0.27, -0.09, 0.26, 0.09, 0.1, teal).rotation.z = 0.63;
  part(
    service,
    -0.16,
    0.24,
    -0.09,
    1,
    1,
    1,
    gold,
    new T.TorusGeometry(0.105, 0.019, 6, 16),
  );
  for (const s of [-1, 1]) {
    part(service, s * 0.134, 0.13, 0.12, 0.14, 0.135, 0.14, ivory, cylinder);
    part(service, s * 0.134, 0.19, 0.12, 0.145, 0.025, 0.145, teal, cylinder);
    part(service, s * 0.134, 0.205, 0.12, 0.107, 0.01, 0.107, wood, cylinder);
  }
  // Keep the western half of the desk separate from the tea service.
  const gift = new T.Group();
  gift.position.set(-9.44, 0.815, 7.36);
  for (let i = 0; i < 2; i++) {
    const y = 0.067 + i * 0.135,
      cover = i ? teal : rust;
    part(gift, 0, y, 0, 0.55, 0.098, 0.39, ivory);
    for (const s of [-1, 1])
      part(gift, 0, y + s * 0.057, 0, 0.59, 0.018, 0.42, cover);
    part(gift, 0, y, 0.204, 0.59, 0.11, 0.026, cover);
    for (const s of [-1, 1])
      part(gift, s * 0.2, y, 0.22, 0.03, 0.103, 0.012, gold);
  }
  for (const s of [-1, 1])
    part(
      gift,
      s * 0.058,
      0.417,
      0,
      0.251,
      0.295,
      0.288,
      0xc73728,
      sphere,
    ).rotation.z = -s * 0.24;
  part(gift, 0, 0.584, 0, 0.032, 0.144, 0.034, wood).rotation.z = -0.22;
  part(
    gift,
    -0.076,
    0.609,
    0,
    0.22,
    0.082,
    0.105,
    0x548436,
    sphere,
  ).rotation.z = -0.38;
  rig(gift);
  sim.scene.add(gift);
  rig(service);
  sim.scene.add(service);
  // A shallow wall shelf above the writing desk.
  shelf.position.set(-7, 0, 6.74);
  for (const y of [1, 1.54, 2.08]) part(shelf, 0, y, 0, 1.8, 0.08, 0.31, wood);
  for (const s of [-1, 1])
    part(shelf, s * 0.84, 1.54, 0, 0.08, 1.08, 0.31, wood);
  for (let i = 0; i < 20; i++) {
    const x = -0.7 + (i % 10) * 0.155,
      y = i < 10 ? 1.04 : 1.58,
      h = 0.32 + ((i * 7) % 5) * 0.032;
    part(
      shelf,
      x,
      y + h / 2,
      0,
      0.14,
      h,
      0.23,
      colors[(i * 3 + Math.floor(i / 10)) % 5],
    );
    part(shelf, x, y + 0.08, 0.118, 0.13, 0.023, 0.012, ivory);
  }
  evening.position.set(-7, 0, 9);
  for (const s of [-1, 1]) {
    const seat = new T.Group();
    seat.position.set(
      seatX(s) - evening.position.x,
      seatY,
      seatZ - evening.position.z,
    );
    seat.rotation.y = seatYaw(s);
    if (s === 1) seat.scale.setScalar(0.78);
    evening.add(seat);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        part(
          seat,
          i * 0.232,
          0.069,
          j * 0.15 - 0.042,
          0.075,
          0.138,
          0.075,
          wood,
        );
    part(seat, 0, 0.133, -0.042, 0.64, 0.064, 0.47, wood);
    part(seat, 0, 0.207, -0.042, 0.65, 0.09, 0.48, teal);
    for (const i of [-1, 1])
      part(seat, i * 0.26, 0.211, -0.042, 0.039, 0.091, 0.49, ivory);
    for (let i = -3; i <= 3; i++)
      part(
        evening,
        i * 0.37,
        0.121,
        s * 1.24,
        0.19,
        0.014,
        0.19,
        ivory,
      ).rotation.y = Math.PI / 4;
  }
  part(evening, 0, 0.17, -0.44, 1.1, 0.1, 0.56, wood);
  for (const s of [-1, 1]) {
    part(evening, s * 0.205, 0.24, -0.44, 0.41, 0.05, 0.45, rust);
    part(evening, s * 0.18, 0.286, -0.44, 0.35, 0.05, 0.41, ivory).rotation.z =
      s * 0.1;
    for (let j = -2; j <= 2; j++)
      part(
        evening,
        s * 0.18,
        0.32,
        -0.44 + j * 0.06,
        0.22,
        0.008,
        0.012,
        wood,
      ).rotation.z = s * 0.1;
  }
  // Medina’s lake illustration hangs above the book during her story.
  const art = new T.Group();
  art.position.set(0, 1.74, -2.31);
  part(art, 0, 0, 0, 1.78, 1.27, 0.06, wood);
  part(art, 0, 0, 0.04, 1.68, 1.17, 0.03, ivory);
  part(art, 0, 0, 0.063, 1.58, 1.07, 0.03, 0x253b60);
  for (let i = 0; i < 9; i++)
    part(
      art,
      -0.72 + i * 0.15,
      0.33 + ((i * 13) % 9) * 0.019,
      0.084,
      0.02,
      0.02,
      0.01,
      ivory,
    ).rotation.z = 0.78;
  part(
    art,
    0.48,
    0.33,
    0.084,
    0.18,
    0.01,
    0.18,
    ivory,
    new T.CylinderGeometry(0.5, 0.5, 1, 18),
  ).rotation.x = Math.PI / 2;
  for (let j = 0; j < 3; j++)
    part(
      art,
      -0.46 + j * 0.43,
      -0.055,
      0.1,
      0.44,
      0.44,
      0.012,
      0x687896,
    ).rotation.z = 0.785;
  part(art, 0, -0.24, 0.12, 1.58, 0.59, 0.02, teal);
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.27,
      y = 0.01 + (j % 2) * 0.05;
    part(art, x, y, 0.15, 0.23, 0.22, 0.014, rust);
    part(art, x, y + 0.115, 0.16, 0.25, 0.036, 0.014, ivory);
    part(art, x, y, 0.17, 0.06, 0.09, 0.012, ivory);
    for (let k = 0; k < 4; k++)
      part(
        art,
        x + Math.sin(j + k) * 0.03,
        -0.18 - k * 0.08,
        0.16,
        0.11 - k * 0.015,
        0.02,
        0.012,
        k % 2 ? 0x77aba2 : ivory,
      );
  }
  const rugs = ["indigo", "pine"].map((name, i) => {
    const rug = new T.Group();
    rug.position.set(-7, 0.13, 9);
    part(rug, 0, 0, 0, 3.03, 0.03, 3.03, i ? 0x235954 : 0x394473);
    for (let j = 0; j < 4; j++) {
      const border = new T.Group();
      rug.add(border);
      border.rotation.y = (j * Math.PI) / 2;
      part(border, 0, 0.02, 1.37, 2.8, 0.01, 0.045, ivory);
      for (let n = -3; n <= 3; n++)
        part(
          border,
          n * 0.32,
          0.025,
          1.16,
          0.126,
          0.01,
          0.126,
          n % 2 ? ivory : 0xef9f49,
        ).rotation.y = 0.785;
    }
    for (const [d, c, y] of [
      [1.19, ivory, 0.023],
      [1.06, rust, 0.032],
      [0.65, ivory, 0.04],
      [0.54, teal, 0.05],
    ])
      part(rug, 0, y, 0, d, 0.009, d, c).rotation.y = 0.785;
    rig(rug);
    sim.scene.add(rug);
    return { name, rug };
  });
  rig(art);
  sim.scene.add(art);
  rig(evening);
  rig(shelf);
  sim.scene.add(evening, shelf);
  return () => {
    const here = gathering(p);
    gift.visible = p.story === "friends" && Math.hypot(p.x + 7, p.z - 9) < 7;
    service.visible = !!p.placards?.rewarded;
    document.body.classList.toggle("gathering", here);
    evening.visible = here;
    art.visible = here || (!!p.decor && p.decor.picture !== "stored");
    art.position.set(
      here ? -7 : p.decor?.picture === "left" ? -9 : -5,
      1.94,
      6.69,
    );
    for (const { name, rug } of rugs) rug.visible = p.decor?.rug === name;
    shelf.visible = p.circle === "hosted";
  };
}
