import type { Save } from "./save";
export const nursery = {
  x: 18.5,
  z: 10,
  name: "Gul’s nursery",
  width: 6.4,
  depth: 1.5,
};
export const stations = [
  {
    x: 16.5,
    label: "West · Prepare the bed",
    word: "soil",
    clue: "Fill the trays with earth.",
  },
  {
    x: 18.5,
    label: "Middle · Sow",
    word: "seed",
    clue: "What goes under the soil to start a plant?",
  },
  {
    x: 20.5,
    label: "East · Water",
    word: "water",
    clue: "What should go in the watering can?",
  },
  {
    x: 18.5,
    label: "Middle · Cut a bouquet",
    word: "flower",
    clue: "Which part of the plant has petals?",
  },
] as const;
export type Garden = { stage: 1 | 2 } | { stage: 3 | 4; watered: number };
export const growTime = 180;
export function validGarden(p: Save) {
  const g = p.garden;
  if (g === undefined) return true;
  if (!g || !p.quest.invited || Array.isArray(g)) return false;
  if (g.stage === 1 || g.stage === 2) return Object.keys(g).length === 1;
  return (
    (g.stage === 3 || g.stage === 4) &&
    Object.keys(g).length === 2 &&
    Number.isFinite(g.watered) &&
    g.watered >= 0 &&
    g.watered + (g.stage === 4 ? growTime : 0) <= p.minutes
  );
}
export function clearBed(p: Save) {
  if (!Number.isFinite(p?.x) || !Number.isFinite(p?.z)) return;
  const dx = Math.max(0, Math.abs(p.x - nursery.x) - nursery.width / 2);
  const dz = Math.max(0, Math.abs(p.z - nursery.z) - nursery.depth / 2);
  if (Math.hypot(dx, dz) < (p.riding || p.errand?.cycling ? 0.58 : 0.31))
    p.z = nursery.z + 1.55;
}
export function remaining(p: Save) {
  const g = p.garden;
  return g?.stage === 3 ? Math.max(0, g.watered + growTime - p.minutes) : 0;
}
export function station(p: Save) {
  if (
    !p.quest.invited ||
    p.riding ||
    p.errand?.cycling ||
    p.visit ||
    p.education.activeChallenge
  )
    return -1;
  const j = Math.round((p.x - 16.5) / 2);
  return j >= 0 &&
    j <= 2 &&
    Math.hypot(p.x - stations[j].x, p.z - nursery.z) < 2.55
    ? j
    : -1;
}
export function tend(p: Save, step: number, answer: string) {
  if (
    step !== (p.garden?.stage ?? 0) ||
    step === 4 ||
    station(p) !== (step === 3 ? 1 : step) ||
    remaining(p) > 0 ||
    stations[step].word !== answer
  )
    return false;
  if (step === 0) p.garden = { stage: 1 };
  else if (step === 1) p.garden = { stage: 2 };
  else if (step === 2) p.garden = { stage: 3, watered: p.minutes };
  else if (p.garden?.stage === 3)
    p.garden = { stage: 4, watered: p.garden.watered };
  return true;
}
// Walk along the south road and the lane beside Garden house. Reverse at closing.
const commute = [
  [0, 8, 12.7],
  [7, 13.4, 12.7],
  [13, 13.4, 8.55],
  [20, 16.5, 8.55],
];
export function gardener(minutes: number) {
  const t = minutes % 1440;
  if (t < 400 || t >= 1040) return;
  if (t < 420 || t >= 1020) {
    const out = t < 420,
      time = out ? t - 400 : 1040 - t;
    const j = commute.findIndex((row) => row[0] >= time);
    const [a, x, z] = commute[j - 1] ?? commute[0],
      [b, X, Z] = commute[Math.max(1, j)];
    const u = (time - a) / (b - a);
    return {
      x: x + (X - x) * u,
      z: z + (Z - z) * u,
      yaw: Math.atan2(X - x, Z - z) + (out ? 0 : Math.PI),
      walking: true,
      working: false,
    };
  }
  const phase = (t - 420) % 40,
    leg = Math.floor(phase / 10),
    offset = phase % 10;
  const step = leg < 2 ? 1 : -1;
  return {
    x: [16.5, 18.5, 20.5, 18.5][leg] + (step * 2 * Math.max(0, offset - 7)) / 3,
    z: 8.55,
    yaw: offset < 7 ? 0 : (step * Math.PI) / 2,
    walking: offset >= 7,
    working: true,
  };
}
