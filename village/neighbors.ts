import { canShare, shareStory } from "./story-class";
import { morning, readingList, readTogether } from "./reading";
import { hangStory, readingBoard } from "./board";
import { relay } from "./relay";
import { canPass, shuffle } from "./pass";
import { visit, atHouse } from "./post";
import { inClub, club } from "./mural";
import type { Point } from "./physics";
import { patterns, lanternTask } from "./friendship";
import { atZamir, type labelsUI } from "./placards";
import { cast } from "./court";
import { pupils, yard, type Resident } from "./rounds";
import { shelf } from "./circle";
import { school, type Card } from "./school";
import type { Save } from "./save";
import type { world } from "./world";
declare const CAST: Record<
  Resident,
  { name: string; line: string; portrait: string }
>;
const $ = (id: string) => document.getElementById(id)!;
export function neighbors(
  signs: ReturnType<typeof labelsUI>,
  sim: ReturnType<typeof world>,
  p: Save,
  lesson: ReturnType<typeof school>,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => boolean,
) {
  const actors = cast(sim, p);
  const board = readingBoard(sim.scene, p);
  let pages: Card[] = [];
  let lastReading = -1,
    framed = false;
  function refreshReading() {
    if (p.classFrame && !framed) {
      hangStory(sim.scene, p.classFrame);
      framed = true;
    }
    if (!morning(p)) {
      if (lastReading !== -1) {
        pages = [];
        board(pages);
        lastReading = -1;
      }
      return;
    }
    const today = Math.floor(p.minutes / 1440);
    if (lastReading !== today) {
      pages = readingList(shelf(p, lesson), Date.now());
      lastReading = today;
    }
    board(pages);
  }
  const reading = () => morning(p) && pages.length === 3;
  const game = relay(sim, actors, p, panel, line);
  function offer() {
    return !deck.length && canPass(p) && cards().length >= 3;
  }
  function start() {
    if (!offer()) return;
    gathering = tracking = false;
    game.start(cards());
  }
  let targets: Card[] = [];
  let near: Resident | undefined,
    deck: Card[] = [],
    round = 0,
    tracking = false,
    gathering = false;
  const available = () =>
    p.quest.invited && !p.visit && !p.education.activeChallenge;
  function cards() {
    const chosen: Card[] = [];
    for (const { card } of shelf(p, lesson)) {
      if (!chosen.some((c) => c.ps === card.ps || c.en === card.en))
        chosen.push(card);
      if (chosen.length === 12) break;
    }
    return chosen;
  }
  function tick(dt: number, walkers: Point[]) {
    refreshReading();
    near = actors.tick(dt, deck.length > 0 || gathering, walkers);
    if (
      !available() ||
      p.minutes % 1440 >= 960 ||
      p.minutes % 1440 < 480 ||
      Math.hypot(p.x - yard.x, p.z - yard.z) > 8
    )
      deck = [];
  }
  function prompt() {
    return near ? "Meet " + CAST[near].name : "";
  }
  function open() {
    const id = atZamir(p) ? "zamir" : near;
    if (!id) return;
    const character = CAST[id];
    const art =
      '<img class="portrait" alt="" src="' + character.portrait + '">';
    if (id === "zamir") return signs.speak(art);
    if (atHouse(p, 0) || atHouse(p, 1))
      return visit(p, lesson, cards(), character.name, art, panel, line);
    if (!deck.length) {
      const pool = available() ? cards() : [];
      const canPlay = pool.length >= 5;
      const task = lanternTask(p, id, pool);
      const friend = p.friends?.includes(id);
      const [color, request, thanks] = patterns[id];
      panel(
        character.name,
        art +
          '<p id="spoken"></p>' +
          (task
            ? '<button class="primary" id="makeLight">Make a lantern together</button>'
            : "") +
          (offer() ? '<button id="throwGame">Pass the Word</button>' : "") +
          (canPlay
            ? '<button class="primary" id="playCards">Play Find the Word</button>'
            : ""),
      );
      const throwGame = $("throwGame");
      if (throwGame) throwGame.onclick = start;
      $("spoken").textContent = friend
        ? "★ Friend · " + thanks
        : character.line;
      if (task)
        $("makeLight").onclick = () => {
          panel(
            character.name,
            art +
              "<small>" +
              color +
              " lantern</small><p>" +
              request +
              "</p>" +
              line(task.target, true) +
              "<hr>" +
              task.choices
                .map(() => '<button class="meaning"></button>')
                .join("") +
              '<p role="status" id="tip"></p>',
          );
          document
            .querySelectorAll<HTMLButtonElement>(".meaning")
            .forEach((button, i) => {
              const card = task.choices[i];
              button.textContent = card.en;
              button.onclick = () => {
                if (!task.choose(card)) {
                  button.disabled = true;
                  $("tip").textContent =
                    "That meaning belongs to another tag. Try again together.";
                  return;
                }
                const complete = p.friends!.length === pupils.length;
                if (complete) gathering = false;
                panel(
                  "Friends with " + character.name,
                  art +
                    "<small>" +
                    color +
                    " · " +
                    p.friends!.length +
                    " / 5</small><p>" +
                    thanks +
                    "</p>" +
                    line(task.target) +
                    (complete
                      ? "<p>All five are up! Look north from the courtyard at 19:00. Choose Market closes in Timetable &amp; wait.</p>"
                      : "<p>Open the Journal to gather the other lantern makers.</p>"),
                );
              };
            });
        };
      if (canPlay)
        $("playCards").onclick = () => {
          gathering = false;
          deck = shuffle(cards()).slice(0, 5);
          targets = shuffle(deck.slice()).slice(0, 3);
          round = 0;
          tracking = false;
          panel(
            "Find the Word",
            '<p>Each of us holds one of your studied words. Walk up and press E to read a card. Find three meanings before we leave at 16:00.</p><p>First, find <strong id="seek"></strong></p><p>Just for practice. Leaving the courtyard or starting a lesson ends this round.</p>',
          );
          $("seek").textContent = targets[0].en;
        };
      return;
    }
    const index = pupils.indexOf(id),
      card = deck[index],
      wanted = targets[round];
    panel(
      character.name,
      art +
        "<small>FIND THE WORD · " +
        (round + 1) +
        ' / 3</small><p id="seek"></p>' +
        line(card, true) +
        '<button class="primary" id="chooseCard">Choose this card</button><button id="endRound">End game</button>',
    );
    $("seek").textContent = "Look for “" + wanted.en + "”";
    $("endRound").onclick = () => {
      deck = [];
      document.querySelector("dialog")!.close();
    };
    $("chooseCard").onclick = () => {
      if (card !== wanted) {
        panel(
          "Keep looking",
          line(card) + "<p>Try one of the other players.</p>",
        );
        return;
      }
      if (++round === 3) {
        deck = [];
        const first = !p.kite;
        p.kite ??= "paper";
        panel(
          "Three matches",
          line(card) +
            (first
              ? "<p>Nayab hands you a paper kite. “We made it together. Let’s see how high it goes!”</p><p>Open Journal to fly it or gather the five pupils to make lanterns.</p>"
              : "<p>You found all three! Talk to a player to shuffle the cards again.</p>"),
        );
        return;
      }
      panel("A match", line(card) + '<p id="nextWord"></p>');
      $("nextWord").textContent = "Next, find “" + targets[round].en + "”";
    };
  }
  function lights() {
    if (!p.kite) return "";
    const count = p.friends?.length || 0;
    return (
      "<hr><small>COURTYARD LANTERNS　" +
      count +
      ' / 5</small><div class="makers">' +
      pupils
        .map(
          (id) =>
            '<div><img alt="" src="' +
            CAST[id].portrait +
            '"><span>' +
            CAST[id].name +
            "</span><small>" +
            (p.friends?.includes(id) ? "★ Friend" : patterns[id][0]) +
            "</small></div>",
        )
        .join("") +
      "</div>" +
      (count === 5
        ? "<p>Look north across the courtyard after 19:00 to see all five glow.</p>" +
          (p.mural
            ? "<small>OUR VALLEY · " +
              p.mural +
              "</small><p>Your mural hangs in the school.</p>" +
              (p.post?.delivered
                ? "<small>★ POSTCARD · Framed at home</small>"
                : "<small>EVENING POST　19:00 – 20:00</small><p>" +
                  (p.post
                    ? "Read your postcard with Afiya or Sanaa inside Lakeside house."
                    : "Visit Nayab, Sara or Omar inside Garden house to print a postcard.") +
                  " Both houses are marked on the map. Visit between lessons.</p>")
            : "<small>SCHOOL ART CLUB　17:00 – 18:00</small><p>Join the five friends inside school between lessons. Open the Journal there to print a mural together. Finish in one sitting. No XP.</p>" +
              (inClub(p)
                ? '<button id="printClub" class="primary">Join art club</button>'
                : ""))
        : "<p>Help each pupil read a tag between lessons, 08:00 – 16:00. The lanterns glow after sunset. This is practice without XP.</p>" +
          (!deck.length && available()
            ? '<button id="gather">' +
              (gathering ? "Release the group" : "Gather lantern makers") +
              "</button>"
            : ""))
    );
  }
  function info() {
    return (
      (offer()
        ? '<button class="primary" id="passGame">Pass the Word</button>'
        : "") +
      lights() +
      '<hr><small>SCHOOL COURTYARD　08:00 – 16:00</small><p>North of the school. Meet the five players. After the invitation, bring three studied words for Pass the Word or five for Find the Word. Play on foot between lessons.</p><button id="yard">' +
      (deck.length
        ? "End word game"
        : tracking
          ? "Stop tracking"
          : "Track courtyard") +
      "</button>"
    );
  }
  function bind() {
    const share = $("shareStory");
    if (share) share.onclick = () => shareStory(p, CAST, panel, line, save);
    const read = $("morning");
    if (read)
      read.onclick = () => {
        if (reading())
          readTogether(
            pages,
            pupils.map((id) => CAST[id]),
            panel,
            line,
          );
      };
    const pass = $("passGame");
    if (pass) pass.onclick = start;
    const join = $("printClub");
    if (join) join.onclick = () => club(p, cards(), panel, line);
    const gather = $("gather");
    if (gather)
      gather.onclick = () => {
        gathering = !gathering;
        tracking = gathering;
        document.querySelector("dialog")!.close();
      };
    $("yard").onclick = () => {
      if (deck.length) deck = [];
      else {
        tracking = !tracking;
        if (!tracking) gathering = false;
      }
      document.querySelector("dialog")!.close();
    };
  }
  function guidance() {
    if (deck.length)
      return "Find " + targets[round].en + "　·　" + round + "/3";
    if (!tracking) return "";
    const dx = yard.x - p.x,
      dz = yard.z - p.z,
      d = Math.hypot(dx, dz);
    if (d < 4)
      return p.minutes % 1440 < 480 || p.minutes % 1440 >= 960
        ? "Courtyard • Return 08:00 – 16:00"
        : "Courtyard • Meet the players";
    const angle = Math.atan2(dx, -dz) - p.view.yaw;
    return (
      "Courtyard　" +
      ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
        (Math.round((angle * 4) / Math.PI) + 8) % 8
      ] +
      " " +
      Math.round(d) +
      " m"
    );
  }
  return {
    game,
    reading: () => reading() || canShare(p),
    readingButton: () =>
      (canShare(p)
        ? '<button class="primary" id="shareStory">Share the lake story</button>'
        : "") +
      (reading() ? '<button id="morning">Read with the pupils</button>' : ""),
    playing: () => !!deck.length,
    assembled: () => !!deck.length || gathering,
    tick,
    prompt,
    open,
    info,
    bind,
    guidance,
  };
}
