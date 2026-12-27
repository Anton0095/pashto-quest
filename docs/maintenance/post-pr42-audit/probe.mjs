import {runtime,reset,study,beginAttempt,correctAnswer,plain} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';
import fs from 'node:fs';
const t=runtime({seedSource:()=>12345}),data=t.content.LIBRARY_DATA;
const counts={total:data.entries.length,forms:data.entries.reduce((n,e)=>n+e.forms.length,0),composition:data.entries.reduce((n,e)=>n+e.forms.filter(f=>f.composition.enabled).length,0),categories:{},duplicates:{}};
for(const e of data.entries){let key=e.vocabularyClass+':'+e.partOfSpeech;counts.categories[key]=(counts.categories[key]||0)+1;}
for(const field of ['displayLemmaPs','englishSenses']){const m={};for(const e of data.entries){const k=String(e[field]);(m[k]||=[]).push(e.lemmaId)}counts.duplicates[field]=Object.fromEntries(Object.entries(m).filter(([k,v])=>v.length>1));}
fs.writeFileSync('/workspace/audit-evidence/vocabulary.json',JSON.stringify(counts,null,2));
let gaps=[],duplicates=[],scenarios=0;
for(let switchDay=2;switchDay<=13;switchDay++)for(const before of [8,12,16,20,24])for(const after of [8,12,16,20,24]){
 reset(t,before);let assigned=new Set();
 for(let day=1;day<=14;day++){
  if(day===switchDay)t.E.setPace(t.state.progress,after,day);
  const p=t.E.ensurePlan(t.state.progress,data,day),ids=Object.values(p.locationAssignments).flat();
  if(p.contentGap)gaps.push({switchDay,before,after,day,shortfalls:plain(p.shortfalls),assigned:ids.length});
  for(const id of ids){if(assigned.has(id))duplicates.push({switchDay,before,after,day,id});assigned.add(id)}
 }
 scenarios++;
}
fs.writeFileSync('/workspace/audit-evidence/pace-changes.json',JSON.stringify({scenarios,plans:scenarios*14,gaps,duplicates},null,2));
console.log({counts,scenarios,gaps:gaps.length,duplicates:duplicates.length});
const samples=[],reward=[];
for(const pace of [8,12,16,20,24])for(const skip of [false,true]){
 reset(t,pace);
 for(let day=1;day<=14;day++){
  t.state.day=day; if(skip)study(t,day,'school');else for(const place of t.content.zoneKeys)study(t,day,place);
  t.state.session=null;const qs=beginAttempt(t,day);
  samples.push({pace,skip,day,pool:t.learning.availableSentences(day).length,questions:qs.map(q=>({kind:q.kind,format:q.answerFormat,direction:q.direction,card:plain(t.content.wordById[q.id]),choices:q.choiceOrder}))});
  for(const q of qs){t.state.session.locked=false;t.learning.submitChallenge(correctAnswer(t,q));t.state.session.index++;}
  const result=t.progression.completeChallengeOnce(t.state.progress,day,[7,14].includes(day)?25:15);
  reward.push({pace,skip,day,xp:t.state.progress.xp,result,status:plain(t.progression.characterStatus(t.state.progress))});
 }
}
fs.writeFileSync('/workspace/audit-evidence/seeded-samples.json',JSON.stringify(samples,null,2));fs.writeFileSync('/workspace/audit-evidence/perfect-rewards.json',JSON.stringify(reward,null,2));console.log('samples done',samples.length);
