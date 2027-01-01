import {
  circle,
  shelf,
  unlocked,
  gathering,
  circleStop,
  hostingTime,
} from "./circle";
import {
  pageStop,
  picture,
  lakeStory,
  houseLabel,
  doorLabel,
} from "./lake-page";
import { canShare, classStop } from "./story-class";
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
  let following =
    p.lakePage === "sketch" ||
    p.circle === "planned" ||
    p.circle === "visiting";
  function guide() {
    return following ? (circleStop(p) ?? classStop(p)) : undefined;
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
  function openPage() {
    panel(
      "The village in the water",
      '<small>STORY KEEPER　 /　 MEDINA’S LAKE STORY</small><div class="pageSpread">' +
        picture(true) +
        "<div><p>“" +
        lakeStory +
        '”</p><div class="fieldGuide"><div>' +
        line(houseLabel) +
        "</div><div>" +
        line(doorLabel) +
        "</div></div></div></div><p>Story and drawing by Medina · Labels by the reading circle</p>",
    );
  }
  function bind() {
    if ($("lakeBook")) $("lakeBook").onclick = openPage;
    const button = $("trackCircle") || $("trackPage") || $("trackSchool");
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
        ? "★ Story keeper · +1 reputation. " +
          (p.lakePage === "bound"
            ? p.classFrame
              ? "Shared with the pupils. Your " +
                (p.classFrame === "gold" ? "gold" : "teal") +
                " frame hangs above the school globe."
              : canShare(p)
                ? "Select Share the lake story under Around Saykanda."
                : "Share the story inside school from 06:30 to 07:15. Use Timetable & wait → Morning reading."
            : p.lakePage === "sketch"
              ? "Take Bilal’s sketch to Medina beside the lake."
              : "Bilal has a sketch for you under the red awning.")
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
      p.lakePage === "bound"
        ? '<button id="lakeBook">Read the illustrated story</button>' +
          (p.classFrame || canShare(p)
            ? ""
            : blocked
              ? "<p>" + blocked + "</p>"
              : '<button id="trackSchool" aria-pressed="' +
                selected +
                '">' +
                (selected
                  ? "Pause school route"
                  : p.trackStory
                    ? "Switch from errand to school"
                    : "Track morning reading") +
                "</button>")
        : here
          ? ""
          : blocked
            ? "<p>" + blocked + "</p>"
            : '<button id="' +
              (hosted ? "trackPage" : "trackCircle") +
              '" aria-pressed="' +
              selected +
              '">' +
              (p.trackStory
                ? hosted
                  ? "Switch from errand to story page"
                  : "Switch from errand to circle"
                : selected
                  ? hosted
                    ? "Pause story page route"
                    : "Pause circle route"
                  : hosted
                    ? "Track story page"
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
    if (near && near === pageStop(p)) {
      const first = near === "bilal";
      panel(
        first ? "Bilal" : "Medina",
        '<small>STORY KEEPER　 /　 THE VILLAGE IN THE WATER</small><div class="pageSpread">' +
          picture(false) +
          "<div>" +
          (first
            ? "<p>Medina wants every child in Saykanda to hear the story you hosted. She left this sketch at my stall. Can you read the first label?</p>"
            : "<p>You brought my sketch! I’ve drawn a way into every house. What does this last label say?</p>") +
          '<div class="captionWord">' +
          line(first ? houseLabel : doorLabel, true) +
          '</div><button id="pageDoor">Door</button><button id="pageHouse">House</button><p id="pageHint" role="status"></p></div></div>',
      );
      for (const id of ["pageDoor", "pageHouse"])
        $(id).onclick = () => {
          if (!story.caption($(id).textContent!)) {
            $("pageHint").textContent = first
              ? "Look for the whole building, from roof to floor."
              : "It swings open when you welcome a guest.";
            return;
          }
          if (!save()) return;
          following = first;
          if (first)
            panel(
              "A sketch for Medina",
              "<p>House! Just like the sign over your home. Take the sketch east to Medina by the lake. She’s adding the last label.</p>",
            );
          else {
            panel(
              "A page for the village",
              picture(true) +
                '<p>“Door! Now even our youngest readers can find their way into the story. Will you keep a copy for the next circle?”</p><small>ILLUSTRATED STORY　·　JOURNAL AND HOME</small><p>Bring the story to morning reading at school from 06:30 to 07:15.</p><p><button id="lakeBook">Read the illustrated story</button></p>',
            );
            $("lakeBook").onclick = openPage;
          }
        };
      return;
    }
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
            "<p>Medina opens the book to a drawing of the lake.</p><p>“" +
              lakeStory +
              "”</p><p>Bilal puts up a shelf for the group’s books. Your studied cards are now available here.</p><small>★ +1 REPUTATION</small>",
          );
          $("close").textContent = "Say goodbye";
          following = false;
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
        (p.lakePage === "bound"
          ? '<button id="lakeBook">Read the illustrated story</button>'
          : "") +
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
      if ($("lakeBook")) $("lakeBook").onclick = openPage;
      $("readShelf").onclick = read;
      $("decorate").onclick = decorate;
    }
  }
  return { info, interact, track, pause, guide, bind };
}
