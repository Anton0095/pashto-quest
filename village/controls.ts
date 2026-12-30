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
export const deviceDefaults = {
  mouse2: "use",
  mouse1: "view",
  pad0: "use",
  pad1: "run",
  pad2: "ride",
  pad3: "view",
  pad4: "hide",
  pad9: "journal",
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
    devices: { ...deviceDefaults },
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
  canvas.oncontextmenu = (e) => e.preventDefault();
  const device = (id: string) =>
    input.devices[id as keyof typeof deviceDefaults] as Action | undefined;
  const held = new Map<number, string>();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    const a = device("mouse" + e.button);
    if (a && active()) {
      keys.add(input.map[a]);
      held.set(e.pointerId, input.map[a]);
      press(a);
    }
  };
  canvas.onlostpointercapture = (e) => {
    keys.delete(held.get(e.pointerId) || "");
    held.delete(e.pointerId);
  };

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
    menu(modal: HTMLDialogElement) {
      const buttons =
        navigator.getGamepads?.()[0]?.buttons.map((b) => b.pressed) || [];
      const hit = (n: number) => buttons[n] && !last[n];
      const controls = [
        ...modal.querySelectorAll<HTMLElement>(
          "button:not([hidden]),input,select,summary",
        ),
      ].filter((el) => el.offsetWidth && !el.matches(":disabled"));
      const current = controls.indexOf(document.activeElement as HTMLElement);
      if (hit(12) || hit(13))
        controls[
          (current + (hit(12) ? -1 : 1) + controls.length) % controls.length
        ]?.focus();
      if (hit(0)) controls[Math.max(0, current)]?.click();
      if (hit(1))
        modal.querySelector<HTMLButtonElement>("#close:not([hidden])")?.click();
      last = buttons;
    },
    tick(dt: number) {
      const pad = navigator.getGamepads?.()[0];
      const axis = (i: number) =>
        Math.abs(pad?.axes[i] || 0) > 0.18 ? pad!.axes[i] : 0;
      const buttons = pad?.buttons.map((b) => b.pressed) || [];
      const heldActions = new Set<Action>();
      buttons.forEach((b, j) => {
        const action = device("pad" + j);
        if (b && action) {
          heldActions.add(action);
          if (!last[j] && active()) press(action);
        }
      });
      const digital = (a: Action) => Number(heldActions.has(a) || down(a));
      last = buttons;
      input.yaw +=
        dt *
        (digital("turnRight") - digital("turnLeft") + axis(2)) *
        2.2 *
        input.sensitivity;
      input.pitch = Math.min(0.75, Math.max(-0.55, input.pitch + dt * axis(3)));
      const x = digital("right") - digital("left") + axis(0),
        z = digital("forward") - digital("back") - axis(1);
      const v =
        (dt * (digital("run") ? 5.4 : 2.85)) / Math.max(1, Math.hypot(x, z));
      const c = Math.cos(input.yaw),
        s = Math.sin(input.yaw);
      return {
        dx: v * (x * c + z * s),
        dz: v * (x * s - z * c),
        side: Math.max(-1, Math.min(1, x)),
        up: Math.max(-1, Math.min(1, z)),
      };
    },
  };
}
