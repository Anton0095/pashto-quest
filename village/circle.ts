import type { Save } from "./save";
import { stage } from "./course";
import { school, welcome, book, content } from "./school";
import { newcomerStop } from "./newcomer";
import { atEdris } from "./orders";
import { pageStop, houseLabel, doorLabel } from "./lake-page";
import { target } from "./quest";
export type Circle = "planned" | "visiting" | "hosted";
export function unlocked(p: Save) {
  return p.quest.invited && stage(p) > 1;
}
export function validCircle(p: Save) {
  if (
    p.classFrame !== undefined &&
    (p.lakePage !== "bound" || !["gold", "teal"].includes(p.classFrame))
  )
    return false;
  if (
    p.lakePage !== undefined &&
    (p.circle !== "hosted" || !["sketch", "bound"].includes(p.lakePage))
  )
    return false;
  if (
    p.decor !== undefined &&
    (!p.decor ||
      p.circle !== "hosted" ||
      !["left", "right", "stored"].includes(p.decor.picture) ||
      !["clay", "indigo", "pine"].includes(p.decor.rug))
  )
    return false;
  return (
    p.circle === undefined ||
    (unlocked(p) &&
      ["planned", "visiting", "hosted"].includes(p.circle) &&
      (p.circle !== "visiting" ||
        (target(p) === "home" &&
          p.quest.placed &&
          !p.visit &&
          !p.education.activeChallenge)))
  );
}
// Guests can join at any point in the displayed 17:00 hour.
export function hostingTime(minutes: number) {
  const now = minutes % 1440;
  if (now >= 1020 && now < 1080) return { at: minutes, label: "Host now" };
  const tomorrow = now >= 1080;
  return {
    at: minutes - now + 1020 + (tomorrow ? 1440 : 0),
    label: tomorrow ? "Tomorrow at 17:00" : "Today at 17:00",
  };
}
export function circleStop(p: Save) {
  if (
    !unlocked(p) ||
    p.lakePage === "bound" ||
    p.circle === "visiting" ||
    p.visit ||
    p.education.activeChallenge ||
    p.trackStory ||
    (p.errand?.order.length && !p.errand.paused)
  )
    return;
  const next = pageStop(p);
  if (next === "mina")
    return newcomerStop(
      p,
      "mina",
      "The village in the water",
      "Finish Medina’s illustration",
    );
  if (!p.circle || next === "bilal") {
    const stop = newcomerStop(
      p,
      "bilal",
      next ? "The village in the water" : "Check the welcome sign",
      next ? "Collect the sketch" : "Read Medina’s sign",
    );
    // Coming from the library, the cycle depot takes the use action
    // until the player has cleared Edris's side of the red awning.
    if (atEdris(p)) stop.arrived = false;
    return stop;
  }
  if (!p.quest.lamp)
    return newcomerStop(
      p,
      "saleha",
      "Find a reading lamp",
      "Buy a lamp for 8 coins",
    );
  if (!p.quest.placed)
    return newcomerStop(
      p,
      "home",
      "Set up the reading lamp",
      "Choose a side for the lamp",
    );
  return newcomerStop(
    p,
    "home",
    "Host the reading circle",
    hostingTime(p.minutes).label,
  );
}
export function gathering(p: Save) {
  return p.circle === "visiting" && target(p) === "home";
}
export function circle(p: Save, lesson: ReturnType<typeof school>) {
  function free() {
    return !p.visit && !p.education.activeChallenge;
  }
  function plan(answer: string) {
    if (
      !free() ||
      !unlocked(p) ||
      p.circle ||
      target(p) !== "bilal" ||
      !lesson.matches(lesson.card(welcome), answer)
    )
      return false;
    p.circle = "planned";
    return true;
  }
  function host() {
    if (
      !free() ||
      p.circle !== "planned" ||
      target(p) !== "home" ||
      !p.quest.placed
    )
      return false;
    const { at } = hostingTime(p.minutes);
    if (at > 52560000) return false;
    p.minutes = at;
    p.circle = "visiting";
    return true;
  }
  function finish(answer: string) {
    if (!gathering(p) || !lesson.matches(lesson.card(book), answer))
      return false;
    p.circle = "hosted";
    p.decor = { picture: "right", rug: "clay" };
    return true;
  }
  function caption(answer: string) {
    const stop = pageStop(p);
    if (
      !stop ||
      !free() ||
      !unlocked(p) ||
      target(p) !== stop ||
      !lesson.matches(stop === "bilal" ? houseLabel : doorLabel, answer)
    )
      return false;
    p.lakePage = stop === "bilal" ? "sketch" : "bound";
    return true;
  }
  return { free, plan, host, finish, caption };
}
// Study acknowledgements, not availability through a challenge shortcut, grant shelf access.
export function shelf(p: Save, lesson: ReturnType<typeof school>) {
  const ids: string[] = [];
  for (const a of Object.values<any>(p.education.library.acquired))
    for (const [id, record] of Object.entries<any>(a.formUnlocks || {}))
      if (record.studiedDay) ids.push("library-form:" + id);
  for (const [id, r] of Object.entries<any>(p.education.library.phrases))
    if (r.studiedDay) ids.push(id);
  return ids
    .filter((id) => content.wordById[id])
    .map((id) => ({ card: lesson.card(id), stat: lesson.stat(id) }))
    .sort((a, b) => (a.stat.srsDueAt || 0) - (b.stat.srsDueAt || 0));
}
