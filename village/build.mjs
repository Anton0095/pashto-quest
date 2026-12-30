import { pack } from "./voices.mjs";
import { plugin } from "./bridge.mjs";
import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write } from "node:fs";
const file = (p) => read(p, "utf8");
const js = (
  await build({
    plugins: [plugin],
    entryPoints: ["start.ts"],
    bundle: true,
    define: {
      VOICE_BANK: JSON.stringify(pack(JSON.parse(file("voices.json")))),
    },
    minify: true,
    write: false,
    target: "es2022",
  })
).outputFiles[0].text;
write(
  "Saykanda.html",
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
