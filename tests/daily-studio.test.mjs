import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {dailyLine} from "../codex/js/city-cover.js";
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
