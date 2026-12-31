import { markers as trail } from "./trail";
import { homes, people, residentAt, yard } from "./rounds";
import { buildings } from "./physics";
import { locations, places } from "./quest";
import { goods, merchant, counterX, depotZ } from "./orders";
import type { Save } from "./save";

export function chart(p: Save, playing = false) {
  const open = p.quest.invited && p.education.challenges[1]?.passed;
  const points: { x: number; z: number; name: string }[] = places.map(
    (k) => locations[k],
  );
  if (open)
    points.push(
      { ...merchant, name: "Edris · Cycle" },
      { x: -9, z: depotZ, name: "North market" },
    );
  points.push({ ...yard, name: "Courtyard" }, ...homes);
  const neighbors = people
    .map((id) => residentAt(id, p.minutes, !!open, playing))
    .map((r) =>
      r
        ? `<circle cx="${r.x}" cy="${r.z}" r=".5" fill="${r.phase === "home" ? "#792957" : r.phase === "school" ? "#25654c" : r.phase === "active" ? "#af3922" : "#23529d"}" stroke="#ffe8aa" stroke-width=".15"/>`
        : "",
    )
    .join("");
  const ridge = p.quest.invited
    ? '<path d="M-10 14H-25" stroke="#ffd066" stroke-width="1.2"/>' +
      trail
        .map(
          (m) =>
            '<circle cx="' +
            m.x +
            '" cy="' +
            m.z +
            '" r="1.05" fill="' +
            (p.trail?.includes(m.id) ? "#285541" : "#713127") +
            '" stroke="#fff1b9" stroke-width=".3"/>',
        )
        .join("")
    : "";
  const houses = buildings
    .map(
      ([x, z]) =>
        `<g transform="translate(${x} ${z})"><rect x="-3.7" y="-3.28" width="7.4" height="6.56" rx=".6" fill="#b87550"/><path d="M-1 3.25h2" stroke="#ffebbc" stroke-width=".7"/></g>`,
    )
    .join("");
  const route = open
    ? `<path d="M-10 1H-19.5V-17.7H0" stroke="#814322" stroke-width=".4" stroke-dasharray=".8 .5" fill="none"/>${goods.map((g) => `<rect x="${counterX(g) - 1.8}" y="${depotZ - 0.7}" width="3.6" height="1.4" fill="#994934"/>`).join("")}`
    : "";
  const markers = points
    .map(
      ({ x, z }, i) =>
        `<g transform="translate(${x} ${z})"><circle r="1.6" fill="#153a39"/><text text-anchor="middle" y=".72" fill="white" font-size="2.2">${i + 1}</text></g>`,
    )
    .join("");
  return `<small>NORTH ↑　•　Gold arrow shows your view</small>
 <svg class="map" viewBox="-27 -23 54 46" role="img" aria-label="Village plan, north up. You are at ${Math.round(p.x)} east and ${Math.round(-p.z)} north.">
 <path d="M-27 1H27M0 -6V23" stroke="#edd59b" stroke-width="3"/>
 <ellipse cx="29" cy="1" rx="8" ry="6" fill="#439998"/>
 ${houses}${route}${ridge}<circle cx="7" cy="-15" r="3.8" fill="#ebb67f"/>${markers}${neighbors}
 <g transform="translate(${p.x} ${p.z}) rotate(${(p.view.yaw * 180) / Math.PI})"><path d="M0 -1.95L1.15 1.2L0 .65L-1.15 1.2Z" fill="#ffcb42" stroke="#462509" stroke-width=".25"/></g>
 </svg><ol class="legend">${points.map((t) => "<li>" + t.name + "</li>").join("")}</ol>
 <p>Red dots show available residents. Blue dots show travel, green shows school and purple shows pupils at home. Enter buildings from the south.${ridge ? " Gold marks the Three winds trail. Green circles are completed markers." : ""}${open ? " The dashed route skirts the west side of the library and leads to the striped stands." : ""}</p>`;
}
