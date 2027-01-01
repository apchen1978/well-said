import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
const city=cities[29],group=cityLessons(city);
test("Naha follows Beijing and only distinct lessons earn the thirtieth stamp",()=>{
  assert.equal(cityHash(city),"#city-naha");
  assert.deepEqual(group.map(l=>l.id),["naha","tsuboya","naminoue","ninthbowl"]);
  assert.deepEqual(lessons.slice(135,139),group);
  const state={done:lessons.slice(0,135).map(l=>l.id),last:"inkedition"};
  assert.equal(nextLesson(state).id,"naha");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).count,3);
  state.done.push(group[3].id);
  assert.match(passport(state),/30 \/ 32 枚/);
  assert.equal(nextLesson(state).id,"newtaipei");
  assert.match(stamp(city),/NAHA/);
  assert.equal(captions.naha[0],stories.naha.lastLine);
});
test("Naha has independent ambience, clean dialogue, homecoming and a conditional inquiry",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    return readFileSync("codex/"+url);
  }
  for(const url of [stories.naha.panorama,stories.naha.soundscape.image,"audio/conversations-v1/naha-supper.mp3","audio/conversations-v1/naha-sea.mp3"])assert.ok(check(url).length>60000);
  for(const [i,l] of group.entries()){
    const mix=check(conversationRecording(l,"scene")),clean=check(conversationRecording(l,"all"));
    assert.ok(mix.length>clean.length&&clean.length>10000);
    assert.ok(stories.naha.soundscape.labels[i]&&stories.naha.scenes[i]);
  }
  assert.equal(group[0].lines[0][0],"Is that fish really that blue?");
  const [quote,glaze,date]=group.at(-1).branches;
  assert.match(quote.lines[0][0],/quote for eight/);
  assert.match(glaze.lines[2][0],/can’t promise an exact match/);
  assert.match(date.lines[1][0],/estimate/);
  assert.match(group.at(-1).example,/wait for our approval/);
});
