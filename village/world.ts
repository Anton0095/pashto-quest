import { drawingRatio, resolutionControl } from "./resolution";
import { screenVillage } from "./visibility";
import { navigatorFor } from "./path";
import { house } from "./architecture";
import { portrait } from "./portrait";
import { tailor, sleeve, cuff, thigh, shin, shoe } from "./tailoring";
import { gait, stepLength } from "./gait";
import { terrain } from "./terrain";
import { elevation } from "./physics";
import { yard, courtHeight } from "./rounds";
import * as T from "three";
import { rig, landscape, paint, limbBatch, landmarkDetail } from "./batches";
import { buildings, Ground, type Point } from "./physics";
import type { controls } from "./controls";
const cube = new T.BoxGeometry(),
  ball = new T.DodecahedronGeometry(0.5, 0),
  cone = new T.CylinderGeometry(0.28, 0.5, 1, 9);
const mint = 0x297876,
  wood = 0x854831,
  cream = 0xffdfa5,
  ink = 0x33283a,
  clay = 0xbf6842;
const materials = new Map<number, T.MeshLambertMaterial>();
export function part(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  geometry: T.BufferGeometry = cube,
) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshLambertMaterial({ color, flatShading: true }),
    );
  const m = new T.Mesh(geometry, materials.get(color));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
