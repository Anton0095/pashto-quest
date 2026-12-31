import * as T from "three";
import { courtHeight } from "./rounds";
import { rig } from "./batches";
import { part, type world } from "./world";
import type { cast } from "./court";
import type { Save } from "./save";
import type { Card } from "./school";
import { canPass, rounds, throwPose, duration } from "./pass";

export function relay(
  sim: ReturnType<typeof world>,
  actors: ReturnType<typeof cast>,
  p: Save,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  const ball = new T.Group();
  part(
    ball,
    0,
    0,
    0,
    0.32,
    0.32,
    0.32,
    0xc74629,
    new T.IcosahedronGeometry(0.5, 1),
  );
  for (let i = 0; i < 3; i++) {
    const seam = part(
      ball,
      0,
      0,
      0,
      1,
      1,
      1,
      0xffdb72,
      new T.TorusGeometry(0.157, 0.01, 5, 24),
    );
    seam.rotation.y = (i * Math.PI) / 3;
  }
  rig(ball);
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.19, 20),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      color: 0x381e1c,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  sim.scene.add(ball, shadow);
  shadow.visible = ball.visible = false;
  const hud = document.createElement("aside");
  hud.id = "relay";
  hud.hidden = true;
  document.body.append(hud);
  const view = { x: 7, y: 1.63, z: -10.25, pitch: -0.144, fov: 50 };
  let deck: ReturnType<typeof rounds> = [],
    round = 0,
    slot = 1,
    time = 0,
    elapsed = -1,
    held = false,
    tries = 0;
  const active = () => deck.length > 0;
  const query = (selector: string) => hud.querySelector<HTMLElement>(selector)!;
  const buttons = () => hud.querySelectorAll<HTMLButtonElement>("button");
  function select(index: number) {
    slot = index;
    buttons().forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === slot)),
    );
  }
  function prompt() {
    const { word, choices } = deck[round];
    const key = (s: string) => s.replace("Key", "");
    hud.innerHTML =
      '<div class="call"><small>PASS THE WORD　' +
      (round + 1) +
      " / 3</small>" +
      line(word, true) +
      '</div><div class="passes"><div role="status"></div><div class="lanes">' +
      choices.map(() => "<button></button>").join("") +
      '</div><div class="passKeys"></div></div>';
    query(".passKeys").textContent =
      key(p.view.map.left) +
      " / " +
      key(p.view.map.right) +
      " Choose　·　" +
      key(p.view.map.use) +
      " Throw　·　" +
      key(p.view.map.journal) +
      " Leave";
    buttons().forEach((b, j) => {
      b.textContent = choices[j].en;
      b.onclick = () => {
        if (elapsed < 0) {
          select(j);
          toss();
        }
      };
    });
    select(1);
  }
  function start(pool: Card[]) {
    if (!canPass(p) || active() || pool.length < 3) return;
    deck = rounds(pool);
    time = tries = round = 0;
    elapsed = -1;
    held = false;
    prompt();
    document.body.classList.add("passing");
    hud.hidden = false;
    shadow.visible = ball.visible = true;
    document.querySelector("dialog")!.close();
  }
  function stop() {
    deck = [];
    hud.hidden = true;
    shadow.visible = ball.visible = false;
    document.body.classList.remove("passing");
  }
  function move(step: number) {
    if (elapsed < 0) select((slot + step + 3) % 3);
    held = true;
  }
  function toss() {
    if (!active() || elapsed >= 0) return;
    elapsed = 0;
    tries++;
    query('[role="status"]').textContent = "";
    buttons().forEach((b) => (b.disabled = true));
  }
  function tick(dt: number, side: number) {
    if (!canPass(p)) {
      stop();
      panel(
        "Courtyard closed",
        "<p>The pupils are heading back to school. Come back between 08:00 and 16:00.</p>",
      );
      return;
    }
    time += dt;
    if (Math.abs(side) < 0.3) held = false;
    if (Math.abs(side) > 0.55 && !held) {
      if (elapsed < 0) select((slot + Math.sign(side) + 3) % 3);
      held = true;
    }
    const { word, choices } = deck[round];
    const correct = choices[slot] === word;
    if (elapsed >= 0) elapsed += dt;
    const pose = throwPose(Math.max(0, elapsed), slot);
    actors.lineup(slot, pose.reach, pose.caught && correct, time, dt);
    ball.position.set(pose.x, pose.y, pose.z);
    ball.rotation.x = pose.z * 2.6;
    shadow.position.set(pose.x, courtHeight(pose.x, pose.z) + 0.012, pose.z);
    shadow.material.opacity = 0.31 - 0.11 * pose.y;
    shadow.scale.setScalar(0.86 + 0.18 * pose.y);
    view.fov = Math.max(
      43,
      (2 * Math.atan((0.79 * innerHeight) / innerWidth) * 180) / Math.PI,
    );
    if (pose.caught)
      query('[role="status"]').textContent = correct
        ? "A match!"
        : "Try another player";
    if (elapsed < duration) return;
    elapsed = -1;
    if (!correct) {
      buttons().forEach((b) => (b.disabled = false));
      const other = choices[slot];
      query('[role="status"]').textContent =
        (p.options.script ? other.ps : other.roman) +
        " · " +
        other.en +
        " — Try again";
      return;
    }
    if (++round < deck.length) {
      prompt();
      return;
    }
    const recap = deck.map((r) => line(r.word)).join("<hr>");
    stop();
    panel(
      "Three catches",
      "<small>PASS THE WORD</small><p>You matched all three words in " +
        tries +
        " throws. Practice keeps your XP and review dates unchanged.</p>" +
        recap,
    );
  }
  return { active, view, start, stop, toss, tick, move };
}
