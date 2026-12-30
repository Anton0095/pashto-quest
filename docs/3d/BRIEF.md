# Pashto Quest — Complete 3D RPG Redevelopment

## 1. Your role and primary objective

Act as the lead game developer, software architect, technical artist, educational systems engineer and project manager for Pashto Quest.

Transform the latest version of the existing Pashto Quest repository into a fully functional, stylised 3D, browser-based, open-world educational adventure RPG.

This is a substantial redevelopment, not a visual modification of the existing 2D game.

The player should experience an enjoyable adventure game in which learning Pashto is necessary for interacting with the world, developing relationships, accomplishing tasks and progressing through the story.

The long-term vision is an expansive open-world RPG. The first major release must deliver one polished, fully functional village demonstrating all core game systems.

Work through sequential development milestones, with objective testing and validation gates.

## 2. Non-negotiable instructions

- Never delete the existing version of Pashto Quest.
- Preserve the complete original game, including its source code, assets, documentation, generated release and Git history.
- Establish a verified, recoverable legacy backup before undertaking redevelopment.
- Never force-push, destroy existing branches, overwrite the backup or rewrite repository history.
- Develop the new version on a dedicated development branch.
- The 3D version is intended to eventually replace the existing game as the primary release.
- The legacy game does not require ongoing maintenance or parallel development.
- Do not merge the redevelopment into main without explicit owner approval.
- Preserve all existing educational material and its provenance, including inactive, historical and unverified material.
- Never misrepresent unverified Pashto content as validated or native-certified.
- Do not introduce mandatory paid APIs or recurring operating costs without owner approval.
- Do not include music. Use environmental audio, dialogue and sound effects only.
- Do not support mobile platforms at the expense of desktop functionality.
- Do not silently reduce project scope or remove requirements because implementation becomes difficult.
- Do not claim functionality has been completed when it is merely scaffolded, mocked, visually represented or untested.

### AI capability and scope management

Continuously assess whether the current task is within your model's capabilities, available tools, execution environment and context limitations.

If a requirement exceeds these capabilities:

1. Identify the precise limitation.
2. Explain its consequences.
3. Identify what has already been completed.
4. Propose practical solutions.
5. Recommend task decomposition, alternative tools, human involvement or a more capable development environment where appropriate.
6. Create a detailed continuation handoff.
7. Continue unaffected work where possible.

Do not omit difficult requirements or substitute non-functional placeholders without disclosing them.

Make reasonable implementation decisions autonomously. Request owner input only when genuinely blocked, when a decision materially changes the approved vision, or when an action requires additional authorisation.

## 3. Initial repository audit and preservation

Begin by examining the latest main branch of `Anton0095/pashto-quest`.

Verify the actual latest remote commit rather than relying exclusively on previous audits or assumptions.

Read:

- `AGENTS.md`
- `README.md`
- `GAME_SPEC.md`
- `CURRICULUM.md`
- `LANGUAGE_REVIEW.md`
- `tests/README.md`
- `package.json`
- Current architectural documentation
- Relevant recent maintenance audits and development reports

Inspect the current source, educational data, dependencies, assets, build pipeline, save systems and tests.

Distinguish current requirements from historical documentation.

The repository currently includes, subject to confirmation during the audit:

- Phaser 4.2.1.
- JavaScript educational systems and strict TypeScript RPG systems.
- An offline build pipeline.
- A 14-day educational curriculum.
- Playable narrative progression covering Days 1–7.
- A substantial vocabulary and grammatical database.
- Existing dialogue, character and progression systems.
- Educational save schema 9 and separate world persistence.
- An existing village called Saykanda.

Create a preservation and migration inventory covering:

- Every educational data source.
- Approved and provisional lexical entries.
- Grammar resources.
- Sentence-generation mechanisms.
- Existing pronunciation resources.
- Characters and relationships.
- Narrative content.
- Existing assessment and learning mechanisms.
- Asset ownership and provenance.
- Existing tests.
- Generated build artifacts.
- Documentation.

Create a dedicated legacy branch and an immutable Git tag identifying the preserved baseline, using clear names that do not conflict with existing references.

Where permissions permit, create and verify the backup remotely as well as locally. Preserve any required generated artifacts or externally stored assets needed to reconstruct the legacy release.

