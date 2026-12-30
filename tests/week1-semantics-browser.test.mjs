import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {setup} from './browser-fixture.mjs';
import {data, driver} from './rpg-week1-driver.mjs';
import {runtime, reset, study} from './runtime-fixture.mjs';

const baseline = process.env.SEMANTIC_BASELINE_HTML;
const locations = ['school', 'residential', 'nature', 'business'];
const evidence = [];
mkdirSync('work/week1-semantics',{recursive:true});
for (const [route, seed, width] of [['normal', 2, 1280], ['early', 1, 375]]) {
  const t = runtime();
  reset(t, 20);
  const normal = route === 'normal';
  for (let day = 1; day <= 6; day++) {
    t.state.day = day;
    for (const location of normal ? locations : ['school']) study(t, day, location);
    t.progression.activateChallenge(t.state.progress, day);
    t.progression.completeChallengeOnce(t.state.progress, day, 15);
    t.state.session = null;
  }
  // Earlier days are fixture history. Day 7 lessons, challenge entry, every
  // answer and reload below run through the public RPG controls.
  const profile = process.env.SEMANTIC_PROFILE_DIR
    ? JSON.parse(readFileSync(`${process.env.SEMANTIC_PROFILE_DIR}/semantic-profile-${route}.json`))
    : t.state.progress;
  const fixture = `if(!state.progress.tutorialDone){state.progress=${JSON.stringify(profile)};state.day=7;}RPG_WORLD_DATA.firstDay=7;`;
  const b = await setup({
    width, mobile: !normal, rpg: true, bridge: false, offline: true, htmlPath: baseline,
    transform: h => h.replace('const rpg = RPG_ENABLED ?', fixture + 'const rpg = RPG_ENABLED ?')
      .replace('createQuestions({ state, content, progression })', `createQuestions({ state, content, progression, seedSource:()=>${seed} })`)
      .replace('// @TEST_HOOK', 'window.__week1Inspect=()=>rpg.diagnostics(); // @TEST_HOOK'),
  });
  const p = b.page, d = driver(p);
  try {
    for (const location of normal ? locations : ['school']) {
      const destination = p.locator(`[data-destination=${location}]`);
      if (!await destination.isVisible()) await p.getByText('Quick travel', {exact:true}).click();
      await destination.click();
      await d.lesson();
    }
    const before = await d.progress();
    assert.equal(before.library.requestedDailyTarget, 20);
    assert.equal(locations.filter(location => before.complete[`7-${location}`]).length, normal ? 4 : 1);
    await d.actor(data.days[7].challenge.npc, 7);
    await d.talk(normal ? 'Join Week 1 examination' : 'Skip to daily challenge');
    await d.dialogue(normal ? 'Start Day 7 examination' : 'Start early challenge');
    const rows = [];
    const surface = card => ({id:card.id, pashto:card.ps, roman:card.roman, english:card.en, proof:card.generated});
    const onQuestion = async(q, target, choices) => {
      if (baseline && rows.length === 4)
        writeFileSync(`work/week1-semantics/before-${route}-paused.json`, JSON.stringify(await d.progress()));
      const rendered = await p.locator('#quizPanel').evaluate(panel => {
        const text = selector => panel.querySelector(selector)?.innerText;
        return {heading:text('.quizword h3'), prompt:text('#quizPrompt'), text:text('#quizPashto'),
          roman:text('#quizRoman'), options:[...panel.querySelectorAll(qSelector())].map(el=>el.innerText)};
        function qSelector() {
          return panel.querySelector('#constructionPanel').classList.contains('hidden')
            ? '#choices button' : '#wordTiles button';
        }
      });
      rows.push({number:rows.length+1, direction:q.direction, kind:q.kind,
        rendered, answer:surface(target), options:choices.map(surface)});
    };
    await d.assessment(7, {reload:true,onQuestion});
    assert.equal((await d.progress()).challenges[7].best, 25);
    assert.equal(rows.length, 25);
    const families = [...new Set(rows.map(row => row.answer.proof?.family).filter(Boolean))].sort();
    if (!baseline) {
      for (const family of ['present_transitive', 'present_compound_transitive', 'coordinated_present'])
        assert(families.includes(family), `${route} seed ${seed} must still assess ${family}`);
      for (const row of rows) {
        if(row.kind==='sentence') assert.equal(row.rendered.options.length,4);
        for (const item of [row.answer, ...row.options].filter(item => item.proof)) {
          assert(!/\b(?:opens? (?:an? |the )?open|cleans? (?:an? |the )?clean|closes? (?:an? |the )?closed)\b/i.test(item.english), item.english);
          if (item.proof.family === 'coordinated_present') {
            const slots = item.proof.slots;
            assert.equal(slots.left_noun.formId, slots.right_noun.formId);
          }
        }
      }
    }
    assert.deepEqual(b.errors, []);
    evidence.push({route, seed, pace:20, width, families, rows});
    console.log('PASS Day 7 semantics', route, 'seed', seed, 'at 20/day', families);
  } finally { await b.close(); }
}
writeFileSync(`work/week1-semantics/${baseline ? 'before' : 'after'}.json`,JSON.stringify(evidence,null,2)+'\n');
