import {runtime,reset,study,beginAttempt,correctAnswer,plain} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';
import fs from 'node:fs';
const t=runtime({seedSource:()=>12345}),data=t.content.LIBRARY_DATA;
const counts={total:data.entries.length,forms:data.entries.reduce((n,e)=>n+e.forms.length,0),composition:data.entries.reduce((n,e)=>n+e.forms.filter(f=>f.composition.enabled).length,0),categories:{},duplicates:{}};
for(const e of data.entries){let key=e.vocabularyClass+':'+e.partOfSpeech;counts.categories[key]=(counts.categories[key]||0)+1;}
for(const field of ['displayLemmaPs','englishSenses']){const m={};for(const e of data.entries){const k=String(e[field]);(m[k]||=[]).push(e.lemmaId)}counts.duplicates[field]=Object.fromEntries(Object.entries(m).filter(([k,v])=>v.length>1));}
fs.writeFileSync('/workspace/audit-evidence/full-question-banks/vocabulary.json',JSON.stringify(counts,null,2));
const samples=[],reward=[];
for(const pace of [8,12,16,20,24])for(const skip of [false,true]){
 reset(t,pace);
 for(let day=1;day<=14;day++){
  t.state.day=day; if(skip)study(t,day,'school');else for(const place of t.content.zoneKeys)study(t,day,place);
  t.state.session=null;const qs=beginAttempt(t,day);
  samples.push({pace,skip,day,pool:t.learning.availableSentences(day).length,questions:qs.map(q=>({kind:q.kind,format:q.answerFormat,direction:q.direction,card:plain(t.content.wordById[q.id]),question:plain(q),choices:q.choiceOrder,tiles:['construct','dialogue'].includes(q.kind)?plain(t.Q.buildTiles(t.content.wordById[q.id],q,day)):null}))});
  for(const q of qs){t.state.session.locked=false;t.learning.submitChallenge(correctAnswer(t,q));t.state.session.index++;}
  const result=t.progression.completeChallengeOnce(t.state.progress,day,[7,14].includes(day)?25:15);
  reward.push({pace,skip,day,xp:t.state.progress.xp,result,status:plain(t.progression.characterStatus(t.state.progress))});
 }
}
fs.writeFileSync('/workspace/audit-evidence/full-question-banks/seeded-samples.json',JSON.stringify(samples,null,2));fs.writeFileSync('/workspace/audit-evidence/full-question-banks/perfect-rewards.json',JSON.stringify(reward,null,2));console.log('samples done',samples.length);