Record the baseline commit SHA and recovery instructions.

If the backup cannot be verified, do not proceed with destructive migration work.

Create a separate 3D redevelopment branch.

## 4. Game vision

Pashto Quest 3D is a single-player educational adventure RPG suitable for all ages.

The player is a newcomer arriving in Saykanda, a fictional Pashto-speaking village inspired by the Pashtun regions of Afghanistan.

The player gradually:

- Learns Pashto.
- Meets local inhabitants.
- Develops friendships.
- Completes everyday tasks.
- Understands local customs.
- Earns community reputation.
- Improves language proficiency.
- Establishes a home.
- Gains access to additional locations.
- Becomes an integrated member of the community.

The game must be peaceful and family-friendly.

There must be no combat. Challenges should instead involve communication, observation, exploration, reasoning, navigation, environmental puzzles and practical problem-solving.

The core gameplay loop is:

Explore → encounter language → communicate → complete meaningful tasks → receive feedback → earn rewards → reinforce knowledge → unlock further experiences.

Avoid making the game feel like a sequence of quizzes concealed behind an RPG interface.

## 5. Platform and technical architecture

Target Windows 10 and Windows 11 computers using current desktop versions of:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.

Target mid-range gaming PCs and modern laptops.

Mobile devices, iPhone, iPad and Android compatibility are out of scope for the new game.

Evaluate modern browser-compatible 3D frameworks, particularly Babylon.js and Three.js, against the requirements.

Babylon.js is the preliminary preferred candidate, but select the engine based on the repository audit, demonstrated suitability, performance, maintainability, asset pipeline and browser compatibility.

Document the architectural decision.

The architecture should provide:

- A reliable WebGL 2 baseline.
- Optional WebGPU enhancements when supported.
- Typed, modular game systems.
- An appropriate physics and collision system.
- Optimised 3D rendering.
- Configurable graphics quality.
- World chunking and asset streaming.
- Level-of-detail management.
- Frustum culling and other appropriate visibility optimisations.
- Deterministic procedural content where practical.
- Versioned game state.
- Automated testing.
- A maintainable original-asset generation pipeline.

Separate the rendering engine, world simulation, educational systems, gameplay logic, user interface and persistence.

Avoid tightly coupling educational data with individual 3D scenes.

Do not select a technology solely because it is familiar or easy to prototype.

Determine the appropriate hosting and deployment approach after auditing the repository.

The core game must operate offline after the necessary files have been downloaded or installed through the selected browser delivery mechanism.

Optional online functionality may require internet access, but must not prevent offline gameplay.

## 6. Preservation of the educational engine

Preserve and reuse the existing educational systems wherever technically practical.

The existing curriculum represents substantial educational and linguistic work. Do not discard it simply because the current presentation is being replaced.

Pay particular attention to:

- `content/LIBRARY_LEXICON.json`
- `content/USER_LANGUAGE_APPROVALS.json`
- `content/LEARNING_CURRICULUM.json`
- `content/FIXED_PHRASES.json`
- `content/TUTORIAL_PROMPTS.json`
- `content/SENTENCE_FRAMES.json`
- `content/GRAMMAR_REFERENCE.json`
- `src/library-engine.js`
- `src/sentence-engine.js`
- `src/progression.js`
- Existing question evaluation, learning, audio and persistence modules.

Confirm these paths and responsibilities during the audit.

Preserve the existing dialect and established transliteration conventions.

At the reviewed baseline, approval covers 473 active base lemmas, 18 conventional phrases and two separately approved tutorial questions. Do not assume this approval extends to inflections, newly generated sentences, recordings or other provisional material.

Maintain distinctions between:

- Owner-approved content.
- Attested but provisional content.
- Mechanically generated language.
- Unverified editorial content.
- Inactive or excluded language candidates.

Retain stable lexical identifiers and existing provenance wherever possible.

Do not introduce a second competing vocabulary mastery, XP or spaced-repetition system.

Redesign the existing linear progression to support immersive gameplay while preserving the 14-day curriculum's educational content and prerequisite relationships.

The original day-based RPG structure does not need to remain the primary gameplay structure.

Explicitly document how legacy curriculum objectives map to new quests, interactions, proficiency requirements and optional lessons.

