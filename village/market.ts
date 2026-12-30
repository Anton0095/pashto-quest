import { atZamir, stand, type labelsUI } from "./placards";
import { orders, goods, merchant, label, counterX, depotZ } from "./orders";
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
  const distance = (x: number, z: number) => Math.hypot(p.x - x, p.z - z);
  function here() {
    if (!tasks.eligible()) return;
    if (distance(merchant.x, merchant.z) < 2.15) return "edris";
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
      .map((g, i) => (i < a.packed ? "✓ " : "") + line(label(g), true))
      .join("");
    return (
      "<hr><small>MARKET RUNS　" +
      (a?.completed || 0) +
      "</small><p>" +
      (list
        ? "Go west past the library, then north to the striped stands. Collect in list order, then return to Edris."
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
    if (!wanted) {
      panel(
        "Growers’ market",
        "Speak with Edris west of Bilal for today’s list.",
      );
      counterActions();
      return true;
    }
    panel(
      "Growers’ market",
      "<small>ITEM " +
        (a!.packed + 1) +
        " OF 2</small>" +
        line(label(wanted), true) +
        '<button id="packGoods" class="primary">Pack from this stand</button>',
    );
    counterActions();
    $("packGoods").onclick = () => {
      const correct = tasks.take(near);
      if (save())
        panel(
          correct ? "Packed" : "Try another stand",
          line(label(near)) +
            (correct
              ? a!.packed === 2
                ? "Return to Edris."
                : "Next on the list" + line(label(a!.order[1]), true)
              : "Look for" + line(label(wanted), true)),
        );
    };
    return true;
  }
  function guidance() {
    const a = p.errand;
    if (!a?.order.length || a.paused) return "";
    const item = a.order[a.packed];
    const dest = item ? { x: -9, z: depotZ } : merchant;
    const angle = Math.atan2(dest.x - p.x, p.z - dest.z) - p.view.yaw;
    const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      (Math.round((angle * 4) / Math.PI) + 8) % 8
    ];
    const c = item && label(item);
    const text = c ? (p.options.script ? c.ps : c.roman) : "Edris";
    if (item && Math.abs(p.z - depotZ) < 4 && p.x >= -21 && p.x <= 3)
      return "At the stands • Find \u2068" + text + "\u2069";
    return (
      (item ? "Market • Find " : "Return to ") +
      "\u2068" +
      text +
      "\u2069　" +
      arrow +
      " " +
      Math.round(distance(dest.x, dest.z)) +
      " m"
    );
  }
  return { toggle, bind, here, info, interact, ride, prompt, guidance };
}