export function person(
  coat: number,
  skin = 0xb86e46,
  hat = true,
  hair = ink,
  scarf = false,
) {
  const g = new T.Group(),
    elbows: T.Group[] = [],
    knees: T.Group[] = [],
    ankles: T.Group[] = [],
    limbs: T.Group[] = [];
  tailor(part, g, coat, skin, hat, hair, scarf);
  const cloth = coat === 0x614591 ? 0x535371 : 0x42556a;
  for (const i of [-1, 1]) {
    for (const arm of [false, true]) {
      const a = new T.Group();
      limbs.push(a);
      g.add(a);
      a.position.set(i * (arm ? 0.258 : 0.124), arm ? 1.17 : 0.65, 0);
      if (arm) {
        const elbow = new T.Group();
        elbow.position.y = -0.24;
        elbows.push(elbow);
        a.add(elbow);
        part(a, 0, 0, 0, 1, 1, 1, coat, sleeve);
        part(elbow, 0, 0, 0, 1, 1, 1, coat, cuff);
        part(elbow, 0, -0.152, 0, 0.136, 0.022, 0.156, cream);
        part(elbow, 0, -0.226, 0.012, 0.127, 0.168, 0.143, skin, ball);
      } else {
        part(a, 0, 0, 0, 1, 1, 1, cloth, thigh);
        const knee = new T.Group(),
          ankle = new T.Group();
        knee.position.y = -0.262;
        ankle.position.y = -0.314;
        knees.push(knee);
        ankles.push(ankle);
        a.add(knee);
        knee.add(ankle);
        part(knee, 0, 0, 0, 1, 1, 1, cloth, shin);
        part(ankle, 0, 0, 0, 1, 1, 1, 0x542f28, shoe);
      }
    }
  }
  // Keep the parcel attached to the torso rather than to the world.
  const parcel = new T.Group();
  part(parcel, 0, 1, 0.304, 0.45, 0.32, 0.115, 0x155451);
  part(parcel, 0, 1, 0.36, 0.39, 0.25, 0.02, 0xf7ce7f);
  part(parcel, 0, 1, 0.38, 0.32, 0.18, 0.024, 0x155451);
  g.add(parcel);
  parcel.visible = false;
  rig(g);
  let stride = 0,
    weight = 0,
    run = 0,
    breath = 0;
  return {
    g,
    gesture(wave: number, reach: number, phase: number) {
      elbows.forEach((elbow, j) => {
        const arm = limbs[1 + 2 * j],
          side = j === 0 ? -1 : 1;
        const raised = j === 1 ? wave : 0;
        arm.rotation.set(
          -1.16 * reach - 0.3 * raised,
          0,
          side * (2.02 * raised - 0.26 * reach),
          "ZXY",
        );
        elbow.rotation.set(
          -0.63 * reach - 0.36 * raised,
          0,
          raised * (0.98 + 0.36 * Math.sin(phase * 9)),
        );
      });
    },
    batchLimbs: () => limbBatch(g, limbs),
    workingArm: limbs[3],
    forearm: elbows[1],
    study(amount: number, lift = 0, sweep = 0, seated = true) {
      const bend = seated ? (amount * Math.PI) / 2 : 0;
      for (const j of [0, 1]) {
        limbs[2 * j].rotation.x = -bend;
        knees[j].rotation.x = bend;
        ankles[j].rotation.x = 0;
        const side = j ? 1 : -1;
        const arm = limbs[2 * j + 1];
        arm.rotation.set(-0.57 * amount, 0, -side * 0.15 * amount, "ZXY");
        elbows[j].rotation.set(
          -amount * (1.03 + (j ? lift * 0.54 : 0)),
          j ? amount * sweep * 0.47 : 0,
          0,
          "YXZ",
        );
      }
    },
    animate(dt: number, distance: number, riding = false, carry = false) {
      parcel.visible = carry;
      const scale = g.scale.y;
      breath = (breath + dt * 1.9) % (2 * Math.PI);
      const speed = dt > 0 ? distance / dt : 0;
      run = T.MathUtils.damp(
        run,
        T.MathUtils.smoothstep(speed, 3.1, 5.2),
        12,
        dt,
      );
      weight = T.MathUtils.damp(weight, Math.min(1, speed / 1.1), 16, dt);
      stride = (stride + distance / (scale * stepLength(run))) % 2;
      const pose = gait(stride, run, weight);
      for (const j of [0, 1]) {
        const side = j ? 1 : -1,
          leg = limbs[j * 2],
          arm = limbs[j * 2 + 1];
        const foot = j ? pose.right : pose.left;
        leg.position.x = side * (riding ? 0.32 : 0.124);
        leg.rotation.x = riding ? -1.04 + side * 0.18 * pose.swing : foot.hip;
        knees[j].rotation.x = riding
          ? 0.91 + side * 0.27 * pose.swing
          : foot.knee;
        ankles[j].rotation.x = riding ? 0.13 : foot.ankle;
        const swing = -side * pose.swing;
        const angle = riding
          ? -0.82
          : carry
            ? -0.58
            : swing * (0.38 + run * 0.23) +
              0.024 * Math.sin(breath) * (1 - weight);
        arm.rotation.set(angle, 0, carry ? -side * 0.15 : side * 0.048, "ZXY");
        elbows[j].rotation.set(
          carry
            ? -1.02
            : riding
              ? -0.38
              : -0.105 - weight * (0.19 + 0.59 * run),
          0,
          0,
        );
      }
      g.position.y = riding ? 0.53 : pose.height * scale;
    },
  };
}
function dressed(coat: number, skin: number, hair: number, hat: boolean) {
  return person(
    [mint, 0xb65432, 0x614591][coat],
    [0x945038, 0xbe7750, 0xe4a271][skin],
    hat,
    [ink, 0x593125, 0xb6b3aa][hair],
  );
}
export function world(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.035, 140),
    ground = new Ground();
  screenVillage(scene, paint, buildings);
  scene.background = new T.Color(0x92d3eb);
  scene.fog = new T.FogExp2(0xffedca, 0.019);
  const sun = new T.DirectionalLight(0xffe3b4, 2.15);
  sun.position.set(-18, 29, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 32,
    bottom: -32,
    far: 100,
  });
  sun.shadow.camera.updateProjectionMatrix();
  const depth = new T.DepthTexture(1024, 1024, T.UnsignedIntType);
  depth.compareFunction = T.LessEqualCompare;
  depth.minFilter = depth.magFilter = T.LinearFilter;
  sun.shadow.map = new T.WebGLRenderTarget(1024, 1024, {
    depthTexture: depth,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  });
  paint.uniforms.sunDepth.value = depth;
  sun.shadow.normalBias = 0.028;
  const ambient = new T.HemisphereLight(0xfff6ec, 0xe7b69e, 1.8);
  scene.add(sun, ambient);
  const land = new T.Group();

  let seed = 83;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    solid = false,
    geo: T.BufferGeometry = cube,
  ) {
    if (solid) ground.wall(x, z, w, d);
    return part(land, x, y, z, w, h, d, color, geo);
  }
  // Keep the vegetation seed sequence independent of the new skyline.
  for (let i = 0; i < 48; i++) rnd();
  const valley = terrain();
  scene.add(valley);
  const pebble = new T.OctahedronGeometry(0.5);
  const grass = new T.CylinderGeometry(0.28, 0.5, 1, 5);
  for (let i = 0; i < 550; i++) {
    const x = rnd() * 56 - 28,
      z = rnd() * 48 - 24;
    if (
      buildings.some(([a, b]) => Math.abs(a - x) < 3.8 && Math.abs(b - z) < 3)
    )
      continue;
    if (Math.hypot(x - yard.x, z - yard.z) < 4.05) {
      rnd();
      continue;
    }
    if (Math.abs(x) < 3 || Math.abs(z - 2) < 3)
      box(
        x,
        elevation(x, z) + 0.006,
        z,
        0.05 + rnd() * 0.23,
        0.015,
        0.1,
        0xd9aa75,
        false,
        pebble,
      );
    else
      box(
        x,
        elevation(x, z) + 0.08,
        z,
        0.23,
        0.13 + rnd() * 0.28,
        0.2,
        0x819343,
        false,
        grass,
      );
  }
  function tree(x: number, z: number, roadside = false) {
    const y = elevation(x, z);
    // Keep the bottom of roadside crowns above the mounted camera (3.49 m).
    // Trunks retain their original ground footprint and camera collision.
    const rise = roadside ? 2.55 : 0;
    const trunk = roadside ? 5.35 : 2.4;
    box(x, y + trunk / 2 - 0.06, z, 0.46, trunk, 0.46, wood, true, cone);
    for (let j = 0; j < 6; j++)
      box(
        x + rnd() * 1.9 - 0.95,
        y + rise + 2.4 + rnd() * 1.7,
        z + rnd() * 1.2 - 0.6,
        2.2,
        2.6,
        2.1,
        [0x50854a, 0x689847, 0x8fb64e][j % 3],
        false,
        ball,
      ).userData.crown = true;
  }
  for (let i = 0; i < 44; i++)
    tree(rnd() * 65 - 32, (i % 2 ? -1 : 1) * (23 + rnd() * 9));
  // Keep the west road clear of foliage along the third-person camera path.
  for (const x of [-22, -16, -9, -4, 4, 10, 16, 22])
    for (const z of [-11, 4.55, x <= -9 ? 23 : 17]) tree(x, z, z !== 23);
  const houses = buildings.map(([x, z], i) => {
    const model = house(part, ground, x, z, i);
    scene.add(model.shell, model.room);
    return model;
  });
  const fruit = new T.IcosahedronGeometry(0.5);
  for (const x of [-7, 7]) {
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(x + i * 1.9, 1.24, -3 + j * 0.94, 0.12, 2.48, 0.12, wood, true);
    for (let j = -4; j <= 4; j++) {
      const c = j % 2 ? cream : x < 0 ? clay : mint;
      box(x + j * 0.5, 2.55, -3, 0.51, 0.14, 2.72, c).rotation.x = 0.12;
      box(x + j * 0.5, 2.32, -1.67, 0.5, 0.36, 0.1, c, false, ball);
    }
    box(x, 0.48, -2.3, 3.9, 0.96, 1, wood, true);
    for (let j = 0; j < 48; j++)
      box(
        x - 1.68 + (j % 16) * 0.22,
        1.07,
        -2.63 + Math.floor(j / 16) * 0.26,
        0.24,
        0.25,
        0.24,
        [0xf5af31, 0xc63e22, 0x9bbc44][Math.floor(j / 6) % 3],
        false,
        fruit,
      );
  }
  const visibility = landscape(land, scene);
  const landmarks: ReturnType<typeof landmarkDetail>[] = [];
  const doors = buildings.map(
    ([x, z]) =>
      new T.Box3(
        new T.Vector3(x - 1, -0.15, z + 2.34),
        new T.Vector3(x + 1, 2.65, z + 3.1),
      ),
  );
  const frustum = new T.Frustum(),
    projection = new T.Matrix4();
  function buildingVisibility(flying: boolean) {
    const { x, y, z } = camera.position;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    const current = buildings.findIndex(
      ([a, b]) =>
        Math.abs(x - a) < 3.2 && Math.abs(z - b) < 2.41 && y > 0 && y < 3.13,
    );
    const inside =
      !flying &&
      current >= 0 &&
      !frustum.intersectsBox(doors[current]) &&
      (!renderer.shadowMap.enabled || !renderer.shadowMap.needsUpdate);
    houses.forEach(({ room, shell }, index) => {
      // Only the south entrance is open. Keep furniture in sight from the
      // threshold, even as the camera crosses into the room.
      shell.visible = !inside || index === current;
      room.visible =
        index === current ||
        (!inside &&
          z >= buildings[index][1] + 2.4 &&
          frustum.intersectsBox(doors[index]));
    });
    return inside;
  }
  const lamp = new T.Group();
  scene.add(lamp);
  lamp.visible = false;
  part(lamp, 0, 0.03, 0, 0.46, 0.06, 0.46, wood);
  part(lamp, 0, 0.52, 0, 0.08, 1, 0.08, wood);
  part(lamp, 0, 1.13, 0, 0.56, 0.44, 0.56, 0xffb647, cone);
  part(lamp, 0, 1.38, 0, 0.12, 0.12, 0.12, wood, ball);
  let outfit = "";
  let player = person(mint);
  let poseLimbs = player.batchLimbs();
  player.g.rotation.y = Math.PI;
  player.g.traverse((o) => (o.castShadow = false));
  scene.add(player.g);
  let reduced = false;
  const resolution = resolutionControl();
  renderer.shadowMap.autoUpdate = false;
  function resize() {
    if (innerWidth < 1 || innerHeight < 1) return;
    // Bound the 3D buffer on high-DPI displays. The HUD stays at native resolution.
    const ratio = drawingRatio(
      innerWidth, innerHeight, devicePixelRatio, reduced, resolution.scale(),
    );
    if (
      canvas.width === Math.floor(innerWidth * ratio) &&
      canvas.height === Math.floor(innerHeight * ratio) &&
      renderer.getPixelRatio() === ratio &&
      camera.aspect === innerWidth / innerHeight
    )
      return;
    renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  function quality(low: boolean, shadows: boolean) {
    reduced = low;
    resolution.reset(true);
    const enabled = !low && shadows;
    // The shadow camera is independent of the window dimensions.
    if (enabled !== renderer.shadowMap.enabled) {
      // Switching the renderer flag alone leaves existing objects using
      // the previous shader program until another material change.
      renderer.shadowMap.enabled = enabled;
      renderer.shadowMap.needsUpdate = enabled;
      paint.needsUpdate = true;
      for (const material of materials.values()) material.needsUpdate = true;
    }
    resize();
  }
  return {
    ground,
    navigate: navigatorFor(ground),
    landmark(near: T.Group, distant: T.Group) {
      landmarks.push(landmarkDetail(near, distant));
      return near;
    },
    clock: houses[0].clock!,
    sun,
    ambient,
    shadows: () => {
      renderer.shadowMap.needsUpdate = true;
    },
    scene,
    get player() {
      return player;
    },
    preview(
      target: HTMLCanvasElement,
      turn: number,
      coat: number,
      skin: number,
      hair: number,
      hat: boolean,
    ) {
      const model = dressed(coat, skin, hair, hat);
      model.animate(0, 0);
      return portrait(renderer, target, model.g, turn);
    },
    dress(coat: number, skin: number, hair: number, hat: boolean) {
      const next = [coat, skin, hair, hat].join();
      if (next === outfit) return;
      outfit = next;
      const old = player.g;
      player = dressed(coat, skin, hair, hat);
      poseLimbs = player.batchLimbs();
      player.g.rotation.copy(old.rotation);
      player.g.traverse((o) => (o.castShadow = false));
      scene.remove(old);
      old.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose();
      });
      scene.add(player.g);
    },
    lamp,
    quality,
    resize() {
      resolution.reset(true);
      resize();
    },
    pace(now?: number) {
      if (now === undefined) resolution.reset();
      else if (resolution.sample(now, reduced)) resize();
    },
    restoreGraphics() {
      // Three rebuilds the context, but the cached shadow atlas is gone.
      resize();
      renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled;
      if (renderer.shadowMap.enabled) {
        // Loss can occur in an enclosed room. Restore outdoor casters before
        // caching the atlas, even if a menu has paused normal draw calls.
        buildingVisibility(false);
        valley.visible = true;
        visibility(camera, reduced, false);
      }
      renderer.render(scene, camera);
    },
    draw(
      p: Point & { riding: boolean; errand?: { cycling: boolean } },
      i: ReturnType<typeof controls>["input"],
      flight?: {
        x: number;
        y: number;
        z: number;
        pitch: number;
        yaw?: number;
        fov?: number;
      },
    ) {
      const s = Math.sin(i.yaw),
        c = Math.cos(i.yaw),
        d = i.first ? 0 : ground.boom(p, s, c);
      const lift = courtHeight(p.x, p.z) + elevation(p.x, p.z);
      player.g.position.y += lift;
      player.g.position.x = p.x;
      player.g.position.z = p.z;
      player.g.visible = d > 1;
      camera.position.set(
        p.x - s * d,
        lift +
          (p.riding || p.errand?.cycling ? 2.08 : 1.55) +
          d * Math.max(-0.2, Math.min(0.32, Math.tan(i.pitch) + 0.14)),
        p.z + c * d,
      );
      camera.position.y = Math.max(
        camera.position.y,
        elevation(camera.position.x, camera.position.z) + 0.55,
      );
      camera.rotation.order = "YXZ";
      camera.rotation.set(-i.pitch - (i.first ? 0 : 0.08), -i.yaw, 0);
      if (flight) {
        player.g.visible = false;
        camera.position.set(flight.x, flight.y, flight.z);
        camera.rotation.set(flight.pitch, -(flight.yaw || 0), 0);
      }
      const fov = flight?.fov ?? 60;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      // Keep all casters on the frames that refresh the outdoor shadow atlas.
      const inside = buildingVisibility(!!flight);
      const far = inside ? 10 : 140;
      if (camera.far !== far) {
        camera.far = far;
        camera.updateProjectionMatrix();
      }
      valley.visible = !inside;
      visibility(camera, reduced, inside);
      for (const select of landmarks) select(camera, reduced);
      const height = lift.toFixed(3);
      if (canvas.dataset.height !== height) canvas.dataset.height = height;
      if (canvas.dataset.enclosed !== String(inside))
        canvas.dataset.enclosed = String(inside);
      if (player.g.visible) poseLimbs();
      renderer.render(scene, camera);
      player.g.position.y -= lift;
      const info = renderer.info;
      const stats = [
        info.render.calls,
        info.render.triangles,
        info.memory.geometries,
        info.memory.textures,
      ].join(",");
      if (canvas.dataset.stats !== stats) canvas.dataset.stats = stats;
    },
  };
}
