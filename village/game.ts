import { restMesh, stationary } from "./batches";
import {
  guestCamera,
  farewellDuration,
  arrivalDuration,
  guestPose,
  seatX,
  seatY,
  seatZ,
  seatYaw,
} from "./arrival";
import { gathering } from "./circle";
import { seatDrop } from "./rounds";
import { room } from "./room";
import { newcomerStop, type NewcomerStop } from "./newcomer";
import { chart } from "./chart";
import type { Save } from "./save";
import { locations, target, quest } from "./quest";
import { person, type world } from "./world";
import { practice } from "./speech";
import { school, book, fresh, welcome, type Card } from "./school";
export function game(
  p: Save,
  sim: ReturnType<typeof world>,
  lesson: ReturnType<typeof school>,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => void,
) {
  const q = p.quest,
    r = quest(q, lesson, () => p.errand?.completed || 0),
    a = p.avatar;
  const $ = (id: string) =>
    document.querySelector<HTMLButtonElement>("#" + id)!;
  const guests: ((here: boolean, dt: number) => void)[] = [];
  let elapsed = 0;
  let scene: "arrival" | "farewell" | undefined;
  for (const [k, color] of [
    ["hameed", 0x913f50],
    ["bilal", 0x3775a2],
    ["saleha", 0x824455],
    ["muhammad-jan", 0x405d64],
    ["mina", 0x54734b],
  ] as const) {
    const body = person(
      color,
      0xbd815d,
      k === "bilal" || k === "muhammad-jan",
      k === "saleha" ? 0x955c34 : undefined,
      k === "hameed",
    );
    if (k === "mina") body.g.scale.setScalar(0.78);
    const t = locations[k];
    if (k === "bilal" || k === "mina") {
      const side = k === "bilal" ? -1 : 1;
      const standing = restMesh(body.g);
      standing.castShadow = true;
      const sit = (amount: number) =>
        body.study(amount, side > 0 ? 0.55 : 0, side > 0 ? -0.45 : 0);
      sit(1);
      const reading = restMesh(body.g);
      sit(0);
      const pose = body.batchLimbs();
      const moving = body.g.children.filter((c) => c.visible);
      for (const part of moving) part.castShadow = false;
      body.g.add(standing, reading);
      let previous: number | undefined;
      guests.push((here, dt) => {
        const walking = here && !!scene;
        standing.visible = !here;
        reading.visible = here && !walking;
        for (const part of moving) part.visible = walking;
        if (walking) {
          const frame = guestPose(side, elapsed, scene === "farewell");
          const step =
            previous === undefined ? 0 : Math.abs(frame.distance - previous);
          previous = frame.distance;
          body.animate(dt, step);
          if (frame.wave > 0) body.gesture(frame.wave, 0, elapsed);
          if (frame.sit > 0) {
            sit(frame.sit);
            body.g.position.y = -seatDrop(frame.sit) * body.g.scale.y;
          }
          body.g.position.set(frame.x, frame.lift + body.g.position.y, frame.z);
          body.g.rotation.y = frame.yaw;
          pose();
        } else if (here) {
          previous = undefined;
          body.g.position.set(
            seatX(side),
            seatY - seatDrop(1) * body.g.scale.y,
            seatZ,
          );
          body.g.rotation.y = seatYaw(side);
        } else {
          previous = undefined;
          body.g.position.set(t.x, 0, t.z);
          body.g.rotation.y = 0;
        }
      });
    } else stationary(body.g);
    body.g.position.set(t.x, 0, k === "saleha" ? -3.18 : t.z);
    sim.scene.add(body.g);
  }
  const furnishings = room(p, sim);
  let seated = false;
  function drawRoom(dt = 0) {
    const here = gathering(p) || scene === "farewell";
    if (here !== seated) {
      seated = here;
      sim.shadows();
    }
    furnishings(here);
    for (const guest of guests) guest(here, dt);
  }
  function skipGuests() {
    scene = undefined;
  }
  function startGuests(kind: "arrival" | "farewell") {
    if (p.steady || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    scene = kind;
    elapsed = 0;
  }
  function guestShot(dt: number) {
    if (!scene) return;
    const leaving = scene === "farewell";
    if (leaving ? p.circle !== "hosted" : !gathering(p)) return skipGuests();
    const view = { ...guestCamera(elapsed, leaving), kind: scene };
    drawRoom(dt);
    elapsed += dt;
    if (elapsed >= (leaving ? farewellDuration : arrivalDuration)) skipGuests();
    return view;
  }
  function update() {
    sim.lamp.visible = q.placed;
    sim.lamp.position.set(q.left ? -9.7 : -4.5, 0.05, 8.1);
    sim.dress(a.coat, a.skin, a.hair, a.hat);
  }
  update();
  function avatar() {
    panel(
      a.created ? "Wardrobe" : "Welcome to Saykanda",
      `${a.created ? "" : "<p>Help Ms Hameed open a reading room. Follow the gold arrow to the turquoise school door. Open the Journal for a map.</p>"}
<div class="fitting"><div class="mirror">
<canvas id="look" width="360" height="500" role="img" aria-label="Outfit preview"></canvas>
<button id="turn" type="button">↻ Turn</button></div><div class="choices">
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
<label>Cap<input type="checkbox" id="hat" ${a.hat ? "checked" : ""}></label></div></div><button class="primary" id="arrive">${a.created ? "Change outfit" : "Begin your journey"}</button>`,
    );
    const look = document.querySelector<HTMLCanvasElement>("#look")!;
    const hat = document.querySelector<HTMLInputElement>("#hat")!;
    // Only this open fitting owns the four most recent images. No GPU
    // render targets or models survive a preview render.
    const recent = new Map<string, ImageData>();
    let side = 0;
    function show() {
      const coat = Number($("coat").value),
        skin = Number($("skin").value),
        hair = Number($("hair").value);
      const key = [side, coat, skin, hair, hat.checked].join();
      let image = recent.get(key);
      if (image) recent.delete(key);
      else {
        image = sim.preview(
          look,
          -0.22 + (side * Math.PI) / 2,
          coat,
          skin,
          hair,
          hat.checked,
        );
        if (recent.size === 4) recent.delete(recent.keys().next().value!);
      }
      recent.set(key, image);
      look.getContext("2d")!.putImageData(image, 0, 0);
      look.setAttribute(
        "aria-label",
        "Outfit preview · " + ["Front", "Side", "Back", "Side"][side],
      );
    }
    $("turn").onclick = () => {
      side = (side + 1) % 4;
      show();
    };
    for (const key of ["coat", "hair", "skin", "hat"]) $(key).onchange = show;
    show();
    if (!a.created) $("close").hidden = true;
    $("arrive").onclick = () => {
      for (const k of ["coat", "skin", "hair"] as const)
        a[k] = Number($(k).value);
      a.hat = hat.checked;
      a.created = true;
      update();
      document.querySelector("dialog")!.close();
    };
  }
  const pack = () =>
    [
      q.parcel ? "New book" : q.lamp && !q.placed ? "Brass lamp" : "",
      p.story === "apple"
        ? "Laila’s apple"
        : p.story === "book"
          ? "Farid’s storybook"
          : "",
    ]
      .filter(Boolean)
      .join(" · ") || "Empty";
  function welcomeJournal() {
    if (p.education.challenges[1]?.passed) return "";
    const labels = [book, fresh].filter(
      (id) => lesson.stat(id).correctAttempts,
    ).length;
    const goals: [string, boolean][] = [
      ["Check the school labels · " + labels + "/2", labels === 2],
      ["Bring Bilal the new book", q.delivered],
      ["Set up a reading lamp at home", q.placed],
      ["Learn Muhammad Jan’s greeting", !!lesson.stat(welcome).correctAttempts],
      ["Invite Medina", q.invited],
    ];
    const count = goals.filter(([, done]) => done).length;
    const next = newcomerStop(p, ...r.objective());
    return `<section class="journey" id="welcomeGoals"><small>A PLACE IN SAYKANDA　·　${count} / ${goals.length}</small>
      <div>${goals.map(([name, done]) => '<div class="goal' + (done ? " achieved" : "") + '"><span aria-label="' + (done ? "Complete" : "Open") + '">' + (done ? "✓" : "○") + "</span> " + name + "</div>").join("")}</div>
      <p>${p.circle === "hosted" ? "You brought the reading circle together at home." : q.invited ? "Pass the Stage 1 library challenge, then ask Bilal about the reading circle." : next.name + " · " + (next.arrived ? next.action : next.place)}</p></section>`;
  }
  const info = () => `<p>${r.objective()[1]} · ${r.coins()} coins</p>
${p.errand?.completed ? "<p>Edris · Friend</p>" : ""}<small>PACK</small>　${pack()}
<p>Bilal · ${q.delivered ? "Friend" : "Acquaintance"}　 Reputation +${Number(q.delivered) + Number(q.invited) + Number(p.circle === "hosted") + Number(!!p.placards?.rewarded)}</p>
${q.invited ? "<p>★ Medina invited　•　Medina is a friend</p>" : q.delivered ? "<p>Bilal suggests asking Muhammad Jan at the west library how to welcome a new reader.</p>" : ""}
${q.delivered ? "<p>★ First delivery　•　Iris tunic unlocked</p>" : ""}
<button id="outfit">Wardrobe</button><button id="wait">Wait 6 hours</button><hr>`;
  function map(playing = false, guide?: NewcomerStop) {
    panel("Village map", chart(p, sim.navigate, playing, guide));
  }
  function status() {
    const [key, task] = r.objective(),
      t = locations[key];
    const dx = t.x - p.x,
      dz = t.z - p.z;
    const bearing = Math.atan2(dx, -dz) - p.view.yaw;
    return (
      task +
      (q.invited && q.placed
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
        for (const [id, description] of [
          ["old", "The book is used."],
          ["take", "The book is new."],
        ])
          $(id).onclick = () => {
            if (r.pickup(description)) {
              panel("Packed", "Take the new book to Bilal by the red awning.");
              save();
            } else
              $("hint").textContent =
                "Look again at the word describing the book.";
          };
        break;
      }
      case "bilal":
        panel(
          "Bilal",
          q.delivered
            ? p.lakePage === "bound"
              ? "The children are reading your lake story at the stall, Story keeper."
              : p.lakePage === "sketch"
                ? "Medina is waiting for the sketch by the lake."
                : "Thanks again, friend. Deena sells reading lamps under the green awning."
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
      case "muhammad-jan": {
        if (!q.delivered)
          return panel(
            "Muhammad Jan",
            "Our reading group is waiting for Bilal’s book. Ask at the school.",
          );
        const c = lesson.preview(welcome);
        if (
          lesson.stat(welcome).correctAttempts &&
          lesson.stat(welcome).srsDueAt > Date.now()
        ) {
          panel(
            "Muhammad Jan",
            line(c) +
              (q.invited
                ? "The reading group is growing."
                : "Invite Medina beside the lake, east of the market.") +
              '<div id="speech"></div>',
          );
          practice(c, p.options.voice);
          return;
        }
        panel(
          "Muhammad Jan",
          "<p>Bilal told me you’re helping out. Let’s invite Medina. Here’s what I say when a guest arrives.</p>" +
            line(c) +
            '<div id="speech"></div><button id="read">I’ve studied this</button>',
        );
        practice(c, p.options.voice);
        $("read").onclick = () => {
          lesson.ack(welcome);
          panel(
            "Muhammad Jan",
            "What does our sign say?" +
              line(c, true) +
              '<button id="bye">Goodbye</button><button id="welcome">Welcome!</button><p id="hint"></p>',
          );
          for (const k of ["bye", "welcome"])
            $(k).onclick = () => {
              const result = lesson.answer(welcome, $(k).textContent!);
              if (result.correct)
                panel(
                  "Muhammad Jan",
                  line(c) +
                    (q.invited
                      ? "You remembered our greeting."
                      : "Please tell Medina there’s a place for her at our reading circle. She’s by the lake, east of the market."),
                );
              else
                $("hint").textContent =
                  "It’s something we say when someone arrives. Try again.";
              save();
            };
        };
        break;
      }
      case "mina":
        if (q.invited || !q.delivered || !lesson.stat(welcome).correctAttempts)
          return panel(
            "Medina",
            q.invited
              ? p.lakePage === "bound"
                ? "The children have started looking for stars in the water. Thank you, Story keeper."
                : p.circle === "hosted"
                  ? "I left my sketch with Bilal under the red awning."
                  : "See you at the next reading circle, my friend."
              : "Have you seen the library? It’s west of the school.",
          );
        panel(
          "Medina",
          "I heard Bilal has a new book. Is there room for one more?<p><button id=invite>Invite Medina to the reading circle</button></p>",
        );
        $("invite").onclick = () => {
          if (r.invite()) {
            panel(
              "Medina joined the group",
              "<p>Count me in! I’ll bring a story for the group.</p>+6 coins　•　+1 reputation<p>Medina is now a friend.</p><p>Next, meet Ms Hameed at school for Stage 1. Pass the library challenge, then ask Bilal about hosting the reading circle at home.</p>",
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
    newcomer() {
      return newcomerStop(p, ...r.objective());
    },
    welcomeJournal,
    drawRoom,
    startGuests,
    skipGuests,
    guestShot,
    showingGuests: () => !!scene,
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
