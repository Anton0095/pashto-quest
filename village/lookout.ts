import * as T from "three";
import { markers, nearby, unlock } from "./trail";
import { part, type world } from "./world";
import { rig } from "./batches";
import type { Save } from "./save";
import type { Card } from "./school";
import { elevation } from "./physics";

function marker(sim: ReturnType<typeof world>, p: Save, i: number) {
  const { x, z, color, id } = markers[i];
  sim.ground.wall(x, z, 0.84, 0.84);
  const g = new T.Group();
  g.position.set(x, elevation(x, z), z);
  const wood = 0x633822,
    gold = 0xffbf51,
    cream = 0xffecba;
  const base = new T.CylinderGeometry(0.45, 0.5, 1, 8);
  part(g, 0, -0.07, 0, 1, 0.84, 1, 0x906e54, base);
  part(g, 0, 0.37, 0, 0.82, 0.14, 0.82, cream, base);
  part(g, 0, 1.73, 0, 0.16, 2.83, 0.16, wood);
  part(g, 0, 3.16, 0, 0.26, 0.24, 0.26, gold, new T.OctahedronGeometry(0.5));
  for (const side of [-1, 1]) {
    const face = new T.Group();
    g.add(face);
    face.rotation.y = side < 0 ? Math.PI : 0;
    for (const [k, d, hue] of [
      [0, 1.06, wood],
      [1, 0.96, cream],
      [2, 0.86, color],
    ]) {
      part(face, 0, 1.46, 0.12 + 0.04 * k, d, d, 0.06, hue).rotation.z =
        Math.PI / 4;
    }
    if (id === "tree") {
      part(face, 0, 1.25, 0.253, 0.08, 0.34, 0.055, cream);
      for (const j of [-1, 0, 1])
        part(
          face,
          j * 0.15,
          1.55 - Math.abs(j) * 0.07,
          0.26,
          0.3,
          0.32,
          0.05,
          cream,
          new T.DodecahedronGeometry(0.5),
        );
    } else if (id === "mountain") {
      for (const s of [-1, 1])
        part(
          face,
          s * 0.12,
          1.44,
          0.26,
          0.43,
          s === 1 ? 0.45 : 0.3,
          0.05,
          cream,
          new T.ConeGeometry(0.5, 1, 4),
        );
    } else {
      for (let j = 0; j < 2; j++)
        part(face, 0, 1.46, 0.26, 0.41, 0.41, 0.04, gold).rotation.z =
          (j * Math.PI) / 4;
    }
  }
  rig(g);
  sim.scene.add(g);
  const flag = new T.PlaneGeometry(1.48, 0.58, 16, 2);
  const fabric = new T.Mesh(
    flag,
    new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
  );
  fabric.position.set(0, 2.72, 0);
  g.add(fabric);
  fabric.castShadow = false;
  return () => {
    fabric.visible =
      !!p.trail?.includes(id) && Math.hypot(p.x - x, p.z - z) < 25;
    if (!fabric.visible) return;
    const a = flag.attributes.position;
    for (let j = 0; j < a.count; j++) {
      const f = (j % 17) / 16,
        t = p.minutes * 2.1 - f * 6;
      a.setXYZ(
        j,
        -f * 1.45,
        (1 - Math.floor(j / 17)) * 0.29 * (1 - 0.96 * f) +
          f * (0.08 * Math.sin(t) - 0.09),
        0.14 * f * Math.cos(t),
      );
    }
    a.needsUpdate = true;
    flag.computeVertexNormals();
  };
}
export function lookout(
  sim: ReturnType<typeof world>,
  p: Save,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  const flags = markers.map((_, i) => marker(sim, p, i));
  let active = false,
    tracking = false;
  const view = { x: -23.9, y: 7.9, z: 13.1, pitch: -0.24, yaw: 1.03, fov: 61 };
  const el = (id: string) => document.getElementById(id)!;
  const ready = () =>
    p.quest.invited && !p.visit && !p.education.activeChallenge;
  function guide() {
    panel(
      "Three winds trail",
      '<p>Follow the road west from the south side of your home. Read the three markers and raise their pennants to open the summit lookout.</p><div class="fieldGuide">' +
        markers
          .map(
            (m) =>
              "<div><strong>" +
              (p.trail?.includes(m.id) ? "✓ " : "") +
              m.word.en +
              "</strong>" +
              line(m.word, true) +
              "</div>",
          )
          .join("") +
        '</div><p>On the map, follow the gold path southwest. The guide is for reference and awards no XP.</p><button class="primary" id="trackTrail">' +
        (tracking ? "Stop tracking" : "Track the trail") +
        "</button>",
    );
    el("trackTrail").onclick = () => {
      tracking = !tracking;
      document.querySelector("dialog")!.close();
    };
  }
  function read() {
    const i = nearby(p);
    if (i < 0 || !ready()) return false;
    const m = markers[i];
    const show = () => {
      const summit = i === 2 && p.trail?.length === 3;
      panel(
        m.name + " · Pennant raised",
        line(m.word) +
          "<p>" +
          p.trail!.length +
          " / 3 · " +
          (summit
            ? "Take a look across Saykanda. Pan with movement controls and interact to return."
            : p.trail!.length === 3
              ? "The summit lookout is open at the western marker."
              : "Follow the road to the next marker.") +
          "</p>" +
          (summit
            ? '<button id="panorama" class="primary">Open summit lookout</button>'
            : '<button id="trailGuide">Trail guide</button>'),
      );
      if (summit)
        el("panorama").onclick = () => {
          tracking = false;
          active = true;
          view.pitch = -0.24;
          view.yaw = 1.03;
          document.body.classList.add("flying");
          document.querySelector("dialog")!.close();
        };
      else el("trailGuide").onclick = guide;
    };
    if (p.trail?.includes(m.id)) {
      show();
      return true;
    }
    const options = markers.slice();
    for (let j = 2; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [options[k], options[j]] = [options[j], options[k]];
    }
    panel(
      "Trail marker",
      "<small>THREE WINDS　·　" +
        (p.trail?.length || 0) +
        " / 3</small><p>What does this word mean? Look at the carved symbol for a clue.</p>" +
        line(m.word, true) +
        options
          .map((o) => '<button class="trailChoice">' + o.word.en + "</button>")
          .join("") +
        '<p role="status" id="trailHint"></p>',
    );
    document.querySelectorAll<HTMLButtonElement>(".trailChoice").forEach(
      (b, j) =>
        (b.onclick = () => {
          if (unlock(p, i, options[j].word.en)) {
            show();
            return;
          }
          b.disabled = true;
          el("trailHint").textContent = [
            "Look for the trunk below the branches.",
            "Look for two peaks.",
            "Where do the stars shine?",
          ][i];
        }),
    );
    return true;
  }
  function guidance() {
    if (!tracking || !ready()) return "";
    const target = markers.find((m) => !p.trail?.includes(m.id)) || markers[2];
    const dx = target.x - p.x,
      dz = target.z - p.z;
    const angle = Math.atan2(dx, -dz) - p.view.yaw;
    return (
      "Three winds · " +
      target.name +
      " " +
      ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
        ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
      ] +
      " " +
      Math.round(Math.hypot(dx, dz)) +
      " m"
    );
  }
  return {
    active: () => active,
    view,
    read,
    guidance,
    prompt: () => (ready() && nearby(p) >= 0 ? "Read trail marker" : ""),
    info: () =>
      p.quest.invited
        ? '<button id="winds">Three winds trail · ' +
          (p.trail?.length || 0) +
          " / 3</button>"
        : "",
    bind() {
      const b = el("winds");
      if (b) b.onclick = guide;
    },
    tick() {
      flags.forEach((update) => update());
    },
    stop() {
      if (active) document.body.classList.remove("flying");
      active = false;
    },
    pan(dt: number, side: number, up: number) {
      if (p.steady) dt *= 0.55;
      view.yaw = Math.min(2.14, Math.max(-0.34, view.yaw + side * dt * 0.8));
      view.pitch = Math.max(-0.65, Math.min(0.27, view.pitch + up * dt * 0.6));
    },
  };
}
