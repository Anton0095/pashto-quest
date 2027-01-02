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
  canvas.oncontextmenu = (e) => e.preventDefault();
  const device = (id: string) =>
    input.devices[id as keyof typeof deviceDefaults] as Action | undefined;
  const held = new Map<number, string>();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    held.set(e.pointerId, "");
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
    if (e.buttons && canvas.hasPointerCapture(e.pointerId) && active()) {
      input.yaw += e.movementX * 0.005 * input.sensitivity;
      input.pitch = Math.max(
        -0.55,
        Math.min(0.75, input.pitch + e.movementY * 0.004 * input.sensitivity),
      );
    }
  };
  let last: boolean[] = [];
  let direction = 0,
    repeatAt = 0;
  let awaitingRelease = false;
  let controller: number | undefined;
  function resetController() {
    last = [];
    direction = repeatAt = 0;
    awaitingRelease = true;
  }
  function suspend() {
    keys.clear();
    for (const id of held.keys())
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    held.clear();
    resetController();
  }
  // Menus and movement use the same release gate. Sampling a held button
  // after returning to the page must never count as a new confirmation.
  function gamepad() {
    const pad = navigator
      .getGamepads?.()
      .find((p) => p?.connected !== false && p);
    if (controller !== undefined && controller !== pad?.index)
      resetController();
    controller = pad?.index;
    if (pad && awaitingRelease) {
      if (
        pad.buttons.some((b) => b.pressed) ||
        pad.axes.some((v, i) => i < 4 && Math.abs(v) > 0.18)
      )
        return;
      awaitingRelease = false;
    }
    return pad;
  }
  window.addEventListener("gamepaddisconnected", (e) => {
    if (controller === e.gamepad.index) resetController();
  });
  function adjust(el: HTMLElement, delta: number) {
    if (el instanceof HTMLSelectElement) {
      let index = el.selectedIndex + delta;
      while (el.options[index]?.disabled) index += delta;
      if (!el.options[index]) return;
      el.selectedIndex = index;
    } else if (el instanceof HTMLInputElement && el.type === "range") {
      el.stepUp(delta);
    } else return;
    for (const type of ["input", "change"])
      el.dispatchEvent(new Event(type, { bubbles: true }));
    el.scrollIntoView({ block: "nearest" });
  }
  return {
    input,
    suspend,
    clear: () => keys.clear(),
    menu(modal: HTMLDialogElement, now: number, dt: number) {
      const pad = gamepad();
      const buttons = pad?.buttons.map((b) => b.pressed) ?? [];
      const hit = (n: number) => buttons[n] && !last[n];
      const back = hit(1),
        use = hit(0);
      last = buttons;
      const y = pad?.axes[1] ?? 0,
        x = pad?.axes[0] ?? 0;
      const next =
        buttons[12] || y < -0.6
          ? -1
          : buttons[13] || y > 0.6
            ? 1
            : buttons[14] || x < -0.6
              ? -2
              : buttons[15] || x > 0.6
                ? 2
                : 0;
      const move = next && (direction !== next || now >= repeatAt);
      if (move) repeatAt = now + (direction === next ? 150 : 430);
      direction = next;
      if (back) {
        modal.querySelector<HTMLButtonElement>("#close:not([hidden])")?.click();
        return;
      }
      const scroll = pad?.axes[3] ?? 0;
      if (Math.abs(scroll) > 0.2) modal.scrollTop += scroll * dt * 600;
      if (!move && !use) return;
      const items = [
        ...modal.querySelectorAll<HTMLElement>("button,input,select,summary"),
      ].filter((el) => el.offsetWidth && !el.matches(":disabled"));
      if (!items.length) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      const current = items[Math.max(0, index)];
      if (move && Math.abs(next) === 1) {
        const target =
          items[
            index < 0
              ? next > 0
                ? 0
                : items.length - 1
              : (index + next + items.length) % items.length
          ];
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "nearest" });
      } else if (move) {
        current.focus();
        adjust(current, next / 2);
      } else if (use) {
        const box = current.getBoundingClientRect(),
          bounds = modal.getBoundingClientRect();
        if (index < 0 || box.bottom > bounds.bottom || box.top < bounds.top) {
          current.focus();
          current.scrollIntoView({ block: "center" });
        } else if (
          current instanceof HTMLSelectElement ||
          current.matches('input[type="range"]')
        )
          current.focus();
        else current.click();
      }
    },
    tick(dt: number) {
      const pad = gamepad();
      direction = 0;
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
