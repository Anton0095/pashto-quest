import { goods, counterX, depotZ, label, usable, type Good } from "./orders";
import { position } from "./rounds";
import type { Save } from "./save";

export type Placards = { placed: Good[]; rewarded: boolean };
export const marketOpen = (p: Save) =>
  p.quest.invited && !!p.education.challenges[1]?.passed;
export function studied(p: Save, g: Good) {
  return !!p.education.library.acquired["lemma:n-" + g]?.formUnlocks?.[
    "lemma:n-" + g + ":form:0"
  ]?.studiedDay;
}
function readyForLabels(p: Save) {
  return marketOpen(p) && goods.every((g) => usable(p, g));
}
export function validPlacards(p: Save) {
  const a = p.placards;
  return (
    a === undefined ||
    !!(
      a &&
      readyForLabels(p) &&
      Array.isArray(a.placed) &&
      a.placed.every((g) => goods.includes(g)) &&
      new Set(a.placed).size === a.placed.length &&
      typeof a.rewarded === "boolean" &&
      (!a.rewarded || a.placed.length === goods.length)
    )
  );
}
export function stand(p: Save) {
  if (!marketOpen(p)) return;
  return goods.find((g) => Math.hypot(counterX(g) - p.x, depotZ - p.z) < 2.8);
}
// An engaged stand also reaches the merchant inspecting its front counter.
// Consult the schedule directly, even if the first frame has not yet rendered.
export function atZamir(p: Save) {
  const r = position("zamir", p.minutes, marketOpen(p));
  if (!r) return false;
  const g = stand(p);
  return (
    Math.hypot(r.x - p.x, r.z - p.z) < 1.95 ||
    !!(g && Math.hypot(r.x - counterX(g), r.z - depotZ) < 2.8)
  );
}
export function placards(p: Save) {
  const available = () => !p.visit && !p.education.activeChallenge;
  function begin() {
    if (!available() || p.placards || !atZamir(p) || !readyForLabels(p))
      return false;
    p.placards = { placed: [], rewarded: false };
    return true;
  }
  function place(g: Good) {
    const a = p.placards;
    if (
      !available() ||
      !a ||
      a.rewarded ||
      stand(p) !== g ||
      !goods.includes(g) ||
      a.placed.includes(g)
    )
      return false;
    a.placed.push(g);
    return true;
  }
  function finish() {
    const a = p.placards;
    if (
      !a ||
      !available() ||
      a.rewarded ||
      a.placed.length !== goods.length ||
      !atZamir(p)
    )
      return false;
    a.rewarded = true;
    return true;
  }
  return { begin, place, finish, available };
}
export function labelsUI(
  p: Save,
  panel: (title: string, body: string) => void,
  save: () => boolean,
) {
  const quest = placards(p);
  const $ = (id: string) => document.getElementById(id)!;
  let tracking = false;
  function guide() {
    if (
      !tracking ||
      !marketOpen(p) ||
      !quest.available() ||
      p.placards?.rewarded
    )
      return "";
    const placed = p.placards?.placed;
    const next =
      placed &&
      goods
        .filter((g) => !placed.includes(g))
        .sort(
          (a, b) => Math.abs(counterX(a) - p.x) - Math.abs(counterX(b) - p.x),
        )[0];
    const dest = next
      ? { x: counterX(next), z: depotZ }
      : position("zamir", p.minutes, true);
    if (!dest) return "Zamir • Return between 07:00 and 19:00";
    if (next ? stand(p) === next : atZamir(p))
      return next ? "Hang a sign here" : "Speak to Zamir";
    const dx = dest.x - p.x,
      dz = dest.z - p.z;
    const angle = Math.atan2(dx, -dz) - p.view.yaw;
    const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      (Math.round((angle * 4) / Math.PI) + 8) % 8
    ];
    return (
      (next ? "Unsigned stall" : "Zamir") +
      "　" +
      arrow +
      " " +
      Math.round(Math.hypot(dx, dz)) +
      " m"
    );
  }
  function toggle() {
    return readyForLabels(p) && !p.placards?.rewarded && quest.available()
      ? '<button id="trackSigns">' +
          (tracking ? "Stop tracking signs" : "Track market signs") +
          "</button>"
      : "";
  }
  function bind() {
    const b = $("trackSigns");
    if (b)
      b.onclick = () => {
        tracking = !tracking;
        document.querySelector("dialog")!.close();
      };
  }
  function info() {
    if (!marketOpen(p)) return "";
    const a = p.placards;
    return (
      "<hr><small>THE WIND AT THE MARKET</small><p>" +
      (a?.rewarded
        ? "★ Zamir · Friend　•　Tea service on the table at home."
        : !readyForLabels(p)
          ? "Zamir needs four labels from the first Market and Lake workshops."
          : !a
            ? "Visit Zamir among the northern stands between 07:00 and 19:00."
            : a.placed.length < 4
              ? a.placed.length +
                " / 4 signs up. Match the Pashto signs to the goods at each striped stand."
              : "All signs up. Find Zamir at the north market between 07:00 and 19:00.") +
      "</p>"
    );
  }
  function speak(art: string) {
    const a = p.placards,
      ready = a?.placed.length === 4;
    const message = !marketOpen(p)
      ? "I own several of these stalls. I am checking the baskets here, then I will inspect the next stand."
      : a?.rewarded
        ? "Thanks for putting the signs back. The readers are welcome here any time."
        : !quest.available()
          ? "Come back between lessons. We have some signs to sort."
          : !readyForLabels(p)
            ? "These signs use four words from the first Market and Lake workshops. Come back when all four are available."
            : !a
              ? "A gust blew the labels off my four stalls. Will you put them back? Look at the goods, then choose the matching Pashto sign."
              : ready
                ? "Every label is back in place! I have something for your reading group."
                : "You have hung " +
                  a.placed.length +
                  " of four signs. Look at each counter before choosing a label.";
    const action =
      quest.available() && readyForLabels(p) && (!a || (ready && !a.rewarded));
    panel(
      "Zamir",
      art +
        "<p>" +
        message +
        "</p>" +
        (action
          ? '<button class="primary" id="signsQuest">' +
            (ready ? "Accept tea service" : "Help with the signs") +
            "</button>"
          : ""),
    );
    if (action)
      $("signsQuest").onclick = () => {
        if ((ready ? quest.finish() : quest.begin()) && save())
          panel(
            ready ? "A gift from Zamir" : "The wind at the market",
            ready
              ? "Zamir is a friend. His glazed tea service is on your desk at home. +1 reputation."
              : "Visit each of the four striped stands. Press E and choose Hang a sign. You can work after closing time.",
          );
      };
  }
  function offer() {
    const g = stand(p),
      a = p.placards;
    if (!g || !a || a.placed.includes(g) || !quest.available()) return;
    const button = document.createElement("button");
    button.id = "hang";
    button.textContent = "Hang a sign";
    $("close").before(button);
    button.onclick = () => {
      panel(
        "Which label belongs here?",
        goodIcon(g) +
          '<p>Match the goods on this counter. Signs you haven’t studied include a translation.</p><div id="labels"></div><p id="clue" role="status"></p>',
      );
      const choices = goods.slice();
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      for (const item of choices) {
        const b = document.createElement("button"),
          card = label(item);
        if (p.options.script) {
          const ps = document.createElement("bdi");
          ps.lang = "ps";
          ps.dir = "rtl";
          ps.textContent = card.ps;
          b.append(ps);
        }
        if (p.options.roman) b.append(" " + card.roman);
        if (!studied(p, item)) b.append(" · " + card.en);
        b.onclick = () => {
          if (item !== g) {
            $("clue").textContent =
              "That sign says “" + card.en + "”. Look at the counter again.";
            return;
          }
          if (quest.place(item) && save()) panel("Sign restored", info());
        };
        $("labels").append(b);
      }
    };
  }
  return { info, offer, speak, guide, toggle, bind };
}

