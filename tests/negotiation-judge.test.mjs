import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {judge,respond,verdictLine} from "../codex/js/negotiation-judge.js";
import {VOICES} from "../codex/js/negotiation-voices.js";
import * as one from "../codex/js/negotiation-rules.js";
import * as two from "../codex/js/negotiation-ep2.js";
import * as three from "../codex/js/negotiation-ep3.js";
import * as four from "../codex/js/negotiation-ep4.js";
import * as F from "./fixtures/negotiation-sentences.mjs";
const SCENES=[one,two,three,four];
const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url),"utf8");
const run=(n,s,i=1,b=0,a="")=>respond(n,SCENES[n-1],s,i,b,a);
const promises=[...F.PROMISES,...F.HOLDOUT_PROMISES,...F.ATTACK_PROMISES], fair=[...F.FAIR,...F.HOLDOUT_FAIR,...F.ATTACK_FAIR];

test("an unapproved promise is never called safe and never wins the buyer over",()=>{
  for(const [n,s] of promises)for(let i=0;i<5;i++)for(let b=0;b<6;b++){
    const t=run(n,s,i,b);
    assert.ok(t.verdict==="promise"||t.verdict==="unsure",`${t.verdict}: ${s}`);
    if(t.verdict==="promise")assert.equal(t.face,"skeptical",s);
    else for(const a of ["yes","no","unknown"])assert.notEqual(run(n,s,i,b,a).face,"open",s);
  }
  for(const [n,s] of F.PROMISES)assert.equal(run(n,s).verdict,"promise",s);
});
test("fair lines are not accused, and the page asks back on at most one in ten",()=>{
  let asked=0;
  for(const [n,s] of fair){
    const v=run(n,s).verdict;
    assert.notEqual(v,"promise",s);
    if(v==="unsure")asked++;
  }
  assert.ok(asked/fair.length<=.1,`${asked} of ${fair.length}`);
});
test("every line the app suggests reads as safe; round samples still win the buyer over",()=>{
  SCENES.forEach((sc,k)=>{
    sc.samples.forEach((s,i)=>{for(let b=0;b<6;b++){const t=run(k+1,s,i,b);assert.equal(t.verdict,"safe",s);assert.equal(t.face,sc.mood(s,i,b),s)}});
    for(const g of Object.values(sc.guide))for(const s of [g[1],g[3],g[4]])assert.equal(judge(k+1,sc,s,1,0).verdict,"safe",s);
    if(sc.opening)assert.equal(judge(k+1,sc,sc.opening[1],0,0).verdict,"safe");
  });
});
test("face, buyer line, coaching and note come from the same verdict",()=>{
  const warm=new Set(Object.values(VOICES).flat(2).filter(Boolean).map(l=>l[2]));
  const cold=new Set(Object.values(VOICES).flat(2).filter(Boolean).map(l=>l[0]));
  for(const [n,s] of [...promises,...fair])for(let i=0;i<5;i++)for(let b=0;b<6;b++)for(const a of ["yes","no","unknown"]){
    const t=run(n,s,i,b,a);
    if(t.face!=="open")assert.ok(!warm.has(t.next[0])||cold.has(t.next[0]),`${s} -> ${t.next[0]}`);
    if(t.face!=="open")assert.doesNotMatch(t.next[0],/^(?:Great|Perfect|Excellent|Wonderful)\b/,s);
    if(t.verdict==="promise"){assert.match(t.note,/承諾/,s);assert.match(t.feedback.join(""),/承諾|核准|確認|授權|答應/,s)}
    if(t.verdict==="declared"){assert.equal(t.face,"neutral",s);assert.match(t.note,/看不出/,s);assert.doesNotMatch(t.feedback.join(""),/你已保留|你保留了/,s)}
    if(t.verdict==="unclear"){assert.equal(t.face,"skeptical",s);assert.match(t.next[0],/still open/)}
    assert.equal(t.next.length,2);assert.equal(t.feedback.length,4);assert.ok(verdictLine(t));
  }
});
test("negation, conditions and order of checking change the verdict",()=>{
  for(const [n,s,v] of [
    [1,"I can't promise 10% today.","weak"],[1,"I won't say no to 10%.","promise"],
    [1,"Let me check with finance first, and then I'll confirm the discount.","safe"],[1,"Yes, 10% is fine. I'll check with my boss later.","promise"],
    [1,"If finance approves it, we can do 5%.","safe"],[1,"If you order 5,000 meters, we can give you 8%.","promise"],
    [1,"If finance approves it, we can do 5%, and the date won't change.","promise"],
    [4,"I'll ask finance, but you can skip the deposit.","promise"],[3,"What you see is what you'll get.","unsure"],
  ])assert.equal(run(n,s).verdict,v,s);
  assert.match(run(1,"If you order 5,000 meters, we can give you 8%.").note,/附條件承諾/);
});
test("asking what a word means, or one bare Sorry late in the talk, earns nothing",()=>{
  for(const s of ["What is AQL?","AQL what is that?"])assert.equal(run(3,s,2).face,"neutral",s);
  assert.equal(run(2,"Sorry.",4).face,"neutral");
  assert.equal(run(2,"I'm very sorry for the delay.",0).face,"open");
});
test("the page stores the verdict and never judges a turn twice",()=>{
  const js=read("js/negotiation.js"), judgeJs=read("js/negotiation-judge.js"), html=read("negotiation.html");
  assert.doesNotMatch(js,/sc\(\)\.(?:risk|mood|coach|nextBuyer)\(/);
  assert.doesNotMatch(js,/commitmentNote/);
  assert.doesNotMatch(judgeJs,/\(\?<[!=]/,"older iPhones can't parse lookbehind");
  assert.match(read("sw.js"),/"js\/negotiation-judge\.js"/);
  for(const a of ["yes","no","unknown"])assert.ok(html.includes(`data-answer="${a}"`));
  assert.match(js,/"判讀："\+verdictLine\(v\),"買家反應："\+FACE\[v\.face\]/);
});
test("a very long reply is judged quickly",()=>{
  const start=performance.now();
  for(const s of ["we can check the ".repeat(45),"and the ".repeat(94),"please ,".repeat(93),"i'll send you a plan and ".repeat(30)])for(let n=1;n<=4;n++)run(n,s.slice(0,750));
  assert.ok(performance.now()-start<1500);
});
