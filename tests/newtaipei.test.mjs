import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
const city=cities[30],group=cityLessons(city);
test("New Taipei follows Naha, with four stamps' stops independent of Taipei",()=>{
  assert.equal(cityHash(city),"#city-new-taipei");
  assert.deepEqual(group.map(l=>l.id),["newtaipei","linwindow","sanchong","jiufentape"]);
  assert.deepEqual(lessons.slice(139,143),group);
  const state={done:lessons.slice(0,139).map(l=>l.id),last:"ninthbowl"};
  assert.equal(nextLesson(state).id,"newtaipei");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).count,3);
  assert.match(passport(state),/30 \/ 37 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/31 \/ 37 枚/);
  assert.equal(nextLesson(state).id,"barcelona");
  assert.match(stamp(city),/NEW TAIPEI CITY/);
  assert.equal(captions.newtaipei[0],stories.newtaipei.lastLine);
});
test("the two night views, separate sound beds, spoken lines and release decisions are available",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>6000,url);
    return file.length;
  }
  const story=stories.newtaipei;
  for(const url of [story.panorama,story.soundscape.image,"images/banqiao-dusk.webp","audio/conversations-v1/newtaipei-home.mp3"])check(url);
  for(let n=0;n<3;n++)check("audio/conversations-v1/newtaipei-night"+n+".mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    check(conversationRecording(l,"air"));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  const [privateOnly,venue,sample]=group.at(-1).branches;
  assert.match(privateOnly.lines[1][0],/keep it in the family/);
  assert.match(venue.lines[1][0],/leave online use out/);
  assert.match(sample.example,/without your permission/);
});
