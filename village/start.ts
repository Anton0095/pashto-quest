const modal = document.querySelector("dialog")!;
function unavailable(reason: string) {
  modal.textContent = reason;
  if (!modal.open) modal.showModal();
  modal.oncancel = (e) => e.preventDefault();
}
if (!navigator.locks)
  unavailable("Open on localhost or HTTPS for safe saving.");
else
  navigator.locks.request(
    "pashto-quest:3d:prototype-1",
    { ifAvailable: true },
    async (lock) => {
      if (!lock)
        return unavailable(
          "Saykanda is open in another tab. Close it and reload here.",
        );
      try {
        await import("./main");
      } catch (e) {
        unavailable(
          "Cannot start Saykanda. Check WebGL 2 and storage access. " +
            String(e),
        );
      }
      await new Promise(() => {});
    },
  );
