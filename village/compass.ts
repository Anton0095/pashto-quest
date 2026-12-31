import { trackedWorker, nextWork } from "./story";
import { buildings } from "./physics";
import { shifts } from "./calendar";
import type { Save } from "./save";
import type { Worker } from "./work";

export function storyCompass(p: Save) {
  const root = document.getElementById("storyCompass")!,
    dial = document.getElementById("dial")!,
    destination = document.getElementById("destination")!,
    bearing = document.getElementById("bearing")!;
  const hide = () => {
    if (!root.hidden) root.hidden = true;
  };
  function update(r: Worker | undefined, near?: string) {
    const index = trackedWorker(p);
    if (index === undefined || p.visit || p.education.activeChallenge)
      return hide();
    if (root.hidden) root.hidden = false;
    const name = shifts[index].name;
    let heading = name,
      detail: string;
    // Stand in the centre aisle before turning south through the narrow door.
    const room =
      r &&
      buildings.find(
        ([x, z]) =>
          Math.abs(p.x - x) < 3.2 &&
          p.z > z - 2.4 &&
          (p.z < z + 2.4 || (Math.abs(p.x - x) < 0.78 && p.z < z + 3.28)),
      );
    let dx = r ? r.x - p.x : 0,
      dz = r ? r.z - p.z : 0;
    const distance = Math.hypot(dx, dz);
    if (!r) {
      heading += " · Off duty";
      detail = nextWork(p.minutes, index).label;
    } else if (room) {
      const [x, z] = room;
      dx = x - p.x;
      dz = z + (Math.abs(dx) > 0.38 ? 1 : 3.5) - p.z;
      heading += " · Outside";
      detail = "Leave by the south door";
    } else if (near === name) {
      heading += " · Nearby";
      detail = "Open Journal → Meet " + name;
    } else {
      heading += " · " + Math.max(1, Math.round(distance)) + " m";
      detail =
        distance < 2 && (p.riding || p.errand?.cycling)
          ? "Dismount to talk"
          : r.place;
    }
    const arrow = !!r && near !== name;
    if (dial.hidden === arrow) dial.hidden = !arrow;
    if (arrow) {
      const angle = Math.atan2(dx, -dz) - p.view.yaw;
      const transform =
        "rotate(" + Math.round((angle * 180) / Math.PI) + "deg)";
      if (dial.style.transform !== transform) dial.style.transform = transform;
    }
    if (destination.textContent !== heading) destination.textContent = heading;
    if (bearing.textContent !== detail) bearing.textContent = detail;
  }
  return { hide, update };
}
