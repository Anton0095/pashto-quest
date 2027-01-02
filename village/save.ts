import { validStory, type Story } from "./story";
import { clearBed, validGarden, type Garden } from "./garden";
import { clearPosts, validTrail, type Crest } from "./trail";
import { validNotes, type Sighting } from "./field";
import { validPost, type Post } from "./post";
import { validMural, type Sky } from "./mural";
import { validFriends, type Pupil } from "./friendship";
import { validPlacards, type Placards } from "./placards";
import { validCircle, type Circle } from "./circle";
import { validErrand, type Errand } from "./orders";
import { checkpointCache, packPrevious, unpackPrevious } from "./checkpoint";
import { validCourse, type Visit } from "./course";
import { initialQuest, quest } from "./quest";
import { educationRevision, school, freshEducation, validEducation } from "./school";
import { defaults, deviceDefaults } from "./controls";
import type { Ground } from "./physics";
export const key = "pashto-quest:3d:prototype-1";
export const initial = () => ({
  version: 1,
  minutes: 540,
  riding: false,
  quest: initialQuest(),
  avatar: { created: false, coat: 0, skin: 1, hair: 0, hat: true },
  education: freshEducation(),
  x: 0,
  z: 5,
  view: {
    map: { ...defaults },
    devices: { ...deviceDefaults },
    sensitivity: 1,
    yaw: 0,
    pitch: 0.15,
    first: false,
  },
  options: {
    script: true,
    roman: true,
    english: true,
    type: false,
    low: false,
    size: 17,
    voice: 0.8,
    environment: 0.45,
    ui: 0.5,
  },
});
export type Save = ReturnType<typeof initial> & {
  story?: Story;
  trackStory?: true;
  garden?: Garden;
  steady?: boolean;
  trail?: Crest[];
  notes?: Sighting[];
  post?: Post;
  mural?: Sky;
  friends?: Pupil[];
  kite?: "paper" | "star";
  placards?: Placards;
  decor?: {
    picture: "left" | "right" | "stored";
    rug: "clay" | "indigo" | "pine";
  };
  circle?: Circle;
  classFrame?: "gold" | "teal";
  lakePage?: "sketch" | "bound";
  errand?: Errand;
  visit?: Visit;
};
function sameShape(a: any, b: any): boolean {
  if (typeof b === "number") return Number.isFinite(a);
  if (typeof b !== "object") return typeof a === typeof b;
  return (
    !!a &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(b).every((k) => Object.hasOwn(a, k) && sameShape(a[k], b[k]))
  );
}
export function store(ground: Ground) {
  const backup = checkpointCache();
  // A large lesson record rarely changes on a walk. Prepare it once between
  // writes. Keep each slot self-contained so recovery never needs another key.
  const lessons = checkpointCache();
  let validated: string | undefined;
  let revision: symbol | undefined;
  let compact: string | undefined;
  let tightStorage = false;
  function remember(raw: string, education: string, packed?: string) {
    if (validated !== education)
      lessons.schedule(!packed && education.length >= 524288 ? education : "");
    validated = education;
    compact = packed;
    backup.schedule(packed ? "" : raw);
  }
  function validate(s: Save) {
    return check(s, false);
  }
  function check(s: Save, sameEducation: boolean) {
    const template = initial();
    if (
      s.version !== 1 ||
      s.minutes < 0 ||
      s.minutes > 52560000 ||
      !sameShape(
        {
          ...s,
          trackStory: "",
          story: "",
          garden: "",
          steady: "",
          trail: "",
          notes: "",
          post: "",
          mural: "",
          friends: "",
          kite: "",
          placards: "",
          decor: "",
          circle: "",
          lakePage: "",
          classFrame: "",
          education: "",
          errand: "",
          visit: "",
        },
        {
          ...template,
          trackStory: "",
          story: "",
          garden: "",
          steady: "",
          trail: "",
          notes: "",
          post: "",
          mural: "",
          friends: "",
          kite: "",
          placards: "",
          decor: "",
          circle: "",
          lakePage: "",
          classFrame: "",
          education: "",
          errand: "",
          visit: "",
        },
      ) ||
      (!sameEducation && !validEducation(s.education)) ||
      (s.kite !== undefined &&
        (!s.quest.invited || !["paper", "star"].includes(s.kite))) ||
      !validFriends(s) ||
      !validMural(s) ||
      (s.steady !== undefined && typeof s.steady !== "boolean") ||
      !validStory(s) ||
      !validGarden(s) ||
      !validTrail(s) ||
      !validNotes(s) ||
      !validPost(s) ||
      !validCourse(s) ||
      !validErrand(s) ||
      !validCircle(s) ||
      !validPlacards(s) ||
      !ground.free(s.x, s.z) ||
      ((s.riding || s.errand?.cycling) && !ground.outdoors(s.x, s.z))
    )
      throw Error("Invalid village or education record");
    const a = s.avatar;
    if (
      ![a.coat, a.skin, a.hair].every(
        (n) => Number.isInteger(n) && n >= 0 && n <= 2,
      ) ||
      (a.coat === 2 && !s.quest.delivered) ||
      !quest(s.quest, school(s.education)).valid()
    )
      throw Error("Inconsistent quest");
    const { options: o, view: v } = s;
    const keys = Object.values(v.map);
    if (
      !Object.values(v.devices).every((action) =>
        Object.hasOwn(defaults, action),
      ) ||
      !keys.every((k) =>
        /^(Key[A-Z]|Digit\d|Space|ShiftLeft|ShiftRight|Arrow(Left|Up|Down|Right))$/.test(
          k,
        ),
      ) ||
      new Set(keys).size !== keys.length ||
      v.sensitivity < 0.2 ||
      v.sensitivity > 3 ||
      o.size < 15 ||
      o.size > 26 ||
      [o.ui, o.environment].some((n) => n < 0 || n > 1) ||
      o.voice < 0 ||
      o.voice > 1 ||
      (!o.script && !o.roman)
    )
      throw Error("Invalid preferences");
    return s;
  }
  let previous = localStorage.getItem(key);
  let verified = false;
  function read(raw: string) {
    const value: Save = JSON.parse(raw);
    const packed =
      typeof value.education === "string" ? value.education : undefined;
    if (packed) {
      const text = unpackPrevious(packed);
      if (text === value.education) throw Error("Invalid learning record");
      value.education = JSON.parse(text);
    }
    clearPosts(value);
    clearBed(value);
    return { value: validate(value), packed };
  }
  function decode(raw: string) {
    return read(raw).value;
  }
  function load() {
    const { value, packed } =
      previous === null
        ? { value: initial(), packed: undefined }
        : read(previous);
    if (previous !== null)
      remember(previous, JSON.stringify(value.education), packed);
    verified = true;
    revision = educationRevision(value.education);
    return value;
  }
  function changed() {
    return localStorage.getItem(key) !== previous;
  }
  function save(s: Save) {
    // Explicit saves always inspect current data, including imports.
    commit(s, false);
  }
  function saveTravel(s: Save) {
    commit(s, true);
  }
  function commit(s: Save, travel: boolean) {
    const last = revision;
    revision = undefined; // Failed writes must never authorize reuse.
    const current = educationRevision(s.education);
    const education =
      travel && last === current && validated !== undefined
        ? validated
        : JSON.stringify(s.education);
    // The village and its relationships to the course can still change.
    check(s, education !== undefined && education === validated);
    let packed =
      education === validated
        ? (compact ?? lessons.ready(education))
        : undefined;
    const village = JSON.stringify({ ...s, education: undefined }).slice(1);
    // Changed coursework normally writes immediately while background
    // compression prepares the next save. Under pressure, pack it now.
    function smallerRecord() {
      const candidate = packPrevious(education);
      return candidate.length + 2 < education.length ? candidate : undefined;
    }
    // Restoration after a failed load immediately reloads the page. No
    // background task gets a chance to compact that first replacement.
    if ((tightStorage || (!verified && previous !== null)) && !packed)
      packed = smallerRecord();
    const assemble = () =>
      '{"education":' +
      (packed ? JSON.stringify(packed) : education) +
      "," +
      village;
    let raw = assemble();
    if (changed()) throw Error("Another copy changed this save");
    if (previous === raw) {
      revision = current;
      return;
    }
    if (previous !== null && verified)
      localStorage.setItem(
        key + ":previous",
        compact ? previous : backup.get(previous),
      );
    try {
      localStorage.setItem(key, raw);
    } catch (error) {
      if (
        !(error instanceof DOMException) ||
        error.name !== "QuotaExceededError" ||
        packed || tightStorage
      ) throw error;
      packed = smallerRecord();
      if (!packed) throw error;
      raw = assemble();
      if (changed()) throw Error("Another copy changed this save");
      localStorage.setItem(key, raw);
      tightStorage = true;
    }
    previous = raw;
    remember(raw, education, packed);
    revision = current;
    verified = true;
  }
  function reset(current: Save) {
    const fresh: Save = initial();
    if (current.steady) fresh.steady = true;
    fresh.options = { ...current.options };
    const { map, devices, sensitivity, first } = current.view;
    Object.assign(fresh.view, { map, devices, sensitivity, first });
    save(fresh);
  }
  return { load, save, saveTravel, validate, decode, reset, changed };
}