// Small counter illustrations keep the task readable even when the panel covers the stall.
function goodIcon(g: Good) {
  const drawing =
    g === "bread"
      ? '<ellipse cx="52" cy="40" rx="42" ry="23" fill="#c1762d"/><ellipse cx="52" cy="35" rx="42" ry="22" fill="#f5ba5c"/><path d="M30 28l9 13m8-17 10 16m7-14 9 12" stroke="#b96a28" stroke-width="5" stroke-linecap="round"/>'
      : g === "apple"
        ? '<path d="M50 20C5 4 20 78 50 63C80 78 95 4 50 20" fill="#ed5740"/><path d="M50 22l-4-17" stroke="#b98d4f" stroke-width="5"/><path d="M50 16Q55 -1 75 5Q68 20 50 16" fill="#a5c854"/><ellipse cx="34" cy="31" rx="5" ry="8" fill="#ffb188"/>'
        : '<path d="M43 11h16v10l10 10v31q-17 6-36 0V31l10-10Z" fill="' +
          (g === "water" ? "#6ad2f5" : "#fffae2") +
          '"/><path d="M33 37h36v14H33z" fill="' +
          (g === "water" ? "#fff8da" : "#23998a") +
          '"/><rect x="41" width="20" y="5" height="9" rx="2" fill="' +
          (g === "water" ? "#245797" : "#de4b37") +
          '"/>';
  return (
    '<svg class="counter-icon" role="img" aria-label="' +
    label(g).en +
    '" viewBox="0 0 102 72">' +
    drawing +
    "</svg>"
  );
}
