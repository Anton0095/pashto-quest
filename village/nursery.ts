import { entries, type Card } from "./school";
import type { Save } from "./save";
import { shuffle } from "./pass";
import {
  stations,
  station,
  tend,
  remaining,
  gardener,
  nursery,
} from "./garden";

const words = stations.map(({ word }) => {
  const id =
    word === "water" ? "lemma:n-water" : "lemma:expansion:noun:" + word;
  const card = entries.find((e) => e.id === id);
  if (!card) throw Error("Missing nursery entry " + id);
  return card;
});
const el = (id: string) => document.getElementById(id)!;
export function gardening(
  p: Save,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  let tracking = false;
  const step = () => p.garden?.stage ?? 0;
  const spot = () => (step() === 3 ? 1 : step());
  function status() {
    const left = Math.ceil(remaining(p));
    const current = step();
    if (current === 4)
      return "Your bouquet is on the west wall inside your home.";
    if (left) return "Growing · " + left + " village minutes remaining";
    return stations[current].label;
  }
  function prompt() {
    if (station(p) < 0) return "";
    if (step() === 4) return "Visit flower bed";
    if (remaining(p)) return "Check growth";
    return gardener(p.minutes)?.working
      ? "Help Gul · Flower bed"
      : "Read garden sign";
  }
  function guide() {
    panel(
      nursery.name,
      "<small>FLOWER BED　·　" +
        step() +
        " / 4</small><p>" +
        status() +
        '</p><p>East of Garden house, south of the lake. Work on foot between lessons. Gul tends the bed from 07:00 to 17:00. The garden signs stay up all day.</p><div class="fieldGuide gardenWords">' +
        words.map((c) => "<div>" + line(c) + "</div>").join("") +
        "</div><p>Follow the trays from west to east, then return to the middle for a bouquet. This reference activity awards no XP.</p>" +
        (step() < 4
          ? '<button id="trackGarden">' +
            (tracking ? "Stop tracking" : "Track flower bed") +
            "</button>"
          : ""),
    );
    if (step() < 4)
      el("trackGarden").onclick = () => {
        tracking = !tracking;
        document.querySelector("dialog")!.close();
      };
  }
  function open() {
    const index = station(p);
    if (index < 0) return false;
    const n = step();
    const title = gardener(p.minutes)?.working
      ? "Gul · Gardener"
      : "The garden sign";
    const more = '<button id="seedGuide">Garden guide</button>';
    if (n === 4 || index !== spot() || remaining(p) > 0) {
      panel(
        title,
        "<p>" +
          status() +
          "</p>" +
          (remaining(p) > 0
            ? "<p>Explore while the flowers grow or choose Wait 6 hours in the Journal. Come back to the middle tray.</p>"
            : "") +
          more,
      );
      el("seedGuide").onclick = guide;
      return true;
    }
    const choices = shuffle([0, 1, 2, 3]);
    panel(
      title,
      "<small>FLOWER BED　·　" +
        (n + 1) +
        " / 4</small><p>" +
        stations[n].clue +
        '</p><div class="readChoices gardenWords">' +
        choices
          .map((j) => "<button>" + line(words[j], true) + "</button>")
          .join("") +
        '</div><p id="gardenHint" role="status"></p>' +
        more,
    );
    el("seedGuide").onclick = guide;
    document.querySelectorAll<HTMLButtonElement>(".gardenWords button").forEach(
      (b, i) =>
        (b.onclick = () => {
          const j = choices[i];
          if (!tend(p, n, stations[j].word)) {
            b.disabled = true;
            el("gardenHint").textContent =
              "That means “" + words[j].en + "”. Try a different label.";
            return;
          }
          tracking = n !== 3;
          panel(
            ["Soil spread", "Seeds sown", "Bed watered", "A bouquet for home"][
              n
            ],
            line(words[n]) +
              "<p>" +
              status() +
              "</p>" +
              (n === 2
                ? "<p>The flowers will bloom in three village hours. You can wait in the Journal or explore. Return to the middle tray.</p>"
                : ""),
          );
        }),
    );
    return true;
  }
  function guidance() {
    if (!tracking || p.visit || p.education.activeChallenge) return "";
    const current = step();
    if (current === 4) return "";
    const target = stations[current];
    const dx = target.x - p.x,
      dz = nursery.z - p.z;
    const angle = Math.atan2(dx, -dz) - p.view.yaw;
    const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
    ];
    return status() + " " + arrow + " " + Math.round(Math.hypot(dx, dz)) + " m";
  }
  return {
    prompt,
    open,
    guidance,
    info: () =>
      p.quest.invited
        ? '<button id="garden">Gul’s nursery · ' + step() + " / 4</button>"
        : "",
    bind() {
      const b = el("garden");
      if (b) b.onclick = guide;
    },
  };
}
