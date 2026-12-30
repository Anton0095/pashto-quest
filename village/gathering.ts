import { circle, shelf, unlocked, gathering } from "./circle";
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
) {
  const story = circle(p, lesson),
    $ = (id: string) => document.getElementById(id)!;
  function info() {
    if (!unlocked(p)) return "";
    return (
      "<hr><small>AN EVENING OF STORIES</small><p>" +
      (!p.circle
        ? "Bilal needs a sign for the reading circle. Meet him under the red awning between lessons."
        : p.circle === "hosted"
          ? "★ Story keeper · +1 reputation. Read your collection at home."
          : !p.quest.placed
            ? "Buy a lamp from Deena and place it at home."
            : "Enter your home from the south and press E to meet Bilal and Medina.") +
      "</p>"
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
  function interact(normal: () => void) {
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
        if (story.plan($("sign").textContent!) && save())
          panel(
            "A place to read",
            "<p>I’ll bring the book. Medina wants to tell us a story about the lake.</p><p>Place the brass lamp at home, then press E there to host us at 17:00.</p>",
          );
      };
      return;
    }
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
        if (story.finish($("openBook").textContent!) && save())
          panel(
            "Story keeper",
            "<p>Medina opens the book to a drawing of the lake.</p><p>“I saw a second village in the water. When I threw a pebble, every window shook. A minute later the houses were back, and the windows were full of stars.”</p><p>Bilal puts up a shelf for the group’s books. Your studied cards are now available here.</p><small>★ +1 REPUTATION</small>",
          );
      };
      return;
    }
    if (p.circle === "planned" && !p.quest.placed) return normal();
    panel(
      "Your home",
      (p.circle === "planned"
        ? '<p>The lamp is ready. Rest until the next 17:00 and welcome your guests.</p><button id="host" class="primary">Host the reading circle</button>'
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
          p.view.pitch = 0.115;
          if (save()) document.querySelector("dialog")!.close();
        }
      };
    else {
      $("readShelf").onclick = read;
      $("decorate").onclick = decorate;
    }
  }
  return { info, interact };
}
