// Run locally with one or more exported prototype snapshots as arguments.
// Keep the static reference inventory separate from observed generated lines.
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { plugin } from "./bridge.mjs";
import { pack } from "./voices.mjs";

async function queue(files) {
  if (!files.length) throw Error("Expected at least one exported 3D JSON file");
  const code = (
    await build({
      stdin: {
        contents: "export * from './save';export * from './physics'",
        resolveDir: process.cwd(),
      },
      write: false,
      bundle: true,
      format: "esm",
      plugins: [plugin],
    })
  ).outputFiles[0].text;
  const { store, Ground } = await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
  globalThis.localStorage = { getItem: () => null };
  const db = store(new Ground());
  const lines = new Map();
  function add(c, day, place) {
    if (!c.id?.startsWith("generated:") || !c.ps || !c.en)
      throw Error("Incomplete generated card");
    const row = lines.get(c.id) ?? {
      id: c.id,
      ps: c.ps,
      meaning: c.en,
      reading: c.roman,
      speaker: c.speaker || "TBD",
      status: "missing",
      languageReview: "required",
      contexts: [],
    };
    if (row.ps !== c.ps || row.meaning !== c.en || row.reading !== c.roman)
      throw Error("Conflicting surfaces for " + c.id);
    const context = [day, place, c.speaker, c.recipient]
      .filter(Boolean)
      .join(" / ");
    if (!row.contexts.includes(context)) row.contexts.push(context);
    lines.set(c.id, row);
  }
  for (const file of files) {
    const { education: e } = db.validate(
      JSON.parse(readFileSync(file, "utf8")),
    );
    for (const plan of Object.values(e.library.plans))
      for (const [place, cards] of Object.entries(
        plan.generatedPracticeCards || {},
      ))
        for (const c of cards) add(c, plan.day, place);
    for (const q of e.activeChallenge?.questions || [])
      if (q.generated) add(q.generated, e.activeChallenge.loop, "challenge");
  }
  const rows = [...lines.values()].sort((a, b) =>
    a.id.localeCompare(b.id, "en"),
  );
  pack(rows);
  console.log(JSON.stringify(rows, null, 2));
}
queue(process.argv.slice(2)).catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
