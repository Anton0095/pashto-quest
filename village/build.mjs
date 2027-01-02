import { trace } from "./geometry-trace.mjs";
const audit = process.argv.includes("--trace");
import { pack } from "./voices.mjs";
import { plugin } from "./bridge.mjs";
import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write } from "node:fs";
const file = (p) => read(p, "utf8");
const events = JSON.parse(file("../content/RPG_WORLD.json")).events;
const portraits = JSON.parse(
  file("../content/CHARACTER_PORTRAITS.json"),
).characters;
const cast = Object.fromEntries(
  ["nayab", "sara", "omar", "afiya", "sanaa", "zamir"].map((id) => {
    const e = events["ambient-" + id];
    return [
      id,
      {
        name: e.speaker,
        line: e.lines[0],
        portrait:
          "data:image/webp;base64," +
          read("../" + portraits[id].expressions.neutral).toString("base64"),
      },
    ];
  }),
);
const js = (
  await build({
    plugins: audit ? [plugin, trace] : [plugin],
    entryPoints: ["start.ts"],
    bundle: true,
    define: {
      CAST: JSON.stringify(cast),
      VOICE_BANK: JSON.stringify(pack(JSON.parse(file("voices.json")))),
    },
    minify: true,
    write: false,
    target: "es2022",
  })
).outputFiles[0].text;
write(
  audit ? "/tmp/Saykanda-trace.html" : "Saykanda.html",
  file("shell.html")
    .replace(
      "<body>",
      () =>
        "<body><!-- " +
        file("THREE-LICENSE.txt") +
        file("FFLATE-LICENSE.txt") +
        " -->",
    )
    .replace("/*css*/", () => file("theme.css"))
    .replace("/*app*/", () => js.replace(/<\/script/gi, "<\\/script")),
);
