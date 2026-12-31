import { terrain } from "./terrain";
import { elevation } from "./physics";
import { yard, courtHeight } from "./rounds";
import * as T from "three";
import { rig, landscape, paint } from "./batches";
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
  gestures = false,
) {
  const g = new T.Group(),
    elbows: T.Group[] = [],
    knees: T.Group[] = [],
    limbs: T.Group[] = [];
  part(g, 0, 0.88, 0, 0.59, 0.68, 0.44, coat, cone);
  part(g, 0, 1.16, 0, 0.45, 0.27, 0.32, coat, ball);
  part(g, 0, 1.31, 0, 0.19, 0.27, 0.19, skin);
  part(g, 0, 1.55, 0, 0.53, 0.56, 0.49, skin, ball);
  part(
    g,
    0,
    hat ? 1.61 : 1.68,
    -0.05,
    0.53,
    hat ? 0.27 : 0.39,
    0.5,
    hair,
    ball,
  );
  part(g, 0, 1.52, -0.16, 0.43, 0.36, 0.22, hair, ball);
  if (scarf) {
    part(g, 0, 1.66, -0.07, 0.69, 0.59, 0.62, coat, ball);
    part(g, 0, 1.27, -0.21, 0.73, 0.85, 0.34, coat, cone);
    for (const side of [-1, 1])
      part(g, side * 0.252, 1.42, 0.03, 0.165, 0.58, 0.4, coat, ball);
    part(g, 0, 1.24, 0.1, 0.62, 0.17, 0.36, cream, ball);
  }
  if (hat) {
    part(g, 0, 1.82, 0, 0.59, 0.19, 0.56, cream, cone);
    part(g, 0, 1.75, 0, 0.62, 0.12, 0.62, wood, cone);
  }
  part(g, 0, 1.49, 0.23, 0.074, 0.09, 0.07, skin, ball);
  part(g, 0, 1.414, 0.192, 0.094, 0.018, 0.03, wood);
  for (const i of [-1, 1]) {
    part(g, i * 0.095, 1.55, 0.206, 0.045, 0.067, 0.047, ink, ball);
    part(g, i * 0.095, 1.608, 0.206, 0.078, 0.022, 0.034, hair);
    part(g, i * 0.084, 1.03, 0.174, 0.145, 0.41, 0.055, wood);
    part(g, i * 0.24, 1.5, 0, 0.084, 0.14, 0.1, skin, ball);
    for (const arm of [false, true]) {
      const a = new T.Group();
      limbs.push(a);
      g.add(a);
      a.position.set(i * (arm ? 0.258 : 0.124), arm ? 1.17 : 0.65, 0);
      if (arm && gestures) {
        const elbow = new T.Group();
        elbow.position.y = -0.24;
        elbows.push(elbow);
        a.add(elbow);
        part(a, 0, -0.104, 0, 0.158, 0.29, 0.18, coat);
        part(elbow, 0, -0.085, 0, 0.15, 0.2, 0.17, coat);
        part(elbow, 0, -0.22, 0, 0.15, 0.18, 0.17, skin, ball);
      } else if (arm) {
        part(a, 0, -0.19, 0, 0.158, 0.45, 0.18, coat);
        part(a, 0, -0.46, 0, 0.15, 0.18, 0.17, skin, ball);
      } else {
        part(a, 0, -0.131, 0, 0.21, 0.31, 0.245, cream, cone);
        const knee = new T.Group();
        knee.position.y = -0.262;
        knees.push(knee);
        a.add(knee);
        part(knee, 0, -0.126, 0, 0.197, 0.283, 0.216, cream, cone);
        part(knee, 0, -0.314, 0.046, 0.19, 0.148, 0.32, wood, ball);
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
  let stride = 0;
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
    workingArm: limbs[3],
    forearm: elbows[1],
    study(amount: number, lift = 0, sweep = 0, seated = true) {
      const bend = seated ? (amount * Math.PI) / 2 : 0;
      for (const j of [0, 1]) {
        limbs[2 * j].rotation.x = -bend;
        knees[j].rotation.x = bend;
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
      for (const elbow of elbows) elbow.rotation.set(0, 0, 0);
      for (const j of [1, 3]) {
        limbs[j].rotation.z = T.MathUtils.damp(
          limbs[j].rotation.z,
          carry ? (j === 1 ? 0.54 : -0.54) : 0,
          14,
          dt,
        );
      }
      for (const j of [0, 2])
        limbs[j].position.x = (j === 0 ? -1 : 1) * (riding ? 0.32 : 0.124);
      // Flex the recovering leg behind the hip, keeping the stance leg extended.
      stride += distance * (riding ? 3.4 : 4.5);
      knees.forEach((k, j) => {
        const phase = stride + j * Math.PI;
        const bend = riding
          ? 0.91 + 0.27 * Math.sin(phase)
          : distance > 0.001
            ? 0.7 * Math.max(0, Math.cos(phase))
            : 0;
        k.rotation.x = T.MathUtils.damp(k.rotation.x, bend, 20, dt);
      });
      if (riding) {
        limbs.forEach(
          (l, n) =>
            (l.rotation.x =
              n % 2
                ? -0.96
                : -1.04 + 0.18 * Math.sin(stride + (n === 0 ? 0 : Math.PI))),
        );
        g.position.y = 0.53;
        return;
      }

      limbs.forEach(
        (a, i) =>
          (a.rotation.x = T.MathUtils.damp(
            a.rotation.x,
            carry && i % 2
              ? -0.94
              : distance > 0.001
                ? Math.sin(stride) * [-1, 1, 1, -1][i] * 0.54 -
                  (i % 2 ? 0 : knees[i / 2].rotation.x * 0.48)
                : 0,
            16,
            dt,
          )),
      );
      g.position.y = Math.abs(limbs[0].rotation.x) * 0.07;
    },
  };
}
export function world(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.035, 140),
    ground = new Ground();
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
  let solids = land;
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
    return part(solids, x, y, z, w, h, d, color, geo);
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
  function house(x: number, z: number, tone: number, trim: number) {
    solids = new T.Group();
    for (const i of [-1, 1]) {
      box(x + i * 3.4, 1.6, z, 0.4, 3.2, 5.5, tone, true);
      box(x + i * 2.22, 1.6, z + 2.6, 2.78, 3.2, 0.4, tone, true);
      box(x + i * 2.22, 0.23, z + 2.8, 2.78, 0.46, 0.16, clay);
      box(x + i * 2.22, 1.6, z + 2.83, 1.36, 1.48, 0.16, trim);
      box(x + i * 2.22, 1.6, z + 2.93, 1.13, 1.24, 0.1, 0x294153);
      for (const n of [-1, 0, 1])
        box(x + i * 2.22 + n * 0.28, 1.6, z + 2.99, 0.05, 1.26, 0.08, trim);
      box(x + i * 2.22, 0.84, z + 2.9, 1.62, 0.13, 0.41, wood);
      for (const j of [-1, 1])
        box(x + i * 2.22, 1.6 + j * 0.19, z + 3, 0.99, 0.045, 0.065, trim);
      for (let j = 0; j < 4; j++) {
        const bx = x + i * (1.79 + 0.29 * j);
        box(bx, 0.99, z + 3.04, 0.26, 0.32, 0.26, clay, false, cone);
        box(bx, 1.19, z + 3.04, 0.24, 0.24, 0.22, 0x59753c, false, ball);
        box(
          bx,
          1.32,
          z + 3.04,
          0.16,
          0.14,
          0.14,
          j % 2 ? 0xffb435 : 0xda4756,
          false,
          ball,
        );
      }
      box(x + i * 0.86, 1.24, z + 2.81, 0.16, 2.48, 0.21, trim, true);
    }
    box(x, 1.6, z - 2.6, 7, 3.2, 0.36, tone, true);
    box(x, 2.84, z + 2.6, 2, 0.72, 0.4, tone);
    box(x, 2.5, z + 2.86, 2.15, 0.22, 0.3, trim);
    box(x, 3.26, z, 7.65, 0.26, 6.12, wood);
    box(x, 3.55, z, 7.24, 0.42, 5.68, tone);
    for (let j = -5; j <= 5; j++)
      box(x + j * 0.62, 3.1, z + 3, 0.18, 0.2, 0.58, wood);
    box(x, 0.028, z, 6.45, 0.05, 5, 0xc58855);
    box(x, 0.068, z, 3, 0.05, 3, 0xa53f32);
    for (const j of [-1, 1])
      box(x + j * 1.26, 0.098, z, 0.13, 0.02, 2.9, cream);
    box(x - 2, 0.41, z - 1.65, 1.8, 0.8, 0.82, wood, true);
    for (let i = 0; i < 5; i++)
      box(
        x - 2.71 + i * 0.184,
        0.99,
        z - 1.67,
        0.19,
        0.36,
        0.46,
        [mint, clay, cream][i % 3],
      );
    // Mark the two family homes with the same motif at the door and on the back wall.
    if (x === 8 || x === 14) {
      const ground = x === 8 ? 0x21645e : 0x29456e;
      const accent = x === 8 ? 0xe15436 : 0x45b0ba;
      for (const outside of [false, true]) {
        const scale = outside ? 0.36 : 1;
        const y = outside ? 2.86 : 1.94,
          bz = z + (outside ? 3.02 : -2.34);
        const tile = (
          u: number,
          v: number,
          w: number,
          h: number,
          layer: number,
          c: number,
          diamond = false,
        ) => {
          const block = box(
            x + u * scale,
            y + v * scale,
            bz + layer * 0.025,
            w * scale,
            h * scale,
            0.025,
            c,
          );
          if (diamond) block.rotation.z = Math.PI / 4;
        };
        tile(0, 0, 2.62, 1.82, 0, wood);
        tile(0, 0, 2.49, 1.7, 1, cream);
        tile(0, 0, 2.39, 1.6, 2, ground);
        for (const sign of [-1, 1]) {
          for (let j = -4; j <= 4; j++)
            tile(
              0.24 * j,
              sign * 0.66,
              0.11,
              0.11,
              3,
              j % 2 ? cream : accent,
              true,
            );
          tile(sign * 0.84, 0, 0.4, 0.4, 3, accent, true);
          tile(sign * 0.84, 0, 0.22, 0.22, 4, cream, true);
          tile(0, sign * 0.93, 2.83, 0.09, 0, wood);
        }
        tile(0, 0, 0.76, 0.76, 3, cream, true);
        tile(0, 0, 0.6, 0.6, 4, accent, true);
        tile(0, 0, 0.44, 0.44, 5, ground);
        tile(0, 0, 0.21, 0.21, 6, cream, true);
      }
    }
    rig(solids);
    scene.add(solids);
    solids = land;
  }
  house(0, -6, 0xeeb776, mint);
  house(-7, 9, 0xffc587, clay);
  house(8, 9, 0xe4a069, mint);
  house(-14, -5, 0xe39d73, mint);
  house(14, -5, 0xf1c68b, wood);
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
        ball,
      );
  }
  const visibility = landscape(land, scene);
  const doors = buildings.map(
    ([x, z]) =>
      new T.Box3(
        new T.Vector3(x - 1, -0.15, z + 2.34),
        new T.Vector3(x + 1, 2.65, z + 3.1),
      ),
  );
  const frustum = new T.Frustum(),
    projection = new T.Matrix4();
  function enclosed() {
    const { x, y, z } = camera.position;
    if (y < 0.2 || y > 2.95) return false;
    const room = buildings.findIndex(
      ([a, b]) => Math.abs(x - a) < 3.1 && Math.abs(z - b) < 2.28,
    );
    if (room < 0) return false;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    return !frustum.intersectsBox(doors[room]);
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
  player.g.rotation.y = Math.PI;
  player.g.traverse((o) => (o.castShadow = false));
  scene.add(player.g);
  let reduced = false;
  function quality(low: boolean) {
    reduced = low;
    renderer.shadowMap.enabled = !low;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(low ? 0.55 : Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  quality(false);
  return {
    ground,
    sun,
    ambient,
    shadows: () => {
      renderer.shadowMap.needsUpdate = true;
    },
    scene,
    get player() {
      return player;
    },
    dress(coat: number, skin: number, hair: number, hat: boolean) {
      const next = [coat, skin, hair, hat].join();
      if (next === outfit) return;
      outfit = next;
      const old = player.g;
      player = person(
        [mint, 0xb65432, 0x614591][coat],
        [0x945038, 0xbe7750, 0xe4a271][skin],
        hat,
        [ink, 0x593125, 0x89645a][hair],
      );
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
      const inside =
        !flight && enclosed() && (reduced || !renderer.shadowMap.needsUpdate);
      const far = inside ? 10 : 140;
      if (camera.far !== far) {
        camera.far = far;
        camera.updateProjectionMatrix();
      }
      valley.visible = !inside;
      visibility(camera, reduced, inside);
      canvas.dataset.height = lift.toFixed(3);
      canvas.dataset.enclosed = String(inside);
      renderer.render(scene, camera);
      player.g.position.y -= lift;
      const info = renderer.info;
      canvas.dataset.stats = [
        info.render.calls,
        info.render.triangles,
        info.memory.geometries,
        info.memory.textures,
      ].join(",");
    },
  };
}
