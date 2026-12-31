import { deliveryStop } from "./orders";
import { calendar, shifts, shiftAt } from "./calendar";
import { shuffle } from "./pass";
import type { Save } from "./save";
import { entries, type Card } from "./school";

const steps = [
  {
    worker: 0,
    goal: "lemma:n-apple",
    task: "Collect an apple from Laila",
    line: "Farid promised me the end of his story. Will you take him an apple and bring me his book?",
    clue: "Which label belongs on the apple?",
    result: "apple",
  },
  {
    worker: 1,
    goal: "lemma:n-book",
    task: "Take the apple to Farid",
    line: "An apple from Laila! I saved her place with a pressed flower. Can you take the story back to her?",
    clue: "Which label goes on the book for Laila?",
    result: "book",
  },
  {
    worker: 0,
    goal: "lemma:expansion:noun:flower",
    task: "Return the storybook to Laila",
    line: "The last page I read was about a seed that fell between two stones. Farid marked my place for me.",
    clue: "Find the word for the flower between the pages.",
    result: "friends",
  },
] as const;
export type Story = (typeof steps)[number]["result"];
const title = "An apple for a story";
const words = steps.map((step) => {
  const card = entries.find((c) => c.id === step.goal);
  if (!card) throw Error("Missing story label " + step.goal);
  return card;
});
export function validStory(p: Save) {
  if (
    p.trackStory !== undefined &&
    (p.trackStory !== true || !p.quest.invited || p.story === "friends")
  )
    return false;
  return (
    p.story === undefined ||
    (p.quest.invited && steps.some((s) => s.result === p.story))
  );
}
function current(p: Save) {
  return p.story === undefined
    ? 0
    : steps.findIndex((s) => s.result === p.story) + 1;
}
export function handOver(p: Save, worker: string, answer: string) {
  const step = steps[current(p)];
  if (
    !step ||
    !p.quest.invited ||
    p.visit ||
    p.education.activeChallenge ||
    p.riding ||
    p.errand?.cycling ||
    answer !== step.goal
  )
    return false;
  const target = shiftAt(p.minutes, step.worker);
  if (
    !target ||
    worker !== target.name ||
    Math.hypot(target.x - p.x, target.z - p.z) > 2.1
  )
    return false;
  p.story = step.result;
  if (p.story === "friends") delete p.trackStory;
  return true;
}
export function trackedWorker(p: Save) {
  return p.trackStory && !deliveryStop(p)
    ? steps[current(p)]?.worker
    : undefined;
}
// Choose the first stationary stop after leaving home. The player waits in place.
export function nextWork(minutes: number, index: number) {
  const [start, , , , , place] = shifts[index].stops.find(
    ([arrival, end]) => end > arrival,
  )!;
  const today = minutes % 1440 < start;
  const at = Math.floor(minutes / 1440) * 1440 + start + (today ? 0 : 1440);
  return {
    at,
    place,
    label:
      (today ? "Today" : "Tomorrow") +
      " · " +
      calendar(at).time +
      " · " +
      place,
  };
}
function directions(p: Save) {
  const next = steps[current(p)];
  if (!next)
    return "Laila and Farid are your friends. Look for their carved apple and books on the desk at home.";
  const r = shiftAt(p.minutes, next.worker);
  const where = r
    ? r.place + " · " + Math.round(Math.hypot(p.x - r.x, p.z - r.z)) + " m"
    : "Off duty · " + nextWork(p.minutes, next.worker).label;
  return (
    "<b>" +
    next.task +
    "</b><br>" +
    where +
    " · Map " +
    shifts[next.worker].name[0] +
    "<p>Both meet just south of the west stall at noon. Use Timetable &amp; wait to catch lunch any day.</p>"
  );
}
export function storyJournal(p: Save) {
  if (!p.quest.invited) return "";
  return (
    '<section class="journey"><small>' +
    title +
    " · " +
    (p.story === "friends" ? "Complete" : current(p) + " / 3") +
    "</small><div>" +
    directions(p) +
    "</div>" +
    (p.story === "friends" ? "" : storyControls(p)) +
    (deliveryStop(p) && p.trackStory
      ? "<p>Pause or finish the market order to follow this errand.</p>"
      : "") +
    "</section>"
  );
}
function storyControls(p: Save) {
  const index = steps[current(p)].worker;
  const wait = nextWork(p.minutes, index);
  return (
    '<button id="trackStory" aria-pressed="' +
    !!p.trackStory +
    '">' +
    (p.trackStory ? "Stop tracking" : "Track errand") +
    "</button>" +
    (!shiftAt(p.minutes, index) && wait.at <= 52560000
      ? '<button id="waitStory">Wait here until ' +
        calendar(wait.at).time +
        "</button>"
      : "")
  );
}
export function bindStory(p: Save, save: () => boolean) {
  const button = document.getElementById("trackStory");
  if (!button) return;
  const close = () => {
    if (save()) document.querySelector("dialog")!.close();
  };
  button.onclick = () => {
    if (p.trackStory) delete p.trackStory;
    else p.trackStory = true;
    close();
  };
  const wait = document.getElementById("waitStory");
  if (wait)
    wait.onclick = () => {
      p.minutes = nextWork(p.minutes, steps[current(p)].worker).at;
      close();
    };
}
export function storyOffer(
  p: Save,
  name: string,
  panel: (title: string, body: string) => void,
  line: (card: Card, hide?: boolean) => string,
  save: () => boolean,
) {
  const index = current(p),
    step = steps[index];
  if (!p.quest.invited) return;
  const node = document.getElementById("story")!;
  if (!step) {
    node.innerHTML =
      "<small>FRIEND · " +
      title +
      "</small><p>" +
      (name === shifts[0].name
        ? "The seed grew into a tree. I told Farid we should plant our own."
        : "Laila read the last page twice. Now she wants to grow an orchard.") +
      "</p>";
    return;
  }
  if (name !== shifts[step.worker].name) {
    node.innerHTML = "<small>" + title + "</small><p>" + step.task + "</p>";
    return;
  }
  node.innerHTML =
    '<button class="primary" id="offerStory">' +
    title +
    " · " +
    (index + 1) +
    " / 3</button>";
  document.getElementById("offerStory")!.onclick = () => {
    const choices = shuffle(words);
    panel(
      title,
      "<small>" +
        name +
        " · " +
        (index + 1) +
        " / 3</small><p>“" +
        step.line +
        "”</p><p>" +
        step.clue +
        '</p><div class="readChoices" id="storyChoices">' +
        choices.map((c) => "<button>" + line(c, true) + "</button>").join("") +
        '</div><p id="storyHint" role="status"></p><small>Optional errand · No XP or review changes</small>',
    );
    document
      .querySelectorAll<HTMLButtonElement>("#storyChoices button")
      .forEach(
        (b, j) =>
          (b.onclick = () => {
            const answer = choices[j];
            if (answer.id !== step.goal) {
              b.disabled = true;
              document.getElementById("storyHint")!.textContent =
                "That means “" + answer.en + "”. Try another label.";
              return;
            }
            if (!handOver(p, name, answer.id) || !save()) return;
            panel(
              index === 2
                ? "Two new friends"
                : index === 0
                  ? "Apple packed"
                  : "Storybook packed",
              line(answer) +
                (index === 2
                  ? "<p>“A little tree grew right through the crack! Farid and I made you something for your reading desk.”</p>"
                  : "<hr>") +
                directions(p),
            );
          }),
      );
  };
}
