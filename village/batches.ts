import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// All opaque village solids share one shader. Lighting and the display transfer
// run per vertex. The fragment shader only mixes the cached sun shadow and fog.
export const paint = new T.ShaderMaterial({
  lights: true,
  fog: true,
  vertexColors: true,
  uniforms: T.UniformsUtils.merge([
    T.UniformsLib.lights,
    T.UniformsLib.fog,
    { insideRoom: { value: false } },
  ]),
  vertexShader: `
    #include <common>
    #include <shadowmap_pars_vertex>
    struct DirectionalLight { vec3 direction; vec3 color; };
    uniform DirectionalLight directionalLights[1];
    struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; };
    uniform HemisphereLight hemisphereLights[1];
    varying vec3 shade;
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
      shade=pow(color*ambient*RECIPROCAL_PI,vec3(0.454545));
      lit=pow(color*(ambient+beam)*RECIPROCAL_PI,vec3(0.454545));
    }`,
  fragmentShader: `
    #include <common>
    #include <packing>
    #include <shadowmap_pars_fragment>
    uniform bool insideRoom;
    uniform bool receiveShadow;

    // One depth comparison indoors. Outside, interpolate the four nearest comparisons.
    float sunlight(){
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      if(receiveShadow){
        vec4 projected=vDirectionalShadowCoord[0];
        vec3 coord=projected.xyz/projected.w;
        coord.z+=directionalLightShadows[0].shadowBias;
        if(any(lessThan(coord.xy,vec2(0.)))||any(greaterThan(coord,vec3(1.))))return 1.;
        if(insideRoom)return texture2DCompare(directionalShadowMap[0],coord.xy,coord.z);
        vec2 size=directionalLightShadows[0].shadowMapSize;
        vec2 px=coord.xy*size-.5;
        vec2 blend=fract(px);
        vec2 uv=(floor(px)+.5)/size,stepUV=1./size;
        float a=texture2DCompare(directionalShadowMap[0],uv,coord.z);
        float b=texture2DCompare(directionalShadowMap[0],uv+vec2(stepUV.x,0.),coord.z);
        float c=texture2DCompare(directionalShadowMap[0],uv+vec2(0.,stepUV.y),coord.z);
        float d=texture2DCompare(directionalShadowMap[0],uv+stepUV,coord.z);
        return mix(mix(a,b,blend.x),mix(c,d,blend.x),blend.y);
      }
      #endif
      return 1.;
    }
    uniform vec3 fogColor;
    uniform float fogDensity;
    varying vec3 shade;
    varying vec3 lit;
    varying float distanceZ;
    void main(){
      float z=max(0.,distanceZ)*fogDensity;
      gl_FragColor=vec4(mix(mix(shade,lit,sunlight()),fogColor,1.-exp(-z*z)),1.);
    }`,
});

type Solid = T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>;
function combine(list: Solid[]) {
  const parts = list.map((m) => {
    m.updateMatrix();
    const geo = m.geometry.index
      ? m.geometry.toNonIndexed()
      : m.geometry.clone();
    geo.deleteAttribute("uv");
    geo.applyMatrix4(m.matrix);
    geo.computeVertexNormals();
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
  for (const [key, list] of tiles) {
    const mesh = combine(list);
    if (key.endsWith(":detail")) {
      mesh.geometry.computeBoundingSphere();
      mesh.castShadow = false;
      detail.push(mesh);
    }
    exterior.add(mesh);
  }
  return (camera: T.Camera, low: boolean, inside: boolean) => {
    paint.uniforms.insideRoom.value = inside;
    exterior.visible = !inside;
    if (inside) return;
    for (const m of detail) {
      const b = m.geometry.boundingSphere!;
      m.visible =
        camera.position.distanceTo(b.center) < (low ? 9 : 19) + b.radius;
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
