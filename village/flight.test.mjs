import assert from "node:assert/strict";
import { flight } from "./flight.ts";

for (const aspect of [0.55, 1, 1.6, 2.4]) {
  for (const fps of [15, 30, 60, 120]) {
    const advance = flight();
    let state = advance(0, 0, 0, aspect);
    let matches = 0;
    for (let i = 0; i < fps * 14; i++) {
      const { x, y, tx, ty, hits } = state;
      state = advance(
        1 / fps,
        hits === 3 ? 1 : Math.sign(tx - x),
        hits === 3 ? -1 : Math.sign(ty - y),
        aspect,
      );
      if (state.matched) matches++;
      assert.equal(matches, state.hits);
      assert(Math.abs(state.x) <= 3.6 * Math.min(1, aspect * 0.68));
      assert(state.y >= -1.95 && state.y <= 2.85);
    }
    assert.equal(matches, 3);
    assert.equal(state.y, -1.95);
  }
}
console.log(
  "PASS three rings and bounded free flight at four aspect ratios and four frame rates",
);
