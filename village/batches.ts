import * as T from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";

// All opaque village solids share one shader. Lighting and the display transfer
// run per vertex. The fragment shader only mixes the cached sun shadow and fog.
export const paint = new T.ShaderMaterial({
  lights: true,
  fog: true,
  vertexColors: true,
  uniforms: T.UniformsUtils.merge([
    T.UniformsLib.lights,
    T.UniformsLib.fog,
    { sunDepth: { value: null } },
  ]),
  vertexShader: `
    #include <common>
    #include <shadowmap_pars_vertex>
    struct DirectionalLight { vec3 direction; vec3 color; };
    uniform DirectionalLight directionalLights[1];
    struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; };
    uniform HemisphereLight hemisphereLights[1];
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    varying vec3 shade;
    #endif
    varying vec3 lit;
    varying float distanceZ;
    void main(){
      vec4 worldPosition=modelMatrix*vec4(position,1.);
      vec3 transformedNormal=normalize(normalMatrix*normal);
      #include <shadowmap_vertex>
      vec4 view=viewMatrix*worldPosition;
      distanceZ=-view.z;
      gl_Position=projectionMatrix*view;
      HemisphereLight sky=hemisphereLights[0];
      DirectionalLight sun=directionalLights[0];
      vec3 ambient=mix(sky.groundColor,sky.skyColor,0.5+0.5*dot(transformedNormal,sky.direction));
      vec3 beam=sun.color*max(0.,dot(transformedNormal,sun.direction));
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      shade=pow(color*ambient*RECIPROCAL_PI,vec3(0.454545));
      #endif
      lit=pow(color*(ambient+beam)*RECIPROCAL_PI,vec3(0.454545));
    }`,
  fragmentShader: `
    #include <common>
    #include <packing>
    #include <shadowmap_pars_fragment>
    uniform bool receiveShadow;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    uniform highp sampler2DShadow sunDepth;
    #endif
    // WebGL 2 compares neighbouring depths before interpolation. Keep the
    // packed colour attachment for Three's built-in material shaders.
    float sunlight(){
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      if(receiveShadow){
        // The directional sun uses an orthographic shadow camera. Its
        // affine world-to-atlas transform preserves w=1 at every vertex.
        vec3 coord=vDirectionalShadowCoord[0].xyz;
        coord.z+=directionalLightShadows[0].shadowBias;
        if(any(lessThan(coord.xy,vec2(0.)))||any(greaterThan(coord,vec3(1.))))return 1.;
        return texture(sunDepth,coord);
      }
      #endif
      return 1.;
    }
    uniform vec3 fogColor;
    uniform float fogDensity;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    varying vec3 shade;
    #endif
    varying vec3 lit;
    varying float distanceZ;
    void main(){
      float z=max(0.,distanceZ)*fogDensity;
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      vec3 base=mix(shade,lit,sunlight());
      #else
      vec3 base=lit;
      #endif
      gl_FragColor=vec4(mix(base,fogColor,1.-exp(-z*z)),1.);
    }`,
});

