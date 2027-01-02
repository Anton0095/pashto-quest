import { atHouse } from "./post";
import { buildings } from "./physics";
import { exhibition, supplies, ledger } from "./studio";
import { lanterns } from "./lanterns";
import { yieldSpace } from "./clearance";
import type { Point } from "./physics";
import * as T from "three";
import { part, person, type world } from "./world";
import { rig, restSwitch, shareCastGeometry } from "./batches";
import {
  seatDrop,
  studyMotion,
  courtHeight,
  yard,
  people,
  residentAt,
  type Resident,
} from "./rounds";
import type { Save } from "./save";
const brick = 0xb56846,
  ivory = 0xffdf9e,
  teal = 0x237975,
  wood = 0x78412f;
const outfits: Record<Resident, [number, number, number]> = {
  nayab: [0xb2492c, 0x286544, 0x492c20],
  sara: [0x792f59, 0xe99f74, 0x2b1b18],
  omar: [0x599fc8, 0xf8d795, 0x321d19],
  afiya: [0x267e77, 0xecd67e, 0x191620],
  sanaa: [0xd89527, 0x952728, 0x452719],
  zamir: [0x344066, 0x89562d, 0x281b1a],
};
export function court(distant = false) {
  const g = new T.Group();
  g.position.set(yard.x, 0, yard.z);
  const disc = new T.CylinderGeometry(0.5, 0.5, 1, distant ? 16 : 32);
  const top = new T.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2);
  const panel = new T.PlaneGeometry();
  for (const [j, color] of [
    brick,
    ivory,
    0xe7ad74,
    teal,
    ivory,
    brick,
  ].entries()) {
    const d = [7.6, 7.3, 7.1, 3.7, 3.48, 3.32][j];
    if (distant && j > 0) part(g, 0, 0.045 + j * 0.006, 0, d, 1, d, color, top);
    else part(g, 0, 0.024 + j * 0.006, 0, d, 0.042, d, color, disc);
  }
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8;
    part(
      g,
      Math.cos(a) * 2.94,
      0.065,
      Math.sin(a) * 2.94,
      0.3,
      0.012,
      0.3,
      j % 2 ? brick : ivory,
    ).rotation.y = 0.78 - a;
  }
  for (let j = 0; j < 2; j++)
    part(g, 0, 0.083, 0, 1.34, 0.012, 1.34, ivory).rotation.y = j * 0.785;
  part(g, 0, 0.096, 0, 1.02, 0.012, 1.02, teal, disc);
  part(g, 0, 0.108, 0, 0.56, 0.012, 0.56, ivory).rotation.y = 0.785;
  // Painted brick garden wall, open on the south and west.
  if (distant) {
    part(g, 0, 0.61, -4.2, 10.23, 1.22, 0.36, brick);
    part(g, 0, 1.26, -4.2, 10.24, 0.11, 0.48, ivory);
  }
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.93;
    if (distant) {
      part(g, x, 0.7, -3.97, 0.52, 0.52, 1, teal, panel).rotation.z = 0.785;
      part(g, x, 0.7, -3.935, 0.28, 0.28, 1, ivory, panel).rotation.z = 0.785;
      continue;
    }
    part(g, x, 0.61, -4.2, 0.93, 1.22, 0.36, brick);
    part(g, x, 1.26, -4.2, 0.94, 0.11, 0.48, ivory);
    part(g, x, 0.7, -4, 0.52, 0.52, 0.06, teal).rotation.z = 0.785;
    part(g, x, 0.7, -3.96, 0.28, 0.28, 0.05, ivory).rotation.z = 0.785;
  }
  for (const x of [-4.7, 4.7]) {
    part(g, x, 1.6, -4.2, 0.26, 3.2, 0.26, wood);
    part(g, x, 3.24, -4.2, 0.34, 0.25, 0.34, ivory);
  }
  for (let j = -8; j <= 8; j++) {
    const x = 0.54 * j,
      y = 2.69 + 0.019 * x * x;
    part(g, x, y, -4.2, 0.58, 0.044, 0.05, wood).rotation.z = 0.038 * x;
    part(
      g,
      x,
      y - 0.21,
      -4.2,
      0.4,
      0.43,
      0.05,
      [brick, ivory, teal][(j + 9) % 3],
      new T.CylinderGeometry(0.5, 0, 1, 4),
    );
  }
  rig(g);
  return g;
}
export function cast(sim: ReturnType<typeof world>, p: Save) {
  const g = sim.landmark(court(), court(true));
  const display = exhibition(sim.scene, p);
  const lights = lanterns(sim.scene, p);
  sim.scene.add(g);
  // Move earlier prototype saves clear of the new north boundary.
  if (Math.abs(p.z - (yard.z - 4.2)) < 0.85 && Math.abs(p.x - yard.x) < 5.8)
    p.z = -18.25;
  sim.ground.wall(yard.x, yard.z - 4.2, 10.3, 0.43);
  const actors = people.map((id, i) => {
    const [coat, trim, hair] = outfits[id];
    const adult = id === "zamir";
    const actor = person(
      coat,
      [0xc4875c, 0xae6c49, 0xc28a62, 0xac6a43, 0xca9268, 0xb57246][i],
      false,
      hair,
      false,
    );
    const detail = new T.Group(),
      ball = new T.DodecahedronGeometry(0.5);
    for (const side of [-1, 1]) {
      part(detail, side * 0.146, 1.04, 0.158, 0.098, 0.38, 0.053, trim);
      if (id === "nayab" || id === "sanaa" || (id === "sara" && side === 1)) {
        for (let j = 0; j < 5; j++)
          part(
            detail,
            side * (0.19 - j * 0.007),
            1.53 - j * 0.094,
            0.106 + j * 0.026,
            0.12,
            0.15,
            0.125,
            hair,
            ball,
          );
        part(detail, side * 0.18, 1.08, 0.235, 0.14, 0.08, 0.09, trim);
      }
    }
    if (adult) part(detail, 0, 1.368, 0.085, 0.339, 0.211, 0.238, hair, ball);
    if (id === "omar")
      for (let j = 0; j < 7; j++)
        part(
          detail,
          0.16 * Math.sin(j),
          1.744,
          0.135 * Math.cos(j),
          0.196,
          0.2,
          0.176,
          hair,
          ball,
        );
    if (id === "afiya")
      part(detail, 0, 1.52, -0.145, 0.455, 0.48, 0.303, hair, ball);
    part(detail, 0, 0.83, 0, 0.54, 0.06, 0.414, trim);
    rig(detail);
    actor.g.add(detail);
    actor.g.scale.setScalar(adult ? 1 : 0.72 + i * 0.019);
    actor.g.traverse((o) => (o.castShadow = false));
    sim.scene.add(actor.g);
    return {
      actor,
      id,
      wave: 0,
      greeting: 0,
      sit: 0,
      index: i,
      rest: restSwitch(
        actor.g,
        (held) => actor.study(held ? 1 : 0, 0, 0, !adult),
        actor.workingArm,
      ),
      tally: adult ? ledger(actor.g, actor.forearm) : undefined,
      carry: adult ? undefined : supplies(actor.g, trim, actor.forearm),
    };
  });
  shareCastGeometry(actors.map(({ actor }) => actor.g));
  const movementEnabled = new Set<Resident>();
  let lastTime = -1;
  function tick(dt: number, playing: boolean, occupied: Point[]) {
    display();
    lights();

    const north = !!p.education.challenges[1]?.passed && p.quest.invited;
    let best = 1.95,
      near: Resident | undefined;
    for (const entry of actors) {
      const { actor, id, rest, carry } = entry;
      const r = residentAt(id, p.minutes, north, playing);
      const d = r ? Math.hypot(r.x - p.x, r.z - p.z) : Infinity;
      actor.g.visible = d < (p.options.low ? 12 : 18);
      if (!r || !actor.g.visible) {
        movementEnabled.delete(id);
        continue;
      }
      if (id !== "zamir" && dt > 0) {
        const dx = r.x - actor.g.position.x,
          dz = r.z - actor.g.position.z,
          dist = Math.hypot(dx, dz);
        if (
          dist > dt * 2.4 &&
          dist < 6 &&
          movementEnabled.has(id) &&
          Math.abs(p.minutes - lastTime) < 1
        ) {
          r.x = actor.g.position.x + (dx * dt * 2.4) / dist;
          r.z = actor.g.position.z + (dz * dt * 2.4) / dist;
          r.walking = true;
          r.yaw = Math.atan2(dx, dz);
        }
      }
      yieldSpace(
        r,
        p,
        sim.ground,
        !!(p.riding || p.errand?.cycling),
        occupied,
        movementEnabled.has(id) ? actor.g.position : undefined,
      );
      occupied.push(r);
      movementEnabled.add(id);
      const movement = Math.hypot(
        r.x - actor.g.position.x,
        r.z - actor.g.position.z,
      );
      actor.g.position.set(r.x, 0, r.z);
      const yaw =
        d < 3.6 && !r.walking && r.phase !== "school"
          ? Math.atan2(p.x - r.x, p.z - r.z)
          : r.yaw;
      const delta = yaw - actor.g.rotation.y;
      actor.g.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 10);
      const still =
        !r.walking || (r.phase === "active" && d > (p.options.low ? 8 : 14));
      const greet =
        still &&
        !playing &&
        r.phase === "active" &&
        d < 3.6 &&
        Math.abs(p.minutes - lastTime) < 1;
      // Greet once on approach instead of waving for the entire visit.
      if (d > 4.2 || Math.abs(p.minutes - lastTime) > 1) entry.greeting = 0;
      if (greet) entry.greeting += dt;
      entry.wave = T.MathUtils.damp(
        entry.wave,
        greet && entry.greeting < 1.5 ? 1 : 0,
        10,
        dt,
      );
      const waving = still && r.phase === "active" && entry.wave > 0.03;
      const school = r.phase === "school" && !r.walking;
      const target = school && d > 0.88 ? r.seated : 0;
      if (!school || Math.abs(p.minutes - lastTime) > 1) entry.sit = target;
      else entry.sit += T.MathUtils.clamp(target - entry.sit, -dt * 2, dt * 2);
      const sit = entry.sit;
      const checking =
        id === "zamir" &&
        r.phase === "active" &&
        !r.walking &&
        !waving &&
        r.stop < (north ? 4 : 2);
      rest(still && !waving && (sit === 0 || sit === 1), sit === 1 || checking);
      entry.tally?.(checking);
      if (checking) {
        const beat = p.minutes * 4;
        actor.study(
          1,
          0.12 + 0.11 * Math.sin(beat),
          -0.92 + 0.39 * Math.cos(beat * 0.64),
          false,
        );
      }
      if (waving) {
        actor.animate(dt, 0);
        actor.gesture(entry.wave, 0, p.minutes / 2);
      }
      if (sit > 0) {
        const motion = studyMotion(p.minutes, entry.index);
        const reading = p.minutes % 1440 < 480;
        actor.study(
          sit,
          reading ? motion.lift : motion.dab,
          reading ? -motion.lift : motion.sweep,
        );
        carry?.(sit, reading, motion);
        actor.g.position.y = -seatDrop(sit) * actor.g.scale.y;
      } else {
        carry?.(0);
        if (still) actor.g.position.y = 0;
        else actor.animate(dt, Math.min(movement, 0.2));
      }
      actor.g.position.y += buildings.some(
        ([x, z]) => Math.abs(r.x - x) < 3.2 && Math.abs(r.z - z) < 2.4,
      )
        ? 0.09
        : courtHeight(r.x, r.z);
      const actual = Math.hypot(r.x - p.x, r.z - p.z);
      if (
        (r.phase === "active" ||
          (r.phase === "home" && (atHouse(p, 0) || atHouse(p, 1)))) &&
        actual < best
      ) {
        best = actual;
        near = id;
      }
    }
    lastTime = p.minutes;
    return near;
  }
  function lineup(
    selected: number,
    reach: number,
    cheering: boolean,
    seconds: number,
    dt: number,
  ) {
    movementEnabled.clear();
    actors.forEach((entry, j) => {
      const { actor, rest, carry, id } = entry;
      const g = actor.g;
      if (id === "zamir") {
        g.visible = false;
        return;
      }
      g.visible = true;
      const x = j < 3 ? (j - 1) * 2.05 : j === 3 ? -3.36 : 3.36;
      const z = j < 3 ? -15.5 : -16.38;
      g.position.set(7 + x, courtHeight(7 + x, z), z);
      g.rotation.y = Math.atan2(-x, -10.25 - z);
      const wave =
        cheering && j !== selected ? 1 : j === selected && !reach ? 0.94 : 0;
      entry.wave = T.MathUtils.damp(entry.wave, wave, 13, dt);
      const moving = entry.wave > 0.02 || j === selected;
      rest(!moving);
      carry?.(0);
      entry.sit = 0;
      if (moving) {
        actor.animate(dt, 0);
        g.position.y += courtHeight(7 + x, z);
        actor.gesture(entry.wave, j === selected ? reach : 0, seconds + j);
      }
    });
  }
  return { tick, lineup };
}
