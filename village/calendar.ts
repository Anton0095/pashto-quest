export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
function wetAt(minutes: number) {
  return (Math.floor(minutes / 240) + Math.floor(minutes / 1440)) % 3 === 0;
}

// Use game time so loading a save or waiting until a shift gives the same sky.
// Clouds gather before a shower. Drops start and finish within its scheduled slot.
function ease(t: number) {
  return t * t * (3 - 2 * t);
}
export function atmosphere(minutes: number) {
  const wet = wetAt(minutes);
  const offset = minutes % 240;
  const distance = Math.min(offset, 240 - offset);
  if (distance < 6) {
    const boundary = minutes - offset + (offset < 6 ? 0 : 240);
    const other = offset < 6 ? boundary - 1 : boundary;
    if (other >= 0 && wetAt(other) !== wet) {
      return {
        clouds: ease(0.5 + (wet ? distance : -distance) / 12),
        drops: wet ? ease(distance / 6) : 0,
      };
    }
  }
  return { clouds: Number(wet), drops: Number(wet) };
}

export function calendar(minutes: number) {
  const day = Math.floor(minutes / 1440),
    hour = Math.floor(minutes / 60) % 24;
  const season = Math.floor(day / 3) % 4;
  const wet = wetAt(minutes);
  const weather = wet ? (season === 3 ? "Snow" : "Rain") : "Clear";
  const phase = ((minutes % 1440) / 720) * Math.PI - Math.PI / 2;
  const light = Math.max(0, Math.min(1, Math.sin(phase) * 2 + 0.18));
  const time =
    String(hour).padStart(2, "0") +
    ":" +
    String(Math.floor(minutes % 60)).padStart(2, "0");
  return {
    day,
    hour,
    time,
    season,
    weather,
    phase,
    light,
    label: seasons[season] + "　" + time + "　" + weather,
  };
}

// Each row gives arrival time, departure time, location and facing at rest.
// Both shifts follow the same clock as the journal, even after a long wait.
type Stop = [number, number, number, number, number, string, string];
export const shifts = [
  {
    name: "Laila",
    job: "Fruit packer",
    stops: [
      [
        405,
        405,
        8,
        12.6,
        0,
        "Garden house",
        "I’m off to collect the first apples.",
      ],
      [415, 415, 1.9, 12.6, 0, "South road", "I’m headed to the red awning."],
      [430, 430, 1.9, 2.8, 0, "Main street", "I’ll start at the west stall."],
      [445, 445, -8.6, 2.8, 0, "West lane", "The red awning is just ahead."],
      [
        450,
        705,
        -8.6,
        -0.9,
        0.32,
        "West stall",
        "I turn each apple in my hand. A soft spot can hide underneath.",
      ],
      [
        720,
        765,
        -5.3,
        3.15,
        Math.PI / 2,
        "Lunch by the west stall",
        "Farid brings a story from school. I bring an apple for each of us.",
      ],
      [
        785,
        785,
        8.55,
        3.15,
        0,
        "East lane",
        "I’m taking a tray to the green awning.",
      ],
      [
        792,
        1045,
        8.55,
        -0.72,
        -0.45,
        "East stall",
        "The ripe ones go on top so Deena can sell them first.",
      ],
      [
        1052,
        1052,
        8.55,
        3,
        0,
        "East lane",
        "Time to put the empty trays away.",
      ],
      [
        1060,
        1060,
        12.6,
        3,
        0,
        "Garden lane",
        "I’m heading back to Garden house.",
      ],
      [1075, 1075, 12.6, 12.6, 0, "South road", "I’m nearly home."],
      [1082, 1082, 8, 12.6, 0, "Garden house", "See you tomorrow."],
    ] as Stop[],
  },
  {
    name: "Farid",
    job: "Book courier",
    stops: [
      [
        420,
        420,
        14,
        -1.3,
        0,
        "Lakeside house",
        "I collect the school books from the library.",
      ],
      [427, 427, 14, 1.55, 0, "East lane", "I’m going west to the library."],
      [465, 465, -12, 1.55, 0, "West lane", "The library is just ahead."],
      [
        470,
        555,
        -12,
        -1.4,
        0,
        "Library",
        "I check the covers before I take these to the school. The reading desk is inside, on the left.",
      ],
      [
        560,
        560,
        -12,
        1.55,
        0,
        "West lane",
        "I have a stack of books for the school.",
      ],
      [
        575,
        575,
        -2,
        1.55,
        0,
        "Central lane",
        "The school is just north of here.",
      ],
      [
        581,
        710,
        -2,
        -2.25,
        0,
        "School",
        "The pupils read together in the morning. I collect the books they’ve finished.",
      ],
      [
        720,
        765,
        -3.85,
        3.15,
        -Math.PI / 2,
        "Lunch by the west stall",
        "Laila saved me an apple. I promised to tell her the ending of yesterday’s story.",
      ],
      [
        767,
        767,
        -3.85,
        1.8,
        0,
        "West lane",
        "I’m returning the school books to the library.",
      ],
      [
        778,
        778,
        -12,
        1.8,
        0,
        "West lane",
        "I’ll sort the returns before closing.",
      ],
      [
        783,
        1005,
        -12,
        -1.4,
        0,
        "Library",
        "I put the returned books back in order. There’s a matching game at the desk inside.",
      ],
      [
        1010,
        1010,
        -12,
        1.55,
        0,
        "West lane",
        "The last book is back on the shelf.",
      ],
      [
        1050,
        1050,
        14,
        1.55,
        0,
        "East lane",
        "I’m going home to Lakeside house.",
      ],
      [1055, 1055, 14, -1.3, 0, "Lakeside house", "See you tomorrow."],
    ] as Stop[],
  },
];
export function shiftAt(minutes: number, index: number) {
  const t = minutes % 1440,
    { stops, name, job } = shifts[index];
  if (t < stops[0][0] || t >= stops[stops.length - 1][0]) return;
  const i = stops.findIndex((s) => s[0] > t) - 1;
  const [, end, x, z, yaw, place, line] = stops[i];
  const [arrival, , a, b, , , nextLine] = stops[i + 1];
  const walking = t >= end;
  const f = walking ? (t - end) / (arrival - end) : 0;
  const lunch = !walking && end === 765;
  const destination =
    stops.slice(i + 1).find((s) => s[1] > s[0])?.[5] ??
    stops[stops.length - 1][5];
  return {
    name,
    job,
    x: x + (a - x) * f,
    z: z + (b - z) * f,
    yaw: walking ? Math.atan2(a - x, b - z) : yaw,
    walking,
    lunch,
    place: walking ? "Walking to " + destination : place,
    line:
      walking && end !== stops[i][0]
        ? stops[i + 1][1] === arrival
          ? nextLine
          : "I’m on my way to " + destination + "."
        : line,
  };
}
