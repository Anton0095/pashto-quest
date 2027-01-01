import { doorLabel, houseLabel, lakeStory, picture } from "./lake-page";
import { inClassroom, morning } from "./reading";
import { shuffle } from "./pass";
import { newcomerStop } from "./newcomer";
import type { Save } from "./save";
import type { Card } from "./school";
import type { Pupil } from "./friendship";

export function canShare(p: Save) {
  return p.lakePage === "bound" && !p.classFrame && morning(p);
}
export function classStop(p: Save) {
  if (
    p.lakePage !== "bound" ||
    p.classFrame ||
    p.visit ||
    p.education.activeChallenge ||
    p.trackStory ||
    (p.errand?.order.length && !p.errand.paused)
  )
    return;
  const stop = newcomerStop(
    p,
    "shelf",
    "Share Medina’s story",
    "Open Journal · Share the lake story",
  );
  stop.name = "School";
  if (!p.riding) {
    stop.arrived = inClassroom(p);
    if (!morning(p)) stop.action = "Timetable · Morning reading at 06:30";
  }
  return stop;
}

export function storySession(p: Save) {
  const words = [houseLabel, doorLabel];
  let turn = 0;
  return {
    current: () => words[turn],
    choose(card: Card) {
      if (!canShare(p) || !words[turn] || card !== words[turn]) return false;
      turn++;
      return true;
    },
    hang(frame: NonNullable<Save["classFrame"]>) {
      if (!canShare(p) || turn !== words.length) return false;
      p.classFrame = frame;
      return true;
    },
  };
}
export function shareStory(
  p: Save,
  cast: Record<Pupil, { name: string; portrait: string }>,
  panel: (title: string, body: string) => void,
  line: (card: Card, hide?: boolean) => string,
  save: () => boolean,
) {
  if (!canShare(p)) return;
  const session = storySession(p);
  const speaker = (id: Pupil, text: string) =>
    `<div class="reader"><img alt="" src="${cast[id].portrait}"><div><small>${cast[id].name}</small><p>${text}</p></div></div>`;
  const button = (id: string) => document.getElementById(id)!;
  panel(
    "The village in the water",
    '<small>MORNING READING　 /　 MEDINA’S STORY</small><div class="pageSpread">' +
      picture(true) +
      "<div>" +
      speaker(
        "nayab",
        "Story keeper, can we hear the story of the second village?",
      ) +
      "<p>“" +
      lakeStory +
      '”</p><button id="showLabels" class="primary">Show the picture labels</button></div></div>',
  );
  button("showLabels").onclick = ask;
  function ask() {
    const word = session.current();
    if (!word) {
      panel(
        "A place on the wall",
        '<div class="pageSpread">' +
          picture(true) +
          "<div>" +
          speaker(
            "afiya",
            "I can see the stars in the windows now. Let’s hang a copy above the globe!",
          ) +
          speaker("sanaa", "Should we match the moon or the water?") +
          '</div></div><button id="gold">Moon gold</button><button id="teal">Lake teal</button>',
      );
      for (const frame of ["gold", "teal"] as const)
        button(frame).onclick = () => {
          if (session.hang(frame) && save())
            panel(
              "Shared with the class",
              speaker(
                "nayab",
                "Tomorrow I’ll tell it to my little brother. I want to see if he can spot the other village.",
              ) +
                "<p>Look above the globe for your framed copy. You can read the story again in the Journal or at home.</p>",
            );
        };
      return;
    }
    const choices = shuffle([houseLabel, doorLabel]);
    panel(
      "Read with the class",
      '<div class="pageSpread">' +
        picture(true) +
        "<div>" +
        (word === houseLabel
          ? speaker(
              "sara",
              "I see a roof and two windows. Which label says house?",
            )
          : speaker(
              "omar",
              "If I wanted to go inside, which label would I put on the door?",
            )) +
        '<div class="readChoices" id="classWords">' +
        choices.map((c) => "<button>" + line(c, true) + "</button>").join("") +
        '</div><p id="classHint" role="status"></p></div></div>',
    );
    button("classWords")
      .querySelectorAll("button")
      .forEach((b, i) => {
        b.onclick = () => {
          if (session.choose(choices[i])) ask();
          else {
            b.disabled = true;
            button("classHint").textContent =
              "That means “" + choices[i].en + "”. Try the other label.";
          }
        };
      });
  }
}
