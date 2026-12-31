import { entries } from "./school";
import type { Save } from "./save";
import type { Point } from "./physics";

export const crests = ["tree", "mountain", "sky"] as const;
export type Crest = (typeof crests)[number];
export const markers = crests.map((id, i) => {
  const word = entries.find((e) => e.id === "lemma:expansion:noun:" + id);
  if (!word) throw Error("Missing trail entry " + id);
  return {
    id,
    word,
    x: -14 - 5 * i,
    z: 14,
    name: ["Orchard", "High pass", "Summit"][i],
    color: [0x24705c, 0xbf4930, 0x315e99][i],
  };
});
export function validTrail(p: Save) {
  const a = p.trail;
  return (
    a === undefined ||
    (p.quest.invited &&
      Array.isArray(a) &&
      a.length > 0 &&
      a.length <= 3 &&
      new Set(a).size === a.length &&
      a.every((id) => crests.includes(id)))
  );
}
export function nearby(p: Point) {
  return markers.findIndex((m) => Math.hypot(m.x - p.x, m.z - p.z) < 2.15);
}
export function unlock(p: Save, i: number, meaning: string) {
  const marker = markers[i];
  if (
    !marker ||
    !p.quest.invited ||
    p.visit ||
    p.education.activeChallenge ||
    nearby(p) !== i ||
    p.trail?.includes(marker.id) ||
    marker.word.en !== meaning
  )
    return false;
  (p.trail ??= []).push(marker.id);
  return true;
}

export function clearPosts(p: Save) {
  if (!Number.isFinite(p?.x) || !Number.isFinite(p?.z)) return;
  for (const { x, z } of markers) {
    // A save from before the posts existed may occupy one of their footprints.
    if (
      Math.hypot(
        Math.max(0, Math.abs(p.x - x) - 0.42),
        Math.max(0, Math.abs(p.z - z) - 0.42),
      ) < (p.riding || p.errand?.cycling ? 0.58 : 0.31)
    )
      p.z = z + 1.15;
  }
}
