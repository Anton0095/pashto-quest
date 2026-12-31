import * as T from "three";
import type { Card } from "./school";
import type { Save } from "./save";

// Reuse the wall space above the readers only during the optional session.
export function readingBoard(scene: T.Scene, p: Save) {
  let board: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let last = "";
  return (cards: Card[]) => {
    if (cards.length !== 3) {
      if (board) board.visible = false;
      return;
    }
    if (!board) {
      board = new T.Mesh(
        new T.PlaneGeometry(3.56, 1.335),
        new T.MeshBasicMaterial(),
      );
      board.position.set(1.23, 2.28, -8.36);
      scene.add(board);
    }
    board.visible = true;
    const key = [
      p.options.script,
      p.options.roman,
      p.options.english,
      ...cards.map((c) => c.id),
    ].join();
    if (last === key) return;
    last = key;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 450;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#79432e";
    c.fillRect(0, 0, 1200, 450);
    c.fillStyle = "#eabc72";
    c.fillRect(10, 10, 1180, 430);
    c.fillStyle = "#103e40";
    c.fillRect(17, 17, 1166, 416);
    c.textAlign = "center";
    c.font = "bold 38px Georgia";
    c.fillStyle = "#ffce87";
    c.fillText("M O R N I N G    R E A D I N G", 600, 80);
    for (const x of [410, 790]) c.fillRect(x, 120, 2, 258);
    cards.forEach((card, i) => {
      const x = 220 + 380 * i;
      if (p.options.script) {
        c.direction = "rtl";
        c.font = 'bold 88px "Noto Naskh Arabic",serif';
        c.fillStyle = "#fff0c9";
        c.fillText(card.ps, x, p.options.roman ? 204 : 244, 340);
      }
      c.direction = "ltr";
      if (p.options.roman) {
        c.fillStyle = "#b2e5d2";
        c.font = "italic 50px Georgia";
        c.fillText(card.roman, x, p.options.script ? 293 : 227, 340);
      }
      if (p.options.english) {
        c.fillStyle = "#ffd388";
        c.font = "bold 42px system-ui";
        c.fillText(card.en, x, 375, 340);
      }
    });
    board.material.map?.dispose();
    board.material.map = new T.CanvasTexture(canvas);
    board.material.map.colorSpace = T.SRGBColorSpace;
    board.material.needsUpdate = true;
  };
}
