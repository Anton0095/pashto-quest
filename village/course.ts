import {
  createQuestions,
  createLearning,
  LibraryEngine as E,
  QuestionEngine as Q,
} from "legacy";
import { changingEducation, content, progression, type Card } from "./school";
import type { Save } from "./save";
import type { Place } from "./quest";

export const stations = {
  school: "hameed",
  residential: "home",
  business: "saleha",
  nature: "mina",
  challenge: "muhammad-jan",
} as const satisfies Record<string, Place>;
export type Stop = keyof typeof stations;
export const stops = Object.keys(stations) as Stop[];
export type District = Exclude<Stop, "challenge">;
export type Visit = {
  day: number;
  place: District;
  attemptId: number;
  index: number;
  phase: "study" | "recall";
  answered: number;
};
export type Question = {
  id: string;
  kind: "word" | "construct" | "sentence";
  direction: "ps-en" | "en-ps";
  answerFormat: "select" | "type" | "build";
  choiceOrder?: string[];
  tileSequence?: number[];
  duds?: string[];
  sceneEnglish?: string;
};
const data = content.LIBRARY_DATA;
export function stage(p: Save) {
  for (let d = 1; d <= 14; d++)
    if (!progression.passedChallenge(p.education, d)) return d;
  return 15;
}
function curriculumIds(p: Save, v: Visit): string[] {
  const plan = p.education.library.plans[v.day];
  return [
    ...plan.studyPools[v.place],
    ...(plan.generatedPractice?.[v.place] || []),
  ];
}
export function validCourse(p: Save) {
  const v = p.visit,
    a = p.education.activeChallenge,
    d = stage(p);
  if (a) {
    if (
      !p.quest.invited ||
      v ||
      d !== a.loop ||
      !progression.challengeAccessible(p.education, d) ||
      a.locked ||
      a.attemptId > p.education.library.attemptSequence
    )
      return false;
    return a.questions.every((q: Question) => {
      if (!["ps-en", "en-ps"].includes(q.direction)) return false;
      if (q.answerFormat === "build") return q.kind === "construct";
      if (q.kind !== "word" && q.kind !== "sentence") return false;
      if (q.answerFormat === "type") return q.direction === "ps-en";
      return (
        q.answerFormat === "select" &&
        q.choiceOrder?.some((t) => Q.evaluate(q, content.wordById[q.id], t))
      );
    });
  }
  if (v === undefined) return true;
  if (
    !v ||
    !p.quest.invited ||
    v.day !== d ||
    !Object.hasOwn(stations, v.place) ||
    !progression.placeAccessible(p.education, d, v.place) ||
    p.education.complete[d + "-" + v.place]
  )
    return false;
  const plan = p.education.library.plans[d];
  if (
    !plan?.studyPools?.[v.place] ||
    !Number.isSafeInteger(v.attemptId) ||
    v.attemptId < 1 ||
    v.attemptId > p.education.library.attemptSequence ||
    !Number.isInteger(v.answered) ||
    v.answered < 0
  )
    return false;
  const ids = curriculumIds(p, v);
  if (
    !Number.isInteger(v.index) ||
    v.index < 0 ||
    v.index >= ids.length ||
    !["study", "recall"].includes(v.phase)
  )
    return false;
  if (
    v.phase === "recall" &&
    (!plan.generatedPractice?.[v.place] || v.answered < v.index)
  )
    return false;
  return ids.every(
    (id, j) =>
      content.wordById[id] &&
      E.cardAllowed(data, id, d) &&
      (j >= (v.phase === "study" ? v.index : ids.length) ||
        !id.startsWith("library-form:") ||
        E.formallyTaught(p.education, id.slice(13))),
  );
}
export function course(p: Save) {
  const progress = p.education;
  const state: { progress: any; day: number; session: any } = {
    progress,
    day: 1,
    session: null,
  };
  const learning = createLearning({ state, content, progression }),
    questions = createQuestions({ state, content, progression });
  const current = (): Stop | undefined =>
    progress.activeChallenge ? "challenge" : p.visit?.place;
  const done = (place: Stop) => !!progress.complete[stage(p) + "-" + place];
  function available(place: Stop) {
    const day = stage(p);
    if (
      (p.errand?.order.length && !p.errand.paused) ||
      !p.quest.invited ||
      day > 14 ||
      current() ||
      done(place)
    )
      return false;
    return place === "challenge"
      ? progression.challengeAccessible(progress, day)
      : progression.placeAccessible(progress, day, place);
  }
  function session(v: Visit) {
    state.day = v.day;
    const s = (state.session = {
      id: v.day + "-" + v.place,
      loop: v.day,
      loc: v.place,
      mode: "standard",
      attemptId: v.attemptId,
      answered: v.answered,
      queue: [] as any[],
      required: [] as string[],
      firstAsked: new Set(),
      passed: new Set(),
      firstCorrect: 0,
      earned: 0,
      locked: false,
    });
    return s;
  }
  function retire() {
    E.compactHistory(
      progress,
      [progress.activeChallenge, p.visit].filter(Boolean),
    );
  }
  function start(place: Stop) {
    changingEducation(progress);
    if (!available(place)) throw Error("Visit is not available");
    const day = stage(p);
    state.day = day;
    state.session = null;
    if (place === "challenge") {
      progress.typingPreferences = { en: p.options.type, ps: false };
      const items: Question[] = questions.selectChallenge(day);
      if (items.length !== progression.getChallengeSpec(day).questionCount)
        throw Error("Incomplete challenge");
      progress.activeChallenge = {
        id: "challenge-" + day,
        mode: "challenge",
        loop: day,
        loc: null,
        index: 0,
        answered: 0,
        correctCount: 0,
        earned: 0,
        locked: false,
        built: [],
        questions: items,
        tileSequence: items[0].tileSequence,
        materialUnlockedAtStart: true,
        attemptId: ++progress.library.attemptSequence,
      };
    } else {
      if (place === "school")
        E.unlock(progress, day, "acknowledged-school-concept");
      p.visit = {
        day,
        place,
        phase: "study",
        index: 0,
        answered: 0,
        attemptId: ++progress.library.attemptSequence,
      };
      session(p.visit);
      const ids = learning.libraryLessonPool(day, place);
      if (!ids.length) throw Error("Empty workshop");
    }
    retire();
  }
  function visitCard() {
    const v = p.visit!;
    return content.wordById[curriculumIds(p, v)[v.index]] as Card;
  }
  function study() {
    changingEducation(progress);
    const v = p.visit;
    if (v?.phase !== "study") throw Error("No card to study");
    session(v);
    const c = visitCard();
    learning.surface(c.id, "study");
    if (!c.id.startsWith("generated:"))
      learning.libraryExpose(c.id, "lesson-preview");
    return c;
  }
  function acknowledge() {
    const c = study(),
      v = p.visit!;
    if (!c.id.startsWith("generated:")) learning.acknowledgeForm(c.id);
    const plan = progress.library.plans[v.day];
    v.index++;
    if (v.index === plan.studyPools[v.place].length) {
      state.session.required = [...plan.studyPools[v.place]];
      learning.prepareSentences(state.session);
    }
    if (v.index === curriculumIds(p, v).length) {
      v.index = 0;
      v.phase = "recall";
    }
  }
  function question(): Question {
    const a = progress.activeChallenge;
    if (a) {
      state.session = a;
      state.day = a.loop;
      return a.questions[a.index];
    }
    if (p.visit?.phase !== "recall") throw Error("Study before recall");
    const v = p.visit;
    session(v);
    const c = visitCard();
    if (c.id.startsWith("generated:")) {
      const q = questions.constructionQuestion(c);
      q.answerFormat = "build";
      q.tileSequence = Q.shuffle(
        questions.buildTiles(c, q).map((t: any) => t.index),
        Q.randomFor(v.attemptId + v.index),
      );
      return q;
    }
    return {
      id: c.id,
      kind: "word",
      direction: "ps-en",
      answerFormat: p.options.type ? "type" : "select",
      choiceOrder: questions.distractors(c),
    };
  }
  function tiles(q: Question): { word: string; index: number }[] {
    const all = Q.buildTiles(content.wordById[q.id], q, stage(p));
    return q.tileSequence!.map((index) => all[index]);
  }
  function submit(value: string) {
    changingEducation(progress);
    const q = question(),
      a = progress.activeChallenge,
      v = p.visit;
    learning.surface(q.id, "practice");
    let result, finish: string | undefined;
    if (a) {
      result = learning.submitChallenge(value);
      a.index++;
      if (a.index === a.questions.length) {
        const score = a.correctCount,
          day = a.loop;
        delete progress.activeChallenge;
        const pass = progression.completeChallengeOnce(progress, day, score);
        finish =
          score +
          " / " +
          a.questions.length +
          " correct. " +
          (pass.passed
            ? day === 14
              ? "You completed all fourteen stages."
              : "Stage " + (day + 1) + " is open at school."
            : "Review the labels and try again. You need " +
              progression.getChallengeSpec(day).passCount +
              " correct.");
        retire();
      } else {
        a.built = [];
        a.tileSequence = a.questions[a.index].tileSequence;
        a.locked = false;
        delete a.submittedAnswer;
      }
    } else if (v) {
      state.session.queue = [{ id: q.id, retries: 0, kind: q.kind }];
      result = learning.submitLesson(value);
      v.answered++;
      if (result.correct && ++v.index === curriculumIds(p, v).length) {
        const bonus = progression.completeLessonOnce(
          progress,
          state.session.id,
          "standard",
          true,
          v.index,
        );
        finish =
          "Workshop complete. +" +
          bonus +
          " XP. Check your journal for the next stop.";
        delete p.visit;
        retire();
      }
    } else throw Error("No active visit");
    return {
      correct: Boolean(result.correct),
      gain: Number(result.gain),
      finish,
    };
  }
  function position() {
    const a = progress.activeChallenge,
      v = p.visit;
    return a
      ? [a.index + 1, a.questions.length]
      : v
        ? [v.index + 1, curriculumIds(p, v).length]
        : [0, 0];
  }
  return {
    current,
    available,
    done,
    start,
    study,
    acknowledge,
    question,
    submit,
    position,
    tiles,
    card: (id: string): Card => content.wordById[id],
    goal: () => content.dayById[stage(p)],
    spec: () => progression.getChallengeSpec(stage(p)),
    retryWithoutTyping() {
      changingEducation(progress);
      progress.typingPreferences = { en: false, ps: false };
      state.session = progress.activeChallenge;
      state.day = stage(p);
      questions.adaptTyping();
    },
  };
}
