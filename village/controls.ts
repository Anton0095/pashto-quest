export const defaults = {
  ride: "KeyR",
  forward: "KeyW",
  back: "KeyS",
  left: "KeyA",
  right: "KeyD",
  run: "ShiftLeft",
  view: "KeyV",
  use: "KeyE",
  journal: "KeyJ",
  hide: "KeyH",
  turnLeft: "ArrowLeft",
  turnRight: "ArrowRight",
};
export type Action = keyof typeof defaults;
export function controls(
  canvas: HTMLCanvasElement,
  active: () => boolean,
  press: (a: Action) => void,
) {
  const keys = new Set<string>();
  const input = {
    map: { ...defaults },
    sensitivity: 1,
    yaw: 0,
    pitch: 0.15,
    first: false,
  };
  const down = (a: Action) => Number(keys.has(input.map[a]));
  window.addEventListener("keydown", (e) => {
    if (!active() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = (Object.keys(defaults) as Action[]).find(
      (a) => input.map[a] === e.code,
    );
    if (a) {
      e.preventDefault();
      keys.add(e.code);
      press(a);
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (e.buttons && active()) {
      input.yaw += e.movementX * 0.005 * input.sensitivity;
      input.pitch = Math.max(
        -0.55,
        Math.min(0.75, input.pitch + e.movementY * 0.004 * input.sensitivity),
      );
    }
  };
  let last: boolean[] = [];
  return {
    input,
    clear: () => keys.clear(),
    tick(dt: number) {
      const pad = navigator.getGamepads?.()[0];
      const axis = (i: number) =>
        Math.abs(pad?.axes[i] || 0) > 0.18 ? pad!.axes[i] : 0;
      const buttons = pad?.buttons.map((b) => b.pressed) || [];
      for (const [i, a] of [
        [0, "use"],
        [3, "view"],
        [9, "journal"],
      ] as const)
        if (buttons[i] && !last[i]) press(a);
      last = buttons;
      input.yaw +=
        dt *
        (down("turnRight") - down("turnLeft") + axis(2)) *
        2.2 *
        input.sensitivity;
      input.pitch = Math.min(0.75, Math.max(-0.55, input.pitch + dt * axis(3)));
      const x = down("right") - down("left") + axis(0),
        z = down("forward") - down("back") - axis(1);
      const v =
        (dt * (down("run") || buttons[1] ? 5.4 : 2.85)) /
        Math.max(1, Math.hypot(x, z));
      const c = Math.cos(input.yaw),
        s = Math.sin(input.yaw);
      return { dx: v * (x * c + z * s), dz: v * (x * s - z * c) };
    },
  };
}
