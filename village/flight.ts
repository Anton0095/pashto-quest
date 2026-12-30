// Positions are metres in a plane normal to the launch view.
export function flight() {
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    time = 0,
    hits = 0;
  const marks = [
    [-2.45, 0.85],
    [2.3, -0.9],
    [0.85, 2.15],
  ];
  return (dt: number, side: number, up: number, aspect: number) => {
    const width = Math.min(1, aspect * 0.68);
    time += dt;
    // Smooth acceleration and drag keep short gusts controllable on a keyboard.
    const drag = 1 - Math.exp(-6 * dt);
    vx += (3.25 * side + 0.48 * Math.sin(time * 1.75) - vx) * drag;
    vy += (3 * up + 0.29 * Math.cos(time * 2.2) - vy) * drag;
    x = Math.min(3.6 * width, Math.max(-3.6 * width, x + vx * dt));
    y = Math.min(2.85, Math.max(-1.95, y + vy * dt));
    const [tx, ty] = marks[hits] || [0, 0];
    const matched =
      hits < marks.length && Math.hypot(x - tx * width, y - ty) < 0.64;
    if (matched) hits++;
    return {
      x,
      y,
      vx,
      vy,
      time,
      hits,
      matched,
      tx: (marks[hits]?.[0] || 0) * width,
      ty: marks[hits]?.[1] || 0,
    };
  };
}
