// A half-cycle goes from one heel contact to the other. The stance foot
// travels backwards at ground speed. The other foot clears the ground.
export function stepLength(run: number) {
  return 0.63 + 0.67 * run;
}
export function gait(phase: number, run: number, weight: number) {
  const t = phase % 1;
  const swing = Math.sin(t * Math.PI);
  const length = stepLength(run);
  // At a run the body passes farther between contacts. Keep horizontal
  // travel exact while planted, and tuck the legs in during flight.
  const travel = (0.5 - t) * length;
  const reachLimit = 0.315 - 0.03 * run;
  const offset = Math.max(-reachLimit, Math.min(reachLimit, travel)) * weight;
  const upper = 0.262,
    lower = 0.314;
  const extension = Math.sqrt((upper + lower) ** 2 - offset ** 2);
  const drop = extension - upper - lower;
  const air = Math.max(0, Math.abs(travel) - reachLimit) / 0.365;
  const flight = weight * 0.145 * air * air * (3 - 2 * air);
  const height = drop + flight;
  const lead = phase % 2 < 1 ? 0 : 1;
  function leg(index: number) {
    const free = index !== lead;
    const reach = free ? -offset : offset;
    const lift = free ? swing * swing * (0.123 + run * 0.104) * weight : 0;
    const down = extension - lift;
    const cosine =
      (reach * reach + down * down - upper * upper - lower * lower) /
      (2 * upper * lower);
    const knee = Math.acos(Math.max(-1, Math.min(1, cosine)));
    const hip =
      -Math.atan2(reach, down) -
      Math.atan2(lower * Math.sin(knee), upper + lower * Math.cos(knee));
    return { hip, knee, ankle: -hip - knee + lift * 1.23 };
  }
  return {
    height,
    left: leg(0),
    right: leg(1),
    swing: Math.cos(phase * Math.PI) * weight,
  };
}
