import fs from 'node:fs';import {setup} from '/workspace/pashto-audit/tests/browser-fixture.mjs';
const b=await setup({rpg:true,width:1280,transform:h=>h.replace('// @TEST_HOOK','window.__audit={rpg,ui,challenge}; // @TEST_HOOK')});
try{
const r=await b.page.evaluate(async()=>{
const t=__test;t.state.progress=t.progression.fresh();t.state.progress.tutorialDone=true;
for(let day=1;day<=7;day++){t.state.progress.complete[day+'-school']=true;t.progression.activateChallenge(t.state.progress,day);t.progression.completeChallengeOnce(t.state.progress,day,day===7?25:15);}
await t.storage.save();t.state.day=7;t.world.startWorld();return {day:t.state.day,status:t.progression.characterStatus(t.state.progress)};
});
await b.page.waitForTimeout(700);await b.page.getByText('Quick travel',{exact:true}).click();
fs.writeFileSync('/workspace/audit-evidence/day7-guidance.json',JSON.stringify({fixture:r,text:await b.page.locator('#worldScreen').innerText()},null,2));await b.page.screenshot({path:'/workspace/audit-evidence/day7-guidance.png',fullPage:true});
}catch(e){fs.writeFileSync('/workspace/audit-evidence/repro-error.txt',String(e))}finally{await b.close()}
