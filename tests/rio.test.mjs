import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons,cityHash,lessons,conversationRecording} from "../codex/js/conversations.js";
import {cityRecord,passport,stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {captions} from "../codex/js/journey-postcards.js";
import {nextLesson} from "../codex/js/conversation-progress.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {endings,scenes,rioEnding,endingKey} from "../codex/js/rio.js";
import {broadcast,cues} from "../codex/js/rio-tape.js";
import {tapeWav} from "../codex/js/mini-tape.js";
const city=cities[36],group=cityLessons(city);
test("Rio follows Kyoto, counts the match once and keeps three different endings",()=>{
  assert.equal(cityHash(city),"#city-rio");
  assert.deepEqual(lessons.slice(163,167),group);
  assert.deepEqual(group.map(l=>l.id),["rio","bondinho","ipanemalive","sugarloaf"]);
  const state={done:lessons.slice(0,163).map(l=>l.id),last:"kamoreturn"};
  assert.equal(nextLesson(state).id,"rio");
  state.done.push(...group.slice(0,3).map(l=>l.id),...group[3].branches.map(b=>b.id));
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  assert.match(passport(state),/36 \/ 37 枚/);
  state.done.push("sugarloaf");
  assert.match(passport(state),/37 \/ 37 枚/);
  assert.match(stamp(city),/RIO/);
  assert.equal(captions.rio[0],stories.rio.lastLine);
  assert.equal(scenes.common.at(-1)[2],stories.rio.lastLine);
  assert.match(group[2].cast.M,/Lucas/);
  assert.deepEqual(group[3].branches.map(b=>endingKey(b.id)),Object.keys(endings));
  for(const key of Object.keys(endings)){
    const html=rioEnding("sugarloaf-"+key);
    assert.ok(html.includes(endings[key][0]));
    assert.ok(html.includes('data-nt="rio-'+key+'"'));
    assert.equal((html.match(/data-rio-ending=/g)||[]).length,1);
  }
  assert.doesNotMatch(rioEnding("unknown"),/data-rio-ending=/);
});
test("Rio uses ten distinct local plates and voiced codas",()=>{
  function check(url){
    assert.ok(isAllowedPath("/"+url),url);
    const bytes=readFileSync("codex/"+url).length;assert.ok(bytes>5000,url);return bytes;
  }
  const films=["rio-dawn","life-rio",...group.slice(1).map(l=>"city-"+l.id),"rio-pass","rio-goal",...Object.keys(endings).map(k=>"rio-"+k)];
  assert.equal(new Set(films).size,10);
  films.forEach(f=>check("images/"+f+".webp"));
  for(const [i,l] of group.entries()){
    assert.ok(check(conversationRecording(l,"scene"))>check(conversationRecording(l,"all")));
    assert.ok(stories.rio.soundscape.labels[i]&&stories.rio.scenes[i]);
  }
  for(const name of ["air","demo",...Object.keys(scenes)])check("audio/conversations-v1/rio-"+name+".mp3");
  for(const file of ["rio.js","rio-tape.js"])assert.ok(readFileSync("codex/sw.js","utf8").includes('"js/'+file+'"'));
});
test("Commentary adds both signals, preserves long takes and crowd tails, WAV length is exact",async()=>{
  const a=Float32Array.of(.2,.2,0,-.2),b=Float32Array.of(0,.5,.5,.5,.25);
  const mix=broadcast(a,b);
  assert.ok(mix[1]>mix[0]&&mix[0]>mix[2]&&mix[3]<0&&mix[4]>0);
  assert.equal(broadcast(b,a).length,5);
  assert.ok(mix.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
  assert.throws(()=>broadcast([],b));
  const raw=Buffer.from(await tapeWav([mix],48000).arrayBuffer());
  assert.equal(raw.toString("ascii",0,4),"RIFF");assert.equal(raw.readUInt32LE(40),mix.length*2);
  assert.equal(raw.length,44+mix.length*2);
  assert.equal(cues[3][0],8.8);
});
