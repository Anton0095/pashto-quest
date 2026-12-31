import assert from "node:assert/strict";
import { gait, stepLength } from "./gait.ts";

function ankle(pose, leg) {
  const { hip, knee, ankle } = leg;
  const z = -0.262 * Math.sin(hip) - 0.314 * Math.sin(hip + knee);
  const y =
    0.65 + pose.height - 0.262 * Math.cos(hip) - 0.314 * Math.cos(hip + knee);
  return { z, y, pitch: hip + knee + ankle };
}
const close = (x, y) =>
  assert(Math.abs(x - y) < 1e-7, JSON.stringify({ x, y }));
let sampled = 0;
for (const run of [0, 0.25, 0.5, 0.75, 1]) {
  for (const weight of [0, 0.5, 1]) {
    let previous = null;
    for (let frame = 0; frame < 2000; frame++) {
      const phase = frame / 1000;
      const pose = gait(phase, run, weight);
      const opposite = gait(phase + 1, run, weight);
      const stance = phase < 1 ? pose.left : pose.right;
      const free = phase < 1 ? pose.right : pose.left;
      const plant = ankle(pose, stance);
      const pass = ankle(pose, free);
      close(plant.pitch, 0);
      assert(plant.y >= 0.074 - 1e-7);
      assert(pass.y >= plant.y - 1e-7);
      for (const prop of ["hip", "knee", "ankle"]) {
        close(pose.left[prop], opposite.right[prop]);
        if (previous)
          assert(Math.abs(previous.left[prop] - pose.left[prop]) < 0.015);
      }
      if (weight === 1 && plant.y < 0.07400001) {
        // Reconstruct foot position after adding the player's forward travel.
        close(plant.z + (phase % 1) * stepLength(run), 0.5 * stepLength(run));
      }
      if (weight === 0) close(pass.y, 0.074);
      if (run === 1 && weight === 1 && frame === 0) assert(plant.y > 0.2);
      if (weight === 1 && frame === 500) assert(pass.y > plant.y + 0.12);
      previous = pose;
      sampled++;
    }
  }
}
console.log(
  "PASS",
  sampled,
  "poses, bilateral symmetry, walk and run contacts, toe clearance, flight and continuity",
);
