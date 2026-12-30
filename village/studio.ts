import { content } from "./school";
import * as T from "three";
import { part } from "./world";
import { rig } from "./batches";
import type { Save } from "./save";
import type { Sky } from "./mural";

// A five-colour valley print with a woven diamond border.
function print(sky: Sky) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const c = canvas.getContext("2d")!;
  const night = sky === "moonlight",
    ink = "#18334b",
    white = "#fff1c5",
    clay = "#cf4f35",
    pine = "#11665d",
    gold = "#ffb94a";
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function shape(color: string, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let j = 0; j < points.length; j += 2)
      c.lineTo(points[j], points[j + 1]);
    c.closePath();
    c.fill();
  }
  function circle(x: number, y: number, r: number, color: string) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  box(0, 0, 1024, 384, ink);
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i) {
      c.translate(1024, 384);
      c.rotate(Math.PI);
    }
    for (let x = 16; x < 1024; x += 32) {
      shape(gold, x - 13, 16, x, 4, x + 13, 16, x, 28);
      circle(x, 16, 5, clay);
      if (x < 370) shape(white, 16, x - 10, 26, x, 16, x + 10, 6, x);
    }
    c.restore();
  }
  box(31, 31, 962, 322, white);
  c.beginPath();
  c.rect(37, 37, 950, 310);
  c.clip();
  const grad = c.createLinearGradient(0, 36, 0, 229);
  grad.addColorStop(0, night ? "#292d63" : "#e96043");
  grad.addColorStop(1, night ? "#709ab9" : "#ffdf84");
  c.fillStyle = grad;
  c.fillRect(37, 37, 950, 310);
  if (night)
    for (let j = 0; j < 80; j++)
      circle(
        39 + ((j * 379) % 946),
        46 + ((j * j * 43) % 124),
        (j % 3) + 1,
        white,
      );
  circle(682, 119, 54, white);
  for (const [x, y, w] of [
    [45, 87, 185],
    [301, 58, 205],
    [536, 136, 192],
    [904, 69, 176],
  ]) {
    shape(night ? "#474c7e" : "#994451", x - w, 240, x, y, x + w, 240);
    shape(ink, x, y, x + w, 240, x + 45, 240);
    shape(
      white,
      x - w * 0.34,
      y + (240 - y) * 0.34,
      x,
      y,
      x + w * 0.34,
      y + (240 - y) * 0.34,
      x + 18,
      y + 32,
      x - 4,
      y + 48,
      x - 19,
      y + 30,
    );
  }
  shape(
    pine,
    0,
    145,
    276,
    222,
    514,
    202,
    709,
    215,
    1024,
    116,
    1024,
    350,
    0,
    350,
  );
  shape(night ? "#377799" : "#62bfbe", 0, 245, 1024, 223, 1024, 350, 0, 350);
  for (let j = 0; j < 45; j++)
    box((291 * j) % 990, 252 + ((j * 17) % 96), 18 + (j % 5) * 9, 3, white);
  for (const [x, y] of [
    [4, 252],
    [791, 251],
  ]) {
    shape(ink, x - 50, 350, x, y - 30, x + 287, y + 30, x + 324, 350);
    for (let j = 0; j < 5; j++) {
      const a = x + j * 57,
        b = y + j * 6,
        h = 103 - ((j * 43) % 65);
      shape(j % 2 ? gold : clay, a - 29, b, a, b - h, a + 29, b);
      box(a - 3, b - h * 0.57, 6, h * 0.72, ink);
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = 365 + j * 60,
      y = 224 - (j % 2) * 13;
    box(x, y, 54, 37, white);
    box(x - 5, y - 7, 64, 8, clay);
    box(x + 16, y + 11, 13, 26, ink);
    box(x + 35, y + 10, 11, 11, pine);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function exhibition(scene: T.Scene, p: Save) {
  let painting: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let frame: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let last = "";
  function postcard() {
    if (!p.post?.delivered || !painting) return;
    const key = [p.options.script, p.options.roman].join();
    if (last === key) return;
    last = key;
    if (!frame) {
      frame = new T.Mesh(
        new T.PlaneGeometry(2.68, 1.57),
        new T.MeshBasicMaterial(),
      );
      frame.rotation.y = -Math.PI / 2;
      frame.position.set(-3.84, 1.67, 9);
      scene.add(frame);
    }
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 600;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#18334b";
    c.fillRect(0, 0, 1024, 600);
    c.fillStyle = "#ffeaba";
    c.fillRect(12, 12, 1000, 576);
    c.drawImage(painting.material.map!.image, 24, 24, 976, 366);
    c.textAlign = "center";
    p.post.ids.forEach((id, i) => {
      const card = content.wordById[id];
      const x = 190 + i * 322;
      c.fillStyle = "#b84c34";
      if (i) c.fillRect(x - 161, 420, 4, 130);
      if (p.options.script) {
        c.direction = "rtl";
        c.font = 'bold 63px "Noto Naskh Arabic", serif';
        c.fillText(card.ps, x, p.options.roman ? 482 : 508, 289);
      }
      if (p.options.roman) {
        c.fillStyle = "#17595e";
        c.direction = "ltr";
        c.font = "italic 40px Georgia";
        c.fillText(card.roman, x, p.options.script ? 550 : 502, 289);
      }
    });
    frame.material.map?.dispose();
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    frame.material.map = map;
    frame.material.needsUpdate = true;
  }
  return () => {
    if (!p.mural) return;
    if (!painting) {
      painting = new T.Mesh(
        new T.PlaneGeometry(3.56, 1.335),
        new T.MeshBasicMaterial({ map: print(p.mural) }),
      );
      painting.position.set(1.23, 2.28, -8.39);
      scene.add(painting);
    }
    postcard();
    painting.visible = Math.abs(p.x) < 6 && Math.abs(p.z + 6) < 10;
  };
}
export function supplies(root: T.Group, color: number) {
  const book = new T.Group(),
    brush = new T.Group();
  for (const side of [-1, 1]) {
    part(book, side * 0.14, 0, 0, 0.28, 0.036, 0.34, color).rotation.z =
      side * 0.16;
    part(book, side * 0.14, 0.032, 0, 0.26, 0.042, 0.32, 0xffe8bc).rotation.z =
      side * 0.16;
    for (let j = 0; j < 4; j++)
      part(
        book,
        side * 0.14,
        0.056,
        -0.09 + 0.052 * j,
        0.17,
        0.006,
        0.012,
        0x664435,
      ).rotation.z = side * 0.16;
  }
  part(brush, 0, 0, 0, 0.55, 0.055, 0.36, 0xa55a37);
  for (let i = 0; i < 4; i++)
    part(
      brush,
      -0.18 + 0.12 * i,
      0.04,
      0.07,
      0.094,
      0.036,
      0.1,
      [0xe87641, 0x297a76, 0xfdd654, 0xfcf0c1][i],
      new T.CylinderGeometry(0.5, 0.5, 1, 8),
    );
  part(brush, 0.18, 0.24, -0.06, 0.035, 0.51, 0.035, 0xfec773).rotation.z =
    -0.28;
  part(
    brush,
    0.26,
    0.53,
    -0.06,
    0.07,
    0.13,
    0.07,
    color,
    new T.ConeGeometry(0.5, 1, 7),
  ).rotation.z = -0.28;
  for (const prop of [book, brush]) {
    rig(prop);
    root.add(prop);
    prop.position.set(0, 0.93, 0.37);
    prop.visible = false;
  }
  return (school: boolean, time: number) => {
    book.visible = school && time < 480;
    brush.visible = school && !book.visible;
    if (school)
      (book.visible ? book : brush).rotation.x =
        0.27 + 0.08 * Math.sin(time * 1.6);
  };
}
