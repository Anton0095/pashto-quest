import {setup} from '/workspace/pashto-audit/tests/browser-fixture.mjs';
import fs from 'node:fs';
const samples=[];
for(const width of [320,375,390,430,768,1024,1280,1920]){
const b=await setup({width,rpg:true,bridge:false});
try{await b.page.waitForTimeout(1200);await b.page.screenshot({path:`/workspace/audit-evidence/initial-${width}.png`,fullPage:true});
samples.push({width,stage:'initial',errors:b.errors,geometry:await b.page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth}))});
const enter=b.page.getByRole('button',{name:'Enter the village →',exact:true});if(await enter.isVisible())await enter.click();
await b.page.waitForTimeout(1500);await b.page.screenshot({path:`/workspace/audit-evidence/village-${width}.png`,fullPage:true});
await b.page.getByText('Quick travel',{exact:true}).click();await b.page.getByRole('button',{name:'Begin Library tutorial',exact:true}).click();await b.page.waitForTimeout(300);
await b.page.screenshot({path:`/workspace/audit-evidence/tutorial-${width}.png`,fullPage:true});
}catch(e){samples.push({width,error:String(e)})}finally{await b.close();}
}
fs.writeFileSync('/workspace/audit-evidence/screens.json',JSON.stringify(samples,null,2));
