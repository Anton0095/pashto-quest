import fs from 'node:fs';import {setup} from '/workspace/pashto-audit/tests/browser-fixture.mjs';
const b=await setup({rpg:false,width:375});try{
await b.page.evaluate(async()=>{const t=__test;t.reset();t.state.progress.tutorialDone=true;t.state.progress.complete['1-school']=true;await t.storage.save();void navigator.locks.request('pashto-town-days-v1',{mode:'exclusive'},()=>{window.__held=true;return new Promise(r=>window.__release=r)});});
await b.page.waitForFunction(()=>window.__held);
const pending=await b.page.evaluate(()=>{const t=__test;t.state.session={mode:'challenge',loop:1,questions:Array(15).fill({}),answered:15,correctCount:12,earned:0};t.challenge.finishChallenge();return {pending:t.storage.pending,problem:t.storage.persistenceProblem,text:document.getElementById('resultNext').innerText};});
await b.page.screenshot({path:'/workspace/audit-evidence/pending-save.png',fullPage:true});
const after=await b.page.evaluate(async()=>{Storage.prototype.setItem=()=>{throw new DOMException('Audit quota simulation','QuotaExceededError')};window.__release();await __test.storage.settled();return {problem:__test.storage.persistenceProblem,text:document.getElementById('resultNext').innerText,warning:document.getElementById('saveWarning').innerText}});
fs.writeFileSync('/workspace/audit-evidence/save-repro.json',JSON.stringify({pending,after},null,2));await b.page.screenshot({path:'/workspace/audit-evidence/failed-save.png',fullPage:true});
}finally{await b.close()}
