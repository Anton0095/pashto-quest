export const pupils = ["nayab", "sara", "omar", "afiya", "sanaa"] as const;
export const people = [...pupils, "zamir"] as const;
export type Resident = (typeof people)[number];
export const yard = { x: 7, z: -15 };
type Stop = [number, number, number];
// Durations in village minutes. Stops are absolute coordinates so reloads and
// waiting in the journal produce the same routes without a simulation replay.
function route(stops: Stop[], clock: number, speed: number) {
  const lengths = stops.map(([x, z], j) => {
    const [a, b] = stops[(j + 1) % stops.length];
    return Math.hypot(a - x, b - z) / speed;
  });
  const period = stops.reduce((t, r, i) => t + r[2] + lengths[i], 0);
  let t = clock % period;
  for (let i = 0; i < stops.length; i++) {
    const [x, z, rest] = stops[i],
      [a, b] = stops[(i + 1) % stops.length];
    if (t < rest + lengths[i]) {
      const f = Math.max(0, t - rest) / lengths[i];
      return {
        x: x + (a - x) * f,
        z: z + (b - z) * f,
        walking: t >= rest,
        yaw: Math.atan2(a - x, b - z),
        stop: i,
      };
    }
    t -= rest + lengths[i];
  }
  throw Error("Invalid route time");
}
export function position(
  id: Resident,
  minutes: number,
  north: boolean,
  playing = false,
) {
  const t = minutes % 1440;
  if (id === "zamir") {
    if (t < 420 || t >= 1140) return;
    const stops: Stop[] = north
      ? [
          [-16.85, -18.35, 8],
          [-10.85, -18.35, 6],
          [-4.85, -18.35, 9],
          [1.15, -18.35, 5],
          [0, -16.7, 1],
          [-18, -16.7, 1],
        ]
      : [
          [5.25, -0.65, 7],
          [8.7, -0.65, 9],
          [8.7, 2.95, 4],
          [5.25, 2.95, 6],
        ];
    const r = route(stops, t - 420, 0.64);
    if (!r.walking) r.yaw = r.stop < (north ? 4 : 2) ? Math.PI : 0;
    return r;
  }
  if (t < 480 || t >= 960) return;
  const i = pupils.indexOf(id);
  const angle = (i * 2 * Math.PI) / 5;
  const point = (radius: number, offset: number, rest: number): Stop => [
    yard.x + radius * Math.sin(angle + offset),
    yard.z + radius * Math.cos(angle + offset),
    rest,
  ];
  if (playing) {
    const [x, z] = point(2.18, 0, 0);
    return { x, z, yaw: angle + Math.PI, walking: false, stop: 0 };
  }
  const r = route(
    [
      point(1.35, 0, 3 + i * 0.45),
      point(3.05, -0.36, 1.4),
      point(3.13, 0.39, 2 + i * 0.33),
    ],
    t - 480 + i * 2.1,
    0.62 + i * 0.117,
  );
  if (!r.walking) r.yaw = Math.atan2(yard.x - r.x, yard.z - r.z);
  return r;
}
export function courtHeight(x: number, z: number) {
  const d = Math.hypot(x - yard.x, z - yard.z);
  return d > 3.8 ? 0 : d > 1.85 ? 0.056 : d > 0.96 ? 0.075 : 0.102;
}
