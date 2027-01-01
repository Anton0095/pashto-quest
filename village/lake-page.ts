import { entries } from "./school";
import type { Save } from "./save";
export const houseLabel = entries.find((c) => c.id === "lemma:n-house")!,
  doorLabel = entries.find((c) => c.id === "lemma:n-door")!;
export const lakeStory =
  "I saw a second village in the water. When I threw a pebble, every window shook. A minute later the houses were back, and the windows were full of stars.";
export function pageStop(p: Save) {
  if (p.circle === "hosted" && p.lakePage !== "bound")
    return p.lakePage === "sketch" ? "mina" : "bilal";
}

// Reflect the same skyline below the shore. The last label adds the stars.
export function picture(bound: boolean) {
  const homes = [
    [-4, 82, 54],
    [62, 76, 60],
    [136, 58, 74],
    [224, 73, 65],
    [303, 84, 60],
    [376, 67, 62],
  ]
    .map(
      ([x, y, w], i) =>
        `<g transform="translate(${x} ${y})"><rect width="${w}" height="${134 - y}" fill="${["#df8358", "#f1b674", "#ffdc95"][i % 3]}"/>
<path d="M-4 2 V-5 H${w + 4} V2Z" fill="#8f4142"/>
<path d="M5 -5v-8h7v8" fill="#c46c49"/>
<rect x="${w / 2 - 8}" y="${104 - y}" width="16" height="30" rx="4" fill="#205361"/>
<path d="M6 12h10v12H6z M${w - 16} 12h10v12h-10z" fill="#723a40" stroke="#fff2bd" stroke-width="3"/>
<path d="M11 13v10M${w - 11} 13v10" stroke="#ffdc83" stroke-width="3"/></g>`,
    )
    .join("");
  const stars = Array.from(
    { length: 17 },
    (_, i) =>
      `<use href="#spark" x="${12 + i * 25}" y="${9 + ((i * 17) % 36)}"/>`,
  ).join("");
  return `<svg class="lakePage" viewBox="0 0 420 210" role="img" aria-label="Lamplit houses under the moon, reflected in the lake around a pebble’s ripples">
<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#162944"/><stop offset="1" stop-color="#c77666"/></linearGradient>
<path id="spark" fill="#fff3bb" d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z"/></defs>
<rect width="420" height="140" fill="url(#dusk)"/>${stars}
<circle cx="303" cy="41" r="25" fill="#fff1bc"/>
<path fill="#63608a" d="M0 99V54L65 82 142 25 200 76 246 51 322 83 366 39 420 69V125Z"/>
<path fill="#34475a" d="M0 64L28 40 124 104 191 49 251 86 291 59 361 101 420 48V140H0Z"/>
<g id="skyline">${homes}</g>
<rect y="134" width="420" height="76" fill="#146475"/>
<use href="#skyline" transform="translate(0 248) scale(1 -.85)" opacity=".63"/>
<path d="M0 134H420 M21 148h79m76 5h84m43-9h83M2 170h52m23 15h66m132-14h68m24 17h60" stroke="#ffd68a" stroke-width="2"/>
<path d="M0 157h64m24 4h102m54-4h70m29 4h85M0 183h90m185 4h99" stroke="#146475" stroke-width="4"/>
${bound ? '<g transform="translate(0 161)">' + stars + "</g>" : ""}
<g fill="none" stroke="#ffe4ab" stroke-width="1.6">${[15, 34, 58].map((r) => `<ellipse cx="210" cy="177" rx="${r}" ry="${r / 5}"/>`).join("")}</g>
</svg>`;
}
