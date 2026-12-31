import assert from "node:assert/strict";
import {
  canPass,
  rounds,
  throwPose,
  flightTime,
  pause,
  duration,
} from "./pass.ts";
const p = {
  minutes: 480,
  x: 7,
  z: -15,
  quest: { invited: true },
  education: {},
};
for (const change of [
  { minutes: 479.99 },
  { minutes: 960 },
  { visit: {} },
  { education: { activeChallenge: {} } },
  { quest: {} },
  { x: 1.9 },
  { riding: true },
  { errand: { cycling: true } },
])
  assert(!canPass({ ...p, ...change }));
for (const minutes of [480, 959.999, 1920]) assert(canPass({ ...p, minutes }));
for (let count = 0; count <= 12; count++) {
  const deck = Array.from({ length: count }, (_, i) => ({ id: i }));
  const saved = structuredClone(deck);
  for (let i = 0; i < 100; i++) {
    const game = rounds(deck);
    assert.equal(new Set(game.map((r) => r.word)).size, count < 3 ? 0 : 3);
    for (const r of game) {
      assert(r.choices.includes(r.word));
      assert.equal(new Set(r.choices).size, 3);
      assert(r.choices.every((c) => deck.includes(c)));
    }
  }
  assert.deepEqual(deck, saved);
}
for (const slot of [0, 1, 2]) {
  const start = throwPose(0, slot);
  assert.deepEqual(start, throwPose(duration, slot));
  const end = throwPose(flightTime + pause / 2, slot);
  assert(end.caught && end.reach === 1);
  assert.equal(end.x, 7 + (slot - 1) * 1.93);
  assert(throwPose(flightTime / 2, slot).y > 1.5);
  for (let t = 0; t < flightTime; t += 0.01) {
    const a = throwPose(t, slot),
      b = throwPose(duration - t, slot);
    assert(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 1e-8);
  }
}
console.log(
  "PASS time, location, invitation, lesson and transport gates, 1300 decks, symmetric flight, contact and return",
);
