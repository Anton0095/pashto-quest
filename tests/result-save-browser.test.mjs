import assert from 'node:assert/strict';
import {setup} from './browser-fixture.mjs';
const b=await setup({rpg:false,width:375});
const p=b.page;
try {
  for(const failure of [false,true]){
    await p.reload();
    await p.evaluate(async()=>{
      const t=__test;
      t.reset();t.state.progress.tutorialDone=true;t.state.progress.complete['1-school']=true;
      await t.storage.save();
      void navigator.locks.request('pashto-town-days-v1',()=>new Promise(resolve=>{window.releaseWrite=resolve;}));
    });
    await p.waitForFunction(()=>!!window.releaseWrite);
    await p.evaluate(()=>{
      const t=__test;
      t.state.session={mode:'challenge',loop:1,questions:Array(15).fill({}),answered:15,correctCount:12,earned:0};
      t.challenge.finishChallenge();
    });
    const result=p.locator('#resultNext');
    assert.match(await result.innerText(),/Saving progress/);
    assert.doesNotMatch(await result.innerText(),/Progress saved/);
    await p.evaluate(async fail=>{
      if(fail)Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
      window.releaseWrite();await __test.storage.settled();
    },failure);
    assert.match(await result.innerText(),failure?/Retry saving/:/Progress saved/);
    if(failure)assert.doesNotMatch(await result.innerText(),/Progress saved/);
  }
  console.log('PASS blocked, confirmed and failed result saves');
} finally {await b.close();}
