import fs from 'node:fs';import {runtime} from '/workspace/pashto-audit/tests/runtime-fixture.mjs';
const t=runtime(),d=t.content.LIBRARY_DATA,rows=[];
for(const e of d.entries){let peers=d.entries.filter(x=>x.lemmaId!==e.lemmaId&&x.displayLemmaPs===e.displayLemmaPs);if(!peers.length)continue;
const card=t.content.wordById['library-card:'+e.lemmaId];if(!card)continue;
for(const other of peers){const c=t.content.wordById['library-card:'+other.lemmaId];rows.push({target:e.lemmaId,other:other.lemmaId,pashto:card.ps,expected:card.en,context:card.recallContext||null,otherEnglish:c?.en,acceptedOther:c&&t.Q.evaluate({kind:'word',direction:'ps-en'},card,c.en)});}}
const sell=d.entries.filter(e=>e.englishSenses.includes('To sell'));for(const e of sell)for(const other of sell.filter(x=>x!==e)){const a=t.content.wordById['library-card:'+e.lemmaId],b=t.content.wordById['library-card:'+other.lemmaId];rows.push({target:e.lemmaId,other:other.lemmaId,english:a.en,pashto:a.ps,otherPashto:b.ps,acceptedOther:t.Q.evaluate({kind:'word',direction:'en-ps'},a,b.ps)});}
fs.writeFileSync('/workspace/audit-evidence/ambiguities.json',JSON.stringify(rows,null,2));console.log(rows);