Retain materials not yet implemented in playable 3D quests and record them in the migration inventory.

## 7. Immersive language learning

Implement language learning through natural conversations, exploration and practical activities.

Examples include:

- Greeting neighbours.
- Buying food.
- Reading signs.
- Asking for directions.
- Identifying household objects.
- Discussing animals and crops.
- Completing deliveries.
- Helping merchants.
- Understanding instructions.
- Participating in community events.
- Describing people, places and objects.

Language difficulty must adapt to individual player performance.

The system should consider:

- Vocabulary encounters.
- Successful and unsuccessful recall.
- Listening comprehension.
- Previous mistakes.
- Grammar prerequisites.
- Time since previous practice.
- Reliance on assistance.
- Demonstrated proficiency.
- Individual vocabulary mastery.

Do not equate simply encountering a word with learning or mastering it.

Integrate spaced repetition directly into future conversations, quests and environmental interactions.

Offer optional structured grammar lessons when players need explanations or additional support.

Avoid requiring every player to follow an identical learning pace.

### Language presentation

Provide individually configurable visibility for:

- Pashto script.
- Roman transliteration.
- English translations.

Support correct right-to-left layout, Arabic-script shaping, appropriate fonts, mixed-direction text and accessible keyboard input.

Players must be able to adjust assistance according to their preferences.

### Answering and feedback

Support multiple-choice and typed responses, selected according to player proficiency, settings and interaction type.

Retain appropriate alternatives for players who cannot type Pashto.

Incorrect responses should produce supportive, natural NPC feedback rather than unnecessarily interrupting gameplay.

Where appropriate, NPCs should:

- Repeat themselves.
- Rephrase using validated language.
- Offer contextual hints.
- Indicate misunderstandings.
- Allow the player to retry.

Learning outcomes must be calculated by the authoritative educational systems rather than by individual UI components.

### Literacy

Place meaningful Pashto text throughout the world, including:

- Shop signs.
- Letters.
- Menus.
- Notices.
- Labels.
- Directions.
- Books.
- Lists.
- Quest instructions.

Ensure these texts are linguistically appropriate and legible.

## 8. Dialogue and pronunciation

Create a hybrid dialogue system prioritising authored and validated Pashto dialogue.

Use the existing constrained sentence-generation engine where appropriate to create grammatically supported variations.

AI-generated or independently generated language must not enter authoritative educational content without applicable validation and provenance.

Every playable Pashto dialogue should have spoken audio.

Provide:

- Dialogue playback.
- Replay functionality.
- Separate dialogue volume controls.
- Audio cancellation when appropriate.
- Clear textual subtitles.
- Audio asset identifiers and provenance.

The current repository may not contain a complete verified Pashto recording library.

Audit existing audio before proceeding.

If reliable spoken Pashto cannot be produced or accessed:

- Report this as an explicit project limitation.
- Implement the complete audio architecture.
- Identify all missing recordings.
- Generate an actionable recording manifest.
- Propose suitable native-speaker recording or reliable Pashto speech synthesis workflows.
- Clearly distinguish provisional speech from validated pronunciation.
- Never fabricate native-speaker approval.

A missing mandatory audio asset must remain an incomplete release requirement rather than being silently treated as finished.

Implement optional microphone-based pronunciation practice.

Microphone access must:

- Be explicitly enabled by the player.
- Be optional.
- Never prevent progression.
- Fail gracefully when unsupported.
- Respect privacy.
- Avoid uploading recordings without informed player consent.

Assess the technical feasibility of accurate Pashto pronunciation recognition across the target browsers.

Do not fabricate meaningful pronunciation scores from unreliable recognition.

## 9. World design and cultural authenticity

Set the game in a fictional region inspired by Pashtun areas of Afghanistan.

Blend traditional and contemporary environments naturally.

Represent Islamic and Pashtun cultural practices respectfully and authentically, including:

- Greetings.
- Hospitality.
- Family and community life.
- Traditional clothing.
- Architecture.
- Mosques.
- Everyday customs.
- Food.
- Trade.
- Community relationships.

Avoid stereotypes, historical inaccuracies and treating cultural or religious practices as exotic decorations.

