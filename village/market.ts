import { atZamir, stand, type labelsUI } from "./placards";
import { atEdris, orders, goods, label, usable } from "./orders";
import { shuffle } from "./pass";
import type { Save } from "./save";
import type { Card } from "./school";
import type { Ground } from "./physics";
export function market(
  signs: ReturnType<typeof labelsUI>,
  meet: () => void,
  p: Save,
  ground: Ground,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
  save: () => boolean,
) {
  const tasks = orders(p);
  const $ = (id: string) => document.getElementById(id)!;

  function here() {
    if (!tasks.eligible()) return;
    if (atEdris(p)) return "edris";
    return stand(p);
  }
  function prompt() {
    const near = here();
    return !near
      ? ""
      : near === "edris"
        ? "Edris · Cargo cycle"
        : "Inspect supplies";
  }
  function ride() {
    if (p.errand?.cycling) {
      p.errand.cycling = false;
      return true;
    }
    if (here() !== "edris" || p.riding || !ground.free(p.x, p.z, 0.6))
      return false;
    p.errand ??= { completed: 0, order: [], packed: 0, cycling: false };
    p.errand.cycling = true;
    return true;
  }
  function itemRow(g: (typeof goods)[number], caption: string) {
    return (
      '<div class="marketItem"><small>' +
      caption +
      "</small><div>" +
      line(label(g), true) +
      "</div></div>"
    );
  }
  function info() {
    if (!tasks.eligible()) return "";
    const a = p.errand;
    if (a?.paused)
      return (
        "<hr><small>MARKET ORDER ON HOLD</small><p>" +
        a.packed +
        " of 2 packed. " +
        (p.visit || p.education.activeChallenge
          ? "Finish your current lesson or challenge before resuming."
          : "Resume from the journal when ready.") +
        "</p>"
      );
    const list = a?.order
      .map((g, i) =>
        itemRow(
          g,
          i < a.packed
            ? "✓ PACKED"
            : i === a.packed
              ? "NEXT"
              : "ITEM " + (i + 1),
        ),
      )
      .join("");
    return (
      "<hr><small>" +
      (list
        ? "MARKET ORDER · " + a!.packed + " / 2 PACKED"
        : "MARKET RUNS · " + (a?.completed || 0)) +
      "</small><p>" +
      (list
        ? a?.packed === 2
          ? "Follow the gold route back to Edris."
          : "Follow the gold route to each stand. Choose the English meaning of the Pashto item to pack it."
        : tasks.canStart()
          ? "Visit Edris west of Bilal to collect an order."
          : "One order opens per stage passed.") +
      "</p>" +
      (list || "")
    );
  }
  function toggle() {
    const a = p.errand;
    if (!a?.order.length) return "";
    if (a.paused && (p.visit || p.education.activeChallenge)) return "";
    return (
      '<button id="toggleOrder">' +
      (a.paused ? "Resume order" : "Pause order and keep cargo") +
      "</button>"
    );
  }
  function bind(refresh: () => void) {
    const b = $("toggleOrder");
    if (b)
      b.onclick = () => {
        if ((p.errand?.paused ? tasks.resume() : tasks.pause()) && save())
          refresh();
      };
  }
  function counterActions() {
    signs.offer();
    if (!atZamir(p)) return;
    const button = document.createElement("button");
    button.textContent = "Meet Zamir";
    button.onclick = meet;
    $("close").before(button);
  }
  function interact() {
    const near = here();
    if (!near) return false;
    const a = p.errand;
    if (a?.paused) {
      panel("Order on hold", info());
      counterActions();
      return true;
    }
    if (near === "edris") {
      const ready = a?.packed === 2;
      panel(
        "Edris",
        ready
          ? '<p>That’s everything for the reading group. Ready to unload?</p><button id="unload" class="primary">Hand over supplies</button>'
          : "<p>The growers set up along the north road. Borrow the cargo cycle if you like.</p>" +
              info() +
              (tasks.canStart()
                ? '<button id="collect" class="primary">Take an order</button>'
                : ""),
      );
      if (ready)
        $("unload").onclick = () => {
          if (tasks.deliver() && save())
            panel(
              "Delivery complete",
              "<p>Thank you. I’ll take these to the group.</p><p>+5 coins　•　" +
                (a.completed === 1
                  ? "Edris is a friend."
                  : "Order " + a.completed + " delivered.") +
                "</p>",
            );
        };
      else if (tasks.canStart())
        $("collect").onclick = () => {
          if (tasks.begin() && save()) panel("Market list", info());
        };
      return true;
    }
    const wanted = a?.order[a.packed];
    if (a?.packed === 2) {
      panel(
        "Order packed",
        "Both items are ready. Follow the compass back to Edris.",
      );
      counterActions();
      return true;
    }
    if (!wanted) {
      panel(
        "Growers’ market",
        "Speak with Edris west of Bilal for today’s list.",
      );
      counterActions();
      return true;
    }
    if (near !== wanted) {
      panel(
        "Another stand",
        "<p>Follow the gold route to the next stand.</p>" +
          itemRow(wanted, "NEXT"),
      );
      counterActions();
      return true;
    }
    // Navigation now identifies the right counter. Require recall before
    // crediting a pickup, using the original learning transaction exactly once.
    const choices = shuffle(goods.filter((g) => usable(p, g)));
    panel(
      "Growers’ market",
      "<small>ITEM " +
        (a!.packed + 1) +
        " OF 2</small><p>What does this item on Edris’s list mean?</p>" +
        itemRow(wanted, "PACK") +
        '<div class="readChoices" id="packGoods">' +
        choices.map((g) => "<button>" + label(g).en + "</button>").join("") +
        "</div>",
    );
    counterActions();
    $("packGoods")
      .querySelectorAll("button")
      .forEach(
        (button, i) =>
          (button.onclick = () => {
            const chosen = choices[i];
            const correct = tasks.take(chosen);
            if (!save()) return;
            if (correct) {
              panel(
                "Packed",
                itemRow(chosen, "✓ PACKED") +
                  (a!.packed === 2
                    ? "<p>Both items packed. Follow the compass back to Edris.</p>"
                    : itemRow(a!.order[1], "NEXT")),
              );
            } else {
              panel(
                "Check the list",
                "<p>You chose " +
                  label(chosen).en +
                  ". The requested item is " +
                  label(wanted).en +
                  ".</p>" +
                  itemRow(wanted, "REVIEW") +
                  '<button class="primary" id="retryGoods">Try again</button>',
              );
              $("retryGoods").onclick = interact;
            }
          }),
      );
    return true;
  }
  function guidance() {
    const a = p.errand;
    if (!a?.order.length || a.paused) return "";
    const item = a.order[a.packed];
    if (!item) return "Return both items to Edris";
    const c = label(item);
    return (
      "Market • Find \u2068" + (p.options.script ? c.ps : c.roman) + "\u2069"
    );
  }
  return { toggle, bind, here, info, interact, ride, prompt, guidance };
}
