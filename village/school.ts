import {
  LIBRARY_DATA as data,
  NARRATIVE_DATA,
  LibraryEngine as E,
  createContent,
  createProgression,
  createLearning,
  createSaveValidator,
  QuestionEngine,
} from "legacy";
export const content = createContent(data, NARRATIVE_DATA),
  progression = createProgression(content, E);
export const validEducation = createSaveValidator({ content, progression });
export const freshEducation = () => progression.fresh();
export type Card = {
  recallContext?: string;
  id: string;
  ps: string;
  en: string;
  roman: string;
};
export const welcome = "phrase-d1-home-welcome";
export const book = "library-form:lemma:n-book:form:0",
  fresh = "library-form:lemma:a-new:form:0";
export function school(progress: ReturnType<typeof freshEducation>) {
  const state = {
    progress,
    day: 1,
    session: { id: "1-school", mode: "standard", loc: "school", loop: 1 },
  };
  const learning = createLearning({ state, content, progression });
  const stat = (id: string) => E.cardStat(progress, data, id);
  const card = (id: string): Card => content.wordById[id];
  const pool = (): string[] => learning.libraryLessonPool(1, "school");
  function begin() {
    progression.completeOnboarding(progress);
    E.unlock(progress, 1, "acknowledged-school-concept");
    if (![book, fresh].every((id) => pool().includes(id)))
      throw Error("School plan changed");
  }
  function preview(id: string) {
    if (!progress.library.grammar["grammar-day-1"] || !pool().includes(id))
      throw Error("Unavailable");
    learning.libraryExpose(id, "lesson-preview");
    return card(id);
  }
  let welcomeStudied = false;
  function answer(id: string, value: string) {
    if (
      (id === welcome
        ? !welcomeStudied
        : !E.formallyTaught(progress, id.slice("library-form:".length))) ||
      !pool().includes(id)
    )
      throw Error("Study this form first");
    Object.assign(state.session, {
      attemptId: ++progress.library.attemptSequence,
      queue: [{ id, retries: 0, kind: "word" }],
      firstAsked: new Set(),
      passed: new Set(),
      firstCorrect: 0,
      answered: 0,
      earned: 0,
      locked: false,
    });
    return learning.submitLesson(value) as { correct: boolean; gain: number };
  }
  function due() {
    return [book, fresh].find(
      (id) => stat(id).totalAttempts && stat(id).srsDueAt <= Date.now(),
    );
  }
  return {
    begin,
    preview,
    stat,
    card,
    answer,
    due,
    concept: content.dayById[1].grammar[0] as string,
    ack(id: string) {
      preview(id);
      learning.acknowledgeForm(id);
      if (id === welcome) welcomeStudied = true;
    },
    choices(id: string) {
      return QuestionEngine.shuffle([
        card(id).en,
        ...(id === book ? ["door", "house"] : ["old", "small"]),
      ]) as string[];
    },
    matches(c: Card, value: string): boolean {
      return QuestionEngine.evaluate(
        { kind: "word", direction: "ps-en" },
        c,
        value,
      );
    },
    sentence(): Card | undefined {
      return learning
        .availableSentences(1)
        .find(
          (c: Card) =>
            c.id ===
            "generated:description:lemma:n-book:form:0|lemma:a-new:form:0",
        );
    },
  };
}

// Read-only lookups never call expose, unlock or practise.
export const entries: Card[] = data.entries
  .filter((e: any) => e.reviewStatus === "user_approved")
  .map((e: any) => ({
    id: e.lemmaId,
    ps: e.displayLemmaPs,
    en: e.englishSenses.join(" · "),
    roman: e.romanisation,
  }));
export const grammar: {
  day: number;
  explanation: string;
  workedExample: { scenario: string; analysis: string };
}[] = data.grammarReference.concepts;
export const status = (progress: unknown) =>
  progression.characterStatus(progress);
