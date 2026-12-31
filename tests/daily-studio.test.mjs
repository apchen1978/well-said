import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {dailyLine} from "../codex/js/city-cover.js";
import {homeConversation} from "../codex/js/conversation-progress.js";
import {shortTasks} from "../codex/js/short-tasks.js";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {shortExchange} from "../codex/js/city-tape.js";
import {tapePeaks} from "../codex/js/mini-tape.js";
import {voiceDay,remindVoice,markVoice} from "../codex/js/voice-day.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {staticModules} from "../scripts/update-preloads.mjs";

test("daily cue stays stable across visits and prioritizes scheduled practice at local midnight",()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const pick=(day,current)=>dailyLine({current},voiceDay(day),day).lesson.id;
  const first=new Date(2026,11,31,23,52), next=new Date(2027,0,1,0,1);
  assert.equal(pick(first),"taipei");
  assert.equal(pick(first,"studio"),"taipei");
  remindVoice("seoul",first);
  assert.equal(pick(next,"tokyo"),"seoul");
  markVoice("city:seoul:2",next,"seoul");
  assert.equal(pick(next),"seoul");
  assert.equal(pick(new Date(2027,0,2)),"gwangjang");
  assert.equal(data.has("wellsaid.conversations.v1"),false);
  data.clear();
  assert.equal(pick(first,"studio"),"studio");
  data.set("wellsaid.daily-line.v1","{");
  assert.equal(pick(first),"taipei");
  globalThis.localStorage.getItem=()=>{throw Error("blocked")};
  globalThis.localStorage.setItem=()=>{throw Error("blocked")};
  assert.equal(pick(first),"taipei");
});

test("the speaking entry can load without the quiz bank and its dependencies are available offline",()=>{
  const files=staticModules("city-cover.js");
  const worker=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  assert.ok(files.includes("voice-meter.js"));
  for(const name of ["vocabulary.js","grammar.js","official-listening.js","course-view.js"])
    assert.ok(!files.includes(name));
  for(const name of files){
    assert.ok(isAllowedPath("/js/"+name),name);
    assert.ok(worker.includes('"js/'+name+'"'),name);
  }
});

test("all city tasks keep the partner clip, full lesson and practice action together",()=>{
  for(const city of cities)for(const lesson of cityLessons(city)){
    const partner=shortExchange(lesson).lines[0];
    const html=homeConversation(city.lesson,{done:[]},{
      directLesson:true,chosen:lesson,task:shortTasks[lesson.id],phase:"今日口說",
      preview:()=>[partner.en,partner.zh]
    });
    for(const expected of ["今日口說 · "+city.name, shortTasks[lesson.id], partner.en,
      'data-quick="'+lesson.id+'"','href="conversation.html#'+lesson.id+'"','data-guide="passport"'])
      assert.ok(html.includes(expected),lesson.id+" "+expected);
  }
});

test("voice postcard envelopes retain peaks from both polarities and silence",()=>{
  assert.deepEqual([...tapePeaks(Float32Array.of(0,.5,-.75,0,0,0),3)],[.5,.75,0]);
  assert.equal(tapePeaks(new Float32Array(1200)).every(n=>n===0),true);
});

test("the new day uses unfinished city progress, then the next uncompleted scene",()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  try{
    const pick=(day,state)=>dailyLine(state,voiceDay(day),day).lesson.id;
    const first=new Date(2027,0,1), second=new Date(2027,0,2), third=new Date(2027,0,3);
    assert.equal(pick(first,{}),"taipei");
    assert.equal(pick(second,{current:"prague",done:[]}),"prague");
    assert.equal(pick(third,{last:"prague",done:["prague"]}),"twocoffees");
    remindVoice("marrakech",second);
    assert.equal(pick(third,{current:"prague",done:[]}),"marrakech");
    assert.equal(data.has("wellsaid.conversations.v1"),false);
  }finally{delete globalThis.localStorage}
});
