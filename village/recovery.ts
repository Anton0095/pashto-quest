import { unpackPrevious } from "./checkpoint";
import { key, store, type Save } from "./save";
export function download(raw: string | null) {
  if (!raw) return;
  const a = document.createElement("a");
  a.download = "Saykanda.json";
  a.href = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export let reloading = false;
export function resetProgress(db: ReturnType<typeof store>, current: Save) {
  db.reset(current);
  reload();
}
export function reload() {
  reloading = true;
  location.reload();
}
export function restore(db: ReturnType<typeof store>, raw: string) {
  const save = db.decode(raw);
  if (confirm("Replace the 3D save and reload? Export first if needed.")) {
    db.save(save);
    reload();
  }
}
export function recovery(db: ReturnType<typeof store>, message: string) {
  const m = document.querySelector("dialog")!;
  m.innerHTML =
    '<h2>Save paused</h2><p></p><button>Export stored data</button><button>Restore previous copy</button><label>Import<input type="file"></label><output></output>';
  m.querySelector("p")!.textContent = message;
  if (!m.open) m.showModal();
  m.oncancel = (e) => e.preventDefault();
  m.querySelector("button")!.onclick = () =>
    download(localStorage.getItem(key));
  const load = (s: string) => {
    try {
      restore(db, unpackPrevious(s));
    } catch {
      m.querySelector("output")!.textContent =
        "No valid copy. Your stored data is unchanged.";
    }
  };
  m.querySelectorAll("button")[1].onclick = () =>
    load(localStorage.getItem(key + ":previous") || "");
  m.querySelector("input")!.onchange = async (e) =>
    load(await (e.target as HTMLInputElement).files![0].text());
}
