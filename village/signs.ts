import { goods, label, counterX, depotZ } from "./orders";
import * as T from "three";
import { entries, content, welcome } from "./school";
import type { Save } from "./save";
export function signs(scene: T.Scene, p: Save) {
  const labels = [
    ["lemma:expansion:noun:library", -14, 2.95, -1.66],
    ["lemma:n-school", 0, 2.95, -2.66],
    ["lemma:n-house", -7, 2.95, 12.34],
    ["lemma:n-market", 7, 2.68, -1.5],
    ["lemma:n-apple", -7, 2.68, -1.5],
    ["lemma:n-book", -2, 1.65, -8.38],
  ] as const;
  const fixed = labels.map(([id, x, y, z]) => ({
    e: entries.find((c) => c.id === id)!,
    x,
    y,
    z,
    item: undefined,
  }));
  const restored = goods.map((item) => ({
    e: label(item),
    x: counterX(item),
    y: 1.96,
    z: depotZ + 1.09,
    item,
  }));
  const redraw = [...fixed, ...restored].map(
    ({ e: original, x, y, z, item }) => {
      let last = "";
      const canvas = document.createElement("canvas");
      canvas.width = 768;
      canvas.height = 216;
      const g = canvas.getContext("2d")!,
        map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      const sign = new T.Mesh(
        new T.PlaneGeometry(2.65, 0.745),
        new T.MeshBasicMaterial({ map }),
      );
      sign.position.set(x, y, z);
      scene.add(sign);
      return () => {
        sign.visible = !item || !!p.placards?.placed.includes(item);
        if (!sign.visible) return;
        const o = p.options;
        const visiting =
          original.id === "lemma:n-house" &&
          (p.circle === "planned" || p.circle === "visiting");
        const e = visiting ? content.wordById[welcome] : original;
        const key = [visiting, o.script, o.roman, o.english].join();
        if (last === key) return;
        last = key;
        g.fillStyle = visiting ? "#84372a" : "#124946";
        g.fillRect(0, 0, 768, 216);
        g.lineWidth = 8;
        g.strokeStyle = "#f1c384";
        g.strokeRect(9, 9, 750, 198);
        g.textAlign = "center";
        g.fillStyle = "#fff4d5";
        g.direction = o.script ? "rtl" : "ltr";
        g.font = o.script
          ? 'bold 98px "Noto Naskh Arabic",serif'
          : "bold 76px Georgia";
        g.fillText(o.script ? e.ps : e.roman, 384, 122, 676);
        g.font = "42px system-ui";
        g.direction = "ltr";
        g.fillText(
          [o.script && o.roman ? e.roman : "", o.english ? e.en : ""]
            .filter(Boolean)
            .join("   •   "),
          384,
          184,
          674,
        );
        map.needsUpdate = true;
      };
    },
  );
  return () => redraw.forEach((draw) => draw());
}
