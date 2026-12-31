import { gardener } from "./garden";
import { calendar, shifts, shiftAt } from "./calendar";
import { residentAt, pupils } from "./rounds";
import type { Save } from "./save";

const events = [
  [330, "Pupils prepare for school"],
  [375, "Zamir leaves for work"],
  [390, "Morning reading"],
  [420, "Market opens"],
  [441, "First pupil reaches the centre aisle"],
  [480, "Courtyard game opens"],
  [470, "Farid collects books at the library"],
  [720, "Lunch with Laila and Farid · West stall"],
  [792, "Laila packs fruit at the east stall"],
  [960, "Pupils return to school"],
  [1020, "School art club"],
  [1080, "Pupils head home"],
  [1140, "Market closes · Evening post"],
] as const;
export function timetable(
  p: Save,
  panel: (title: string, body: string) => void,
) {
  const now = p.minutes % 1440;
  const north = !!p.education.challenges[1]?.passed && p.quest.invited;
  const gul = gardener(now);
  const zamir = residentAt("zamir", now, north);
  const status =
    zamir?.phase === "active"
      ? north
        ? "Checking the north stands"
        : "Checking the green stall"
      : zamir?.phase === "arriving"
        ? "On the way to market"
        : zamir?.phase === "leaving"
          ? "Walking back"
          : "Off duty";
  const group = pupils.map((id) => residentAt(id, now, north));
  const inTransit = group.filter(
    (r) => r?.walking && r.phase !== "active",
  ).length;
  const school = group.some((r) => r?.phase === "active")
    ? "Playing in the courtyard"
    : inTransit
      ? inTransit +
        " walking " +
        (now >= 1080
          ? "home"
          : now < 390
            ? "to school"
            : now < 480
              ? "to the courtyard"
              : "back to school")
      : group.some((r) => r?.phase === "school")
        ? now < 480
          ? "Morning reading at school"
          : now < 1020
            ? "Setting up the art club"
            : "Art club at school"
        : group.some((r) => r?.phase === "home")
          ? "At Garden and Lakeside houses"
          : "No game in progress";
  panel(
    "Village timetable",
    "<small>" +
      calendar(p.minutes).label +
      "</small><p>Zamir · " +
      status +
      "<br>Pupils · " +
      school +
      (p.quest.invited
        ? "<br>Gul · " +
          (gul?.working
            ? "At the flower bed"
            : gul
              ? "Walking " + (now < 420 ? "to the nursery" : "home")
              : "Off duty")
        : "") +
      shifts
        .map(
          ({ name, job }, i) =>
            "<br>" +
            name +
            " · " +
            job +
            " · " +
            (shiftAt(now, i)?.place ?? "Home"),
        )
        .join("") +
      "</p><p>Choose an event to wait here until its next start. Blue dots on the map show residents walking to or from their activities. Green dots show pupils at school.</p>" +
      events
        .map(
          ([when, name]) =>
            '<button class="event" id="event' +
            when +
            '"><b>' +
            calendar(when).time +
            "</b><span>" +
            name +
            "</span><small>" +
            (when <= now ? "Tomorrow" : "Today") +
            "</small></button>",
        )
        .join(""),
  );
  events.forEach(([when]) => {
    document.getElementById("event" + when)!.onclick = () => {
      p.minutes =
        Math.floor(p.minutes / 1440) * 1440 + when + (when <= now ? 1440 : 0);
      document.querySelector("dialog")!.close();
    };
  });
}
