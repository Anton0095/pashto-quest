import type { Save } from "./save";
import { stage } from "./course";
import { school, welcome, book, content } from "./school";
import { target } from "./quest";
export type Circle = "planned" | "visiting" | "hosted";
export function unlocked(p: Save) {
  return p.quest.invited && stage(p) > 1;
}
export function validCircle(p: Save) {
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
    p.minutes += (17 * 60 - (p.minutes % 1440) + 1440) % 1440;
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
  return { free, plan, host, finish };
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