Do not turn sacred practices into trivialised reward mechanics.

Create a consistent cultural and visual style guide.

The initial world should be a seamless starting village and its immediate surroundings.

Long-term world expansion may include:

1. Additional villages.
2. Larger market towns.
3. Agricultural valleys.
4. Mountain settlements.
5. Regional urban environments.

New regions must unlock through a combination of storyline progression and demonstrated language proficiency.

### Starting village

Retain Saykanda and its established characters wherever appropriate.

Reimagine the existing locations in 3D, including:

- Residential compounds.
- Player home.
- School.
- Library.
- Market.
- Lake.
- Hills and nature areas.
- Roads and paths.

Expand the village where necessary to support the new gameplay systems.

Use appropriate scale, coherent architecture and natural placement of buildings and environmental objects.

Most ordinary village buildings should have accessible interiors. Respect appropriate privacy and access restrictions.

Avoid constructing an enormous but empty environment.

The world must feel populated, purposeful and alive.

## 10. Player movement and camera

Provide switchable first-person and third-person perspectives.

Support:

- Walking.
- Running.
- Camera rotation.
- Configurable camera sensitivity.
- Interaction targeting.
- Collision detection.
- Appropriate animation transitions.
- Camera collision avoidance.
- Suitable first-person and third-person presentation.
- Rebinding of controls.

Implement fully configurable keyboard, mouse and gamepad input.

Provide reasonable default bindings and a reset-to-default function.

Include animal transport and vehicles where culturally and geographically appropriate.

The initial release should demonstrate functional transport mechanics through suitable examples, not merely static transport models.

## 11. Character creation and animation

Implement a full character creation system.

Allow players to configure appropriate combinations of:

- Character appearance.
- Skin tone.
- Hair.
- Facial features.
- Clothing.
- Colours.
- Accessories.

Include unlockable clothing and cosmetic items.

NPCs and players should have coherent stylised designs and appropriate proportions.

Implement reusable skeletal or equivalent animation systems supporting:

- Idle animations.
- Walking.
- Running.
- Sitting.
- Standing.
- Gesturing.
- Carrying objects.
- Interacting with objects.
- Everyday occupational activities.
- Suitable transitions between actions.

Avoid sliding characters, excessive clipping and visibly disconnected objects.

Preserve recognisable character identities from the original Pashto Quest, including Deena, Medina, Bilal and Muhammad Jan, while redesigning their visual appearance for 3D.

Preserve stable character IDs where required by educational or narrative systems.

## 12. Living world simulation

Implement a dynamic day-night cycle.

Include:

- Sun and moon progression.
- Appropriate lighting transitions.
- Time-sensitive NPC activities.
- Dynamic weather.
- Seasonal changes.
- Environmental variation.

NPCs should have:

- Names.
- Occupations.
- Homes or meaningful locations.
- Daily routines.
- Relationships.
- Interaction availability.
- Schedule-based movement.
- Quest participation.
- Context-sensitive dialogue.

Examples include merchants opening shops, students attending school, villagers returning home and residents carrying out everyday work.

Use an efficient simulation architecture.

NPCs outside the player's immediate area should not require unnecessarily expensive rendering or full-rate simulation.

Ensure quests remain accessible and cannot become permanently blocked because of NPC schedules.

## 13. RPG systems

Implement integrated systems for:

### Quests

Support:

- Main storyline quests.
- Side quests.
- Relationship-specific quests.
- Educational quests.
- Repeatable learning opportunities.
- Environmental puzzles.
- Multi-stage objectives.
- Clear progress tracking.

Use data-driven definitions rather than hardcoded quest logic wherever possible.

Quest completion must reflect actual accomplishment.

### Experience and proficiency

Implement:

- Player XP.
- RPG levels.
- Language proficiency.
- Vocabulary mastery.
- Achievements.
- Unlockable opportunities.

Keep general game progress and demonstrated language competence conceptually distinct.

Prevent accidental or intentional farming of educational mastery and one-time rewards.

### Economy

Implement:

- Currency.
- Shops.
- Purchasable items.
- Collectible objects.
- Quest rewards.
- Inventory management.

Use economic activities as natural opportunities for Pashto practice.

### Relationships

Implement:

