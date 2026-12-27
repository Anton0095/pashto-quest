import {runtime,reset,study,beginAttempt,correctAnswer,plain} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';
import fs from 'node:fs';
const t=runtime({seedSource:()=>12345}),data=t.content.LIBRARY_DATA;
const counts={total:data.entries.length,forms:data.entries.reduce((n,e)=>n+e.forms.length,0),composition:data.entries.reduce((n,e)=>n+e.forms.filter(f=>f.composition.enabled).length,0),categories:{},duplicates:{}};
for(const e of data.entries){let key=e.vocabularyClass+':'+e.partOfSpeech;counts.categories[key]=(counts.categories[key]||0)+1;}
for(const field of ['displayLemmaPs','englishSenses']){const m={};for(const e of data.entries){const k=String(e[field]);(m[k]||=[]).push(e.lemmaId)}counts.duplicates[field]=Object.fromEntries(Object.entries(m).filter(([k,v])=>v.length>1));}
fs.writeFileSync('/workspace/audit-evidence/vocabulary.json',JSON.stringify(counts,null,2));
