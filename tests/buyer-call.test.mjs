import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {BUYER_CALLS,buyerLine,result,best,remember} from "../codex/js/buyer-call.js";
import * as one from "../codex/js/negotiation-rules.js";
import * as two from "../codex/js/negotiation-ep2.js";
import * as three from "../codex/js/negotiation-ep3.js";
import * as four from "../codex/js/negotiation-ep4.js";
const SCENE={1:one,2:two,3:three,4:four};
const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url));
const sha=x=>createHash("sha256").update(x).digest("hex");

test("each round offers one way to hold, give and stall, and the coach rules agree on which one gives in",()=>{
  for(const call of Object.values(BUYER_CALLS)){
    assert.equal(call.rounds.length,3);
    for(const round of call.rounds){
      assert.deepEqual(round.map(o=>o[0]).sort(),["give","hold","stall"]);
      for(const [kind,meant,say,reply,zh,effect] of round){
        assert.ok(meant&&say&&reply&&zh&&effect);
        assert.equal(SCENE[call.scene].risk(say),kind==="give",say);
      }
    }
    assert.ok(new Set(call.rounds.map(r=>r.findIndex(o=>o[0]==="hold"))).size>1,"the best answer is not always in the same place");
  }
});
test("every line has a recording that matches its text",()=>{
  const manifest=JSON.parse(read("audio/buyer-calls-v1/manifest.json"));
  let bytes=0;
  const check=(id,key,text)=>{
    const file=read(buyerLine(id,key)),entry=manifest[`${id}-${key}`];
    assert.equal(entry.text,sha(text),key);assert.equal(entry.audio,sha(file),key);bytes+=file.length;
  };
  for(const [id,call] of Object.entries(BUYER_CALLS)){
    check(id,"open",call.opening[0]);
    call.rounds.forEach((round,r)=>round.forEach(o=>{check(id,`${r}-${o[0]}`,o[3]);if(o[0]==="hold")check(id,`${r}-say`,o[2]);}));
  }
  assert.ok(bytes<700_000*Object.keys(BUYER_CALLS).length);
});
test("the ending follows the choices",()=>{
  assert.match(result(["hold","hold","hold"])[0],/守住/);
  assert.match(result(["hold","hold","give"])[0],/開心/);
  assert.match(result(["give","hold","hold"])[0],/拉回/);
  assert.match(result(["stall","hold","stall"])[0],/籌碼/);
});
test("four buyers, four topics, four voices, each with portraits and endings of their own",()=>{
  const calls=Object.entries(BUYER_CALLS);
  assert.equal(calls.length,4);
  for(const key of ["scene","voice","topic","name"])assert.equal(new Set(calls.map(([,c])=>c[key])).size,4,key);
  for(const [id,call] of calls){
    assert.equal(call.ends.length,4,id);
    assert.ok(["他","她"].includes(call.they));
    for(const mood of ["","-open","-skeptical"])assert.ok(read(`images/call-${id}${mood}.webp`).length<25_000,id+mood);
    assert.equal(result(["hold","hold","hold"],call.ends),call.ends[0]);
    assert.equal(result(["hold","give","hold"],call.ends),call.ends[2]);
  }
});
test("the list remembers the best call, not the latest",()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  assert.deepEqual(best(),{});
  remember("rahul",["hold","hold","give"]);remember("rahul",["give","give","give"]);
  assert.deepEqual(best(),{rahul:2});
  data.set("wellsaid.buyer-calls.v1","{");
  assert.deepEqual(best(),{});
});
test("the buyer call opens offline",()=>{
  const sw=String(read("sw.js"));
  for(const f of ["buyer-call.html","js/buyer-call.js","js/buyer-call-view.js"])assert.ok(sw.includes(`"${f}"`),f);
});
