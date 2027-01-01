import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRole,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
const city=cities[28],group=cityLessons(city);
test("Beijing is city 29; branches and the wall plate never add a stamp",()=>{
  assert.equal(cityHash(city),"#city-beijing");
  assert.deepEqual(group.map(x=>x.id),["beijing","paperlight","paperbird","inkedition"]);
  assert.deepEqual(lessons.slice(131,135),group);
  const state={done:lessons.slice(0,131).map(l=>l.id),last:"gastowntrial"};
  assert.equal(nextLesson(state).id,"beijing");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).count,3);
  state.done.push(group[3].id);
  assert.match(passport(state),/29 \/ 31 枚/);
  assert.equal(nextLesson(state).id,"naha");
  assert.match(stamp(city),/BEIJING/);
  assert.equal(captions.beijing[0],stories.beijing.lastLine);
});
test("separate cinema and classroom takes, phone, prints and three conditional responses",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    assert.ok(readFileSync("codex/"+url).length>8000,url);
  }
  check(stories.beijing.panorama);check(stories.beijing.soundscape.image);
  check("audio/conversations-v1/beijing-phone.mp3");
  for(const [i,l] of group.entries()){
    check(conversationRecording(l,"scene"));check(conversationRecording(l,"all"));
    assert.ok(stories.beijing.soundscape.labels[i]);
    assert.ok(stories.beijing.scenes[i]);
  }
  const b=group[3].branches;
  assert.deepEqual(b.map(x=>conversationRole(x,0)),["M","M","M"]);
  assert.match(b[0].lines[0][0],/check with my mother/);
  assert.match(b[1].lines[0][0],/If we get permission/);
  assert.match(b[2].lines[0][0],/can’t confirm delivery/);
});
