import { trackedWorker } from "./story";
import { flowers } from "./flowers";
import { elevation, tilt } from "./physics";
import { wetland } from "./wetland";
import { yieldSpace } from "./clearance";
import type { Point } from "./physics";
import { courtHeight } from "./rounds";
import { rig } from "./batches";
import * as T from "three";
import { part, type world } from "./world";
import type { Save } from "./save";
import { buildings } from "./physics";
import { worker, type Worker } from "./work";
import { atmosphere, calendar, shifts, shiftAt } from "./calendar";

export function village(sim: ReturnType<typeof world>, p: Save) {
  const { scene, sun, ambient } = sim;
  const grow = flowers(sim, p);
  const shore = wetland(scene, p);
  const sky = scene.background as T.Color;
  const night = new T.Color(0x243555),
    day = new T.Color(0x92d3eb),
    haze = new T.Color(0xffedca),
    daylight = new T.Color(),
    storm = new T.Color(0x90abb8);
  const seasonColors = [0xfff6ec, 0xffeac2, 0xffc99c, 0xcbdeff];
  const disc = (color: number) => {
    const body = new T.Mesh(
      new T.SphereGeometry(2, 16, 12),
      new T.MeshBasicMaterial({ color, fog: false }),
    );
    scene.add(body);
    return body;
  };
  const moon = disc(0xecf4ff),
    solar = disc(0xfff0b5);
  // Evenly distribute distant stars on a hemisphere, independent of world seed.
  const skyPoints = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const h = (i + 0.5) / 900;
    const radius = 85 * Math.sqrt(1 - h * h);
    skyPoints.set(
      [radius * Math.sin(i * 2.39996), 85 * h, radius * Math.cos(i * 2.39996)],
      3 * i,
    );
  }
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.BufferAttribute(skyPoints, 3),
    ),
    new T.PointsMaterial({
      color: 0xfff2ce,
      size: 1.4,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  scene.add(stars);
  const lake = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshPhongMaterial({ color: 0x318eac, shininess: 40 }),
  );
  lake.rotation.x = -Math.PI / 2;
  lake.scale.set(8, 6, 1);
  lake.position.set(29, 0.054, 1);
  scene.add(lake);
  const drops = new Float32Array(360 * 3);
  for (let i = 0; i < drops.length; i++) drops[i] = ((i * 413.33) % 19) - 9.5;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(drops, 3));
  const rain = new T.Points(
    geometry,
    new T.PointsMaterial({
      color: 0xddf0ff,
      size: 0.06,
      transparent: true,
      opacity: 0.7,
    }),
  );
  scene.add(rain);
  const residents = shifts.map((_, i) => worker(i));
  let near: Worker | undefined;
  let tracked: Worker | undefined;
  const checkAgain = shifts.map(() => 0);
  for (const { actor } of residents) {
    actor.g.traverse((o) => (o.castShadow = false));
    scene.add(actor.g);
  }
  const ride = new T.Group();
  const hide = 0x90705a,
    dark = 0x392a28;
  const oval = new T.DodecahedronGeometry(0.5);
  part(ride, 0, 0.78, 0, 0.72, 0.68, 1.44, hide, oval);
  part(ride, 0, 1, 0.02, 0.76, 0.18, 0.74, 0x9b3d39);
  part(ride, 0, 1.08, 0.53, 0.39, 0.74, 0.43, hide, oval).rotation.x = 0.38;
  part(ride, 0, 1.42, 0.76, 0.42, 0.44, 0.67, hide, oval);
  part(ride, 0, 1.35, 1, 0.36, 0.29, 0.36, 0xc7a987, oval);
  part(ride, 0, 0.6, -0.67, 0.1, 0.62, 0.1, dark).rotation.x = 0.32;
  const legs: T.Group[] = [];
  for (const s of [-1, 1]) {
    part(ride, s * 0.115, 1.73, 0.63, 0.105, 0.4, 0.12, hide, oval).rotation.z =
      -s * 0.23;
    part(ride, s * 0.172, 1.46, 0.85, 0.066, 0.065, 0.075, dark, oval);
    for (const t of [-1, 1]) {
      const leg = new T.Group();
      ride.add(leg);
      legs.push(leg);
      leg.position.set(s * 0.18, 0.7, t * 0.4);
      part(leg, 0, -0.32, 0, 0.12, 0.59, 0.15, hide);
      part(leg, 0, -0.63, 0, 0.15, 0.14, 0.19, dark);
    }
  }
  rig(ride);
  ride.traverse((o) => (o.castShadow = false));
  scene.add(ride);
  let shadowHour = -1,
    stride = 0;
  const walkers: Point[] = [];
  function tick(dt: number, moved: number) {
    p.minutes += dt * 2;
    sim.clock(p.minutes);
    shore();
    const state = calendar(p.minutes);
    const { light, phase, weather, season, hour } = state;
    const { clouds, drops: density } = atmosphere(p.minutes);
    daylight.copy(day).lerp(storm, clouds);
    sky.copy(night).lerp(daylight, light);
    scene.fog!.color.copy(sky).lerp(haze, light * 0.54);
    ambient.color.setHex(seasonColors[season]);
    ambient.intensity = 1.04 + light * 0.82;
    sun.intensity = 0.12 + light * (2 - 1.4 * clouds);
    stars.visible = clouds < 1 && light < 0.5;
    if (stars.visible) {
      stars.position.set(p.x, 0, p.z);
      stars.material.opacity = 0.76 * (1 - light * 2) * (1 - clouds);
    }
    solar.position.set(Math.cos(phase) * 49, Math.sin(phase) * 49, -20);
    moon.position.copy(solar.position).negate();
    if (hour !== shadowHour) {
      shadowHour = hour;
      sun.position.set(
        Math.cos(phase) * 23,
        Math.max(9, Math.abs(Math.sin(phase)) * 32),
        14,
      );
      sim.shadows();
    }
    const indoor = buildings.some(
      ([x, z]) => Math.abs(p.x - x) < 3.3 && Math.abs(p.z - z) < 2.65,
    );
    rain.visible = !p.options.low && density > 0 && !indoor;
    if (rain.visible) {
      rain.material.opacity = 0.7 * density;
      rain.position.set(p.x, 3 + elevation(p.x, p.z), p.z);
      rain.material.size = weather === "Snow" ? 0.09 : 0.048;
      for (let i = 1; i < drops.length; i += 3) {
        drops[i] -= dt * (weather === "Snow" ? 1 : 7);
        if (drops[i] < -3) drops[i] += 12;
      }
      geometry.attributes.position.needsUpdate = true;
    }
    walkers.length = 0;
    near = tracked = undefined;
    const target = trackedWorker(p);
    let best = 2;
    residents.forEach(({ actor, rest }, index) => {
      // Beyond the visibility radius, sample at most twice per village minute.
      if (target !== index && p.minutes < checkAgain[index]) return;
      const r = shiftAt(p.minutes, index);
      if (index === target) tracked = r;
      if (!r) {
        actor.g.visible = false;
        return;
      }
      const range = Math.hypot(r.x - p.x, r.z - p.z);
      if (range > 27) checkAgain[index] = p.minutes + 0.5;
      actor.g.visible = range < 22;
      if (!actor.g.visible) return;
      yieldSpace(
        r,
        p,
        sim.ground,
        !!(p.riding || p.errand?.cycling),
        walkers,
        actor.g.position,
      );
      walkers.push(r);
      const distance = Math.hypot(p.x - r.x, p.z - r.z);
      if (
        distance < 2 &&
        (index === target || distance < best) &&
        sim.ground.outdoors(p.x, p.z)
      ) {
        best = index === target ? 0 : distance;
        near = r;
      }
      const d = Math.hypot(r.x - actor.g.position.x, r.z - actor.g.position.z);
      actor.g.position.set(r.x, 0, r.z);
      actor.g.rotation.y = r.yaw;
      const still = !r.walking || d < 0.0001;
      rest(still, !r.walking && !r.lunch);
      if (still) actor.g.position.y = 0;
      else actor.animate(dt, Math.min(0.1, d));
    });
    grow(walkers);
    ride.visible = !p.riding || !p.view.first;
    if (p.riding) {
      ride.position.set(p.x, courtHeight(p.x, p.z) + elevation(p.x, p.z), p.z);
      const yaw = sim.player.g.rotation.y;
      const { pitch, roll } = tilt(p.x, p.z, yaw);
      ride.rotation.set(pitch, yaw, roll, "YXZ");
      stride += moved * 3;
      legs.forEach(
        (l, index) =>
          (l.rotation.x = moved
            ? Math.sin(stride) * [1, -1, -1, 1][index] * 0.56
            : 0),
      );
    } else {
      ride.position.set(-2.6, 0, 4.5);
      ride.rotation.set(0, 1.9, 0);
      legs.forEach((l) => (l.rotation.x = 0));
    }
    return state.label;
  }
  return {
    tick,
    walkers,
    tracked: () => tracked,
    colleague: () =>
      !p.visit &&
      !p.education.activeChallenge &&
      !p.riding &&
      !p.errand?.cycling
        ? near
        : undefined,
    canRide: () =>
      !p.riding &&
      sim.ground.free(p.x, p.z, 0.6) &&
      Math.hypot(p.x + 2.6, p.z - 4.5) < 1.9,
  };
}
