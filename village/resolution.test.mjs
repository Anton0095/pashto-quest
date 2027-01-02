import assert from "node:assert/strict";
import { drawingRatio, resolutionControl } from "./resolution.ts";

for (const low of [true, false]) {
  const r = resolutionControl();
  let now = 0,
    resizes = 0;
  function frames(n, ms) {
    for (let i = 0; i < n; i++) if (r.sample((now += ms), low)) resizes++;
  }
  frames(100, 16);
  frames(1, 450);
  frames(80, 16);
  assert.equal(resizes, 0);
  frames(28, 50);
  r.reset();
  frames(30, 50);
  frames(1, 5000);
  frames(30, 50);
  assert.equal(r.scale(), 1);
  r.reset();
  frames(40, 50);
  assert.equal(resizes, 0);
  frames(1, 50);
  assert.equal(r.scale(), 0.85);
  frames(300, 33);
  assert.equal(resizes, 1);
  frames(500, 50);
  assert.equal(r.scale(), low ? 0.73 : 0.6);
  const down = resizes;
  assert.equal(down, low ? 2 : 3);
  r.reset();
  frames(300, 20);
  assert.equal(resizes, down);
  frames(1, 20);
  assert.equal(resizes, down + 1);
  frames(1500, 16);
  assert.equal(r.scale(), 1);
  assert.equal(resizes, 2 * down);
  frames(180, 80);
  r.reset(true);
  assert.equal(r.scale(), 1);
  console.log(
    "PASS",
    low ? "reduced" : "normal",
    "slow and fast windows, pause, suspended tab, transient stall, stable 30 fps, reset",
  );
}
for (const [w, h, dpr] of [
  [820, 600, 1],
  [1440, 900, 2],
  [2560, 1440, 2],
  [3840, 2160, 3],
  [400, 300, 1],
  [600, 900, 1],
  [1920, 1080, 1],
]) {
  for (const low of [false, true]) {
    const max = drawingRatio(w, h, dpr, low, 1);
    const cap = low ? 1280 * 720 : 1920 * 1080;
    assert(w * h * max * max <= cap + 0.001);
    let prev = max;
    for (const factor of [0.85, 0.73, 0.6]) {
      const ratio = drawingRatio(w, h, dpr, low, factor);
      assert(ratio <= prev && ratio >= max * factor);
      assert(ratio === max || (ratio * w >= 320 && ratio * h >= 240));
      prev = ratio;
    }
  }
}
console.log("PASS pixel ceilings, small windows, portrait, 4K and high-DPI");
