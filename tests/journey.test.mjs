import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {journeyModel,journeyHtml,locations,atlasPins,newAwards} from "../codex/js/journey.js";
import {isAllowedPath} from "../codex/serve.mjs";

const now=new Date(2027,0,2,12);
const ids=city=>cityLessons(cities.find(c=>c.lesson===city)).map(l=>l.id);
const snapshot=(done=[],state={},voice=[],reviews={})=>journeyModel({done,...state},
  {days:{"2027-01-01":3,"2026-12-28":1},goal:10},
  {done:voice,again:{},day:"2027-01-02"},null,now,reviews);

test("Journey uses legacy completion, not views, rerecordings or branch choices",()=>{
  const fresh=snapshot();
  assert.equal(fresh.stop.city.lesson,"taipei");
  assert.equal(fresh.trail.length,0);
  assert.equal(fresh.badges.filter(b=>b.earned).length,0);
  const part=snapshot(["prague","prague","stonebird","twocoffees","lastframe-together","obsolete"],
    {current:"lastframe",step:1},["city:lastframe-together:2","call:ride:1"]);
  assert.equal(part.cityDone,3);
  assert.equal(part.earned.length,0);
  assert.equal(part.spoken.size,1);
  assert.equal(part.lesson.id,"lastframe");
  assert.equal(part.week.filter(d=>d.minutes).length,2);
  assert.ok(journeyHtml(part).includes("接續步驟 · 換你接話"));
  assert.ok(newAwards({done:ids("prague")},"lastframe").some(x=>x.id==="stamp"));
  assert.equal(snapshot(ids("prague")).earned.length,1);
});

test("Badges have traceable, distinct evidence; world traveller needs two continents",()=>{
  const europe=[...ids("coffee"),...ids("venice")];
  assert.equal(snapshot(europe).badges.find(b=>b.id==="globe").earned,false);
  const all=cities.flatMap(c=>ids(c.lesson));
  const complete=snapshot(all,{last:"lastframe"});
  assert.equal(complete.total,116);
  assert.equal(complete.cityDone,116);
  assert.equal(complete.earned.length,29);
  assert.equal(complete.regions.size,6);
  assert.equal(complete.badges.length,8);
  for(const b of complete.badges){
    assert.ok(b.earned,b.id);
    assert.equal(new Set(b.ids).size,b.ids.length);
    b.ids.forEach(id=>assert.ok(all.includes(id),id));
  }
  assert.equal(snapshot(["ginza","ginza"]).badges.find(b=>b.id==="scale").count,1);
  assert.deepEqual(newAwards({done:["ginza","souk"]},"souk").map(b=>b.id),["scale"]);
  assert.ok(newAwards({done:[...europe,...ids("taipei")]},"dihua").some(b=>b.id==="globe"));
  assert.match(journeyHtml(complete),/再走一次/);
});

test("Recent pages require real timestamps on finished scenes and leave storage untouched",()=>{
  const reviews={"talk:coffee":{last:+now},"talk:taipei":{last:+now+1000},"talk:prague":{last:+now-1000}};
  const before=JSON.stringify(reviews);
  const model=snapshot(["coffee","taipei"],{},[],reviews);
  assert.deepEqual(model.notes.map(n=>n.lesson.id),["coffee"]);
  assert.ok(journeyHtml(model).includes("2027.01.02"));
  assert.equal(JSON.stringify(reviews),before);
  assert.ok(!journeyHtml(snapshot(["coffee"])).includes("2027.01.02"));
});

test("World atlas covers all 29 destinations once with non-overlapping finger targets",()=>{
  const {places}=snapshot();
  assert.deepEqual(Object.keys(locations).sort(),cities.map(c=>c.lesson).sort());
  for(const [w,h] of [[267,145],[342,191],[494,291],[720,403]]){
    const pins=atlasPins(places,w,h);
    assert.equal(new Set(pins.flatMap(p=>p.items)).size,29);
    assert.equal(pins.flatMap(p=>p.items).length,29);
    for(const a of pins){
      assert.ok(a.x>=22 && a.x<=w-22 && a.y>=22 && a.y<=h-22);
      for(const b of pins)if(a!==b)assert.ok(Math.abs(a.x-b.x)>=44 || Math.abs(a.y-b.y)>=44);
    }
  }
  const shell=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  for(const path of ["journey.css","images/journey-world.svg","js/journey.js"]){
    assert.ok(isAllowedPath("/"+path),path);
    if(path.endsWith(".svg"))assert.ok(!shell.includes(path));
    else assert.ok(shell.includes('"'+path+'"'));
  }
});
