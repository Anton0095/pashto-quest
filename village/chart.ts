import type { NewcomerStop } from "./newcomer";
import { lengthOf, type Navigator } from "./path";
import { trackedWorker, nextWork } from "./story";
import { shifts, shiftAt } from "./calendar";
import { nursery, gardener } from "./garden";
import { markers as trail } from "./trail";
import { homes, people, residentAt, yard } from "./rounds";
import { buildings } from "./physics";
import { locations, places } from "./quest";
import { deliveryStop, goods, merchant, counterX, depotZ } from "./orders";
import type { Save } from "./save";

export function chart(
  p: Save,
  navigate: Navigator,
  playing = false,
  newcomer?: NewcomerStop,
) {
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
  if (p.quest.invited) points.push(nursery);
  const gul = gardener(p.minutes);
  const plot = p.quest.invited
    ? `<rect x="15.3" y="9.25" width="6.4" height="1.5" rx=".4" fill="#527437"/>${gul ? '<circle cx="' + gul.x + '" cy="' + gul.z + '" r=".55" fill="#1a6360" stroke="#f7ce66" stroke-width=".16"/>' : ""}`
    : "";
  const target = trackedWorker(p);
  const delivery = deliveryStop(p) ?? newcomer;
  const active =
    delivery ?? (target === undefined ? undefined : shiftAt(p.minutes, target));
  const mounted = !!(p.riding || p.errand?.cycling);
  const path = active && !newcomer?.arrived ? navigate(p, active, mounted) : [];
  const pointsList = [p, ...path]
    .map((q) => q.x.toFixed(2) + "," + q.z.toFixed(2))
    .join(" ");
  const guide = path.length
    ? `<g id="storyRoute" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="${pointsList}" stroke="#164341" stroke-width=".88"/>
  <polyline points="${pointsList}" stroke="#ffdf78" stroke-width=".44"/>
  ${path
    .slice(0, -1)
    .map(
      (q) =>
        `<circle cx="${q.x}" cy="${q.z}" r=".48" fill="#ffdf78" stroke="#164341" stroke-width=".19"/>`,
    )
    .join("")}</g>`
    : "";
  const tracking =
    !delivery && target === undefined
      ? ""
      : "<div id=trackedMap>" +
        (delivery?.name ?? shifts[target!].name) +
        " · " +
        (active?.place ?? "Off duty · " + nextWork(p.minutes, target!).label) +
        (newcomer?.arrived
          ? " · Nearby · " + newcomer.action
          : path.length
            ? " · " +
              (mounted ? "Ride" : "Walk") +
              " · " +
              Math.round(lengthOf(p, path)) +
              " m"
            : active
              ? " · No clear route"
              : "") +
        "</div>";
  const workers = shifts
    .map(({ name }, i) => {
      const r = shiftAt(p.minutes, i);
      return r
        ? `<g transform="translate(${r.x} ${r.z})">${target === i ? '<circle id="targetRing" r="1.32" fill="none" stroke="#ffcc55" stroke-width=".42"/>' : ""}<title>${name} · ${r.place}</title><circle r=".87" fill="#492969" stroke="#ffe4a1" stroke-width=".12"/><text text-anchor="middle" y=".45" fill="white" font-size="1.25">${name[0]}</text></g>`
        : "";
    })
    .join("");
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
  const stalls = [-7, 7]
    .map(
      (x) =>
        `<g transform="translate(${x} -3)" fill="${x < 0 ? "#a9442e" : "#246759"}"><rect x="-2" y="-1.1" width="4" height="2.3" rx=".2"/><path stroke="#ffe3ad" stroke-width=".47" d="M-1.5 -1.1v2.3M-.5 -1.1v2.3M.5 -1.1v2.3M1.5 -1.1v2.3"/></g>`,
    )
    .join("");
  const houses = buildings
    .map(
      ([x, z]) =>
        `<g transform="translate(${x} ${z})"><rect x="-3.7" y="-3.28" width="7.4" height="6.56" rx=".6" fill="#b87550"/><path d="M-1 3.25h2" stroke="#ffebbc" stroke-width=".7"/></g>`,
    )
    .join("");
  const route = open
    ? `${delivery ? "" : '<path d="M-10 1H-19.5V-17.7H0" stroke="#814322" stroke-width=".4" stroke-dasharray=".8 .5" fill="none"/>'}${goods.map((g) => `<rect x="${counterX(g) - 1.8}" y="${depotZ - 0.7}" width="3.6" height="1.4" fill="#994934"/>`).join("")}`
    : "";
  const markers = points
    .map(
      ({ x, z }, i) =>
        `<g transform="translate(${x} ${z})"><circle r="1.6" fill="#153a39"/><text text-anchor="middle" y=".72" fill="white" font-size="2.2">${i + 1}</text></g>`,
    )
    .join("");
  return `<small>NORTH ↑　•　Gold arrow shows your view</small>${tracking}
 <svg class="map" viewBox="-27 -23 54 46" role="img" aria-label="Village plan, north up. You are at ${Math.round(p.x)} east and ${Math.round(-p.z)} north.">
 <path d="M-27 1H27M0 -6V23" stroke="#edd59b" stroke-width="3"/>
 <ellipse cx="29" cy="1" rx="8" ry="6" fill="#439998"/>
 ${houses}${stalls}${plot}${route}${ridge}<circle cx="7" cy="-15" r="3.8" fill="#ebb67f"/>${markers}${neighbors}${guide}${workers}
 ${delivery ? `<circle id="targetRing" cx="${delivery.x}" cy="${delivery.z}" r="1.85" stroke="#ffcc55" stroke-width=".48" fill="none"/>` : ""}
 <g transform="translate(${p.x} ${p.z}) rotate(${(p.view.yaw * 180) / Math.PI})"><path d="M0 -1.95L1.15 1.2L0 .65L-1.15 1.2Z" fill="#ffcb42" stroke="#462509" stroke-width=".25"/></g>
 </svg><ol class="legend">${points.map((t) => "<li>" + t.name + "</li>").join("")}</ol>
 <p>${guide ? "Follow the gold line to the next destination. Dots on the line mark turns. " : ""}L marks Laila, the fruit packer. F marks Farid, the book courier. Red dots show available residents. Blue dots show travel, green shows school and purple shows pupils at home. Enter buildings from the south.${plot ? " Gul tends the bed east of Garden house from 07:00 to 17:00." : ""}${ridge ? " Gold marks the Three winds trail. Green circles are completed markers." : ""}${open && !delivery ? " The dashed route skirts the west side of the library and leads to the striped stands." : ""}</p>`;
}
