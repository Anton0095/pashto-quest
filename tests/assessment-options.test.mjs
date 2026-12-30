import assert from 'node:assert/strict';
import {runtime,reset,study} from './runtime-fixture.mjs';
let attempts=0, sizes={};
for(const pace of [8,12,16,20,24])for(const skip of [false,true]){
 const t=runtime({seedSource:()=>12345});
 reset(t,pace);
 for(let day=1;day<=14;day++){
  t.state.day=day;
  for(const zone of skip?['school']:['school','residential','nature','business'])study(t,day,zone);
  t.state.session=null;
  const items=t.questions.selectChallenge(day,{newAttempt:true});
  assert.equal(items.length,day%7?15:25);
  attempts++;
  for(const q of items.filter(q=>q.answerFormat==='select')){
   const card=t.content.wordById[q.id],options=q.choiceOrder;
   const context=JSON.stringify({pace,skip,day,id:q.id,options});
   assert(options.length>=2 && options.length<=4,context);
   assert.equal(new Set(options).size,options.length,context);
   assert.equal(options.filter(v=>t.Q.evaluate(q,card,v)).length,1,context);
   sizes[options.length]=(sizes[options.length]||0)+1;
  }
  t.progression.completeChallengeOnce(t.state.progress,day,items.length);
 }
 console.log(pace,skip,sizes);
}
assert.equal(attempts,140);
console.log('PASS assessment choices',attempts,sizes);
