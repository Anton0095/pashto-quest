import type { Save } from "./save";
import { entries } from "./school";

export function duckPosition(t: number) {
  return {
    x: 25.45 + 0.27 * Math.cos(t * 0.72),
    z: 1 + 0.43 * Math.sin(t * 0.72),
  };
}
export const sightings = ["flower", "duck", "fish"] as const;
export type Sighting = (typeof sightings)[number];
export const labels = sightings.map((id) => {
  const lemma = id === "fish" ? "lemma:n-fish" : "lemma:expansion:noun:" + id;
  const entry = entries.find((c) => c.id === lemma);
  if (!entry) throw Error("Missing approved lake entry " + id);
  return entry;
});
export function validNotes(p: Save) {
  const notes = p.notes;
  return (
    notes === undefined ||
    (p.quest.invited &&
      Array.isArray(notes) &&
      notes.length > 0 &&
      notes.length <= 3 &&
      new Set(notes).size === notes.length &&
      notes.every((id) => sightings.includes(id)))
  );
}
export function onShore(p: Save) {
  return (
    p.quest.invited &&
    p.x >= 15.5 &&
    p.x <= 21 &&
    Math.abs(p.z - 1) <= 2.75 &&
    !p.riding &&
    !p.errand?.cycling &&
    !p.visit &&
    !p.education.activeChallenge
  );
}
export function observe(p: Save, index: number, answer: string) {
  const id = sightings[index];
  if (
    !onShore(p) ||
    !id ||
    p.notes?.includes(id) ||
    answer !== labels[index].id
  )
    return false;
  (p.notes ??= []).push(id);
  return true;
}
export function journal(
  p: Save,
  panel: (title: string, body: string) => void,
  line: (card: (typeof labels)[number], hide?: boolean) => string,
) {
  let angle = 0,
    active = false;
  const view = {
    x: 20.5,
    y: 1.58,
    z: 1,
    pitch: -0.276,
    yaw: Math.PI / 2,
    fov: 31,
  };
  const centres = [-0.6, 0, 0.6];
  const focus = () => centres.findIndex((a) => Math.abs(angle - a) < 0.14);
  function start() {
    if (!onShore(p)) return;
    active = true;
    angle = 0;
    document.body.classList.add("watching");
    document.querySelector("dialog")!.close();
  }
  function stop() {
    active = false;
    document.body.classList.remove("watching", "focused");
  }
  function update(dt: number, side: number) {
    angle = Math.min(0.75, Math.max(-0.75, angle + side * dt * 0.78));
    const i = focus();
    if (!p.steady && i >= 0 && Math.abs(side) < 0.08)
      angle += (centres[i] - angle) * (1 - Math.exp(-10 * dt));
    // Gently follow the duck near the middle. Widen the view for the family.
    const bird = duckPosition(p.minutes / 2);
    const centre = Math.max(0, 1 - Math.abs(angle) / 0.54);
    const family = p.notes?.length === 3;
    const offset = Math.atan2(
      bird.z - view.z - (family ? 0.56 : 0),
      bird.x - view.x,
    );
    view.yaw = Math.PI / 2 + angle + (p.steady ? 0 : centre * offset);
    view.fov = p.steady ? 40 : 31 + (family ? centre * 9 : 0);
    view.pitch = p.steady
      ? -0.25
      : -0.251 + 0.022 * Math.min(1, Math.abs(angle) / 0.6);
    document.body.classList.toggle("focused", i >= 0);
    return (
      "Lake watch　" +
      (p.notes?.length || 0) +
      " / 3　·　" +
      (i < 0
        ? "Pan slowly"
        : p.notes?.includes(sightings[i])
          ? "Recorded"
          : "In focus")
    );
  }
  function info() {
    if (!p.quest.invited) return "";
    return (
      '<button id="field">Medina’s field notes · ' +
      (p.notes?.length || 0) +
      " / 3</button>"
    );
  }
  function notebook() {
    const complete = p.notes?.length === 3;
    panel(
      "Medina’s field notes",
      "<p>" +
        (complete
          ? "Two ducklings have joined the duck. Watch them follow her across the water."
          : "“I saw three things on the lake today. Will you help me label my sketches?”") +
        '</p><small>LAKE GUIDE　·　REFERENCE ONLY</small><div class="fieldGuide">' +
        labels
          .map(
            (card, i) =>
              "<div><strong>" +
              (p.notes?.includes(sightings[i]) ? "✓ " : "") +
              card.en +
              "</strong>" +
              line(card, true) +
              "</div>",
          )
          .join("") +
        "</div><p>Use left and right movement to scan the water. Interact when the centre ring turns gold. Open the Journal to leave. No XP or review credit.</p>" +
        (onShore(p)
          ? '<button class="primary" id="scan">Watch the lake</button>'
          : "<p>Visit Medina on foot by the lake between lessons to start.</p>"),
    );
    const b = document.getElementById("scan");
    if (b) b.onclick = start;
  }
  function bind() {
    const b = document.getElementById("field");
    if (b) b.onclick = notebook;
  }
  function inspect() {
    const i = focus();
    if (i < 0) return;
    const card = labels[i];
    const descriptions = [
      "Pink petals open above a floating pad.",
      "A green head turns above a white collar.",
      "An orange tail flicks at the surface.",
    ];
    const recorded = p.notes?.includes(sightings[i]);
    if (recorded)
      return panel(
        "Already recorded",
        line(card) + "<p>" + descriptions[i] + "</p>",
      );
    const choices = labels.slice();
    for (let j = 2; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [choices[j], choices[k]] = [choices[k], choices[j]];
    }
    panel(
      "Label the sighting",
      "<p>" +
        descriptions[i] +
        " Find the word for <strong>" +
        card.en +
        "</strong>.</p>" +
        choices
          .map(
            (c) => '<button class="lakeLabel">' + line(c, true) + "</button>",
          )
          .join("") +
        '<p role="status" id="lakeHint"></p>',
    );
    document.querySelectorAll<HTMLButtonElement>(".lakeLabel").forEach(
      (b, j) =>
        (b.onclick = () => {
          if (!observe(p, i, choices[j].id)) {
            b.disabled = true;
            document.getElementById("lakeHint")!.textContent =
              "That means “" + choices[j].en + "”. Try another label.";
            return;
          }
          const complete = p.notes!.length === 3;
          panel(
            complete ? "A family on the lake" : "Sketch labelled",
            line(card) +
              "<p>" +
              (complete
                ? "“Look behind the duck. Two little ones!” Return to the middle of the lake to see them."
                : "Pan to a different sighting. The flower is on the left, the duck in the middle and the fish on the right.") +
              "</p>",
          );
        }),
    );
  }
  return {
    active: () => active,
    stop,
    info,
    bind,
    inspect,
    update,
    view,
    notebook,
  };
}
