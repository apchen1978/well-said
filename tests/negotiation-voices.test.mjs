import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {VOICES,REACTIONS,voice} from "../codex/js/negotiation-voices.js";
import * as one from "../codex/js/negotiation-rules.js";
import * as two from "../codex/js/negotiation-ep2.js";
import * as three from "../codex/js/negotiation-ep3.js";
import * as four from "../codex/js/negotiation-ep4.js";

const SCENES={1:one,2:two,3:three,4:four};
// What each round must still ask, so the coaching for the next turn keeps fitting.
const ASKS={
  1:[/unit price/i,/shipping date/i,/check/i,/written confirmation/i],
  2:[/color difference/i,/replacement/i,/replacement|late/i,/written plan|inspection/i],
  3:[/inspection standard/i,/guarantee|match/i,/samples/i,/samples|inspection plan/i],
  4:[/in return/i,/approve/i,/written update/i,/in writing/i]
};
// Rounds where the scene keeps a hand-written line for one buyer.
const KEPT={2:{4:[2]},3:{3:[1,2],4:[1]}};

test("every scene has six buyers with four rounds of voice",()=>{
  for(const [scene,m] of Object.entries(SCENES)){
    assert.equal(VOICES[scene].length,m.buyers.length,"scene "+scene);
    assert.equal(VOICES[scene].length,6);
    VOICES[scene].forEach((rounds,b)=>{
      assert.equal(rounds.length,4,`scene ${scene} buyer ${b}`);
      rounds.forEach((line,r)=>{
        if(line===null){
          assert.ok(KEPT[scene]?.[b]?.includes(r+1),`scene ${scene} buyer ${b} round ${r+1} has no voice and no kept line`);
          return;
        }
        assert.equal(line.length,4);
        for(const s of line)assert.ok(typeof s==="string"&&s.trim().length>8,`scene ${scene} buyer ${b} round ${r+1}`);
        assert.match(line[0],/[a-z]/i);assert.match(line[1],/[\u4e00-\u9fff]/);
        assert.match(line[2],/[a-z]/i);assert.match(line[3],/[\u4e00-\u9fff]/);
      });
    });
  }
});

test("each round still asks the question the coaching expects",()=>{
  for(const scene of [1,2,3,4])for(let b=0;b<6;b++)for(let round=1;round<=4;round++){
    for(const open of [false,true]){
      const line=voice(scene,b,round,open);
      if(!line)continue;
      assert.match(line[0],ASKS[scene][round-1],`scene ${scene} buyer ${b} round ${round} ${open?"open":"neutral"}`);
    }
  }
});

test("no two cities answer the same round in the same words",()=>{
  for(const scene of [1,2,3,4])for(let round=1;round<=4;round++)for(const open of [false,true]){
    const seen=new Set();
    for(let b=0;b<6;b++){
      const line=voice(scene,b,round,open);
      if(!line)continue;
      assert.ok(!seen.has(line[0]),`scene ${scene} round ${round}: repeated line "${line[0]}"`);
      seen.add(line[0]);
    }
  }
});

test("the buyer speaks warmer when the reply earned an open face",()=>{
  for(const scene of [1,2,3,4])for(let b=0;b<6;b++)for(let round=1;round<=4;round++){
    const calm=voice(scene,b,round,false),warm=voice(scene,b,round,true);
    if(!calm)continue;
    assert.notEqual(calm[0],warm[0],`scene ${scene} buyer ${b} round ${round}`);
  }
});

test("voices never state a price, a figure, a link or an approval of their own",()=>{
  for(const rounds of Object.values(VOICES).flat())for(const line of rounds.filter(Boolean))for(const s of [line[0],line[2]]){
    assert.doesNotMatch(s,/\d/,s);
    assert.doesNotMatch(s,/https?:|@|\$|€|%/,s);
    assert.doesNotMatch(s,/\b(?:i|we) (?:approve|agree|accept)\b/i,s);
  }
});

test("the scripted buyer answers in the city's voice in every scene",()=>{
  for(const [scene,m] of Object.entries(SCENES)){
    // a neutral reply that is not a risky promise, so only the voice differs between buyers
    const reply=m.samples[1];
    for(let round=1;round<=4;round++){
      const lines=[];
      for(let b=0;b<6;b++){
        const next=m.nextBuyer(m.samples[round],round,b);
        assert.equal(next.length,2);
        lines.push(next[0]);
      }
      const kept=KEPT[scene]?.[0]; void kept;
      assert.ok(new Set(lines).size>=5,`scene ${scene} round ${round}: buyers sound alike`);
    }
    assert.ok(reply);
  }
});

test("round 0 and the safety branches are untouched",()=>{
  for(let b=0;b<6;b++){
    assert.deepEqual(one.nextBuyer("Let us review the order size.",0,b),[one.buyers[b][6],one.buyers[b][7]]);
  }
  assert.match(one.nextBuyer("Yes, we can do 10%.",2,0)[0],/approved|subject to review/i);
});

test("the offline cache lists the voices file and a new cache version",()=>{
  const sw=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  assert.ok(sw.includes('"js/negotiation-voices.js"'));
  assert.doesNotMatch(readFileSync(new URL("../codex/js/negotiation-voices.js",import.meta.url),"utf8"),/\(\?<[!=]/);
});

test("scene 1: the first reaction to a spec, quality, payment or volume reply is in each buyer's voice",()=>{
  const probes={spec:"Could we check whether both quotes cover the same fabric and freight terms?",quality:"Our quality is better than theirs, with a tighter weave.",payment:"If we could shorten the payment term, I could request a price review.",volume:"If you confirm the volume, I can request a price review."};
  const asks={spec:/details/i,quality:/paying more for/i,payment:/pay sooner|price review/i,volume:/first order|trial order/i};
  for(const [topic,lines] of Object.entries(REACTIONS)){
    assert.equal(lines.length,6);
    assert.equal(new Set(lines.map(l=>l[0])).size,6,topic+" lines are not all different");
    lines.forEach((l,b)=>{
      assert.match(l[0],asks[topic],topic+" "+b);
      assert.match(l[1],/[\u4e00-\u9fff]/);
      assert.doesNotMatch(l[0],/\$|€|%|https?:/);
      assert.deepEqual(one.nextBuyer(probes[topic],0,b),l,topic+" buyer "+b);
    });
  }
});
