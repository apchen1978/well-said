import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {events,groupOf,itinerary,remaining,practiced,validPlan} from "../codex/js/moment-plan.js";
import {scenes,clip,clipSizes} from "../codex/js/moment-scenes.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {cities,lessons} from "../codex/js/conversations.js";
const log={events:[]};
const start=new Date(2026,11,31,23,55);
const travel={type:"travel",role:0,minutes:5,date:"2027-01-14",focus:4,done:[]};
test("countdown uses calendar dates across year, missed days and same-day practice",()=>{
  assert.equal(remaining(travel,start),14);
  const next=itinerary(travel,log,start);
  assert.equal(next.upcoming.length,14);
  assert.equal(next.next,4);
  const done=practiced(travel,4,start);
  assert.equal(practiced(done,4,start).used,1);
  assert.equal(itinerary(done,log,start).upcoming.length,13);
  const missed=itinerary(done,log,new Date(2027,0,13,7));
  assert.equal(missed.upcoming.length,1);
  assert.equal(missed.extra.length,12);
  assert.equal(missed.order.length,14);
  assert.equal(itinerary(done,log,new Date(2027,0,14)).upcoming.length,0);
  assert.equal(remaining(done,new Date(2027,0,15)),-1);
  assert.deepEqual(travel.done,[]);
});
test("every role has a five-question rehearsal, with no purchase instruction in a seller plan",()=>{
  for(const [type,event] of Object.entries(events))for(const role of event.roles.keys()){
    const plan={...travel,type,role};
    const group=groupOf(plan);
    assert.ok(validPlan(plan));
    assert.equal(group==="buy",type==="show"&&role===1);
    const {order,rehearsal}=itinerary(plan,log,start);
    assert.equal(order.length,scenes[group].length);
    assert.equal(new Set(rehearsal).size,5);
    assert.ok(rehearsal.every(i=>scenes[group][i]));
    assert.equal(itinerary({...plan,done:order},log,start).next,undefined);
  }
  assert.ok(!validPlan({...travel,date:"2027-02-29"}));
  assert.ok(!validPlan({...travel,role:40}));
  assert.ok(!validPlan({...travel,done:[2,2]}));
});
test("personalization respects manual priority, opt-out and does not mutate history",()=>{
  const record={events:[{id:"connection",at:+start-86400000,route:"travel",kind:"short",rating:"help",help:false}]};
  const raw=JSON.stringify(record);
  assert.deepEqual(itinerary(travel,record,start).order.slice(0,2),[4,11]);
  assert.equal(itinerary(travel,{...record,off:true},start).relevant.length,0);
  assert.equal(JSON.stringify(record),raw);
});
test("every public prompt, answer and linked lesson exists; new scripts are available offline",()=>{
  const sw=readFileSync("codex/sw.js","utf8");
  for(const file of ["moment.css","js/moment-plan.js","js/moment.js","js/moment-tape.js","js/moment-scenes.js"]){
    assert.ok(sw.includes('"'+file+'"'));
    assert.ok(isAllowedPath("/"+file));
  }
  for(const city of cities)assert.ok(existsSync("codex/images/"+city.art+"-480.webp"));
  for(const [group,list] of Object.entries(scenes))for(const [i,row] of list.entries()){
    if(row[6])assert.ok(lessons.some(l=>l.id===row[6]));
    for(const side of [0,1]){
      const src=clip(group,i,side);
      assert.ok(isAllowedPath("/"+src));
      assert.ok(clipSizes[group][2*i+side]>1000);
      assert.equal(readFileSync("codex/"+src).length,clipSizes[group][2*i+side]);
    }
  }
});
