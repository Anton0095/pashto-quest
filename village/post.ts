import { homes } from "./rounds";
import { shelf } from "./circle";
import { school, type Card } from "./school";
import type { Save } from "./save";

export type Post = { ids: string[]; delivered: boolean };
export function validPost(p: Save) {
  const post = p.post;
  if (post === undefined) return true;
  if (
    !p.mural ||
    !post ||
    Object.keys(post).length !== 2 ||
    typeof post.delivered !== "boolean" ||
    !Array.isArray(post.ids) ||
    post.ids.length !== 3
  )
    return false;
  const studied = shelf(p, school(p.education)).map((row) => row.card);
  const cards = studied.filter((c) => post.ids.includes(c.id));
  return (
    cards.length === 3 &&
    new Set(cards.map((c) => c.ps)).size === 3 &&
    new Set(cards.map((c) => c.en)).size === 3
  );
}
export function atHouse(p: Save, index: number) {
  const h = homes[index];
  return Math.abs(p.x - h.x) < 3.1 && Math.abs(p.z - h.z) < 2.35;
}
export function mail(p: Save, lesson: ReturnType<typeof school>) {
  const visiting = (index: number) =>
    !!p.mural &&
    !p.visit &&
    !p.education.activeChallenge &&
    p.minutes % 1440 >= 1140 &&
    p.minutes % 1440 < 1200 &&
    atHouse(p, index);
  function write(ids: string[]) {
    if (!visiting(0) || p.post) return false;
    const post = { ids: ids.slice(), delivered: false };
    if (!validPost({ ...p, post })) return false;
    p.post = post;
    return true;
  }
  const words = () => p.post?.ids.map((id) => lesson.card(id)) || [];
  function deliver(answers: string[]) {
    if (
      !visiting(1) ||
      !p.post ||
      p.post.delivered ||
      answers.length !== 3 ||
      !words().every((card, i) => card.en === answers[i])
    )
      return false;
    p.post.delivered = true;
    return true;
  }
  return { write, words, deliver, visiting };
}

export function visit(
  p: Save,
  lesson: ReturnType<typeof school>,
  pool: Card[],
  name: string,
  art: string,
  panel: (title: string, body: string) => void,
  line: (c: Card, hide?: boolean) => string,
) {
  const post = mail(p, lesson);
  const garden = atHouse(p, 0);
  const intro = art + "<small>" + homes[garden ? 0 : 1].name + "</small>";
  const message = (s: string) => panel(name, intro + "<p>" + s + "</p>");
  if (!p.mural)
    return message(
      "We’re getting ready for tomorrow. Meet us at the courtyard in the morning, or join the art club after we’ve made all five lanterns.",
    );
  if (p.post?.delivered)
    return message(
      "The postcard is on the wall at your house. Can you still read all three words?",
    );
  if (!post.visiting(garden ? 0 : 1))
    return message(
      "Visit us between lessons from 19:00 to 20:00. We’re sharing postcards from the art club.",
    );
  if (garden && p.post)
    return message(
      "Take your postcard to Afiya or Sanaa at Lakeside house. Enter from the south. You can come back tomorrow evening too.",
    );
  if (!garden && !p.post)
    return message(
      "The others have the printing blocks at Garden house. Ask them to help make a postcard.",
    );
  if (garden) {
    const tags = pool.slice(0, 5);
    const selected: string[] = [];
    panel(
      name,
      intro +
        "<p>Let’s send a postcard to Lakeside house. Pick three different words in the order you want to print them.</p><hr>" +
        tags
          .map((c) => '<button class="stamp">' + line(c, true) + "</button>")
          .join("") +
        '<p role="status" id="ink">0 / 3 words</p>',
    );
    document.querySelectorAll<HTMLButtonElement>(".stamp").forEach(
      (b, i) =>
        (b.onclick = () => {
          selected.push(tags[i].id);
          b.disabled = true;
          document.getElementById("ink")!.textContent =
            selected.length + " / 3 words";
          if (selected.length === 3 && post.write(selected))
            panel(
              "Ready to deliver",
              "<p>Take this to Afiya or Sanaa at Lakeside house between 19:00 and 20:00. Read the meanings in order. The postcard stays in your pack overnight.</p>" +
                post
                  .words()
                  .map((c) => line(c))
                  .join("<hr>"),
            );
        }),
    );
    return;
  }
  const words = post.words(),
    answers: string[] = [];
  const options = [
    ...words,
    ...pool.filter((c) => !words.some((w) => w.en === c.en)).slice(0, 2),
  ].sort((a, b) => a.en.localeCompare(b.en));
  function step() {
    const n = answers.length;
    panel(
      name,
      intro +
        "<p>Let’s read the postcard together. What does word " +
        (n + 1) +
        " mean?</p><hr>" +
        line(words[n], true) +
        "<hr>" +
        options.map(() => '<button class="readPost"></button>').join("") +
        '<p id="hintPost" role="status"></p>',
    );
    document
      .querySelectorAll<HTMLButtonElement>(".readPost")
      .forEach((b, i) => {
        b.textContent = options[i].en;
        b.onclick = () => {
          if (options[i].en !== words[n].en) {
            b.disabled = true;
            document.getElementById("hintPost")!.textContent =
              "Look again at the lettering and try another meaning.";
            return;
          }
          answers.push(options[i].en);
          if (answers.length < 3) step();
          else if (post.deliver(answers))
            panel(
              "A print for your home",
              "<p>“We made a second print for you!” Your friends have framed the postcard on the east wall at home.</p>" +
                words.map((c) => line(c)).join("<hr>"),
            );
        };
      });
  }
  step();
}
