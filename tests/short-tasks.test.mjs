import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shortTasks,speakingSkills} from "../codex/js/short-tasks.js";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {markRead,lastRead,remindVoice,voiceDay} from "../codex/js/voice-day.js";

test("every city short exchange has a contextual task and remains offline",()=>{
  assert.deepEqual(Object.keys(shortTasks).sort(),cities.flatMap(cityLessons).map(l=>l.id).sort());
  assert.equal(new Set(Object.values(shortTasks)).size,148);
  assert.deepEqual(Object.keys(speakingSkills).sort(),Object.keys(shortTasks).sort());
  assert.ok(Object.values(speakingSkills).every(s=>s.length>3 && s.length<30 && !/[<>]/.test(s)));
  assert.ok(Object.values(shortTasks).every(s=>s.length<45&&!/[<>]/.test(s)));
  assert.match(shortTasks.hk,/中環/);
  assert.match(shortTasks.mockroom,/幾間/);
  assert.match(readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8"),/"js\/short-tasks.js"/);
});
test("self-confirmed reading clears only due prompts and never invents a recording, time or stamp",()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const d=new Date(2026,11,31,18), tomorrow=new Date(2027,0,1,8);
  remindVoice("hk",d);
  assert.ok(markRead("hk",d));
  assert.equal(lastRead(d),"hk");
  assert.equal(lastRead(tomorrow),null);
  assert.equal(voiceDay(d).again.hk,"2027-01-01");
  markRead("hk",tomorrow);
  assert.deepEqual(voiceDay(tomorrow).again,{});
  assert.equal(voiceDay(tomorrow).done.length,0);
  assert.deepEqual([...data.keys()].sort(),["wellsaid.read-along.v1","wellsaid.voice-day.v1"]);
  globalThis.localStorage.setItem=()=>{throw Error("storage blocked")};
  assert.equal(markRead("hk",d),false);
});
