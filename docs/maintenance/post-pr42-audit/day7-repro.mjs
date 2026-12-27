import fs from 'node:fs';import {runtime} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';import {setup} from '/workspace/pashto-audit/tests/browser-fixture.mjs';
const t=runtime();t.state.progress.tutorialDone=true;for(let day=1;day<=7;day++){t.state.progress.complete[day+'-school']=true;t.progression.activateChallenge(t.state.progress,day);t.progression.completeChallengeOnce(t.state.progress,day,day===7?25:15);}
const fixture=`state.progress=${JSON.stringify(t.state.progress)};state.day=7;RPG_WORLD_DATA.firstDay=7;`;
const b=await setup({rpg:true,width:1280,bridge:false,transform:h=>h.replace('const rpg = RPG_ENABLED ?',fixture+'const rpg = RPG_ENABLED ?')});try{
await b.page.waitForFunction(()=>document.getElementById('rpgCanvas').dataset.phaser);await b.page.getByText('Quick travel',{exact:true}).click();
const text=await b.page.locator('#worldScreen').innerText();if(!text.includes('DAY 7'))throw Error('Wrong day fixture');fs.writeFileSync('/workspace/audit-evidence/day7-guidance-confirmed.json',JSON.stringify({text},null,2));await b.page.screenshot({path:'/workspace/audit-evidence/day7-guidance-confirmed.png',fullPage:true});
}finally{await b.close()}
