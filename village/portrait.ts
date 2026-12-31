import * as T from "three";

// Draw only on edits, using the village context. Read the offscreen frame
// into the dialog so the paused game and its camera are never replaced.
export function portrait(
  renderer: T.WebGLRenderer,
  target: HTMLCanvasElement,
  body: T.Group,
  turn: number,
) {
  const { width, height } = target;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0, 0);
  const camera = new T.OrthographicCamera(-0.75, 0.75, 1.04, -1.04, 0.1, 10);
  camera.position.set(0, 1.21, 4);
  camera.lookAt(0, 0.935, 0);
  const sun = new T.DirectionalLight(0xffe3be, 1.95);
  sun.position.set(-3, 4, 5);
  body.rotation.y = turn;
  scene.add(body, sun, new T.HemisphereLight(0xfff4e4, 0xffcfad, 1.77));
  const frame = new T.WebGLRenderTarget(width, height);
  const old = renderer.getRenderTarget();
  const pixels = new Uint8Array(width * height * 4);
  const alpha = renderer.getClearAlpha(),
    dirty = renderer.shadowMap.needsUpdate;
  try {
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(frame);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(frame, 0, 0, width, height, pixels);
  } finally {
    renderer.setRenderTarget(old);
    renderer.setClearAlpha(alpha);
    renderer.shadowMap.needsUpdate = dirty;
    frame.dispose();
    body.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.dispose();
    });
  }
  const ctx = target.getContext("2d")!;
  const image = ctx.createImageData(width, height);
  const row = width * 4;
  for (let i = 0; i < height; i++)
    image.data.set(
      pixels.subarray(i * row, (i + 1) * row),
      (height - i - 1) * row,
    );
  ctx.putImageData(image, 0, 0);
}
