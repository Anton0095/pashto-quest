import type { Save } from "./save";
import type { Card } from "./school";
import { pupils } from "./rounds";
export type Sky = "sunrise" | "moonlight";
export function validMural(p: Save) {
  return (
    p.mural === undefined ||
    (p.friends?.length === pupils.length &&
      (p.mural === "sunrise" || p.mural === "moonlight"))
  );
}
export function inClub(p: Save) {
  const t = p.minutes % 1440;
  return (
    Math.abs(p.x) < 3.1 &&
    Math.abs(p.z + 6) < 2.35 &&
    t >= 1020 &&
    t < 1080 &&
    !p.visit &&
    !p.education.activeChallenge &&
    p.friends?.length === pupils.length
  );
}
export function project(p: Save, pool: Card[]) {
  if (!inClub(p) || p.mural || pool.length < 5) return;
  const cards = pool.slice(0, 5);
  const tags = cards.slice();
  for (let i = 4; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [tags[i], tags[j]] = [tags[j], tags[i]];
  }
  const done = new Set<Card>();
  return {
    cards,
    tags,
    done,
    match(word: Card, meaning: Card) {
      if (
        !inClub(p) ||
        p.mural ||
        !cards.includes(word) ||
        done.has(word) ||
        word !== meaning
      )
        return false;
      done.add(word);
      return true;
    },
    finish(sky: Sky) {
      if (!inClub(p) || p.mural || done.size !== 5) return false;
      p.mural = sky;
      return true;
    },
  };
}

export function club(
  p: Save,
  pool: Card[],
  panel: (title: string, body: string) => void,
  line: (card: Card, hide?: boolean) => string,
) {
  const game = project(p, pool);
  if (!game) return;
  const { cards, tags, done } = game;
  let selected: Card | undefined;
  panel(
    "A picture for our school",
    '<p>Nayab found our five printing blocks. Pick a word, then its English meaning to add a colour to the mural.</p><div id="pairs">' +
      cards
        .map(
          (c, i) =>
            '<button class="block" aria-pressed="false">' +
            line(c, true) +
            '</button><button class="translation"></button>',
        )
        .join("") +
      '</div><p role="status" id="progress">0 / 5 colours mixed</p>',
  );
  const words = [
    ...document.querySelectorAll<HTMLButtonElement>("#pairs .block"),
  ];
  const meanings = [
    ...document.querySelectorAll<HTMLButtonElement>("#pairs .translation"),
  ];
  const status = document.getElementById("progress")!;
  words.forEach(
    (button, i) =>
      (button.onclick = () => {
        selected = cards[i];
        words.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === button)),
        );
        status.textContent = done.size + " / 5 · Now pick the English meaning.";
      }),
  );
  meanings.forEach((button, i) => {
    button.textContent = tags[i].en;
    button.onclick = () => {
      if (!selected) {
        status.textContent = "Pick a word on the left first.";
        return;
      }
      if (!game.match(selected, tags[i])) {
        status.textContent =
          "Try another meaning. You can choose a different word too.";
        return;
      }
      const word = words[cards.indexOf(selected)];
      word.disabled = button.disabled = true;
      word.setAttribute("aria-pressed", "false");
      selected = undefined;
      status.textContent = done.size + " / 5 colours mixed";
      if (done.size === 5) {
        panel(
          "Paint the sky",
          '<p>The five colours are ready. Which sky should we print over the valley? Your choice will stay on the school wall.</p><button id="sunrise">Sunrise · apricot and gold</button><button id="moonlight">Moonlight · indigo and silver</button>',
        );
        for (const sky of ["sunrise", "moonlight"] as const)
          document.getElementById(sky)!.onclick = () => {
            if (game.finish(sky))
              panel(
                "Our valley",
                "<p>“We each printed a piece,” says Omar. “Your sky brings them all together.”</p><p>Look north beside the book sign. Your friends have hung the mural for the next reading group.</p>",
              );
          };
      } else words.find((w) => !w.disabled)?.focus();
    };
  });
}
