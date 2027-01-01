import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {gallery,roseLetter,plates,replies} from "../codex/js/rose-letter.js";
const city=cities[31],group=cityLessons(city);
test("Barcelona follows New Taipei, the reply and exhibition plates never earn extra credit",()=>{
  assert.equal(cityHash(city),"#city-barcelona");
  assert.deepEqual(group.map(l=>l.id),["barcelona","gothiclane","mosaicseat","rosebooks"]);
  assert.deepEqual(lessons.slice(143,147),group);
  const state={done:lessons.slice(0,143).map(l=>l.id),last:"jiufentape"};
  assert.equal(nextLesson(state).id,"barcelona");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).count,3);
  assert.match(passport(state),/31 \/ 36 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/32 \/ 36 枚/);
  assert.equal(nextLesson(state).id,"makati");
  assert.match(stamp(city),/BARCELONA/);
  assert.equal(captions.barcelona[0],stories.barcelona.lastLine);
});
test("eight illustrations, clean and cinematic takes, private letter, spoken suggestions and conditional terms",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>5000,url);
    return file.length;
  }
  const story=stories.barcelona;
  const images=[story.panorama,story.soundscape.image,...plates.map(x=>"images/"+x[0]+".webp"),...group.slice(1).map(l=>"images/city-"+l.id+".webp")];
  assert.equal(new Set(images).size,8);images.forEach(check);
  check("audio/conversations-v1/barcelona-letter.mp3");
  for(let i=0;i<6;i++)check("audio/conversations-v1/barcelona-page"+i+".mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  const [split,returns,trial]=group.at(-1).branches;
  assert.match(split.lines[0][0],/percentage/);
  assert.match(returns.lines[0][0],/return shipping/);
  assert.match(trial.lines[0][0],/subject to our publisher/);
  assert.equal(replies.length,3);assert.match(gallery(),/聖家堂/);
  assert.match(roseLetter(),/今晚先不回/);
  assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/rose-letter.js"'));
});
