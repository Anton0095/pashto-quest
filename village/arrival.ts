import * as T from "three";

export const arrivalDuration = 7.6;
export const seatY = 0.063;
export const seatZ = 8.72;
export const seatX = (side: number) => -7 + side * 1.2;
export const seatYaw = (side: number) => -side * 0.74;
const smooth = T.MathUtils.smoothstep;

// Arc length keeps the gait independent of the spacing of the bends.
// The guests share the doorway in single file, then split around the book.
function approach(side: number) {
  const yaw = seatYaw(side);
  const feet = 0.262 * (side < 0 ? 1 : 0.78);
  const points = [
    [-3.45, 13.7],
    [-5.9, 13.7],
    [-6.58, 13.56],
    [-6.94, 13.1],
    [-7, 12.55],
    [-7, 11.6],
    [-7, 10.82],
    [-7 + side * 0.42, 10.12],
    [-7 + side * 0.93, 9.54],
    [seatX(side) + Math.sin(yaw) * feet, seatZ + Math.cos(yaw) * feet],
  ];
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
  );
  curve.arcLengthDivisions = 1200;
  return curve;
}
const paths = [approach(-1), approach(1)];
export function guestPose(side: -1 | 1, t: number) {
  const path = paths[side < 0 ? 0 : 1];
  const length = path.getLength(),
    speed = 1.48;
  const lead = side < 0 ? 1.35 : 0;
  const stop = (length - lead) / speed + 0.2;
  const remaining = Math.max(0, stop - t);
  // Brake over the last 400 ms to plant the feet before turning.
  const distance =
    length -
    speed * (remaining < 0.4 ? (remaining * remaining) / 0.8 : remaining - 0.2);
  const u = T.MathUtils.clamp(distance / length, 0, 1);
  const point = path.getPointAt(u),
    dir = path.getTangentAt(u);
  const angle = Math.atan2(dir.x, dir.z);
  const delta = seatYaw(side) - angle;
  const turn = smooth(t, stop - 0.12, stop + 0.49);
  const sit = smooth(t, stop + 0.49, stop + 1.34);
  // Counter the forward swing of the thigh so the feet stay planted.
  const shift = Math.sin((sit * Math.PI) / 2);
  return {
    x: T.MathUtils.lerp(point.x, seatX(side), shift),
    z: T.MathUtils.lerp(point.z, seatZ, shift),
    yaw: angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * turn,
    lift: seatY * smooth(point.z * -1, -11.75, -11.04),
    distance,
    sit,
  };
}

// Static shots keep the camera clear of the jambs and the guests.
export function arrivalCamera(t: number) {
  if (t < 2.55)
    return {
      shot: "lane",
      x: -5.67,
      y: 1.65,
      z: 16.85,
      pitch: -0.05,
      yaw: -0.11,
      fov: 64,
    };
  if (t < 4.74)
    return {
      shot: "door",
      x: -7,
      y: 1.48,
      z: 7.35,
      pitch: -0.145,
      yaw: Math.PI,
      fov: 52,
    };
  return {
    shot: "seats",
    x: -7,
    y: 1.55,
    z: 11.12,
    pitch: -0.225,
    yaw: 0,
    fov: 60,
  };
}
