#!/usr/bin/env python3
"""One verification entry point; default includes every browser suite."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shlex
import subprocess
import tempfile

ROOT=Path(__file__).resolve().parents[1]
(ROOT / 'work').mkdir(exist_ok=True)
parser=argparse.ArgumentParser(description=__doc__)
mode=parser.add_mutually_exclusive_group()
mode.add_argument('--rpg',action='store_true',help='RPG type/build, map/state models, syntax and all RPG browsers; retains educational delivery evidence')
mode.add_argument('--quick',action='store_true',help='Syntax, model, corpus and build checks only; browsers are explicitly unrun')
args=parser.parse_args()
logs=Path(tempfile.mkdtemp(prefix='pashto-quest-checks-'))

def run(command):
    result=subprocess.run(command,cwd=ROOT,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    name='-'.join(command).replace('/','_')+'.log'
    (logs/name).write_text(result.stdout)
    print(('PASS ' if result.returncode==0 else 'FAIL ')+shlex.join(command),flush=True)
    if result.returncode:print('\n'.join(result.stdout.splitlines()[-30:]),flush=True)
    return result.returncode==0

commands=[['npm','run','typecheck'],['python3','tools/build.py','--check'],['python3','tools/curriculum-audit.py','--check'],['python3','tools/vocabulary-review.py','--check'],['python3','tests/curriculum-schema.test.py'],['node','tests/curriculum-first.test.mjs'],['node','tests/productive-generation.test.mjs'],['node','tests/generated-architecture.test.mjs'],['node','tests/generated-dialogue.test.mjs'],['node','tools/generation-audit.mjs','--check'],['node','tools/district-inventory.mjs','--check'],['node','tests/cleanup-model.test.mjs'],['node','tests/current-model.test.mjs'],['node','tests/game-state.test.mjs'],['node','tests/audio.test.mjs'],['node','tests/curriculum-expansion.test.mjs'],['python3','tests/district-content.test.py']]
commands.append(['node','tests/story-consistency.test.mjs'])
commands.append(['node','tests/post42-recall.test.mjs'])
commands.append(['node','tests/assessment-options.test.mjs'])
commands += [['python3','tests/noun-research.test.py'],['node','tests/form-lifecycle.test.mjs'],['node','tests/plural-curriculum.test.mjs'],['node','tests/dialogue-overhaul.test.mjs'],['node','tests/typing-languages.test.mjs'],['node','tests/school-first.test.mjs'],['node','tests/hills-expansion.test.mjs'],['node','tests/typing-bilal.test.mjs'],['node','tests/quest-improvements.test.mjs'],['node','tests/authored-conversations.test.mjs']]
commands += [['node','--check','tests/fixtures/education-navigation.js']]
commands += [['node','tests/village-redesign.test.mjs'],['node','tests/daily-flow.test.mjs'],['node','tests/house-sleep-dream.test.mjs'],['node','tests/rpg-foundation.test.mjs'],['node','tests/rpg-week1.test.mjs']]
commands += [['node','tests/lesson-progression-fixes.test.mjs'],['node','tests/character-expansion.test.mjs'],['node','tests/character-names.test.mjs']]
commands += [['node','tests/rpg-narrative-audit.test.mjs'],['node','tests/rpg-movement.test.mjs'],['node','tests/presentation.test.mjs'],['node','tests/rpg-world.test.mjs'],['node','tests/rpg-persistence.test.mjs']]
commands += [['node','tests/'+name+'.test.mjs'] for name in ['assessment-randomness','challenge-activation','construction-completion','p1-regression','p1-storage','generation-cache','audit-save','audit-teaching','audit-compaction']]
commands += [['python3','tests/approved-language.test.py'],['node','tests/practical-assessment.test.mjs'],['node','tests/choice-quality.test.mjs'],['node','tests/concurrent-save.test.mjs'],['node','tests/approved-sentences.test.mjs'],['python3','tests/approval-status.test.py'],['node','tests/approval-status.test.mjs']]
commands += [['node','--check',str(path.relative_to(ROOT))] for directory,pattern in [('src','*.js'),('tools','*.mjs'),('tests','*.mjs')] for path in sorted((ROOT/directory).glob(pattern))]
if args.rpg:
    commands=[['npm','run','typecheck'],['python3','tools/build.py','--check']]
    commands += [['node','tests/'+name+'.test.mjs'] for name in ['hills-expansion','typing-bilal','authored-conversations','lesson-progression-fixes','character-names','character-expansion','village-redesign','daily-flow','house-sleep-dream','rpg-foundation','rpg-week1','rpg-narrative-audit','rpg-movement','presentation','rpg-world','rpg-persistence']]
    commands += [['node','--check',str(path.relative_to(ROOT))] for directory,pattern in [('src','*.js'),('tools','*.mjs'),('tests','*.mjs')] for path in sorted((ROOT/directory).glob(pattern))]
passed=True
for command in commands:passed=run(command) and passed
script=(ROOT/'index.html').read_text().split('<script>')[1].split('</script>')[0]
compiled=subprocess.run(['node','--check'],input=script,text=True,capture_output=True,cwd=ROOT)
passed=compiled.returncode==0 and passed
print('PASS compiled release syntax' if compiled.returncode==0 else compiled.stderr)
if not args.quick:
    browsers=[['node','tests/'+name+'.test.mjs'] for name in ['result-save-browser','form-dialogue-browser','tutorial-typing-default-browser','typing-languages-browser','locked-guidance-browser','school-first-browser','hills-entrances-browser','hills-expansion-browser','typing-bilal-browser','rpg-transitions-browser','sleep-conversations-browser','lesson-progression-fixes-browser','character-names-browser','character-expansion-browser','quest-improvements-browser','assessment-randomness-browser','location-assessment-browser','construction-completion-browser','practical-assessment-browser','choice-quality-browser','approved-flow-browser','concurrent-save-browser','audit-teaching-browser','audit-tabs','narrative-feedback','p1-browser','cleanup-browser','generated-learning','resume-behaviour','challenge-disclosure','independent-browser','full-curriculum','rpg-browser','phaser-browser','rpg-concurrent-browser','save-fence-browser','rpg-foundation-browser','rpg-week1-browser','rpg-overhaul-browser','rpg-early-exam-browser','week1-semantics-browser','portraits-browser','house-sleep-dream-browser','tutorial-profile-browser','rpg-maintenance-browser','daily-flow-browser','daily-lesson-browser','two-column-browser','fullscreen-learning-browser','lesson-cleanup-browser','village-redesign-browser']]
    if args.rpg:
        browsers=[command for command in browsers if Path(command[1]).stem.removesuffix('.test').startswith(('hills-entrances-','hills-expansion-','typing-bilal-','sleep-conversations-','lesson-progression-fixes-','character-names-','character-expansion-','rpg-','phaser-','save-fence-','portraits-','house-sleep-','tutorial-profile-','village-redesign-','daily-flow-','daily-lesson-','two-column-','fullscreen-learning-','lesson-cleanup-'))]
    with ThreadPoolExecutor(max_workers=2) as executor:
        passed=all(list(executor.map(run,browsers))) and passed
    if passed and not args.rpg:
        passed=run(['node','tools/delivery-audit.mjs','--write']) and passed
        passed=run(['node','tools/delivery-audit.mjs','--check']) and passed
elif not args.rpg:
    print('UNRUN browser suites (--quick)')
    passed=run(['node','tools/delivery-audit.mjs','--check']) and passed
if args.rpg:print('RPG scope: educational fourteen-day matrix and delivery-audit refresh unrun; historical report retained for its recorded release.')
print('Logs:',logs)
raise SystemExit(0 if passed else 1)
