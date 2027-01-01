import {
  circle,
  shelf,
  unlocked,
  gathering,
  circleStop,
  hostingTime,
} from "./circle";
import { target } from "./quest";
import { book, welcome, school, type Card } from "./school";
import type { Save } from "./save";
import { practice } from "./speech";
export function gatheringUI(
  p: Save,
  lesson: ReturnType<typeof school>,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => boolean,
  startGuests: (kind: "arrival" | "farewell") => void,
) {
  const story = circle(p, lesson),
    $ = (id: string) => document.getElementById(id)!;
  // The plan itself is saved. Temporary map selections last until reload.
  let following = p.circle === "planned" || p.circle === "visiting";
  function guide() {
    return following && p.circle !== "hosted" ? circleStop(p) : undefined;
  }
  function pause() {
    following = false;
  }
  function track() {
    following = true;
    if (p.trackStory) {
      delete p.trackStory;
      if (!save()) return;
    }
    document.querySelector("dialog")!.close();
  }
  function bind() {
    const button = $("trackCircle");
    if (!button) return;
    button.onclick =
      following && !p.trackStory
        ? () => {
            pause();
            document.querySelector("dialog")!.close();
          }
        : track;
  }
  function info() {
    if (!unlocked(p)) return "";
    const hosted = p.circle === "hosted";
    const here = gathering(p);
    const next = !p.circle
      ? "Meet Bilal under the red awning to check Medina’s sign."
      : hosted
        ? "★ Story keeper · +1 reputation. Read your collection at home."
        : here
          ? "Bilal and Medina are here. Speak to Medina to begin."
          : !p.quest.lamp
            ? "Buy a brass lamp from Deena for 8 coins. Her stall opens at 07:00."
            : !p.quest.placed
              ? "Your lamp is in your pack. Place it at home."
              : "Enter your home from the south. " +
                hostingTime(p.minutes).label +
                ".";
    const blocked = !story.free()
      ? "Finish your lesson to continue."
      : p.errand?.order.length && !p.errand.paused
        ? "Pause or finish your order to follow the route."
        : "";
    const selected = following && !p.trackStory;
    const button =
      hosted || here
        ? ""
        : blocked
          ? "<p>" + blocked + "</p>"
          : '<button id="trackCircle" aria-pressed="' +
            selected +
            '">' +
            (p.trackStory
              ? "Switch from errand to circle"
              : selected
                ? "Pause circle route"
                : "Track reading circle") +
            "</button>";
    const checklist = hosted
      ? ""
      : '<div class="circleSteps">' +
        [
          ["Welcome sign", !!p.circle],
          ["Lamp at home", p.quest.placed],
          ["Guests", here],
        ]
          .map(
            ([text, done]) =>
              '<span class="' +
              (done ? "ready" : "") +
              '">' +
              (done ? "✓ " : "○ ") +
              text +
              "</span>",
          )
          .join("") +
        "</div>";
    return (
      '<section class="journey" id="circlePlan"><small>AN EVENING OF STORIES</small>' +
      checklist +
      "<p>" +
      next +
      "</p>" +
      button +
      "</section>"
    );
  }
  function read() {
    const cards = shelf(p, lesson);
    function turn(i: number, show = false) {
      const { card: c, stat } = cards[i];
      panel(
        "The reading shelf",
        "<small>" +
          (i + 1) +
          " / " +
          cards.length +
          "　•　STUDIED CARDS</small><p>Review in due order. No scores or schedule changes.</p>" +
          line(c, true) +
          (show
            ? '<p dir="auto" id="meaning"></p><p>' +
              (stat.correctAttempts || 0) +
              " / " +
              (stat.totalAttempts || 0) +
              " correct in practice</p>"
            : '<button id="reveal" class="primary">Show meaning</button>') +
          '<button id="previous">Previous</button><button id="nextCard">Next</button><div id="speech"></div>',
      );
      if (show) $("meaning").textContent = c.en;
      else $("reveal").onclick = () => turn(i, true);
      $("previous").onclick = () => turn((i + cards.length - 1) % cards.length);
      $("nextCard").onclick = () => turn((i + 1) % cards.length);
      practice(c, p.options.voice);
    }
    if (cards.length) turn(0);
    else
      panel(
        "The reading shelf",
        "Study a card at school to add it to the shelf.",
      );
  }
  function decorate() {
    const d = p.decor ?? { picture: "right", rug: "clay" };
    const options = (values: string[], chosen: string) =>
      values
        .map(
          (v) =>
            "<option " +
            (v === chosen ? "selected" : "") +
            ' value="' +
            v +
            '">' +
            v[0].toUpperCase() +
            v.slice(1) +
            "</option>",
        )
        .join("");
    panel(
      "Decorate your room",
      '<label>Medina’s lake picture<select id="picture">' +
        options(["left", "right", "stored"], d.picture) +
        '</select></label><label>Woven rug<select id="rug">' +
        options(["clay", "indigo", "pine"], d.rug) +
        '</select></label><button class="primary" id="arrange">Arrange room</button>',
    );
    $("arrange").onclick = () => {
      const picture = ($("picture") as HTMLSelectElement)
        .value as typeof d.picture;
      const rug = ($("rug") as HTMLSelectElement).value as typeof d.rug;
      p.decor = { picture, rug };
      if (save()) document.querySelector("dialog")!.close();
    };
  }
  function interact(normal: () => void, ordinary: () => void) {
    const near = target(p);
    if (!unlocked(p) || !story.free()) return normal();
    if (near === "bilal" && !p.circle) {
      const greeting = lesson.card(welcome);
      panel(
        "Bilal",
        "<small>AN EVENING OF STORIES</small><p>Medina drew a sign for your door. Can you check it before we bring the book over? What does it say?</p>" +
          line(greeting, true) +
          '<button id="farewell">Goodbye</button><button id="sign">Welcome!</button><p id="clue"></p>',
      );
      $("farewell").onclick = () =>
        ($("clue").textContent =
          "Think of the phrase Muhammad Jan taught you for arriving guests.");
      $("sign").onclick = () => {
        if (story.plan($("sign").textContent!) && save()) {
          following = true;
          panel(
            "A place to read",
            "<p>I’ll bring the book. Look for Medina’s red welcome sign above your door.</p><p>" +
              (p.quest.placed
                ? "Your lamp is ready."
                : p.quest.lamp
                  ? "Place the lamp from your pack at home."
                  : "Buy a lamp from Deena and place it at home.") +
              " We’ll meet there at 17:00.</p>",
          );
        }
      };
      return;
    }
    if (
      p.circle === "planned" &&
      !p.quest.placed &&
      guide()?.arrived &&
      (near === "saleha" || near === "home")
    )
      return ordinary();
    if (near !== "home" || !p.circle) return normal();
    if (gathering(p)) {
      panel(
        "Medina",
        "<p>I drew pictures for our story. Bilal wrote this label on the cover. Which thing do we need to open first?</p>" +
          line(lesson.card(book), true) +
          '<button id="openBook">Book</button><button id="openDoor">Door</button><p id="clue"></p>',
      );
      $("openDoor").onclick = () =>
        ($("clue").textContent =
          "Remember the parcel you picked up at school.");
      $("openBook").onclick = () => {
        if (story.finish($("openBook").textContent!) && save()) {
          panel(
            "Story keeper",
            "<p>Medina opens the book to a drawing of the lake.</p><p>“I saw a second village in the water. When I threw a pebble, every window shook. A minute later the houses were back, and the windows were full of stars.”</p><p>Bilal puts up a shelf for the group’s books. Your studied cards are now available here.</p><small>★ +1 REPUTATION</small>",
          );
          $("close").textContent = "Say goodbye";
          startGuests("farewell");
        }
      };
      return;
    }
    if (p.circle === "planned" && !p.quest.placed) return normal();
    const time = hostingTime(p.minutes);
    panel(
      "Your home",
      (p.circle === "planned"
        ? "<p>The lamp is ready. " +
          (time.at === p.minutes
            ? "Your guests can join you now."
            : "Rest until 17:00 " +
              (p.minutes % 1440 < 1020 ? "today." : "tomorrow.")) +
          '</p><button id="host" class="primary">Host the reading circle</button>'
        : '<button id="readShelf" class="primary">Browse the reading shelf</button><button id="decorate">Decorate room</button>') +
        '<button id="other">Other activities</button>',
    );
    $("other").onclick = normal;
    if (p.circle === "planned")
      $("host").onclick = () => {
        if (story.host()) {
          p.x = -7;
          p.z = 11.12;
          p.view.yaw = 0;
          p.view.pitch = 0.225;
          if (save()) {
            startGuests("arrival");
            document.querySelector("dialog")!.close();
          }
        }
      };
    else {
      $("readShelf").onclick = read;
      $("decorate").onclick = decorate;
    }
  }
  return { info, interact, track, pause, guide, bind };
}
