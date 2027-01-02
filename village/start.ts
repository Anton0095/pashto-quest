const gate = document.createElement("dialog");
gate.setAttribute("aria-labelledby", "gateTitle");
gate.oncancel = (e) => e.preventDefault();
function unavailable(title: string, reason: string, retry: () => void) {
  gate.innerHTML = `<small>PASHTO QUEST　 /　 SAYKANDA</small>
    <h2 id="gateTitle"></h2><p></p>
    <button id="retryAccess" class="primary">Try again</button>`;
  gate.querySelector("h2")!.textContent = title;
  gate.querySelector("p")!.textContent = reason;
  const button = gate.querySelector("button")!;
  button.onclick = () => {
    button.disabled = true;
    retry();
  };
  if (!gate.open) {
    document.body.append(gate);
    gate.showModal();
  }
  button.focus();
}
async function start() {
  try {
    if (!navigator.locks) throw Error("Web Locks unavailable");
    await navigator.locks.request(
      "pashto-quest:3d:prototype-1",
      { ifAvailable: true },
      async (lock) => {
        if (!lock)
          return unavailable(
            "Saykanda is open in another tab",
            "Save and close the other game tab, then try again here. Only one tab can play at a time.",
            start,
          );
        gate.close();
        gate.remove();
        try {
          await import("./main");
        } catch (e) {
          return unavailable(
            "Cannot start Saykanda",
            "Check WebGL 2 and storage access. " + String(e),
            () => location.reload(),
          );
        }
        await new Promise(() => {});
      },
    );
  } catch {
    unavailable(
      "Safe saving is unavailable",
      "Use the included local launcher or HTTPS and allow site data before trying again.",
      start,
    );
  }
}
void start();
