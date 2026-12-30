import { controls, defaults, type Action } from "./controls";
import { world } from "./world";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const canvas = $<HTMLCanvasElement>("canvas"),
  modal = $<HTMLDialogElement>("dialog");
const sim = world(canvas);
const p = { x: 0, z: 5 };
const pad = controls(canvas, () => !modal.open, press),
  i = pad.input;
let low = false;
window.onresize = () => sim.quality(low);
function press(a: Action) {
  if (a === "view") i.first = !i.first;
  if (a === "hide") document.body.classList.toggle("quiet");
  if (a === "journal") journal();
}
function panel(title: string, body: string) {
  pad.clear();
  modal.innerHTML =
    "<small>PASHTO QUEST　 /　 SAYKANDA</small><h2>" +
    title +
    "</h2>" +
    body +
    '<hr><button id="close">Back to village</button>';
  if (!modal.open) modal.showModal();
  $("#close").onclick = () => modal.close();
  modal.scrollTop = 0;
}
modal.onclose = () => canvas.focus();
function journal() {
  panel("Field journal", "Walk through the turquoise doorway at the school.");
}
$("#journal").onclick = journal;
function settings() {
  panel(
    "Settings",
    `<label>Lower resolution<input id="low" type="checkbox" ${low ? "checked" : ""}></label>
<label>Look speed<input id="speed" type="range" min=".2" max="3" step=".1" value="${i.sensitivity}"></label>
<label>Text size<input id="size" type="range" min="15" max="26" value="${parseFloat(getComputedStyle(document.body).fontSize)}"></label>
<hr>Choose a binding and press a key. Drag to look.
${Object.entries(i.map)
  .map(
    ([a, b]) =>
      "<label>" +
      a +
      '<button data-action="' +
      a +
      '">' +
      b +
      "</button></label>",
  )
  .join("")}
<button id="reset">Reset keys</button>`,
  );
  $<HTMLInputElement>("#low").onchange = () => sim.quality((low = !low));
  $("#speed").oninput = (e) =>
    (i.sensitivity = Number((e.target as HTMLInputElement).value));
  $("#size").oninput = (e) =>
    (document.body.style.fontSize =
      (e.target as HTMLInputElement).value + "px");
  $("#reset").onclick = () => {
    i.map = { ...defaults };
    settings();
  };
  modal.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(
    (b) =>
      (b.onclick = () => {
        b.textContent = "Press key";
        modal.onkeydown = (e) => {
          modal.onkeydown = null;
          if (
            e.code !== "Escape" &&
            /^(Key[A-Z]|Digit\d|Space|ShiftLeft|ShiftRight|Arrow(Left|Up|Down|Right))$/.test(
              e.code,
            )
          ) {
            e.preventDefault();
            const a = b.dataset.action as Action,
              other = (Object.keys(i.map) as Action[]).find(
                (k) => i.map[k] === e.code,
              );
            if (other) i.map[other] = i.map[a];
            i.map[a] = e.code;
          }
          settings();
        };
      }),
  );
}
$("#settings").onclick = settings;
$("#objective").textContent = "Explore the school courtyard";
let prev = performance.now();
function frame(now: number) {
  const dt = Math.min(0.08, (now - prev) / 1000);
  prev = now;
  if (!modal.open) {
    const { dx, dz } = pad.tick(dt);
    const { x, z } = p;
    sim.ground.move(p, dx, dz);
    if (dx || dz) sim.player.g.rotation.y = Math.atan2(dx, dz);
    sim.player.animate(dt, Math.hypot(p.x - x, p.z - z));
    $("footer").textContent = [
      i.map.forward + " · Walk",
      "Drag · Look",
      i.map.view + " · " + (i.first ? "Third" : "First") + " person",
    ]
      .join("　　 ")
      .replaceAll("Key", "");
    canvas.dataset.position = [p.x, p.z].join(",");
    canvas.dataset.view = i.first ? "first" : "third";
    sim.draw(p, i);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
