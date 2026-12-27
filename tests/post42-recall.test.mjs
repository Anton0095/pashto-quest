import assert from 'node:assert/strict';
import {runtime} from './runtime-fixture.mjs';
const t=runtime();
const {entries}=t.content.LIBRARY_DATA;
const cards=e=>['library-card:'+e.lemmaId,'library-form:'+e.forms[0].formId].map(id=>t.content.wordById[id]);
const word={kind:'word',direction:'en-ps'};
let samePs=0,sameEn=0;
for(const [i,a] of entries.entries())for(const b of entries.slice(i+1)){
  const shared=a.displayLemmaPs===b.displayLemmaPs;
  const english=a.englishSenses[0]===b.englishSenses[0];
  if(!shared&&!english)continue;
  if(shared)samePs++;
  if(english)sameEn++;
  for(const [x,y] of [[a,b],[b,a]])for(const c of cards(x)){
    if(english && c.en==='To sell'){
      assert(t.Q.evaluate(word,c,y.displayLemmaPs));
      assert(!t.Q.evaluate({...word,kind:'construct'},c,y.displayLemmaPs));
      assert(!t.Q.evaluate(word,c,'کور'));
    }else{
      assert(c.recallContext,c.id);
      assert.notEqual(c.recallContext,cards(y)[0].recallContext);
      if(shared)assert(!t.Q.evaluate({...word,direction:'ps-en'},c,y.englishSenses[0]));
    }
  }
}
assert.equal(samePs,11);
assert.equal(sameEn,5);
console.log('PASS 11 shared spellings and 5 shared English targets, both card types');