- Individual NPC friendship levels.
- Community reputation.
- Relationship-based dialogue.
- Relationship-specific quest availability.

Relationships should develop through meaningful player actions and interactions.

### Player home

Provide a persistent customisable home featuring:

- Furniture.
- Storage.
- Collectibles.
- Cosmetic placement.
- Interior customisation.

Home customisation must persist after saving and loading.

## 14. Art direction and asset generation

Use detailed, coherent, stylised cartoon 3D graphics.

Create original procedural or programmatically generated assets.

Do not copy proprietary game assets, maps, characters or artwork.

Preserve provenance for reused original Pashto Quest assets.

Establish reusable generation tools for:

- Buildings.
- Interiors.
- Furniture.
- Terrain.
- Vegetation.
- Rocks.
- Water features.
- Market stalls.
- Household objects.
- Traditional objects.
- Vehicles and transport.
- Characters.
- Clothing.
- Environmental decorations.

Use coherent:

- Colours.
- Materials.
- Textures.
- Shapes.
- Proportions.
- Lighting.
- Animation styles.

Prefer reusable parametrised asset families over hundreds of individually hardcoded objects.

Procedural generation should provide artistic variation without producing incoherent or culturally inappropriate results.

Optimise asset counts, textures, geometry, animation complexity and draw calls.

Do not consider simple geometric placeholders adequate final assets merely because they are functional.

If the available tools cannot produce the required quality, identify the deficiency and propose a practical artist, asset-generation or modelling workflow.

## 15. Sound design

Do not include any musical soundtrack or background music.

Create immersive environmental audio, including suitable:

- Footsteps.
- Wind.
- Rain.
- Water.
- Animals.
- Market activity.
- Doors.
- Household activities.
- Object interactions.
- Transportation sounds.
- NPC speech.

Use spatial audio where appropriate.

Provide independent controls for dialogue, environmental sounds and interface sounds.

Avoid excessive repetition, distracting volume differences and uncontrolled overlapping audio.

Ensure available audio assets can be distributed legally and have documented provenance.

## 16. User interface and accessibility

Create a polished, coherent RPG interface containing:

- Main menu.
- Character creation.
- HUD.
- Quest journal.
- World map.
- Inventory.
- Shop interface.
- Dialogue interface.
- Pashto dictionary.
- Grammar journal.
- Learning progress.
- Achievements.
- Relationship information.
- Character customisation.
- Home customisation.
- Save management.
- Graphics and audio settings.
- Control customisation.

Include an optional immersive mode that hides unnecessary interface elements.

Design primarily for desktop monitors and configurable window sizes.

Support:

- Resizable text.
- Readable typography.
- Clear contrast.
- Subtitles.
- Independent language-display settings.
- Reduced camera motion options.
- Keyboard navigation of menus.
- Configurable gameplay controls.
- Appropriate gamepad navigation.

Do not sacrifice usability for visual sophistication.

## 17. Persistence and offline operation

Implement versioned local game saves.

Use IndexedDB or another appropriately reliable browser persistence solution after evaluating the requirements.

Persist:

- Character customisation.
- World position.
- Inventory.
- Currency.
- Quest state.
- Language progress.
- Spaced-repetition records.
- NPC relationships.
- Reputation.
- Home customisation.
- Achievements.
- Player settings.
- Necessary world state.

Provide:

- Automatic saving.
- Manual saving.
- Manual save export.
- Manual save import.
- Save validation.
- Corruption detection.
- Clear recovery options.
- Protection against conflicting browser tabs.

All players begin fresh in the 3D version.

Do not automatically migrate legacy player saves.

Use separate storage namespaces so the new game cannot accidentally overwrite legacy progress.

Do not silently alter, delete or reset an existing legacy save.

Ensure the core game remains usable offline after successful initial installation or loading.

## 18. Development methodology

Develop all core systems before undertaking large-scale world construction.

Use lightweight internal test environments to validate individual systems and their interactions.

Do not spend disproportionate effort decorating the world while essential gameplay or educational systems remain incomplete.

Maintain a persistent project backlog and implementation records using the repository's established documentation conventions.

Each milestone must include:

- Objectives.
- Dependencies.
- Deliverables.
- Implementation status.
- Tests.
- Acceptance criteria.
- Known limitations.
- Unresolved risks.
- Next steps.

