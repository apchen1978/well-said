import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {brief,checks,taxiLines,fieldNotes} from "../codex/js/makati.js";
const city=cities[32],group=cityLessons(city);
test("Makati follows Barcelona; alternate replies do not count as additional lessons",()=>{
  assert.equal(cityHash(city),"#city-makati");
  assert.deepEqual(group.map(l=>l.id),["makati","greenbelt","makatimeeting","poblacion"]);
  assert.deepEqual(lessons.slice(147,151),group);
  const state={done:lessons.slice(0,147).map(l=>l.id),last:"rosebooks"};
  assert.equal(nextLesson(state).id,"makati");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  assert.match(passport(state),/32 \/ 35 枚/);
  state.done.push(group[3].id);
  assert.match(passport(state),/33 \/ 35 枚/);
  assert.equal(nextLesson(state).id,"cusco");
  assert.match(stamp(city),/MAKATI/);
  assert.equal(captions.makati[0],stories.makati.lastLine);
  assert.equal(taxiLines.at(-1)[2],stories.makati.lastLine);
});
test("minutes distinguish delivery, acceptance, conditional pricing and an update commitment",()=>{
  for(const id of [...group.at(-1).branches.map(b=>b.id),null,"toString","other"]){
    const {body}=brief(id);
    assert.match(body,/target is delivery to the hotel by September 18/);
    assert.match(body,/not confirmed that date/);
    assert.match(body,/5% discount and payment 60 days after acceptance are requests, not approved/);
    assert.equal(body.includes("by noon tomorrow, Manila time"),id==="poblacion-update");
    assert.equal(body.includes("two working days"),id==="poblacion-warning");
    assert.equal(body.includes("possible first phase"),id==="poblacion-split");
  }
  assert.deepEqual(checks.map(row=>row[row[3]+1]),["September 18 is your requested delivery date.","The discount still needs approval.","You requested sixty days from acceptance."]);
});
test("local Makati plates, spoken cues and separate classroom and scene recordings",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const file=readFileSync("codex/"+url);
    assert.ok(file.length>5000,url);
    return file.length;
  }
  const story=stories.makati;
  const images=[story.panorama,story.soundscape.image,"images/"+city.art+".webp",...fieldNotes.map(x=>"images/"+x[0]+".webp"),...group.slice(1).map(l=>"images/city-"+l.id+".webp")];
  assert.equal(new Set(images).size,8);images.forEach(check);
  check("audio/conversations-v1/makati-taxi.mp3");
  for(let i=0;i<3;i++)check("audio/conversations-v1/makati-note"+i+".mp3");
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(story.soundscape.labels[i]&&story.scenes[i]);
  }
  assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/makati.js"'));
});
