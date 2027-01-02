import { createLearning, LibraryEngine as E } from "legacy";
import { changingEducation, content, progression, type Card } from "./school";
import { stage } from "./course";
import type { Save } from "./save";

export const goods = ["bread", "apple", "water", "milk2"] as const;
export type Good = (typeof goods)[number];
export const counterX = (item: Good) => -18 + 6 * goods.indexOf(item);
export const merchant = { x: -10, z: 1 };
export const depotZ = -20;
// Stop on the public side of the counter, outside its collision rectangle.
export const atCounter = (p: Save, item: Good) =>
  Math.hypot(counterX(item) - p.x, depotZ - p.z) < 2.8;
export const atEdris = (p: Save) =>
  Math.hypot(merchant.x - p.x, merchant.z - p.z) < 2.15;
export function deliveryStop(p: Save) {
  const a = p.errand;
  if (!a?.order.length || a.paused || p.visit || p.education.activeChallenge)
    return;
  const item = a.order[a.packed];
  if (!item)
    return {
      ...merchant,
      name: "Edris",
      place: "Return supplies",
      arrived: atEdris(p),
      action: "Hand over supplies",
    };
  return {
    x: counterX(item),
    z: depotZ + 1.8,
    name: "Item " + (a.packed + 1) + " of " + a.order.length,
    place: "North market",
    arrived: atCounter(p, item),
    action: "Check the list and pack",
  };
}
export type Errand = {
  completed: number;
  order: Good[];
  packed: number;
  cycling: boolean;
  paused?: boolean;
};
const form = (item: Good) => "library-form:lemma:n-" + item + ":form:0";
export const label = (item: Good): Card => content.wordById[form(item)];
export function usable(p: Save, item: Good) {
  const id = form(item),
    ref = content.LIBRARY_DATA.sourceMappings[id]?.[0];
  return (
    !!ref &&
    p.education.library.acquired[ref.lemmaId]?.availableFormIds.includes(
      ref.formId,
    )
  );
}
export function validErrand(p: Save) {
  const a = p.errand;
  if (a === undefined) return true;
  if (
    !a ||
    !p.quest.invited ||
    stage(p) < 2 ||
    (a.paused !== undefined && typeof a.paused !== "boolean") ||
    (a.paused && !a.order?.length) ||
    (a.order?.length &&
      !a.paused &&
      (p.visit || p.education.activeChallenge)) ||
    typeof a.cycling !== "boolean" ||
    (a.cycling && p.riding)
  )
    return false;
  if (
    !Number.isInteger(a.completed) ||
    a.completed < 0 ||
    a.completed >= stage(p) ||
    !Array.isArray(a.order) ||
    !Number.isInteger(a.packed) ||
    a.packed < 0 ||
    a.packed > a.order.length
  )
    return false;
  return (
    !a.order.length ||
    (a.completed + 1 < stage(p) &&
      a.order.length === 2 &&
      new Set(a.order).size === 2 &&
      a.order.every((g) => goods.includes(g) && usable(p, g)))
  );
}
export function orders(p: Save) {
  function eligible() {
    return p.quest.invited && stage(p) > 1;
  }
  function list() {
    return goods.filter((item) => usable(p, item));
  }
  function canStart() {
    return (
      eligible() &&
      !p.errand?.order.length &&
      (p.errand?.completed || 0) < stage(p) - 1 &&
      list().length >= 2 &&
      !p.visit &&
      !p.education.activeChallenge
    );
  }
  function begin() {
    if (!canStart()) return false;
    const a = (p.errand ??= {
      completed: 0,
      order: [],
      packed: 0,
      cycling: false,
    });
    const stat = (g: Good) =>
      E.cardStat(p.education, content.LIBRARY_DATA, form(g));
    // Prefer overdue or missed words. Rotate ties for players who visit the same day.
    const now = Date.now();
    const priority = (g: Good) => {
      const s = stat(g);
      return !s.srsDueAt || s.srsDueAt <= now ? 0 : 1;
    };
    const rank = (g: Good) =>
      (goods.indexOf(g) + goods.length - (a.completed % goods.length)) %
      goods.length;
    a.order = list()
      .sort((x, y) => priority(x) - priority(y) || rank(x) - rank(y))
      .slice(0, 2);
    a.packed = 0;
    return true;
  }
  function pause() {
    const a = p.errand;
    if (!a?.order.length || a.paused) return false;
    a.paused = true;
    return true;
  }
  function resume() {
    const a = p.errand;
    if (!a?.paused || p.visit || p.education.activeChallenge) return false;
    delete a.paused;
    return true;
  }
  function take(g: Good) {
    const a = p.errand,
      wanted = a?.order[a.packed];
    if (
      !a ||
      !wanted ||
      a.paused ||
      !goods.includes(g) ||
      p.visit ||
      p.education.activeChallenge
    )
      throw Error("No accessible order");
    changingEducation(p.education);
    const progress = p.education,
      day = stage(p) - 1;
    const session = {
      id: day + "-business",
      mode: "review",
      loc: "business",
      loop: day,
      attemptId: ++progress.library.attemptSequence,
      queue: [{ id: form(wanted), kind: "word", retries: 0 }],
      firstAsked: new Set(),
      passed: new Set(),
      firstCorrect: 0,
      answered: 0,
      earned: 0,
      locked: false,
    };
    const learning = createLearning({
      state: { day, progress, session },
      content,
      progression,
    });
    const result = learning.submitLesson(label(g).en);
    if (result.correct) a.packed++;
    return result.correct as boolean;
  }
  function deliver() {
    const a = p.errand;
    if (
      !a ||
      a.paused ||
      a.order.length !== 2 ||
      a.packed !== 2 ||
      a.completed + 1 >= stage(p)
    )
      return false;
    a.completed++;
    a.order = [];
    a.packed = 0;
    return true;
  }
  return { eligible, canStart, begin, pause, resume, take, deliver };
}
