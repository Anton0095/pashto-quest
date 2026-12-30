export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export function calendar(minutes: number) {
  const day = Math.floor(minutes / 1440),
    hour = Math.floor(minutes / 60) % 24;
  const season = Math.floor(day / 3) % 4;
  const wet = (Math.floor(minutes / 240) + day) % 3 === 0;
  const weather = wet ? (season === 3 ? "Snow" : "Rain") : "Clear";
  const phase = ((minutes % 1440) / 720) * Math.PI - Math.PI / 2;
  const light = Math.max(0, Math.min(1, Math.sin(phase) * 2 + 0.18));
  const time =
    String(hour).padStart(2, "0") +
    ":" +
    String(Math.floor(minutes % 60)).padStart(2, "0");
  return {
    day,
    hour,
    time,
    season,
    weather,
    phase,
    light,
    label: seasons[season] + "　" + time + "　" + weather,
  };
}
// Waypoints follow the central lane and the open path east to the lake.
// Positions depend on the clock alone, including after a rest or reload.
export function route(minutes: number, offset: number) {
  const hour = ((minutes + offset) % 1440) / 60;
  const plan = [
    [0, 2, 12.8],
    [7, 2, 12.8],
    [7.25, 2, 2],
    [8, 2, -1],
    [12, 2, -1],
    [12.25, 2, 2],
    [13, 20, 2],
    [17, 20, 2],
    [17.75, 2, 2],
    [18, 2, 12.8],
    [24, 2, 12.8],
  ];
  const j = plan.findIndex((row) => row[0] > hour);
  const [t, x, z] = plan[j - 1],
    [end, xx, zz] = plan[j],
    f = (hour - t) / (end - t);
  return {
    x: x + (xx - x) * f,
    z: z + (zz - z) * f,
    yaw: Math.atan2(xx - x, zz - z),
  };
}
