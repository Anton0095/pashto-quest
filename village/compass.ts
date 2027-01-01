import type { NewcomerStop } from "./newcomer";
import { deliveryStop } from "./orders";
import { lengthOf, type Navigator } from "./path";
import { trackedWorker, nextWork } from "./story";
import { buildings } from "./physics";
import { shifts } from "./calendar";
import type { Save } from "./save";
import type { Worker } from "./work";

export function routeCompass(p: Save, navigate: Navigator) {
  const root = document.getElementById("storyCompass")!,
    dial = document.getElementById("dial")!,
    destination = document.getElementById("destination")!,
    bearing = document.getElementById("bearing")!;
  const hide = () => {
    if (!root.hidden) root.hidden = true;
  };
  function update(
    worker: Worker | undefined,
    near?: string,
    guide?: NewcomerStop,
  ) {
    const delivery = deliveryStop(p) ?? guide;
    const r = delivery ?? worker;
    const index = trackedWorker(p);
    if (
      (!delivery && index === undefined) ||
      (!guide && (p.visit || p.education.activeChallenge))
    )
      return hide();
    if (root.hidden) root.hidden = false;
    const name = delivery?.name ?? shifts[index!].name;
    let heading = name,
      detail: string;
    const riding = !!(p.riding || p.errand?.cycling);
    const path = r ? navigate(p, r, riding) : [];
    const next = path[0];
    const distance = lengthOf(p, path);
    const room = buildings.some(
      ([x, z]) => Math.abs(p.x - x) < 3.2 && Math.abs(p.z - z) < 2.4,
    );
    if (!r) {
      heading += " · Off duty";
      detail = nextWork(p.minutes, index!).label;
    } else if (delivery?.arrived) {
      heading += " · Nearby";
      detail = delivery.action;
    } else if (!delivery && near === name) {
      heading += " · Nearby";
      detail = "Open Journal → Meet " + name;
    } else if (!delivery && riding && Math.hypot(p.x - r.x, p.z - r.z) < 2) {
      heading += " · Nearby";
      detail = "Dismount to talk";
    } else if (!next) {
      heading += " · No clear route";
      detail = riding ? "Dismount to continue" : "Move into the open";
    } else {
      heading += " · " + Math.max(1, Math.round(distance)) + " m";
      detail = room ? "Leave by the south door" : r.place;
      if (path.length > 1)
        detail +=
          " · Turn in " +
          Math.max(1, Math.round(Math.hypot(next.x - p.x, next.z - p.z))) +
          " m";
    }
    const arrow =
      !!next &&
      !delivery?.arrived &&
      (!!delivery || near !== name) &&
      !(!delivery && riding && r && Math.hypot(p.x - r.x, p.z - r.z) < 2);
    if (dial.hidden === arrow) dial.hidden = !arrow;
    if (arrow) {
      const angle = Math.atan2(next.x - p.x, p.z - next.z) - p.view.yaw;
      const transform =
        "rotate(" + Math.round((angle * 180) / Math.PI) + "deg)";
      if (dial.style.transform !== transform) dial.style.transform = transform;
    }
    if (destination.textContent !== heading) destination.textContent = heading;
    if (bearing.textContent !== detail) bearing.textContent = detail;
  }
  return { hide, update };
}
