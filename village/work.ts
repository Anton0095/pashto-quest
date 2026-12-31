import type { Save } from "./save";
import { storyOffer } from "./story";
import * as T from "three";
import { part, person } from "./world";
import { restSwitch, rig } from "./batches";
import { shifts, shiftAt } from "./calendar";
import { entries, type Card } from "./school";
import { shuffle } from "./pass";

// Bake the tray or stack into a second resting pose. Walking and lunch use
// the ordinary rig and rest mesh, with no extra draw calls for the props.
export function worker(index: number) {
  const actor = index
    ? person(0x5d7397)
    : person(0xbe6550, 0xbc7949, false, 0x372022, true);
  const load = new T.Group();
  if (index) {
    for (let i = 0; i < 3; i++) {
      const c = [0x175750, 0xa64228, 0x24345e][i],
        y = 0.925 + i * 0.09;
      part(load, 0, y, 0.36, 0.44, 0.068, 0.27, 0xffebb7);
      for (const s of [-1, 1])
        part(load, 0, y + s * 0.039, 0.36, 0.47, 0.014, 0.29, c);
      part(load, -0.228, y, 0.36, 0.024, 0.08, 0.29, c);
    }
  } else {
    part(load, 0, 0.91, 0.36, 0.54, 0.055, 0.34, 0x783c23);
    for (const s of [-1, 1])
      part(load, 0, 0.953, 0.36 + s * 0.16, 0.54, 0.065, 0.026, 0xd58b43);
    const fruit = new T.IcosahedronGeometry(0.5, 1);
    for (let i = -1; i <= 1; i++)
      for (const z of [0.29, 0.43]) {
        part(
          load,
          i * 0.157,
          1.008,
          z,
          0.15,
          0.15,
          0.14,
          i === 0 ? 0xe39427 : 0xd33f24,
          fruit,
        );
        part(
          load,
          i * 0.157 + 0.02,
          1.085,
          z,
          0.067,
          0.028,
          0.04,
          0x588633,
          fruit,
        ).rotation.z = 0.45;
      }
  }
  rig(load);
  load.visible = false;
  actor.g.add(load);
  const rest = restSwitch(actor.g, (held) => {
    actor.study(held ? 1 : 0, 0, 0, false);
    load.visible = held;
  });
  return { actor, rest };
}
export type Worker = NonNullable<ReturnType<typeof shiftAt>>;
export function talkWork(
  r: Worker,
  panel: (title: string, body: string) => void,
  line: (card: Card, hide?: boolean) => string,
  p: Save,
  save: () => boolean,
) {
  const fruit = r.name === shifts[0].name;
  const goal = fruit ? "lemma:n-apple" : "lemma:n-book";
  const cards = shuffle(
    entries.filter((c) =>
      [
        goal,
        "lemma:n-water",
        fruit ? "lemma:n-book" : "lemma:n-apple",
      ].includes(c.id),
    ),
  );
  panel(
    r.name + " · " + r.job,
    "<small>" +
      r.place +
      "</small><p>“" +
      r.line +
      "”</p><div id=story></div><hr><small>OPTIONAL PRACTICE · NO XP OR REVIEW CHANGES</small><p>" +
      (fruit
        ? "Which label goes on an apple crate?"
        : "Which label goes on a book cover?") +
      '</p><div class="readChoices" id="workWords">' +
      cards.map((c) => "<button>" + line(c, true) + "</button>").join("") +
      '</div><p role="status" id="workHint"></p>',
  );
  storyOffer(p, r.name, panel, line, save);
  const buttons =
    document.querySelectorAll<HTMLButtonElement>("#workWords button");
  buttons.forEach(
    (b, j) =>
      (b.onclick = () => {
        const card = cards[j],
          win = card.id === goal;
        b.disabled = true;
        if (win) buttons.forEach((o) => (o.disabled = true));
        document.getElementById("workHint")!.textContent = win
          ? fruit
            ? "That’s apple. The crate is ready."
            : "That’s book. I’ll put it on the cover."
          : "That means “" + card.en + "”. Try again.";
      }),
  );
}
