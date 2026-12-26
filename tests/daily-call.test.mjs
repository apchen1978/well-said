import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const data=new Map();
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
const {CALLS,callFor,callCardHtml,markAnswered,answeredToday}=await import("../codex/js/daily-call.js");
const {conversationRole,conversationRecording}=await import("../codex/js/conversations.js");
const at=(d,h)=>new Date(2026,11,d,h).getTime();

test("every call opens with the caller, alternates turns and has its recordings",()=>{
  assert.equal(new Set(CALLS.map(c=>c.id)).size,CALLS.length);
  for(const {id,lesson,from,brief} of CALLS){
    assert.ok(lesson,id);assert.ok(from&&brief);
    assert.equal(lesson.lines.length%2,0,id);
    lesson.lines.forEach((_,i)=>{
      assert.equal(conversationRole(lesson,i),i%2?"M":"W",id);
      assert.ok(existsSync(new URL("../codex/"+conversationRecording(lesson,i),import.meta.url)),id+i);
    });
  }
});
test("one call all day, another tomorrow, and all of them within a cycle",()=>{
  assert.equal(callFor(at(27,0)).id,callFor(at(27,23)).id);
  assert.notEqual(callFor(at(27,12)).id,callFor(at(28,12)).id);
  assert.equal(new Set(CALLS.map((_,i)=>callFor(at(1+i,12)).id)).size,CALLS.length);
});
test("the home card changes once today's call is done and is fresh the next day",()=>{
  assert.match(callCardHtml(at(27,9)),/打電話給你/);
  markAnswered(at(27,10));
  assert.equal(answeredToday(at(27,22)),true);
  assert.match(callCardHtml(at(27,22)),/接完了/);
  assert.match(callCardHtml(at(28,8)),/打電話給你/);
});
test("the call page works offline",()=>{
  const sw=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  for(const f of ["call.html","call.css","js/call-view.js","js/daily-call.js"])assert.ok(sw.includes(`"${f}"`),f);
});
