"""Run from repository root after checking the legacy build."""
import json, csv
from pathlib import Path
def data(name):
    return json.loads(Path('content',name+'.json').read_text())
out=Path(__file__).parent
lex=data('LIBRARY_LEXICON')['entries']
assert len(lex)==473 and all(x['reviewStatus']=='user_approved' for x in lex)
with (out/'recordings.csv').open('w') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['source','stable_id','audio_key','ps','reading','meaning','speaker','status'])
    for x in lex:
        for a in x['forms']:
            w.writerow(['form',a['formId'],a.get('audioContentId'),a['pashto'],a['romanisation'],a['englishGloss'],'TBD','missing'])
    for name,key in [('FIXED_PHRASES','phrases'),('TUTORIAL_PROMPTS','prompts')]:
        for a in data(name)[key]:
            w.writerow([name,a['id'],a['id'],a['pashto'],a['romanisation'],a['english'],a['speaker'],'missing'])
with (out/'objectives.csv').open('w') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['stage','gate','optional workshop','interaction','teacher','objective','capstone'])
    for d in data('LEARNING_CURRICULUM')['days']:
        for l in d['lessons']:
            w.writerow([d['day'],d['topic'],' '.join(d['grammar']),l['location'],l['teacher'],l.get('title',d['title']),d['challenge']])
