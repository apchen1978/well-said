import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {kyotoEnding,arrangements,winterLines} from "../codex/js/kyoto.js";
const city=cities[35],group=cityLessons(city);
test("Kyoto follows Bali. The handoffs have three endings but count as one stop",()=>{
  assert.equal(cityHash(city),"#city-kyoto");
  assert.deepEqual(group.map(l=>l.id),["kyoto","nishikiegg","plumrib","kamoreturn"]);
  assert.deepEqual(lessons.slice(159,163),group);
  const state={done:lessons.slice(0,159).map(l=>l.id),last:"oldprint"};
  assert.equal(nextLesson(state).id,"kyoto");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  assert.match(passport(state),/35 \/ 36 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/36 \/ 36 枚/);
  assert.match(stamp(city),/KYOTO/);
  assert.equal(captions.kyoto[0],stories.kyoto.lastLine);
  assert.deepEqual(group[3].branches.map(b=>b.id),Object.keys(arrangements));
  assert.equal(winterLines.at(-1)[2],stories.kyoto.lastLine);
  assert.match(kyotoEnding("kamoreturn-shop"),/九點/);
  assert.match(kyotoEnding("kamoreturn-bridge"),/中午/);
  assert.match(kyotoEnding("kamoreturn-later"),/下個月/);
  assert.doesNotMatch(kyotoEnding("unknown"),/九點/);
});
test("Local Kyoto scenes, memory and workshop recordings are available",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>5000,url);
    return file.length;
  }
  const story=stories.kyoto;
  const images=[story.panorama,story.soundscape.image,"images/"+city.art+".webp","images/kyoto-plum.webp","images/kyoto-together.webp",...group.slice(1).map(l=>"images/city-"+l.id+".webp")];
  assert.equal(new Set(images).size,8);images.forEach(check);
  check("audio/conversations-v1/kyoto-last.mp3");
  check("audio/conversations-v1/kyoto-air.mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/kyoto.js"'));
});
