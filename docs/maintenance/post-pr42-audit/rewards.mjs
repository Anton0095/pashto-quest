import {runtime,reset,study,beginAttempt,correctAnswer} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';import fs from 'node:fs';
const rows=[],t=runtime({seedSource:()=>12345});
for(const route of ['minimum','normal','perfect','early','revision']){
reset(t,24);t.state.progress.tutorialDone=false;t.state.session={mode:'tutorial',firstAsked:new Set(),passed:new Set(),earned:0,firstCorrect:0,answered:0,tutorialResponses:0,attemptId:1};
// This model records tutorial as an explicit 4×10 once-only reward +25 completion.
for(let i=0;i<4;i++)t.progression.awardXP(t.state.progress,'audit-tutorial:'+i,10);
t.progression.completeLessonOnce(t.state.progress,'tutorial','tutorial',true,4);
for(let day=1;day<=7;day++){
t.state.session=null;t.state.day=day;
for(const place of ['minimum','early'].includes(route)?['school']:t.content.zoneKeys)study(t,day,place);
t.state.session=null;const qs=beginAttempt(t,day),pass=t.progression.getChallengeSpec(day).passCount;
for(let i=0;i<qs.length;i++){t.state.session.locked=false;t.learning.submitChallenge(route==='perfect'||i<pass?correctAnswer(t,qs[i]):'audit wrong');t.state.session.index++;}
t.progression.completeChallengeOnce(t.state.progress,day,route==='perfect'?qs.length:pass);
const before=t.state.progress.xp;
if(route==='revision')for(const place of t.content.zoneKeys)study(t,day,place);
rows.push({route,day,xp:t.state.progress.xp,revisionGain:t.state.progress.xp-before,level:t.progression.characterStatus(t.state.progress).level});
}}
fs.writeFileSync('/workspace/audit-evidence/rewards.json',JSON.stringify(rows,null,2));
