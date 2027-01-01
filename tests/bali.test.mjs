import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {sunset,returns} from "../codex/js/bali.js";
const city=cities[34],group=cityLessons(city);
test("Bali follows Cusco. The prints have three endings but count as one stop",()=>{
  assert.equal(cityHash(city),"#city-bali");
  assert.deepEqual(group.map(l=>l.id),["bali","paddybridge","boatphoto","oldprint"]);
  assert.deepEqual(lessons.slice(155,159),group);
  const state={done:lessons.slice(0,155).map(l=>l.id),last:"cloudridge"};
  assert.equal(nextLesson(state).id,"bali");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  assert.match(passport(state),/34 \/ 36 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/35 \/ 36 枚/);
  assert.match(stamp(city),/BALI/);
  assert.equal(captions.bali[0],stories.bali.lastLine);
  assert.deepEqual(group[3].branches.map(b=>b.id),Object.keys(returns));
  assert.match(sunset("oldprint-private"),/不展出/);
  assert.doesNotMatch(sunset("oldprint-each"),/不展出/);
});
test("Local Bali scenes, sunset and beach recordings are available",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>5000,url);
    return file.length;
  }
  const story=stories.bali;
  const images=[story.panorama,story.soundscape.image,"images/"+city.art+".webp","images/bali-tide.webp",...group.slice(1).map(l=>"images/city-"+l.id+".webp")];
  assert.equal(new Set(images).size,7);images.forEach(check);
  check("audio/conversations-v1/bali-sunset.mp3");
  check("audio/conversations-v1/bali-air.mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/bali.js"'));
});
