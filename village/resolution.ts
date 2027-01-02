// Use real frame intervals rather than the capped simulation step. Count
// consecutive windows so a single autosave or shader compile cannot resize.
export function resolutionControl() {
  let previous: number | undefined;
  let elapsed = 0,
    count = 0,
    slow = 0,
    fast = 0,
    level = 0;
  const levels = [1, 0.85, 0.73, 0.6];
  function reset(restore = false) {
    previous = undefined;
    elapsed = count = slow = fast = 0;
    if (restore) level = 0;
  }
  function sample(now: number, reduced: boolean) {
    const gap = now - (previous ?? now);
    previous = now;
    if (gap <= 0) return false;
    if (gap > 1000) {
      reset();
      return false;
    }
    elapsed += Math.min(100, gap);
    count++;
    if (elapsed < 1000) return false;
    const mean = elapsed / count;
    slow = mean > 38 ? slow + 1 : 0;
    fast = mean < 23 ? fast + 1 : 0;
    elapsed = count = 0;
    // Reduced graphics starts at 55% so stop at about 40% of CSS size.
    if (slow >= 2 && level < (reduced ? 2 : 3)) level++;
    else if (fast >= 6 && level > 0) level--;
    else return false;
    reset();
    return true;
  }
  return { reset, sample, scale: () => levels[level] };
}

export function drawingRatio(
  width: number,
  height: number,
  dpr: number,
  reduced: boolean,
  scale: number,
) {
  const pixels = reduced ? 1280 * 720 : 1920 * 1080;
  const maximum = Math.min(
    reduced ? 0.55 : Math.min(dpr, 1.5),
    Math.sqrt(pixels / (width * height)),
  );
  // Never enlarge a small window to meet the minimum.
  const floor = Math.max(320 / width, 240 / height);
  return Math.min(maximum, Math.max(floor, maximum * scale));
}
