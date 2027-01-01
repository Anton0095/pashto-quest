import type { Card } from "./school";
import type { Save } from "./save";
import { shuffle } from "./pass";

type Row = {
  card: Card;
  stat: {
    srsDueAt: number;
    totalAttempts: number;
    correctAttempts: number;
    stage: number;
  };
};
export function inClassroom(p: Save) {
  return Math.abs(p.x) < 3.1 && Math.abs(p.z + 6) < 2.35;
}
export function morning(p: Save) {
  const t = p.minutes % 1440;
  return (
    t >= 390 &&
    t < 435 &&
    inClassroom(p) &&
    p.quest.invited &&
    !p.visit &&
    !p.education.activeChallenge &&
    !p.riding &&
    !p.errand?.cycling
  );
}

// Only the acknowledged shelf supplies candidates. Never call an assessment
// transaction here. A practice round cannot promote a card or defer its review.
export function readingList(rows: Row[], now: number) {
  function priority({ stat: s }: Row) {
    const due = s.srsDueAt > 0 && s.srsDueAt <= now;
    const misses = Math.max(0, s.totalAttempts - s.correctAttempts);
    return (
      (due ? 4 : 0) +
      (misses ? 2 + misses / s.totalAttempts : 0) +
      (s.totalAttempts ? 0 : 1)
    );
  }
  const cards: Card[] = [];
  for (const { card } of rows
    .slice()
    .sort(
      (a, b) =>
        priority(b) - priority(a) ||
        a.stat.stage - b.stat.stage ||
        a.stat.srsDueAt - b.stat.srsDueAt,
    )) {
    if (
      !cards.some(
        (c) =>
          c.ps === card.ps ||
          c.roman === card.roman ||
          c.en.toLowerCase() === card.en.toLowerCase(),
      )
    )
      cards.push(card);
    if (cards.length === 3) break;
  }
  return cards;
}
export function workbook(cards: Card[]) {
  const queue = cards.slice();
  const retries = new Set<Card>();
  let index = 0,
    attempts = 0;
  return {
    current: () => queue[index],
    progress: () => ({
      index,
      count: queue.length,
      attempts,
      repeats: retries.size,
    }),
    answer(choice: Card) {
      const target = queue[index];
      if (!target || !cards.includes(choice)) return false;
      attempts++;
      if (choice === target) {
        index++;
        return true;
      }
      if (!retries.has(target)) {
        retries.add(target);
        queue.push(target);
      }
      return false;
    },
  };
}

export function readTogether(
  cards: Card[],
  partners: { name: string; portrait: string }[],
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  if (cards.length !== 3) return;
  const session = workbook(cards);
  function ask() {
    const word = session.current();
    const { index, count, attempts, repeats } = session.progress();
    if (!word) {
      panel(
        "Morning reading complete",
        "<small>THREE WORDS</small><p>" +
          attempts +
          " choices · " +
          repeats +
          " extra turns</p>" +
          cards.map((c) => line(c)).join("<hr>") +
          "<p>Practice leaves XP and review dates unchanged.</p>",
      );
      return;
    }
    const partner = partners[index % partners.length];
    const options = shuffle(cards);
    panel(
      "Morning reading",
      '<img class="portrait" alt="" src="' +
        partner.portrait +
        '"><small>' +
        partner.name +
        " · " +
        (index + 1) +
        " / " +
        count +
        "</small><p>" +
        (index >= 3 ? "One more time. " : "") +
        'Which word means <b id="readCue"></b>?</p><div class="readChoices">' +
        options.map((c) => "<button>" + line(c, true) + "</button>").join("") +
        '</div><p id="readHint" role="status"></p><p class="hint">Practice only. A missed word comes back for one extra turn.</p>',
    );
    document.getElementById("readCue")!.textContent = word.en;
    document
      .querySelectorAll<HTMLButtonElement>(".readChoices button")
      .forEach((button, i) => {
        button.onclick = () => {
          if (session.answer(options[i])) {
            panel(
              "That’s right",
              line(word) +
                '<button class="primary" id="nextPage">' +
                (session.current() ? "Next word" : "Review the three words") +
                "</button>",
            );
            document.getElementById("nextPage")!.onclick = ask;
          } else {
            button.disabled = true;
            document.getElementById("readHint")!.textContent =
              "That means “" + options[i].en + "”. Try a different word.";
          }
        };
      });
  }
  ask();
}