type Solid = T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>;
// Each primitive is flat-shaded once in local space. Share only vertices
// with matching face normals so sharp creases survive non-uniform scaling.
const templates = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
function flat(source: T.BufferGeometry) {
  let result = templates.get(source);
  if (!result) {
    const geo = source.index ? source.toNonIndexed() : source.clone();
    geo.deleteAttribute("uv");
    geo.computeVertexNormals();
    result = mergeVertices(geo, 1e-6);
    templates.set(source, result);
  }
  return result.clone();
}
function combine(list: Solid[]) {
  const parts = list.map((m) => {
    m.updateMatrix();
    const geo = flat(m.geometry);
    geo.applyMatrix4(m.matrix);
    const colors = new Float32Array(geo.getAttribute("position").count * 3);
    for (let j = 0; j < colors.length; j += 3)
      m.material.color.toArray(colors, j);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    return geo;
  });
  const mesh = new T.Mesh(mergeGeometries(parts), paint);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
// Leave moving joints intact. Only mesh siblings with the same pivot are joined.
export function rig(root: T.Group) {
  const groups: T.Group[] = [];
  root.traverse((o) => {
    if (o instanceof T.Group) groups.push(o);
  });
  for (const g of groups) {
    const list = g.children.filter((c) => c instanceof T.Mesh) as Solid[];
    if (!list.length) continue;
    g.remove(...list);
    g.add(combine(list));
  }
}
// Static, single-batch landmarks in village coordinates. Switch geometry
// before visibility checks so culling always sees the selected bounds.
export function landmarkDetail(near: T.Group, far: T.Group) {
  const mesh = near.children[0] as T.Mesh;
  const full = mesh.geometry;
  const simple = (far.children[0] as T.Mesh).geometry;
  full.computeBoundingBox();
  const bounds = full.boundingBox!.clone().translate(near.position);
  return (camera: T.PerspectiveCamera, reduced: boolean) => {
    // Prefer detail on approach. The two-metre band avoids flickering
    // when the camera follows a player turning at the boundary.
    const limit = mesh.geometry === full ? 16 : 14;
    mesh.geometry =
      reduced &&
      camera.fov >= 55 &&
      bounds.distanceToPoint(camera.position) > limit
        ? simple
        : full;
  };
}

export function landscape(land: T.Group, scene: T.Scene) {
  const tiles = new Map<string, Solid[]>();
  for (const obj of land.children as Solid[]) {
    const { x, z } = obj.position;
    const key =
      obj.scale.x > 30
        ? "base"
        : Math.floor(x / 12) +
          "," +
          Math.floor(z / 12) +
          (obj.scale.length() < 0.52 ? ":detail" : "");
    const list = tiles.get(key) || [];
    list.push(obj);
    tiles.set(key, list);
  }
  const exterior = new T.Group();
  scene.add(exterior);
  const detail: T.Mesh[] = [];
  const distant = new T.IcosahedronGeometry(0.5);
  const crowns: {
    mesh: T.Mesh;
    near: T.BufferGeometry;
    far: T.BufferGeometry;
    bounds: T.Box3;
  }[] = [];
  for (const [key, list] of tiles) {
    const mesh = combine(list);
    if (key.endsWith(":detail")) {
      mesh.geometry.computeBoundingBox();
      mesh.castShadow = false;
      detail.push(mesh);
    } else if (list.some((m) => m.userData.crown)) {
      const near = mesh.geometry;
      near.computeBoundingBox();
      const far = combine(
        list.map((m) => {
          if (!m.userData.crown) return m;
          const copy = m.clone();
          copy.geometry = distant;
          return copy;
        }),
      ).geometry;
      crowns.push({ mesh, near, far, bounds: near.boundingBox! });
    }
    exterior.add(mesh);
  }
  return (camera: T.Camera, low: boolean, inside: boolean) => {
    exterior.visible = !inside;
    if (inside) return;
    for (const m of detail)
      m.visible =
        m.geometry.boundingBox!.distanceToPoint(camera.position) <
        (low ? 9 : 19);
    // Use the nearest point of each cluster and a two-metre hysteresis band.
    for (const { mesh, near, far, bounds } of crowns) {
      const limit = (low ? 12 : 18) + (mesh.geometry === near ? 2 : 0);
      mesh.geometry =
        bounds.distanceToPoint(camera.position) > limit ? far : near;
    }
  };
}

// Flatten a character's visible rest pose once. Preserve the root transform so
// the same model can turn, be scaled or move between story locations.
export function restMesh(root: T.Group) {
  const parts: T.BufferGeometry[] = [];
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  root.traverseVisible((o) => {
    if (o instanceof T.Mesh)
      parts.push(
        o.geometry
          .clone()
          .applyMatrix4(inverse.clone().multiply(o.matrixWorld)),
      );
  });
  const mesh = new T.Mesh(mergeGeometries(parts), paint);
  mesh.receiveShadow = true;
  return mesh;
}
export function stationary(root: T.Group) {
  const mesh = restMesh(root);
  mesh.castShadow = true;
  root.clear();
  root.add(mesh);
}
// Walking residents keep their joint hierarchy. At rest or far away the pose
// is replaced by one mesh with identical vertex colours and local coordinates.
export function restSwitch(
  root: T.Group,
  pose?: (held: boolean) => void,
  workingArm?: T.Group,
) {
  const mesh = restMesh(root);
  const children = root.children.filter((c) => c.visible);
  pose?.(true);
  // The drawing arm remains articulated outside the cached seated mesh.
  if (workingArm) workingArm.visible = false;
  const held = pose ? restMesh(root) : undefined;
  if (workingArm) workingArm.visible = true;
  pose?.(false);
  if (held) root.add(held);
  root.add(mesh);
  let previous: boolean | undefined,
    wasHolding = false;
  return (rest: boolean, holding = false) => {
    if (rest === previous && holding === wasHolding) return;
    wasHolding = holding;
    if (held) held.visible = rest && holding;
    previous = rest;
    mesh.visible = rest && !holding;
    for (const c of children)
      c.visible = !rest || (holding && c === workingArm);
  };
}

// Player limbs are rigid segments. Keep one dynamic position/normal buffer
// for all of them, leaving torso, colours, indices and the parcel static.
// Joint matrices have unit scale. The player's world transform stays on root.
export function limbBatch(root: T.Group, limbs: T.Group[]) {
  const sources: T.Mesh<T.BufferGeometry>[] = [];
  for (const limb of limbs) {
    limb.traverse((obj) => {
      if (obj instanceof T.Mesh) sources.push(obj);
    });
    limb.visible = false;
  }
  const geometry = mergeGeometries(sources.map((m) => m.geometry));
  const position = geometry.getAttribute("position") as T.BufferAttribute;
  const normal = geometry.getAttribute("normal") as T.BufferAttribute;
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.83, 0), 1.36);
  const mesh = new T.Mesh(geometry, paint);
  mesh.receiveShadow = true;
  root.add(mesh);
  const vector = new T.Vector3(),
    matrix = new T.Matrix4();
  return () => {
    let start = 0;
    for (const source of sources) {
      matrix.identity();
      for (
        let joint: T.Object3D | null = source;
        joint && joint !== root;
        joint = joint.parent
      ) {
        joint.updateMatrix();
        matrix.premultiply(joint.matrix);
      }
      const p = source.geometry.getAttribute("position"),
        n = source.geometry.getAttribute("normal");
      for (let i = 0; i < p.count; i++) {
        vector.fromBufferAttribute(p, i).applyMatrix4(matrix);
        position.setXYZ(start + i, vector.x, vector.y, vector.z);
        vector.fromBufferAttribute(n, i).transformDirection(matrix);
        normal.setXYZ(start + i, vector.x, vector.y, vector.z);
      }
      start += p.count;
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  };
}

