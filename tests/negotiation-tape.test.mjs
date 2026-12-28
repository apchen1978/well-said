import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {BUYER_CALLS,buyerLine} from "../codex/js/buyer-call.js";
import {coaching,goals,focusRound,promptAt,callSources,reflection} from "../codex/js/tape-coaches.js";
import {sceneBuyer} from "../codex/js/negotiation-tape.js";
import {isAllowedPath} from "../codex/serve.mjs";

const read=name=>readFileSync(new URL("../codex/"+name,import.meta.url),"utf8");
const kinds=["hold","give","stall"];

test("each scene has three distinct language and negotiation coaching targets tied to recorded models",()=>{
  const phrases=new Set();
  for(const [id,buyer] of Object.entries(BUYER_CALLS)){
    assert.equal(sceneBuyer(buyer.scene),id);
    assert.equal(goals(id).length,3);
    for(const [r,options] of buyer.rounds.entries()){
      const sample=options.find(o=>o[0]==="hold");
      for(const [kind,intent,example,response,translation,effect] of options){
        const c=coaching(id,r,kind);
        assert.deepEqual([c.intent,c.example,c.response,c.translation,c.effect],[intent,example,response,translation,effect]);
        assert.equal(c.model,sample[2]);
        assert.equal(c.sample,buyerLine(id,r+"-say"));
        assert.ok(c.model.toLowerCase().includes(c.phrase.toLowerCase()));
        assert.ok(c.boundary&&c.delivery&&c.languageCheck&&c.dealCheck);
        assert.equal(!!c.adjustment,kind!=="hold");
        phrases.add(c.phrase);
      }
    }
  }
  assert.equal(phrases.size,12);
});

test("all 108 call paths preserve the original question and seven clips even after a different retry",()=>{
  for(const [id,buyer] of Object.entries(BUYER_CALLS)){
    for(const a of kinds)for(const b of kinds)for(const c of kinds){
      const picks=Object.freeze([a,b,c]);
      const takes=new Map(picks.map((_,n)=>[n,{blob:new Blob([String(n)])}]));
      const sources=callSources(id,picks,takes);
      assert.equal(sources.length,7);
      assert.equal(sources[0],buyerLine(id,"open"));
      for(let r=0;r<3;r++){
        const prompt=promptAt(id,picks,r);
        assert.equal(prompt.url,sources[r*2]);
        const option=buyer.rounds[r].find(o=>o[0]===picks[r]);
        assert.equal(sources[r*2+1],takes.get(r).blob);
        assert.equal(sources[r*2+2],buyerLine(id,r+"-"+picks[r]));
        assert.equal(promptAt(id,picks,r+1).en,option[3]);
        for(const alternative of kinds){
          const first=coaching(id,r,picks[r]),retry=coaching(id,r,alternative);
          assert.ok(reflection(first,retry,["A","B"]).includes(alternative==="hold"?retry.boundary:retry.effect));
          assert.deepEqual(promptAt(id,picks,r),prompt);
        }
      }
      assert.deepEqual(callSources(id,picks,takes),sources);
    }
  }
  assert.equal(focusRound(["stall","give","hold"]),1);
  assert.equal(focusRound(["hold","stall","hold"]),1);
  assert.equal(focusRound(["hold","hold","hold"]),0);
});

test("both entrances serve the rehearsal assets offline, without speech recognition or external requests",()=>{
  const sw=read("sw.js");
  for(const file of ["js/negotiation-tape.js","js/tape-coaches.js","negotiation-tape.css"]){
    assert.ok(isAllowedPath("/"+file));
    assert.ok(sw.includes('"'+file+'"'));
  }
  for(const file of ["negotiation.html","buyer-call.html"])assert.match(read(file),/negotiation-tape\.css/);
  assert.match(read("negotiation.html"),/media-src 'self' blob:;/);
  assert.doesNotMatch(read("js/negotiation-tape.js"),/SpeechRecognition|sendBeacon|fetch\(|localStorage|XMLHttpRequest/);
});
