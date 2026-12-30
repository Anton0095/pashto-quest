import type { Save } from "./save";
import { locations, places, target, quest } from "./quest";
import { person, type world } from "./world";
import { school, type Card } from "./school";
export function game(
  p: Save,
  sim: ReturnType<typeof world>,
  lesson: ReturnType<typeof school>,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => void,
) {
  const q = p.quest,
    r = quest(q, lesson),
    a = p.avatar;
  const $ = (id: string) =>
    document.querySelector<HTMLButtonElement>("#" + id)!;
  for (const [k, color] of [
    ["hameed", 0x913f50],
    ["bilal", 0x3775a2],
    ["saleha", 0x824455],
  ] as const) {
    const body = person(color, 0xbd815d, k === "bilal");
    const t = locations[k];
    body.g.position.set(t.x, 0, k === "saleha" ? -3.18 : t.z);
    sim.scene.add(body.g);
  }
  function update() {
    sim.lamp.visible = q.placed;
    sim.lamp.position.set(q.left ? -8.2 : -5.8, 0.05, 7.3);
    sim.dress(a.coat, a.skin, a.hair, a.hat);
  }
  update();
  function avatar() {
    panel(
      a.created ? "Wardrobe" : "Welcome to Saykanda",
      `<p>Help Ms Hameed open a reading room. Find her by the turquoise school door.</p>
${(["coat", "skin", "hair"] as const)
  .map(
    (k, j) =>
      "<label>" +
      ["Tunic", "Skin tone", "Hair"][j] +
      '<select id="' +
      k +
      '">' +
      [
        ["Juniper", "Clay", ...(q.delivered ? ["Iris"] : [])],
        ["Deep", "Warm", "Light"],
        ["Black", "Brown", "Silver"],
      ][j]
        .map(
          (t, n) =>
            "<option " +
            (a[k] === n ? "selected" : "") +
            ' value="' +
            n +
            '">' +
            t +
            "</option>",
        )
        .join("") +
      "</select></label>",
  )
  .join("")}
<label>Cap<input type="checkbox" id="hat" ${a.hat ? "checked" : ""}></label><button class="primary" id="arrive">${a.created ? "Change outfit" : "Begin your journey"}</button>`,
    );
    if (!a.created) $("close").hidden = true;
    $("arrive").onclick = () => {
      for (const k of ["coat", "skin", "hair"] as const)
        a[k] = Number($(k).value);
      a.hat = ($("hat") as unknown as HTMLInputElement).checked;
      a.created = true;
      update();
      document.querySelector("dialog")!.close();
    };
  }
  const info = () => `<p>${r.objective()[1]} · ${r.coins()} coins</p>
<small>PACK</small>　${q.parcel ? "New book" : q.lamp && !q.placed ? "Brass lamp" : "Empty"}
<p>Bilal · ${q.delivered ? "Friend" : "Acquaintance"}　 Reputation +${Number(q.delivered)}</p>
${q.delivered ? "<p>★ First delivery　•　Iris tunic unlocked</p>" : ""}
<button id="outfit">Wardrobe</button><button id="map">Map</button><button id="wait">Wait 6 hours</button><hr>`;
  function map() {
    panel(
      "Village map",
      'North ↑　•　◆ You<div class="map">' +
        places
          .map((k) => {
            const t = locations[k];
            return (
              '<span style="left:' +
              (50 + t.x * 4) +
              "%;top:" +
              (42 + t.z * 4) +
              '%">' +
              t.name +
              "</span>"
            );
          })
          .join("") +
        '<b style="left:' +
        Math.min(98, Math.max(2, 50 + p.x * 4)) +
        "%;top:" +
        Math.min(98, Math.max(2, 42 + p.z * 4)) +
        '%">◆</b></div><p>Your front door faces south. Follow the path around the house.</p>',
    );
  }
  function status() {
    const [key, task] = r.objective(),
      t = locations[key];
    const dx = t.x - p.x,
      dz = t.z - p.z;
    const bearing = Math.atan2(dx, -dz) - p.view.yaw;
    return (
      task +
      (q.placed
        ? ""
        : "　" +
          ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
            ((Math.round((bearing * 4) / Math.PI) % 8) + 8) % 8
          ] +
          " " +
          Math.round(Math.hypot(dx, dz)) +
          " m")
    );
  }
  function interact(meet: () => void) {
    switch (target(p)) {
      case "hameed":
        return meet();
      case "shelf": {
        const c = lesson.sentence();
        if (!c || q.parcel || q.delivered)
          return panel(
            "School shelf",
            q.delivered
              ? "Bilal has his book."
              : q.parcel
                ? "The book is in your pack."
                : "Ask Ms Hameed about the labels first.",
          );
        panel(
          "School shelf",
          "Which parcel matches the note?<br><small>GENERATED • REVIEW PENDING</small>" +
            line(c, true) +
            '<button id="old">Used book</button><button id="take">New book</button><p id="hint"></p>',
        );
        $("old").onclick = () =>
          ($("hint").textContent =
            "Look again at the word describing the book.");
        $("take").onclick = () => {
          if (r.pickup()) {
            panel("Packed", "Take the new book to Bilal by the red awning.");
            save();
          }
        };
        break;
      }
      case "bilal":
        panel(
          "Bilal",
          q.delivered
            ? "Thanks again, friend. Deena sells reading lamps under the green awning."
            : q.parcel
              ? 'Is that the new book for our reading group?<p><button id="deliver">Hand over the book</button></p>'
              : "I’m waiting for a new book from the school.",
        );
        if (q.parcel)
          $("deliver").onclick = () => {
            if (r.deliver()) {
              panel(
                "First delivery",
                "<p>Thanks! We can start the reading group now. Take these coins for helping set up the room.</p>+12 coins　•　+1 reputation<p>Bilal is now a friend. Iris tunic unlocked.</p>",
              );
              save();
            }
          };
        break;
      case "saleha":
        if (p.minutes % 1440 < 420 || p.minutes % 1440 >= 1140) {
          panel(
            "Market closed",
            "Come by between 07:00 and 19:00. You can wait in the journal.",
          );
          break;
        }
        panel(
          "Deena’s stall",
          "<p>A brass lamp for reading at home.</p>" +
            r.coins() +
            " coins　" +
            (q.lamp
              ? "Already purchased"
              : r.coins() < 8
                ? "Price • 8 coins"
                : '<button id="buy">Buy for 8 coins</button>'),
        );
        if (!q.lamp && r.coins() >= 8)
          $("buy").onclick = () => {
            if (r.buy()) {
              panel(
                "Brass lamp",
                "Added to your pack. Your home is southwest of the school. Enter from the south.",
              );
              save();
            }
          };
        break;
      case "home":
        panel(
          "Your home",
          !q.lamp
            ? "Deena sells lamps at the market."
            : '<button id="left">Lamp on left</button><button id="right">Lamp on right</button><button id="pack">Pack away</button>',
        );
        if (q.lamp)
          for (const k of ["left", "right", "pack"])
            $(k).onclick = () => {
              q.placed = k !== "pack";
              q.left = k === "left";
              update();
              document.querySelector("dialog")!.close();
            };
    }
  }
  return {
    avatar,
    info,
    map,
    status,
    interact,
    prompt() {
      const t = target(p);
      return t ? locations[t].name : "";
    },
  };
}
