import { entries, grammar, type Card } from "./school";
export function reference(
  words: boolean,
  panel: (title: string, body: string) => void,
  line: (card: Card) => string,
) {
  panel(
    words ? "Dictionary" : "Grammar journal",
    '<p>Browse without changing study progress.</p><input id="query" aria-label="Search" dir="auto" placeholder="Search…" autocomplete="off"><p id="count"></p><section id="items"></section>',
  );
  const query = document.querySelector<HTMLInputElement>("#query")!;
  const items = document.querySelector<HTMLElement>("#items")!;
  const count = document.querySelector("#count")!;
  query.focus();
  function filter() {
    const needle = query.value.trim().toLowerCase();
    const result = words
      ? entries
          .filter((e) =>
            [e.ps, e.roman, e.en].join(" ").toLowerCase().includes(needle),
          )
          .map((e) => () => line(e))
      : grammar
          .filter((g) => JSON.stringify(g).toLowerCase().includes(needle))
          .map(
            (g) => () =>
              "<small>DAY " +
              g.day +
              "</small><p>" +
              g.explanation +
              "</p><details><summary>Example</summary><p>" +
              g.workedExample.scenario +
              "</p>" +
              g.workedExample.analysis +
              "</details>",
          );
    count.textContent =
      result.length + (words ? " approved bases" : " concepts");
    items.replaceChildren();
    let start = 0;
    function more() {
      const next = result.slice(start, start + 20);
      const rows = next.map((render) => render()).join("<hr>");
      items.insertAdjacentHTML("beforeend", (start ? "<hr>" : "") + rows);
      start += next.length;
      if (start < result.length) {
        const wrapper = document.createElement("p");
        const button = document.createElement("button");
        button.id = "more";
        button.textContent = "Show more";
        button.onclick = () => {
          wrapper.remove();
          more();
        };
        wrapper.append(button);
        items.append(wrapper);
      }
    }
    more();
  }
  query.oninput = filter;
  filter();
}
