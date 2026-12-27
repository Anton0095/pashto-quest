import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => JSON.parse(readFileSync('content/'+name+'.json','utf8'));
const {days,events}=read('RPG_WORLD');
const curriculum=read('LEARNING_CURRICULUM').days;
for(const day of Object.values(days)){
  const lesson=curriculum[day.day-1];
  const school=lesson.lessons.find(l=>l.location==='school');
  assert.equal(day.guidance.character,school.teacher);
  assert(day.guidance.before.includes(school.teacher));
  assert(lesson.intro.includes(school.teacher));
  if(day.day>1)assert.match(events[day.routes.skip.event].lines[0],/After School/);
}
assert.match(events['day4-finale'].lines[0],/friend/);
assert(!curriculum[5].lessons.find(l=>l.location==='school').participants.includes('Medina'));
assert.match(curriculum[5].story,/Hills, where she introduces/);
assert.doesNotMatch(days[7].guidance.passed,/sleep|next day/i);
for(const lesson of curriculum[13].lessons)assert.doesNotMatch(lesson.introduction,/learn new|introduces/i);
console.log('PASS school guidance, shortcut wording, friend role-play, Hills introduction, graduation and review');
