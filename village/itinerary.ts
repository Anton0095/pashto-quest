import {
  course,
  stage,
  stations,
  stops,
  type Stop,
  type Question,
} from "./course";
import { newcomerStop } from "./newcomer";
import { target, locations } from "./quest";
import type { Save } from "./save";
import type { Card } from "./school";
import { practice } from "./speech";
const names = {
  school: "School",
  residential: "Home",
  business: "Market",
  nature: "Lake",
  challenge: "Library challenge",
};
const $ = (id: string) => document.getElementById(id)!;
const escape = (s: string) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function itinerary(
  p: Save,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => boolean,
  evening: { track: () => void; pause: () => void },
) {
  const track = course(p);
  let pin: Stop | undefined;
  const day = () => stage(p);
  const active = () => p.quest.invited && day() <= 14;
  const destination = () =>
    track.current() ||
    (pin && track.available(pin) ? pin : stops.find(track.available));
  function progress() {
    if (!p.quest.invited) return "";
    if (!active()) return "<p>★ All 14 stages complete</p>";
    const d = day(),
      goal = track.goal();
    return (
      "<small>STAGE " +
      d +
      " OF 14</small><h3>" +
      escape(goal.title) +
      '</h3><div class="stops">' +
      stops
        .map((place) => {
          const possible = track.available(place) || track.current() === place;
          const state = track.done(place)
            ? "Complete"
            : track.current() === place
              ? "Resume"
              : destination() === place
                ? day() === 1 || pin === place
                  ? "Tracking"
                  : "Next"
                : possible
                  ? "Track"
                  : "Locked";
          return (
            '<button data-pin="' +
            place +
            '" ' +
            (possible ? "" : "disabled") +
            "><span>" +
            names[place] +
            "</span><span>" +
            state +
            "</span></button>"
          );
        })
        .join("") +
      "</div><p>Visit each stop in person. After School you can try the library challenge early. Finish any active visit first.</p>"
    );
  }
  function bind() {
    document.querySelectorAll<HTMLButtonElement>("[data-pin]").forEach(
      (b) =>
        (b.onclick = () => {
          if (p.trackStory) {
            delete p.trackStory;
            if (!save()) return;
          }
          evening.pause();
          pin = b.dataset.pin as Stop;
          document.querySelector("dialog")!.close();
        }),
    );
  }
  // Stage 1 guides automatically. Later stages only take the compass
  // when the player picks a stop or has unfinished work there.
  function lessonStop() {
    if (!active()) return;
    const next = destination();
    if (!next || (day() !== 1 && !track.current() && pin !== next)) return;
    return newcomerStop(
      p,
      stations[next],
      "Stage " + day() + " · " + names[next],
      undefined,
      day(),
    );
  }
  function pinnedHere() {
    return !!pin && track.available(pin) && target(p) === stations[pin];
  }
  function guidance() {
    if (!active()) return "";
    const next = destination();
    if (!next) return "";
    const t = locations[stations[next]],
      dx = t.x - p.x,
      dz = t.z - p.z;
    const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      (Math.round(((Math.atan2(dx, -dz) - p.view.yaw) * 4) / Math.PI) + 8) % 8
    ];
    return (
      "Stage " +
      day() +
      " · " +
      names[next] +
      "　" +
      arrow +
      " " +
      Math.round(Math.hypot(dx, dz)) +
      " m"
    );
  }
  function interact(normal: () => void) {
    const near = target(p);
    const place = stops.find((k) => stations[k] === near);
    if (!place || !active()) return normal();
    if (track.current() === place) return step();
    if (!track.available(place)) return normal();
    const goal = track.goal(),
      workshop = goal.lessons.find(
        (l: { location: string }) => l.location === place,
      );
    const intro =
      place === "challenge"
        ? "Use what you learned to complete the library questions."
        : workshop.introduction;
    const spec = track.spec();
    panel(
      names[place],
      "<small>STAGE " +
        day() +
        "　 /　 " +
        escape(goal.title) +
        "</small><p>" +
        escape(intro) +
        "</p>" +
        (place === "school"
          ? goal.grammar.map((g: string) => "<p>" + escape(g) + "</p>").join("")
          : place === "challenge"
            ? "<p>Pass with " +
              spec.passCount +
              " of " +
              spec.questionCount +
              ". Starting opens today’s material. A pass completes all four stops. Skipped cards stay marked as unstudied.</p>"
            : "") +
        '<button class="primary" id="launch">' +
        (place === "school"
          ? "I’ve read this · Study"
          : place === "challenge"
            ? "Start challenge"
            : "Start workshop") +
        '</button> <button id="regular">Other activities</button>',
    );
    $("regular").onclick = normal;
    $("launch").onclick = () => {
      track.start(place);
      pin = undefined;
      if (save()) step();
    };
  }
  function step() {
    const place = track.current()!;
    const [idx, total] = track.position();
    const reviewing = p.visit?.phase === "study";
    const label = reviewing
      ? "STUDY"
      : place === "challenge"
        ? "CHALLENGE"
        : "PRACTICE";
    const caption =
      "<small>" +
      label +
      "　" +
      idx +
      " / " +
      total +
      '</small><progress max="' +
      total +
      '" value="' +
      (idx - 1) +
      '"></progress>';
    if (reviewing) {
      const c = track.study();
      panel(
        names[place],
        caption +
          line(c) +
          (c.id.startsWith("generated:")
            ? "<small>GENERATED • REVIEW PENDING</small>"
            : "") +
          '<div id="speech"></div><button id="learn" class="primary">I’ve studied this</button>',
      );
      practice(c, p.options.voice);
      $("learn").onclick = () => {
        track.acknowledge();
        if (save()) step();
      };
      return;
    }
    const q = track.question(),
      c = track.card(q.id);
    const prompt =
      q.direction === "ps-en"
        ? line(c, true)
        : '<p class="target">' + escape(c.en) + "</p>";
    const task =
      q.answerFormat === "build"
        ? "Build the sentence in Pashto"
        : q.direction === "ps-en"
          ? c.recallContext
            ? escape(c.recallContext)
            : "What does this mean?"
          : "Which Pashto expression matches?";
    panel(
      names[place],
      caption + "<p>" + task + "</p>" + prompt + '<div id="response"></div>',
    );
    const submit = (value: string) => {
      const firstChallenge = place === "challenge" && day() === 1;
      const result = track.submit(value);
      const invitation = firstChallenge && day() === 2;
      if (!save()) return;
      const feedback = result.correct
        ? "Correct　+" + result.gain + " XP"
        : place === "challenge"
          ? "Check this answer"
          : "Let’s try that again";
      panel(
        feedback,
        line(c) +
          (result.finish
            ? '<p id="result">' + escape(result.finish) + "</p>"
            : '<button id="advance" class="primary">' +
              (result.correct || place === "challenge"
                ? "Continue"
                : "Try again") +
              "</button>") +
          (invitation
            ? '<section class="journey"><small>AN EVENING OF STORIES</small><p>Bilal and Medina are ready to visit. Meet Bilal under the red awning to check the welcome sign.</p><button id="findBilal">' +
              (p.trackStory
                ? "Switch from errand to Bilal"
                : "Show the way to Bilal") +
              "</button></section>"
            : "") +
          '<div id="speech"></div>',
      );
      if (invitation) $("findBilal").onclick = evening.track;
      practice(c, p.options.voice);
      if (!result.finish) $("advance").onclick = step;
    };
    const area = $("response");
    if (q.answerFormat === "type") {
      area.innerHTML =
        '<form><input aria-label="English meaning" autocomplete="off" required maxlength="160"><button>Check</button></form><button id="recognise">Switch to choices</button>';
      const input = area.querySelector("input")!;
      input.focus();
      area.querySelector("form")!.onsubmit = (e) => {
        e.preventDefault();
        submit(input.value);
      };
      $("recognise").onclick = () => {
        p.options.type = false;
        if (place === "challenge") track.retryWithoutTyping();
        if (save()) step();
      };
    } else if (q.answerFormat === "select") {
      for (const value of q.choiceOrder!) {
        const b = document.createElement("button");
        b.textContent = value;
        b.dir = "auto";
        if (q.direction === "en-ps") b.lang = "ps";
        b.onclick = () => submit(value);
        area.append(b);
      }
    } else build(q, submit);
  }
  function build(q: Question, submit: (value: string) => void) {
    const tiles = track.tiles(q);
    const picked: number[] = [];
    const words = () => picked.map((j) => tiles[j].word).join(" ");
    $("response").innerHTML =
      "<p>" +
      (q.duds?.length
        ? "Two extra words are included."
        : "Use each tile once.") +
      '</p><div id="assembled" lang="ps" dir="rtl" aria-live="polite"></div><div dir="rtl" id="bank"></div><button id="undo">Undo</button><button id="check" class="primary">Check sentence</button>';
    const buttons = tiles.map(({ word }, index) => {
      const b = document.createElement("button");
      b.lang = "ps";
      b.textContent = word;
      b.onclick = () => {
        picked.push(index);
        refresh();
      };
      $("bank").append(b);
      return b;
    });
    function refresh() {
      buttons.forEach((b, j) => (b.disabled = picked.includes(j)));
      $("assembled").textContent = words();
      for (const k of ["undo", "check"])
        ($(k) as HTMLButtonElement).disabled = !picked.length;
    }
    $("undo").onclick = () => {
      picked.pop();
      refresh();
    };
    $("check").onclick = () => submit(words());
    refresh();
  }
  return { interact, guidance, progress, bind, lessonStop, pinnedHere };
}
