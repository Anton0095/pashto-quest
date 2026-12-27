import {runtime,reset,study} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';import fs from 'node:fs';
const t=runtime({seedSource:()=>12345});reset(t,24);let rows=[];
const stat=a=>{a.sort((a,b)=>a-b);return {median:a[9],p95:a[18],samples:a.length}};
for(let day=1;day<=14;day++){t.state.day=day;study(t,day,'school');t.state.session=null;t.progression.activateChallenge(t.state.progress,day);
if([1,7,14].includes(day)){const times=[];let n=0;for(let i=0;i<20;i++){const start=performance.now();const qs=t.questions.selectChallenge(day,{newAttempt:true});times.push(performance.now()-start);n=qs.length;if(n!==t.progression.getChallengeSpec(day).questionCount)throw Error('Invalid benchmark');}rows.push({day,questions:n,assessmentMs:stat(times),saveBytes:Buffer.byteLength(JSON.stringify(t.state.progress))});}
t.progression.completeChallengeOnce(t.state.progress,day,t.progression.getChallengeSpec(day).questionCount);}
fs.writeFileSync('/workspace/audit-evidence/assessment-perf.json',JSON.stringify(rows,null,2));
