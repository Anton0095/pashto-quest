import { book, fresh, school, welcome } from "./school";
import type { Point } from "./physics";
export const locations = {
  hameed: { x: 1.1, z: 1, name: "Ms Hameed" },
  shelf: { x: -1.7, z: -6.8, name: "School shelf" },
  bilal: { x: -5.8, z: 0.7, name: "Bilal" },
  saleha: { x: 7, z: -1.4, name: "Deena’s stall" },
  "muhammad-jan": { x: -14, z: 0, name: "Muhammad Jan" },
  mina: { x: 17, z: 0, name: "Medina" },
  home: { x: -7, z: 9, name: "Your home" },
};
export type Place = keyof typeof locations;
export const places = Object.keys(locations) as Place[];
export function target(p: Point) {
  let best = 2.9,
    result: Place | undefined;
  for (const k of places) {
    const t = locations[k],
      d = Math.hypot(p.x - t.x, p.z - t.z);
    if (k === "home" && (Math.abs(p.x + 7) > 2.98 || Math.abs(p.z - 9) > 2.35))
      continue;
    if (k === "shelf" && (p.z > -3.7 || p.z < -8.3 || Math.abs(p.x) > 3))
      continue;
    if (d < best) {
      best = d;
      result = k;
    }
  }
  return result;
}
export const initialQuest = () => ({
  parcel: false,
  invited: false,
  delivered: false,
  lamp: false,
  placed: false,
  left: true,
});
type Quest = ReturnType<typeof initialQuest>;
export function quest(
  q: Quest,
  lesson: ReturnType<typeof school>,
  deliveries: () => number = () => 0,
) {
  const qualified = () =>
    [book, fresh].every((id) => lesson.stat(id).correctAttempts > 0);
  const coins = () =>
    deliveries() * 5 +
    Number(q.invited) * 6 +
    Number(q.delivered) * 12 -
    Number(q.lamp) * 8;
  const objective = (): [Place, string] =>
    !qualified()
      ? ["hameed", "Check the school labels"]
      : !q.parcel && !q.delivered
        ? ["shelf", "Find the new book inside school"]
        : q.parcel
          ? ["bilal", "Take the book to Bilal"]
          : !q.lamp
            ? ["saleha", "Visit Deena’s stall"]
            : !q.placed
              ? ["home", "Place your lamp at home"]
              : q.invited
                ? ["hameed", "Reading circle • Complete"]
                : lesson.stat(welcome).correctAttempts
                  ? ["mina", "Invite Medina by the lake"]
                  : ["muhammad-jan", "Meet Muhammad Jan west of school"];
  return {
    coins,
    objective,
    invite() {
      if (!q.delivered || !lesson.stat(welcome).correctAttempts || q.invited)
        return false;
      q.invited = true;
      return true;
    },
    pickup(value: string) {
      const c = lesson.sentence();
      if (!c || !lesson.matches(c, value)) return false;
      if (!qualified() || q.parcel || q.delivered) return false;
      q.parcel = true;
      return true;
    },
    deliver() {
      if (!q.parcel || q.delivered) return false;
      q.parcel = false;
      q.delivered = true;
      return true;
    },
    buy() {
      if (q.lamp || coins() < 8) return false;
      q.lamp = true;
      return true;
    },
    valid() {
      return (
        (!q.invited ||
          (q.delivered && lesson.stat(welcome).correctAttempts > 0)) &&
        !(q.parcel && q.delivered) &&
        (!q.placed || q.lamp) &&
        coins() >= 0 &&
        (!(q.delivered || q.parcel) || qualified())
      );
    },
  };
}
