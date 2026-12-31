import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {dayNumber,reunionPlan,monthOf} from "../codex/js/reunion.js";
import {captions} from "../codex/js/journey-postcards.js";
import {citySource,noteMonth,travelMonths,MONTHS_KEY} from "../codex/js/journey-months.js";

const d=(n,h=8)=>+new Date(2027,0,1+n,h);
const row=(id,days,fields={})=>({id,time:d(-days,22),kind:"city",slot:"prague:2",prompt:"Your turn",model:"No",...fields});
const plan=(list,now=d(0))=>reunionPlan(list,now);
test("local calendar milestones and short catch-up windows cross year and DST boundaries",()=>{
  assert.equal(dayNumber(new Date(2026,2,9))-dayNumber(new Date(2026,2,8)),1);
  assert.equal(dayNumber(new Date(2026,10,2))-dayNumber(new Date(2026,10,1)),1);
  for(const n of [7,30,90]){
    const first=row("a",n);
    assert.equal(plan([first],d(-1)).next.remaining,1);
    assert.equal(plan([first]).pick.days,n);
    assert.equal(plan([first],d(6)).pick.age,n+6);
    assert.equal(plan([first],d(7)).pick,null);
  }
  assert.equal(plan([]).pick,null);
  assert.equal(plan([row("future",-1)]).next,null);
});
test("one invitation, never reset the original on a retake, skip just today and respect actual prompts",()=>{
  const original=row("a",30),other=row("b",7,{prompt:"Other question"});
  assert.equal(plan([other,original]).pick.first.id,"a");
  assert.equal(plan([row("c",2),original]).pick.first.id,"a");
  const today={...row("retake",0),time:d(0,1)};
  assert.equal(plan([original,today]).pick,null);
  assert.equal(plan([original,{...today,prompt:"Other question"}]).pick.first.id,"a");
  const skip={...original,reunionDay:dayNumber(d(0))};
  assert.equal(plan([skip,other]).pick,null);
  assert.equal(plan([skip],d(1)).pick.days,30);
  const played={...skip,reviewedAtDay:dayNumber(d(0))};
  assert.equal(plan([played],d(2)).pick,null);
  assert.equal(plan([played],d(60)).pick.days,90);
  assert.equal(plan([played],d(2)).next.remaining,58);
  assert.equal(plan([row("new",5)]).next.remaining,2);
});
test("postcards use only dated, distinct city lessons or existing city clips",()=>{
  const model={done:new Set(["prague","coffee","unknown"]),now:new Date(d(0)),notes:[
    {lesson:cityLessons(cities[0])[0],time:d(-1)}]};
  const voice=row("a",7,{slot:"lastframe-together:2"});
  assert.equal(citySource(voice).id,"lastframe");
  const h={"2026-12":["coffee","coffee","broken","taipei"],"2027-01":["prague"],"2027-02":["prague"],invalid:["coffee"]};
  const pages=travelMonths(model,[voice,row("b",1,{kind:"business"}),row("c",1,{slot:"bad:3"}),row("d",-1)],h);
  assert.deepEqual(pages.map(p=>p.key),["2027-01","2026-12"]);
  assert.equal(pages[1].lessons.size,1);
  assert.equal(pages[1].cities.size,2);
  assert.equal(pages[1].voices,1);
  assert.equal(travelMonths(model,[],h)[1].cities.size,1);
  assert.equal(monthOf(d(-1)),"2026-12");
  assert.deepEqual(travelMonths({...model,notes:[]},[],{}),[]);
});
test("record only a city month, including the previous month before a review overwrites it",()=>{
  const old=globalThis.localStorage,store=new Map();
  try{
    globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
    noteMonth("bad",d(0));
    noteMonth("prague",d(0),d(-1));
    noteMonth("prague",d(0));
    assert.deepEqual([...store.keys()],[MONTHS_KEY]);
    assert.deepEqual(JSON.parse(store.get(MONTHS_KEY)),{"2026-12":["prague"],"2027-01":["prague"]});
    globalThis.localStorage.setItem=()=>{throw Error("quota")};
    assert.doesNotThrow(()=>noteMonth("coffee",d(0)));
  }finally{globalThis.localStorage=old}
});
test("all city illustrations have a bilingual caption and offline modules",()=>{
  assert.deepEqual(Object.keys(captions).sort(),cities.map(c=>c.lesson).sort());
  for(const [en,zh] of Object.values(captions)){
    assert.match(en,/[A-Za-z]/);assert.match(zh,/\p{Script=Han}/u);
  }
  const sw=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  for(const file of ["reunion","journey-postcards","journey-months"])assert.ok(sw.includes('"js/'+file+'.js"'));
});
