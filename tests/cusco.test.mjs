import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {exchange,scenes,reveal} from "../codex/js/andes.js";
const city=cities[33],group=cityLessons(city);
test("Cusco follows Makati. Three approaches at the market still earn one stop",()=>{
  assert.equal(cityHash(city),"#city-cusco");
  assert.deepEqual(group.map(l=>l.id),["cusco","sanpedroweave","valleytrain","cloudridge"]);
  assert.deepEqual(lessons.slice(151,155),group);
  const state={done:lessons.slice(0,151).map(l=>l.id),last:"poblacion"};
  assert.equal(nextLesson(state).id,"cusco");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[1].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  assert.match(passport(state),/33 \/ 37 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/34 \/ 37 枚/);
  assert.match(stamp(city),/CUSCO/);
  assert.equal(captions.cusco[0],stories.cusco.lastLine);
  assert.equal(exchange.at(-1)[2],stories.cusco.lastLine);
  assert.match(group[1].branches.at(-1).lines[1][0],/discuss that with our weaving group first/);
  assert.match(reveal(),/type="range"/);
});
test("Peru plates, spoken cues, ridge ambience and four films are locally available",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>5000,url);
    return file.length;
  }
  const story=stories.cusco;
  const images=[story.panorama,story.soundscape.image,"images/"+city.art+".webp","images/andes-clear.webp","images/andes-mist.webp",...scenes.map(x=>"images/"+x[0]+".webp"),...group.slice(1).map(l=>"images/city-"+l.id+".webp")];
  assert.equal(new Set(images).size,10);images.forEach(check);
  check("audio/conversations-v1/cusco-now.mp3");
  check("audio/conversations-v1/cusco-air.mp3");
  for(let i=0;i<4;i++)check("audio/conversations-v1/cusco-note"+i+".mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/andes.js"'));
});
