import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {BUYER_CALLS,buyerLine,result} from "../codex/js/buyer-call.js";
import {risk} from "../codex/js/negotiation-rules.js";
const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url));
const sha=x=>createHash("sha256").update(x).digest("hex");

test("each round offers one way to hold, give and stall, and the coach rules agree on which one gives in",()=>{
  for(const call of Object.values(BUYER_CALLS)){
    assert.equal(call.rounds.length,3);
    for(const round of call.rounds){
      assert.deepEqual(round.map(o=>o[0]).sort(),["give","hold","stall"]);
      for(const [kind,meant,say,reply,zh,effect] of round){
        assert.ok(meant&&say&&reply&&zh&&effect);
        assert.equal(risk(say),kind==="give",say);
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
  assert.ok(bytes<700_000);
});
test("the ending follows the choices",()=>{
  assert.match(result(["hold","hold","hold"])[0],/守住/);
  assert.match(result(["hold","hold","give"])[0],/開心/);
  assert.match(result(["give","hold","hold"])[0],/拉回/);
  assert.match(result(["stall","hold","stall"])[0],/籌碼/);
});
test("the buyer call opens offline",()=>{
  const sw=String(read("sw.js"));
  for(const f of ["buyer-call.html","js/buyer-call.js","js/buyer-call-view.js"])assert.ok(sw.includes(`"${f}"`),f);
});
