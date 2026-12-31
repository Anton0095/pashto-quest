import { reference } from "./reference";
import { entries, type Card } from "./school";
import { shuffle } from "./pass";
import type { Save } from "./save";

// Reuse approved base forms. A visit is voluntary reference practice only.
const objects = [
  [
    "lemma:expansion:noun:desk",
    "The open book rests on this piece of furniture.",
  ],
  ["lemma:expansion:noun:lamp", "It has a green shade and lights the desk."],
  ["lemma:n-book", "You can turn its pages."],
  ["lemma:expansion:noun:shelf", "A row of books stands on it."],
  ["lemma:expansion:noun:carpet", "This patterned textile lies on the floor."],
  ["lemma:n-door", "You walked through it to enter the library."],
].map(([id, clue]) => {
  const card = entries.find((c) => c.id === id);
  if (!card) throw Error("Missing library entry " + id);
  return { card, clue };
});

export function readingDesk(
  p: Save,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  const available = () =>
    !p.visit &&
    !p.education.activeChallenge &&
    !p.riding &&
    !p.errand?.cycling &&
    Math.abs(p.x + 14) < 3.2 &&
    Math.abs(p.z + 5) < 2.4 &&
    Math.hypot(p.x + 16, p.z + 6.65) < 1.85;
  const button = (id: string) =>
    document.getElementById(id) as HTMLButtonElement;
  function browse() {
    panel(
      "Library desk",
      '<p>Look around the library, then match six clues to the objects in the room. This optional practice leaves XP and review dates unchanged.</p><button class="primary" id="objects">Match the objects</button><button id="lookup">Dictionary</button><button id="rules">Grammar journal</button><hr><div class="fieldGuide" id="objectsList">' +
        objects.map((o) => "<div>" + line(o.card) + "</div>").join("") +
        "</div>",
    );
    button("objects").onclick = play;
    button("lookup").onclick = () => reference(true, panel, line);
    button("rules").onclick = () => reference(false, panel, line);
  }
  function play() {
    const round = shuffle(objects);
    let index = 0;
    const missed = new Set<Card>();
    function next() {
      if (index === round.length) {
        panel(
          "Six objects matched",
          "<p>" +
            (round.length - missed.size) +
            " of 6 on the first try.</p>" +
            (missed.size
              ? "<small>WORDS TO REVISIT</small>" +
                Array.from(missed, (c) => line(c)).join("<hr>")
              : "") +
            '<button id="browseDesk">Back to the desk</button>',
        );
        button("browseDesk").onclick = browse;
        return;
      }
      const goal = round[index];
      const other = shuffle(objects.filter((o) => o !== goal)).slice(0, 2);
      const options = shuffle([goal, ...other]);
      panel(
        "In the library",
        "<small>OBJECT " +
          (index + 1) +
          " / 6</small><p>" +
          goal.clue +
          '</p><div class="readChoices" id="matches">' +
          options
            .map((o) => "<button>" + line(o.card, true) + "</button>")
            .join("") +
          '</div><p id="deskHint" role="status"></p>',
      );
      document.querySelectorAll<HTMLButtonElement>("#matches button").forEach(
        (b, j) =>
          (b.onclick = () => {
            if (options[j] !== goal) {
              missed.add(goal.card);
              b.disabled = true;
              document.getElementById("deskHint")!.textContent =
                "That means “" + options[j].card.en + "”. Try another word.";
              return;
            }
            index++;
            panel(
              goal.card.en,
              line(goal.card, true) +
                '<button id="deskNext" class="primary">' +
                (index === 6 ? "Finish" : "Next object") +
                "</button>",
            );
            button("deskNext").onclick = next;
          }),
      );
    }
    next();
  }
  return { available, browse };
}
