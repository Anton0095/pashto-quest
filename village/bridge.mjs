import { readFileSync } from "node:fs";
const file = (p) => readFileSync(p, "utf8");
// Consume the same compiler output as tests/runtime-fixture.mjs.
export function bridge() {
  const html = file("../index.html");
  return (
    ["LIBRARY_DATA", "NARRATIVE_DATA"]
      .map((key) => {
        const raw = html.match(
          new RegExp("const " + key + "=(\\{.*?\\});", "s"),
        )[1];
        JSON.parse(raw);
        return "const " + key + "=" + raw + ";";
      })
      .join("\n") +
    "\n" +
    [
      "library-engine",
      "sentence-engine",
      "content",
      "progression",
      "question-engine",
      "learning",
      "assessment-content",
      "questions",
      "save-schema",
    ]
      .map((n) => file("../src/" + n + ".js"))
      .join("\n") +
    "\nexport {LIBRARY_DATA,NARRATIVE_DATA,LibraryEngine,createContent,createProgression,createLearning,createSaveValidator,QuestionEngine,createQuestions}"
  );
}
export const plugin = {
  name: "legacy",
  setup(b) {
    b.onResolve({ filter: /^legacy$/ }, () => ({
      path: "legacy",
      namespace: "pq",
    }));
    b.onLoad({ filter: /.*/, namespace: "pq" }, () => ({ contents: bridge() }));
  },
};
