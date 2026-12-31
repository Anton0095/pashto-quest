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

// Only position() confers interaction hours. Outside those hours a resident
// may still be visible on the way from or back to an interior.
type Waypoint = [number, number];
function makeWalk(points: Waypoint[], start: number, speed: number) {
  const legs = points.slice(1).map(([x, z], i) => {
    const [a, b] = points[i];
    const duration = Math.hypot(x - a, z - b) / speed;
    return { a, b, x, z, duration, yaw: Math.atan2(x - a, z - b) };
  });
  const end = start + legs.reduce((n, l) => n + l.duration, 0);
  return {
    start,
    end,
    at(t: number) {
      let time = t - start;
      for (const l of legs) {
        if (time < l.duration) {
          const k = Math.max(0, time / l.duration);
          return {
            x: l.a + k * (l.x - l.a),
            z: l.b + k * (l.z - l.b),
            yaw: l.yaw,
            walking: true,
            stop: -1,
          };
        }
        time -= l.duration;
      }
      const [x, z] = points[points.length - 1];
      return { x, z, yaw: legs[legs.length - 1].yaw, walking: false, stop: -1 };
    },
  };
}
export const hours = (id: Resident) =>
  id === "zamir" ? ([420, 1140] as const) : ([480, 960] as const);
export const homes = [
  { x: 8, z: 9, name: "Garden house" },
  { x: 14, z: -5, name: "Lakeside house" },
];
export function household(id: (typeof pupils)[number]) {
  return pupils.indexOf(id) < 3 ? homes[0] : homes[1];
}
function schoolRun(i: number, seat: Waypoint) {
  const { x, z } = household(pupils[i]);
  const spots: Waypoint[] = [
    [-1.84, -0.34],
    [1.63, -1.25],
    [1.98, 0.63],
    [-1.87, -0.36],
    [1.78, -0.52],
  ];
  const [dx, dz] = spots[i];
  const home: Waypoint = [x + dx, z + dz];
  const path: Waypoint[] = [
    home,
    [x, z],
    ...(i < 3
      ? ([
          [8, 13.34],
          [2.75, 13.34],
          [2.75, 1.45],
        ] as Waypoint[])
      : ([[14, 1.45]] as Waypoint[])),
    [0, 1.45],
    [0, -6],
    seat,
  ];
  const speed = 0.88;
  const duration = makeWalk(path, 0, speed).end;
  const morning = makeWalk(path, 371 + i * 4 - duration, speed);
  const evening = makeWalk([...path].reverse(), 1080 + i * 3, speed);
  return { home, yaw: Math.atan2(-dx, -dz), morning, evening };
}
function commute(id: Resident, north: boolean) {
  const [open, close] = hours(id);
  const i = pupils.indexOf(id as (typeof pupils)[number]);
  const path: Waypoint[] =
    id !== "zamir"
      ? [
          [0, -6],
          [0, -1.1],
          [4.29, -1.1],
          [4.29, -9.52],
          [6.75, -11.85],
        ]
      : north
        ? [
            [-14, -5],
            [-14, -0.92],
            [-19.65, -0.92],
            [-19.65, -16.7],
            [-17, -16.7],
          ]
        : [
            [8, 9],
            [8, 13.35],
            [2.75, 13.35],
            [2.75, 2.5],
            [5.25, 2.5],
          ];
  const a = position(id, open, north)!,
    b = position(id, close - 0.00001, north)!;
  const incoming = makeWalk(
    [...path, [a.x, a.z]],
    i < 0 ? 375 : 441 + [4, 3, 1, 0, 2][i] * 2,
    0.88,
  );
  const outgoing = makeWalk(
    [[b.x, b.z], ...path.slice().reverse()],
    close + (i < 0 ? 0 : [0, 1, 3, 4, 2][i] * 2),
    0.88,
  );
  if (incoming.end > open) throw Error("Late arrival " + id);
  const seats: Waypoint[] = [
    [-2.05, -6.3],
    [-0.55, -7.55],
    [0.91, -7.58],
    [2.23, -6.32],
    [1.91, -4.65],
  ];
  const seat = seats[i];
  const desk = seat
    ? {
        seat,
        run: schoolRun(i, seat),
        leave: makeWalk(
          [seat, path[0]],
          incoming.start - Math.hypot(seat[0], seat[1] + 6) / 0.88,
          0.88,
        ),
        returnTo: makeWalk([path[0], seat], outgoing.end, 0.88),
      }
    : undefined;
  return { incoming, outgoing, a, b, desk };
}
const commutes = [false, true].map(
  (n) => new Map(people.map((id) => [id, commute(id, n)])),
);
export function residentAt(
  id: Resident,
  minutes: number,
  north: boolean,
  playing = false,
) {
  const t = minutes % 1440,
    [open, close] = hours(id);
  const duty = position(id, t, north, playing);
  if (duty) return { ...duty, phase: "active" as const };
  const { incoming, outgoing, a, b, desk } = commutes[Number(north)].get(id)!;
  if (t < incoming.start || t >= outgoing.end) {
    if (!desk || t < 330 || t >= 1200) return;
    const { home, yaw, morning, evening } = desk.run;
    if (t < morning.start || t >= evening.end)
      return {
        x: home[0],
        z: home[1],
        yaw,
        walking: false,
        stop: -1,
        phase: "home" as const,
      };
    if (t < morning.end)
      return { ...morning.at(t), phase: "toSchool" as const };
    if (t >= evening.start)
      return { ...evening.at(t), phase: "toHome" as const };
    if (t < incoming.start && t >= desk.leave.start)
      return { ...desk.leave.at(t), phase: "arriving" as const };
    if (t >= outgoing.end && t < desk.returnTo.end)
      return { ...desk.returnTo.at(t), phase: "leaving" as const };
    const [x, z] = desk.seat;
    return {
      x,
      z,
      walking: false,
      stop: -1,
      yaw: Math.atan2(-x, -6 - z),
      // Sit down after reaching a seat and rise before the next walk.
      seated: seatWeight(
        t,
        t < 480 ? morning.end : desk.returnTo.end,
        t < 480 ? desk.leave.start : evening.start,
      ),
      phase: "school" as const,
    };
  }
  if (t < open)
    return {
      ...(t >= incoming.end ? { ...a, walking: false } : incoming.at(t)),
      phase: "arriving" as const,
    };
  if (t >= close)
    return {
      ...(t < outgoing.start ? { ...b, walking: false } : outgoing.at(t)),
      phase: "leaving" as const,
    };
}

export function seatWeight(time: number, arrival: number, departure: number) {
  // Normalize sub-millisecond noise from time modulo a village day.
  time = Math.round(time * 1e6) / 1e6;
  const u = Math.max(
    0,
    Math.min(1, (time - arrival) / 1.8, (departure - time) / 1.8),
  );
  return u * u * (3 - 2 * u);
}
export function seatDrop(blend: number) {
  return 0.262 * (1 - Math.cos((blend * Math.PI) / 2));
}
export function studyMotion(minutes: number, index: number) {
  const clock = (minutes % 1440) + index * 2.7;
  const turn = Math.min(1, (clock % 11) / 2);
  const page = turn * turn * (3 - 2 * turn);
  return {
    page,
    lift: Math.sin(Math.PI * page),
    dab: 0.5 + 0.5 * Math.sin(clock * 1.7),
    sweep: Math.sin(clock * 0.92),
  };
}