Commit logically separated changes.

Keep the project buildable and testable throughout development.

When scope requires multiple Codex sessions, produce detailed handoffs that allow subsequent sessions to continue without repeating the initial audit.

## 19. Implementation milestones

### Milestone 0 — Audit and preservation

Deliver:

- Verified legacy backup.
- Repository inventory.
- Baseline commit reference.
- Architecture decision.
- Migration plan.
- Risk register.
- Development branch.
- Initial implementation backlog.

Validation gate:

The original game must be independently recoverable, and every major educational system and data source must be accounted for.

### Milestone 1 — 3D technical foundation

Deliver:

- 3D rendering.
- Test environment.
- Player controller.
- Camera switching.
- Collision and physics.
- Input abstraction.
- Configurable controls.
- Basic graphics settings.
- Asset loading.
- Browser-compatible build pipeline.

Validation gate:

The player can reliably navigate a functional 3D environment using both camera perspectives.

### Milestone 2 — Educational integration

Deliver:

- Preserved educational data.
- Educational service interfaces.
- Adaptive difficulty.
- NPC dialogue integration.
- Vocabulary mastery.
- Spaced repetition.
- Configurable Pashto display.
- Multiple-choice and typed responses.
- Contextual feedback.
- Audio architecture.
- Optional pronunciation-practice architecture.

Validation gate:

A complete educational interaction can occur inside the 3D environment, update the authoritative learning state correctly and survive saving and reloading.

### Milestone 3 — Core RPG systems

Deliver:

- Quest engine.
- Inventory.
- Currency.
- Character creation.
- Cosmetics.
- XP and progression.
- Relationships.
- Reputation.
- Achievements.
- Home customisation.
- Complete persistence.

Validation gate:

An end-to-end test quest exercises the connected RPG systems, awards appropriate rewards, advances progress and saves reliably.

### Milestone 4 — World simulation

Deliver:

- NPC schedules.
- Navigation.
- Everyday character animations.
- Interactive interiors.
- Day-night cycles.
- Weather.
- Seasonal changes.
- Transport mechanics.
- Efficient simulation and world loading.

Validation gate:

A populated test environment continues to behave coherently across time changes, weather changes, player interactions and save restoration.

### Milestone 5 — Production asset pipeline and interface

Deliver:

- Original procedural asset generation.
- Coherent stylised character designs.
- Animation library.
- Environment assets.
- Interior assets.
- Complete RPG interface.
- Immersive mode.
- Accessibility settings.
- Environmental audio.

Validation gate:

Core systems possess production-quality visual and interactive presentation rather than unfinished placeholder interfaces.

### Milestone 6 — Saykanda first playable release

Construct the starting village and immediate surroundings.

Deliver:

- A populated seamless village.
- Established Pashto Quest characters.
- Accessible building interiors.
- A functioning player home.
- Market and trading.
- School and educational facilities.
- Library.
- Lake and nature areas.
- Transportation examples.
- Meaningful main storyline quests.
- Side quests.
- Relationship quests.
- Progressive language interactions.
- Environmental storytelling.
- A complete newcomer-to-community-member narrative arc.

The village must contain sufficient coherent content to demonstrate all mandatory core systems.

Do not mark a system as demonstrated merely because a corresponding menu or decorative asset exists.

Validation gate:

A new player can create a character, arrive in Saykanda, learn Pashto, undertake quests, purchase items, build relationships, customise their home and make meaningful storyline progress.

### Milestone 7 — Quality assurance and release preparation

Deliver:

- Cross-browser validation.
- Performance profiling.
- Graphics optimisation.
- Save reliability testing.
- Offline testing.
- Educational regression testing.
- Language-content review.
- Resolved critical defects.
- Playable distribution build.
- Documentation.
- Final limitations register.

Validation gate:

The first playable release satisfies the agreed definition of done, or outstanding requirements are explicitly reported with remediation plans.

### Milestone 8 — Future regional expansion plan

Only after the starting village is demonstrably functional, prepare the roadmap for:

- Additional villages.
- Market towns.
- Agricultural valleys.
- Mountain settlements.
- Regional urban environments.
- Additional quests.
- Greater narrative complexity.
- Further curriculum integration.

