/* Runtime registry and world lookups from the single curriculum and lexical identities. */
function createContent(LIBRARY_DATA, NARRATIVE_DATA) {
  const curriculum = LIBRARY_DATA.curriculum;
  const { zones, days } = curriculum;
  const dayById = Object.fromEntries(days.map((day) => [day.day, day]));
  const zoneKeys = Object.keys(zones);
  const wordById = {};
  LIBRARY_DATA.cardDays = {};
  const libraryEntries = Object.fromEntries(
    LIBRARY_DATA.entries.map((e) => [e.lemmaId, e]),
  );
  const villagePeople = {
    residential: {
      role: "Village elder",
      name: "Muhammad Jan",
      face: "👴",
      description: "An older village leader, patient and wise.",
    },
    business: {
      role: "Grocer",
      name: "Edris",
      face: "🧑‍🌾",
      description: "The grocer who loves a good chat.",
    },
    nature: {
      role: "Fellow student",
      name: "Deena",
      face: "👩‍🎓",
      description: "A fellow student from your school.",
    },
    school: {
      role: "Pashto teacher",
      name: "Ms Hameed",
      face: "👩‍🏫",
      description: "Your Pashto teacher at the village school.",
    },
  };
  const peopleByName = Object.fromEntries(
    [
      ...Object.values(villagePeople),
      {
        name: "Medina",
        face: "👧",
        role: "Deena’s sister",
      },
    ].map((p) => [p.name, p]),
  );
  const peopleAt = Object.fromEntries(
    days.map((day) => [
      day.day,
      Object.fromEntries(
        day.lessons.map((lesson) => [lesson.location, lesson.participants]),
      ),
    ]),
  );
  function teacherFor(day, location, mode) {
    if (mode === "tutorial") return villagePeople.residential;
    const goal = dayById[day];
    const name =
      mode === "challenge"
        ? goal?.assessment.teacher
        : goal?.lessons.find((lesson) => lesson.location === location)?.teacher;
    return peopleByName[name] || villagePeople.school;
  }
  for (const phrase of LIBRARY_DATA.phrases) {
    wordById[phrase.id] ||= {
      id: phrase.id,
      loop: phrase.day || 0,
      type: "greeting",
      ps: phrase.pashto,
      roman: phrase.romanisation,
      en: phrase.english,
      place: phrase.location || "library",
      phrasePromptId: phrase.id === "phrase-day-7-opening" ? "phrase-day-5-opening" : null,
      note: phrase.userVerified ? "User-approved fixed expression; no independent native certification." : "Provisional fixed expression; native review pending.",
    };
    LIBRARY_DATA.cardTypes[phrase.id] = "greeting";
  }
  for (const entry of LIBRARY_DATA.entries) {
    const form = entry.forms[0],
      id = "library-card:" + entry.lemmaId;
    wordById[id] = {
      id,
      loop: entry.introduction.day,
      place: entry.primaryDistrict,
      type: entry.partOfSpeech,
      audioContentId: form.audioContentId,
      ps: form.pashto,
      roman: form.romanisation || "Romanisation pending native review",
      en: entry.englishSenses[0],
      recallContext: form.recallContext,
      acceptedEnglishAnswers: [...new Set([...(form.acceptedEnglishAnswers || []), form.englishGloss])],
      note: entry.userVerified ? "Base content user-approved; grammar/forms remain provisional; no independent native certification." : "Provisional vocabulary; native review pending.",
    };
    LIBRARY_DATA.cardDays[id] = entry.introduction.day;
    LIBRARY_DATA.cardTypes[id] = entry.partOfSpeech;
    LIBRARY_DATA.sourceMappings[id] = [
      { lemmaId: entry.lemmaId, formId: form.formId },
    ];
  }
  for (const entry of LIBRARY_DATA.entries)
    for (const form of entry.forms) {
      const id = "library-form:" + form.formId;
      wordById[id] = {
        id,
        loop: form.firstAllowedDay,
        place: entry.primaryDistrict,
        type: entry.partOfSpeech,
        audioContentId: form.audioContentId,
        ps: form.pashto,
        roman: form.romanisation || "Romanisation pending native review",
        en: form.englishGloss,
        recallContext: form.recallContext,
        // Share the reviewed primary base sense only with this exact base form.
        // Do not copy aggregate plural/other-form senses onto inflections.
        acceptedEnglishAnswers: [...new Set([...(form.acceptedEnglishAnswers || []),
          ...(form === entry.forms[0] && form.pashto === entry.displayLemmaPs ? [entry.englishSenses[0]] : [])])],
        note: "Attested form · native review pending.",
      };
      LIBRARY_DATA.cardDays[id] = form.firstAllowedDay;
      LIBRARY_DATA.cardTypes[id] = entry.partOfSpeech;
      LIBRARY_DATA.sourceMappings[id] = [
        { lemmaId: entry.lemmaId, formId: form.formId },
      ];
    }
  // Only the two citation cards of each identity share these editorial cues.
  // Inflected forms and generated sentences retain their own grading scope.
  const cues = {
    "lemma:n-door": "You enter your bedroom through it.",
    "lemma:n-table": "The family gathers around it for dinner.",
    "lemma:v-open": "You turn a handle to enter a room.",
    "lemma:v-swim": "You use your arms and legs to move through water.",
    "lemma:vocab7-river-watch": "You follow a match from the sidelines.",
    "lemma:w2-d8-vocab-2": "You point out something in the distance.",
    "lemma:pronoun:third-person": "You refer to a person you have already mentioned.",
    "noun:gate": "You enter a fenced courtyard through it.",
    "noun:desk": "A pupil sits here to write in class.",
    "noun:curtain": "You draw it across a window.",
    "noun:screen": "A film is projected onto it.",
    "noun:box": "A rigid container for a parcel.",
    "noun:backpack": "You carry schoolbooks over your shoulders.",
    "verb:unpack": "You take your things out of a suitcase.",
    "verb:float": "You stay on the surface without paddling.",
    "verb:check": "You look for mistakes in your homework.",
    "verb:cook": "You prepare soup on the stove.",
    "verb:bake": "You prepare bread in an oven.",
    "verb:tidy": "An action you take to put your room in order.",
    "adjective:tidy": "A description of a neatly arranged room.",
    "verb:correct": "An action you take to fix a mistake.",
    "adjective:correct": "A description of an answer with no mistakes.",
    "noun:lock": "A device on a door.",
    "verb:lock": "An action you take with a key to secure a door.",
    "noun:order": "A customer’s request for goods.",
    "verb:order": "An action you take when requesting goods."
  };
  const sellIds = ["lemma:v-sell", "lemma:v-sell2"];
  for (const entry of LIBRARY_DATA.entries) {
    const id = entry.lemmaId, form = entry.forms[0];
    const cue = cues[id.replace(/^lemma:expansion:/, "")];
    for (const card of [wordById["library-card:" + id], wordById["library-form:" + form.formId]]) {
      if (cue) card.recallContext = cue;
      if (sellIds.includes(id) && card.en.toLowerCase() === "to sell") {
        card.acceptedPashtoAnswers = sellIds.map(key => wordById["library-card:" + key])
          .filter(c => c?.en.toLowerCase() === "to sell").map(c => c.ps);
      }
    }
  }
  LIBRARY_DATA.sentenceOrigins = {};
  // No sentence catalogue is built before study. The engine compiles current eligible state on request.
  const meaningOrigins = new Map();
  const deepFreeze = (value) => {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  };
  // Lexical evidence is build-time data. Acquisition lives in progress, never here.
  // Immutable roots allow compiler views to share one index without stale edits.
  deepFreeze(LIBRARY_DATA.sentenceFrames);
  deepFreeze(LIBRARY_DATA.entries);
  deepFreeze(LIBRARY_DATA.generationEvidence);
  deepFreeze(LIBRARY_DATA.generationAttestations);
  function registerGenerated(card) {
    if (wordById[card.id] && JSON.stringify(wordById[card.id]) === JSON.stringify(card)) return wordById[card.id];
    if (
      card.type !== "sentence" ||
      card.generated?.origin !== "productive_engine"
    )
      throw Error("Only compiler output may register a sentence");
    {
      const check = SentenceEngine.restoreCard(
        LIBRARY_DATA,
        LIBRARY_DATA.sentenceFrames,
        card,
      );
      if (!check || JSON.stringify(check) !== JSON.stringify(card))
        throw Error("Sentence body does not match its compiler proof");
    }
    deepFreeze(card);
    wordById[card.id] = card;
    LIBRARY_DATA.cardTypes[card.id] = "sentence";
    const meaning = card.ps + "\n" + card.en,
      origin = meaningOrigins.get(meaning) || card.id;
    meaningOrigins.set(meaning, origin);
    LIBRARY_DATA.sentenceOrigins[card.id] = origin;
    LIBRARY_DATA.sourceMappings[card.id] = [
      ...new Map(
        Object.values(card.generated.slots).map((r) => [r.formId, r]),
      ).values(),
    ];
    LIBRARY_DATA.cardDays[card.id] = card.loop;
    return card;
  }
  function restoreGenerated(progress) {
    // A practiced meaning's first registered binding owns its SRS/reward key.
    // Restore those owners before plan snapshots, which may contain an equivalent
    // binding from a different frame and were not necessarily registered first.
    for (const id of Object.keys(progress.library?.units || {})) {
      if (!id.startsWith("generated:")) continue;
      const card = SentenceEngine.restoreId(
        LIBRARY_DATA,
        LIBRARY_DATA.sentenceFrames,
        id,
      );
      if (!card) return false;
      registerGenerated(card);
    }
    const snapshots = [];
    for (const plan of Object.values(progress.library?.plans || {})) {
      for (const cards of Object.values(plan.generatedPracticeCards || {}))
        snapshots.push(...cards);
      for (const q of plan.challengeQuestions || [])
        snapshots.push(q.generated, q.promptGenerated);
    }
    for (const q of progress.activeChallenge?.questions || [])
      snapshots.push(q.generated, q.promptGenerated);
    for (const snapshot of snapshots.filter(Boolean)) {
      const card = SentenceEngine.restoreCard(
        LIBRARY_DATA,
        LIBRARY_DATA.sentenceFrames,
        snapshot,
      );
      if (!card || JSON.stringify(card) !== JSON.stringify(snapshot))
        return false;
      registerGenerated(card);
    }
    // A frozen later question may reference choices that were never displayed.
    // Reconstruct those compiler IDs before any UI/learning surface reads them.
    const questions = [
      ...Object.values(progress.library?.plans || {}).flatMap(plan => plan.challengeQuestions || []),
      ...(progress.activeChallenge?.questions || []),
    ];
    for (const q of questions) for (const id of q.choiceIds || []) {
      if (wordById[id]) continue;
      const card = SentenceEngine.restoreId(LIBRARY_DATA, LIBRARY_DATA.sentenceFrames, id);
      if (!card) return false;
      registerGenerated(card);
    }
    for (const delivery of Object.values(progress.library?.deliveries || {})) {
      if (delivery.kind !== "generated_sentence" || wordById[delivery.id])
        continue;
      const card = SentenceEngine.restoreId(
        LIBRARY_DATA,
        LIBRARY_DATA.sentenceFrames,
        delivery.id,
      );
      if (!card) return false;
      registerGenerated(card);
    }
    return true;
  }
  // Four guided study cards introduce the game's interaction types.
  const tutorialCards = [
    {
      id: "g-hello",
      kind: "choice",
      help: "Choose the meaning of this conventional greeting.",
    },
    {
      id: "g-how",
      kind: "choice",
      help: "Select the correct English translation of this conventional greeting.",
    },
    {
      id: "tutorial-language",
      kind: "pashto-choice",
      help: "Select the Pashto name of the language you are learning.",
    },
    {
      id: "tutorial-guide-name",
      kind: "text",
      help: "Muhammad Jan asks his name. Type his name in English.",
    },
  ];
  // Onboarding-only response cards: not lexical acquisitions or generation exceptions.
  // Exact native questions are separately approved onboarding prompts, never generation targets.
  wordById["tutorial-language"]={id:"tutorial-language",type:"profile",loop:0,
    ps:"",roman:"",en:"What language are you learning?",answerPs:"پښتو",
    choices:["پښتو","دري","اردو","انګلیسي"],
    provenance:"Pashto distractors are provisional UI labels; not acquired vocabulary or native-certified."};
  wordById["tutorial-guide-name"]={id:"tutorial-guide-name",type:"profile",loop:0,
    ps:"",roman:"",en:"What is my name?",answerEnglish:"Muhammad Jan",
    acceptedEnglishAnswers:["Mohammad Jan","Mohammed Jan","Muhammed Jan","Muhamad Jan","Mohamad Jan"]};
  for(const id of ["tutorial-language","tutorial-guide-name"]) LIBRARY_DATA.cardTypes[id]="profile";
  for(const prompt of LIBRARY_DATA.tutorialPrompts || []){
    Object.assign(wordById[prompt.id],{ps:prompt.pashto,roman:prompt.romanisation,en:prompt.english});
  }
  const tutorialIds = tutorialCards.map((c) => c.id);
  return {
    registerGenerated,
    restoreGenerated,
    zones,
    wordById,
    curriculum,
    dayById,
    zoneKeys,
    villagePeople,
    peopleByName,
    peopleAt,
    teacherFor,
    tutorialCards,
    tutorialIds,
    libraryEntries,
    LIBRARY_DATA,
    NARRATIVE_DATA,
  };
}
