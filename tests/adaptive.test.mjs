import test from "node:test";
import assert from "node:assert/strict";
import {assess,signal,historyData,capture,rate,enable,KEY} from "../codex/js/adaptive.js";
import {recordAnswer,dueKeys} from "../codex/js/course-srs.js";
import {planHtml} from "../codex/js/return-plan.js";
const at=d=>+new Date(2027,0,d,20,30);
const e=(d,id="ride",rating="ok",opts={})=>({route:"travel",id,at:at(d),kind:"short",rating,help:false,...opts});
const check=(events,d=9)=>assess({events},"travel",at(d));
test("an explicit independent self-report is distinct from aspiration, playback and a shown example",()=>{
  assert.deepEqual([e(1),e(2,"ride","more"),e(2,"ride","ok",{help:true}),e(2,"ride",""),e(2,"ride","",{kind:"listen"})].map(signal),["self","request","guided","practice","listen"]);
  assert.equal(check([e(1,"ride","",{kind:"listen"})]).items.length,0);
});
test("five observations require independent evidence across days; never promote from repeats or another skill",()=>{
  const five=["ride","train","luggage","directions","table"].map(id=>e(5,id));
  assert.equal(check(five).ready,false);
  five[4]=e(6,"table");
  assert.equal(check(five).ready,true);
  assert.equal(check([...five,e(7,"train","help")]).ready,false);
  assert.equal(check(five.map(x=>({...x,id:"ride"}))).items.length,2);
  assert.equal(check(five.map(x=>({...x,kind:"talk"}))).ready,false);
  assert.equal(check(five.map(x=>({...x,route:"trade"}))).ready,false);
  assert.equal(check(five,40).ready,false);
});
test("two difficulties trigger help; support may fade and a guided answer is not independent",()=>{
  const a=[e(1,"ride","help"),e(2,"ride","help"),e(3,"table","ok",{help:true})];
  assert.equal(check(a).needs,true);
  assert.equal(check([...a,e(4)]).needs,false);
  assert.equal(check([...a,e(4)]).trend,null);
  assert.equal(check([...a,e(4,"table")]).trend.id,"table");
  assert.equal(check([...a,e(4,"table"),e(5,"table","help")]).trend,null);
});
test("missed, guessed and confident wrong answers take precedence over a best score or a same-day retry",()=>{
  const quiz={kind:"quiz",total:4,right:3};
  const error=e(1,"biz.beginner.quote","more",quiz);
  assert.equal(signal(error),"contrast");
  const guessed=e(2,"reading.g-not-p7-12","help",{...quiz,right:4});
  assert.equal(signal(guessed),"help");
  assert.equal(check([error],1).due.length,0);
  const retry={...error,at:error.at+1,right:4};
  assert.deepEqual(check([error,retry,guessed]).due.map(signal),["contrast","help"]);
  assert.equal(check([error,{...retry,at:at(3)}]).due.length,0);
});
test("a later independent recall clears the short recommendation without clearing a missed quiz",()=>{
  assert.equal(check([e(1,"ride","help"),e(2)]).due.length,0);
  assert.equal(check([e(1,"ride","help",{kind:"quiz",right:0,total:1}),e(2)]).due.length,1);
  assert.equal(check([e(2)]).gap,7);
});
test("calendar scheduling handles a late evening across year boundaries; old timestamps stay intact",()=>{
  const srs={"vocab:old":{due:at(1)}};
  recordAnswer(srs,"vocab:new",false,+new Date(2026,11,31,23,59));
  assert.deepEqual(dueKeys(srs,"vocab",+new Date(2027,0,1,0,1)),["vocab:new"]);
  assert.equal(srs["vocab:old"].due,at(1));
});
test("only personalized plans group reviews, keeping every link",()=>{
  const plan={show:true,review:[{label:"會話",href:"conversation.html#recall"}],again:[{title:"再說",hash:"#learn/biz"}]};
  assert.doesNotMatch(planHtml(plan),/ae-queue/);
  assert.match(planHtml(plan,true),/ae-queue.*#recall.*#learn\/biz/);
});
test("self-rating edits the original row; opt-out and broken storage never touch course data",()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  const data=new Map([[KEY,"{"],["wellsaid.course.v1","old"]]);
  try{
    Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
    const r=capture("travel","ride","short",{audio:"never",text:"never"},at(1));
    assert.ok(rate(r,"ok")); assert.ok(rate(r,"help"));
    assert.equal(historyData().events.length,1);
    assert.doesNotMatch(data.get(KEY),/never/);
    assert.equal(capture("travel","ride","quiz",{right:3,total:1}),null);
    assert.ok(enable(false));
    assert.equal(capture("travel","train","short"),null);
    assert.equal(rate(r,"ok"),false);
    assert.equal(data.get("wellsaid.course.v1"),"old");
    assert.ok(enable(true));
    localStorage.setItem=()=>{throw Error("full")};
    assert.equal(capture("travel","ride","short"),null);
  }finally{if(old)Object.defineProperty(globalThis,"localStorage",old);else delete globalThis.localStorage}
});