// Residents and their props live for the whole scene. Reuse matching local
// meshes before the first draw. Keep this pool out of the replaceable player
// and portrait rigs, which dispose their geometry independently.
export function shareCastGeometry(roots: T.Group[]) {
  const pool = new Map<number, T.BufferGeometry[]>();
  function same(a: T.BufferAttribute, b: T.BufferAttribute) {
    if (
      a.itemSize !== b.itemSize ||
      a.normalized !== b.normalized ||
      a.array.constructor !== b.array.constructor ||
      a.array.byteLength !== b.array.byteLength
    )
      return false;
    const left = new Uint8Array(
      a.array.buffer,
      a.array.byteOffset,
      a.array.byteLength,
    );
    const right = new Uint8Array(
      b.array.buffer,
      b.array.byteOffset,
      b.array.byteLength,
    );
    for (let i = 0; i < left.length; i++)
      if (left[i] !== right[i]) return false;
    return true;
  }
  for (const root of roots)
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || o.material !== paint) return;
      const g: T.BufferGeometry = o.geometry;
      const index = g.index;
      if (
        !index ||
        index.usage !== T.StaticDrawUsage ||
        g.groups.length ||
        g.drawRange.start ||
        g.drawRange.count !== Infinity ||
        Object.keys(g.morphAttributes).length
      )
        return;
      const attrs = Object.keys(g.attributes);
      if (
        attrs.some((name) => {
          const a = g.getAttribute(name);
          return (
            !(a instanceof T.BufferAttribute) || a.usage !== T.StaticDrawUsage
          );
        })
      )
        return;
      const candidates = pool.get(index.count) ?? [];
      const match = candidates.find(
        (other) =>
          Object.keys(other.attributes).length === attrs.length &&
          same(index, other.index!) &&
          attrs.every(
            (name) =>
              other.hasAttribute(name) &&
              same(
                g.getAttribute(name) as T.BufferAttribute,
                other.getAttribute(name) as T.BufferAttribute,
              ),
          ),
      );
      if (match) o.geometry = match;
      else {
        candidates.push(g);
        pool.set(index.count, candidates);
      }
    });
}
