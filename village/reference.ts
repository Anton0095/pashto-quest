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
          .map((e) => line(e))
      : grammar
          .filter((g) => JSON.stringify(g).toLowerCase().includes(needle))
          .map(
            (g) =>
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
    let end = 0;
    function more() {
      end += 20;
      items.innerHTML =
        result.slice(0, end).join("<hr>") +
        (result.length > end
          ? '<p><button id="more">Show more</button></p>'
          : "");
      const button = document.querySelector<HTMLButtonElement>("#more");
      if (button) button.onclick = more;
    }
    more();
  }
  query.oninput = filter;
  filter();
}
