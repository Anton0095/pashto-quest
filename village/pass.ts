import type { Save } from "./save";
import type { Card } from "./school";

export function canPass(p: Save) {
  const time = p.minutes % 1440;
  return (
    p.quest.invited &&
    !p.visit &&
    !p.education.activeChallenge &&
    !p.riding &&
    !p.errand?.cycling &&
    time >= 480 &&
    time < 960 &&
    Math.hypot(p.x - 7, p.z + 15) <= 5
  );
}
export function shuffle<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function rounds(pool: Card[]) {
  if (pool.length < 3) return [];
  const deck = shuffle(pool);
  return deck.slice(0, 3).map((word, i) => ({
    word,
    choices: shuffle([
      word,
      deck[(i + 1) % deck.length],
      deck[(i + 2) % deck.length],
    ]),
  }));
}
export const flightTime = 0.72,
  pause = 0.42,
  duration = flightTime * 2 + pause;
// Equal time out and back. Interpolate the two release heights and add gravity.
export function throwPose(seconds: number, slot: number) {
  const t = Math.max(0, Math.min(seconds, duration));
  const travel = Math.min(t, duration - t, flightTime);
  const u = travel / flightTime;
  const endHeight = 0.08 + 1.08 * (0.72 + 0.019 * slot);
  return {
    x: 7 + (slot - 1) * 1.93 * u,
    z: -11.84 - 3.34 * u,
    y: 0.97 + (endHeight - 0.97) * u + 4.905 * travel * (flightTime - travel),
    reach: Math.min(1, travel / 0.45),
    caught: t >= flightTime && t < flightTime + pause,
  };
}