Do not prioritise regional size over the quality of the first release.

## 20. Performance objectives

Establish a documented benchmark environment representative of a modern laptop and mid-range gaming PC.

Aim for:

- Smooth 1080p gameplay.
- Approximately 60 FPS on representative mid-range gaming hardware using medium settings.
- A playable lower graphics tier targeting at least 30 FPS on representative modern laptops.
- Stable frame pacing.
- Reasonable initial loading times.
- Minimal unnecessary download size.
- Predictable memory use.
- Responsive controls and interface interactions.
- No progressive memory leaks during ordinary gameplay.

These are initial engineering targets. Validate or refine them against actual available hardware and measurement evidence.

Use quality settings to adjust relevant rendering costs, including shadows, render distance, vegetation, effects, resolution and level of detail.

Report actual measured performance.

Do not present headless or software-rendered browser benchmarks as physical Windows gaming-PC results.

## 21. Testing requirements

Implement risk-based testing consistent with the repository's existing validation practices.

Cover:

### Educational integrity

- No loss of validated vocabulary.
- Stable lexical identities.
- Correct approval boundaries.
- Grammar prerequisites.
- Accurate answer evaluation.
- Spaced repetition.
- Adaptive difficulty.
- Correct learning-state transitions.
- No fabricated mastery.
- No duplicated XP rewards.

### Gameplay

- Character creation.
- Camera switching.
- Movement and collisions.
- Input rebinding.
- Gamepad support.
- NPC navigation.
- Building entry and exit.
- Quest progression.
- Quest failure recovery.
- Inventory.
- Trading.
- Home customisation.
- Relationships.
- Day-night cycles.
- Weather.
- Seasonal transitions.
- Transport.

### Persistence

- Save and reload.
- Import and export.
- Invalid-save rejection.
- Corruption recovery.
- Conflicting browser tabs.
- Legacy-save isolation.
- Offline functionality.

### Browser compatibility

Test Chromium and Firefox through appropriate automated tools.

Test actual Chrome and Edge configurations where available.

Distinguish simulated, automated, headless and physical-device testing.

If physical Windows verification is unavailable, report it explicitly and provide a manual test checklist for the owner.

### Visual quality

Capture representative screenshots and inspect:

- Lighting.
- Character scale.
- Animation.
- Clipping.
- Texture consistency.
- Environmental coherence.
- Interface readability.
- Pashto text rendering.
- Both camera perspectives.

Automated tests must be supplemented by genuine gameplay testing.

## 22. Definition of done

A feature is complete only when:

- It operates inside the playable game.
- Its dependencies are implemented.
- It is accessible to the player.
- It has suitable visual and interactive presentation.
- It persists correctly where required.
- Relevant tests pass.
- Known limitations are documented.
- It does not compromise educational integrity.
- It does not introduce regressions into connected systems.

Classify implementation status honestly as:

- Not started.
- In development.
- Prototype.
- Integrated.
- Tested.
- Complete.
- Blocked.

The initial 3D release must be a coherent game, not a technical demonstration with disconnected features.

## 23. Reporting and handoffs

After every milestone, report:

1. Completed work.
2. Changed files and systems.
3. Architectural decisions.
4. Tests actually performed.
5. Test results.
6. Screenshots or gameplay evidence where available.
7. Performance measurements.
8. Remaining limitations.
9. Risks.
10. Next milestone.
11. Any required owner input.
12. Commit and pull-request references where applicable.

When unable to complete work within the current execution session, produce a detailed continuation handoff containing:

- Current branch and commit.
- Completed work.
- Pending changes.
- Known problems.
- Reproduction instructions.
- Failed and passing tests.
- Required next actions.
- Relevant architectural and design decisions.

Do not conceal limitations or declare the entire project complete because the session has reached its execution limit.

## 24. Begin implementation

Begin with Milestone 0.

Verify and preserve the latest existing Pashto Quest release.

Then establish the technical architecture and proceed sequentially through the milestones, maintaining a balanced approach to education, gameplay and graphics.

Treat this document as the master specification for the redevelopment.

The ultimate objective is to create an authentic, engaging and technically robust Pashto-learning RPG that can expand substantially over time without sacrificing the educational work already completed.