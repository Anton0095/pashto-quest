import {build} from 'esbuild'
import {plugin} from './bridge.mjs'
import assert from 'node:assert/strict'
const code=(await build({entryPoints:['school.ts'],write:false,plugins:[plugin],bundle:true,format:'esm'})).outputFiles[0].text
const {school,validEducation,freshEducation,book,fresh}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const p=freshEducation(),s=school(p)
console.log(s.concept)
s.begin()
console.log(Object.keys(p.library.grammar))
for(const id of [book,fresh]){
s.preview(id)
assert(!s.stat(id).totalAttempts)
assert.throws(()=>s.answer(id,'book'))
s.ack(id)
assert(!s.answer(id,'wrong').correct)
assert.equal(s.stat(id).stage,0)
assert(s.answer(id,s.card(id).en).correct)
assert.equal(s.stat(id).stage,1)
const xp=p.xp
assert.equal(s.answer(id,s.card(id).en).gain,0)
assert.equal(xp,p.xp)
assert(validEducation(JSON.parse(JSON.stringify(p))))
}
console.log('passed',s.sentence()?.en,s.choices(book))
