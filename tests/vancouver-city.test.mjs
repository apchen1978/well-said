import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cities, lessons, cityLessons, cityOf, cityHash, conversationRole } from "../codex/js/conversations.js";
import { cityRecord, passport, stamp } from "../codex/js/city-guide.js";
import { stories } from "../codex/js/city-stories.js";
import { locations } from "../codex/js/journey.js";
import { captions } from "../codex/js/journey-postcards.js";
import { nextLesson } from "../codex/js/conversation-progress.js";
import { shortTasks, speakingSkills } from "../codex/js/short-tasks.js";
import { encores } from "../codex/js/city-encores.js";

test("Vancouver is the 28th city and a branch does not earn a stamp",()=>{
  const city=cities[27];
  assert.equal(city.lesson,"vancouver");
  assert.equal(cities.length,31);
  const group=cityLessons(city);
  assert.deepEqual(group.map(l=>l.id),["vancouver","granvillemarket","seawallwalk","gastowntrial"]);
  assert.equal(lessons.length,143);
  assert.equal(lessons[126].id,"lastframe");
  assert.equal(cityHash(city),"#city-vancouver");
  const state={done:lessons.slice(0,127).map(l=>l.id),last:"lastframe"};
  assert.equal(nextLesson(state).id,"vancouver");
  assert.match(passport(state),/27 \/ 31 枚/);
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push(group[3].id);
  assert.equal(cityRecord(city,state).earned,true);
  assert.match(passport(state),/28 \/ 31 枚/);
  assert.equal(nextLesson(state).id,"beijing");
  assert.equal(cityOf("gastowntrial"),city);
  assert.deepEqual(locations.vancouver,[-123.12,49.28,"北美洲"]);
  assert.match(stamp(city),/VANCOUVER/);
  assert.equal(stories.vancouver.scenes.length,4);
  assert.equal(captions.vancouver[0],stories.vancouver.lastLine);
  assert.ok(readFileSync(new URL("../codex/"+stories.vancouver.panorama,import.meta.url)).length>10000);
  for(const lesson of group){
    assert.ok(shortTasks[lesson.id] && speakingSkills[lesson.id]);
    if(lesson.branches){
      for(const b of lesson.branches){
        assert.equal(conversationRole(b,0),"M");
        assert.equal(encores[b.id].length,1);
      }
    } else assert.equal(encores[lesson.id].length,2);
  }
});
