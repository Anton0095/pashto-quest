import { locations, target, type Place } from "./quest";
import type { Save } from "./save";

const approach: Record<Place, string> = {
  hameed: "Turquoise school door",
  shelf: "Inside the school",
  bilal: "Red awning",
  saleha: "Green awning",
  home: "South door of your home",
  "muhammad-jan": "Outside the west library",
  mina: "Beside the lake",
};
const actions: Record<Place, string> = {
  hameed: "Study the two labels",
  shelf: "Read the parcel note",
  bilal: "Hand over the new book",
  saleha: "Buy a lamp for 8 coins",
  home: "Choose a side for your lamp",
  "muhammad-jan": "Learn the welcome sign",
  mina: "Invite Medina",
};

// Route to walkable positions, clear of the school desk and market counter.
// The interaction check stays authoritative even if we approach from the side.
export function newcomerStop(
  p: Save,
  key: Place,
  task: string,
  action?: string,
  lessonStage = 1,
) {
  const indoor = key === "shelf" || key === "home";
  const door = key === "home" ? { x: -7, z: 12.8 } : { x: 0, z: -2.2 };
  const parking = indoor && p.riding;
  const spot = parking
    ? door
    : key === "shelf"
      ? { x: 0, z: -5.6 }
      : key === "saleha"
        ? { x: 7, z: 0 }
        : locations[key];
  const closed =
    (!p.quest.invited || !!action) &&
    key === "saleha" &&
    (p.minutes % 1440 < 420 || p.minutes % 1440 >= 1140);
  const arrived = parking
    ? Math.hypot(p.x - door.x, p.z - door.z) < 1
    : target(p) === key;
  let prompt = action ?? actions[key];
  if (parking) prompt = "Dismount at the door";
  else if (closed) prompt = "Timetable · Wait for 07:00";
  else if (!action && p.quest.invited) {
    if (p.education.activeChallenge) prompt = "Resume the challenge";
    else if (p.visit) prompt = "Resume the lesson";
    else
      prompt =
        key === "muhammad-jan"
          ? "Start the library challenge"
          : "Open the Stage " + lessonStage + " lesson";
  }
  return {
    x: spot.x,
    z: spot.z,
    name: locations[key].name,
    task,
    arrived,
    place: closed ? "Closed · Opens at 07:00" : approach[key],
    action: prompt,
  };
}
export type NewcomerStop = ReturnType<typeof newcomerStop>;
