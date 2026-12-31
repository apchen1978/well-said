import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pathways,suggest} from "../codex/js/pathways.js";
import {cleanPrefs,preferences,routeIDs,speeds} from "../codex/js/learning-prefs.js";
import {lessons} from "../codex/js/conversations.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {allLessons,trackLevels} from "../codex/js/course.js";

test("six routes and three starting points open real lessons and never imply course credit",()=>{
  const bank=JSON.parse(readFileSync(new URL("../codex/data/questions.json",import.meta.url)));
  const tracks=["vocab","phrase","grammar","biz","reading"].flatMap(t=>allLessons(trackLevels(t,bank.groups)));
  assert.deepEqual(pathways.map(p=>p.id),routeIDs);
  for(const p of pathways){
    assert.equal(p.rows.length,3);
    assert.ok(readFileSync(new URL("../codex/images/"+p.art+".webp",import.meta.url)).length);
    for(const level of [0,1,2]){
      const pick=suggest({routes:[p.id],level},{done:[]},{});
      assert.equal(pick.count,0);
      assert.equal(pick.list.length,7);
      assert.ok(pick.title&&pick.href);
      for(const id of pick.list)assert.ok([...tracks,...lessons].some(l=>l.id===id),id);
    }
  }
});
test("extra routes stay optional, remove duplicate lessons and prefer unfinished work within the route",()=>{
  const prefs=cleanPrefs({routes:["work","basics","work","untrusted"],level:0});
  const state={done:["introduce"],current:"repeat"};
  const pick=suggest(prefs,state,{"vocab.beginner.1.1":{done:true}});
  assert.deepEqual(prefs.routes,["work","basics"]);
  assert.equal(pick.count,1);
  assert.equal(pick.id,"repeat");
  assert.ok(pick.resume);
  assert.equal(pick.extras[0],"vocab.beginner.1.1");
  const multi=suggest({...prefs,routes:routeIDs},state,{});
  assert.equal(new Set(multi.list).size,multi.list.length);
  assert.equal(suggest({...prefs,routes:[]},state,{}),null);
  assert.deepEqual(state,{done:["introduce"],current:"repeat"});
});
test("unknown settings, corrupt storage and disabled persistence keep the default usable",()=>{
  const saved=globalThis.localStorage;
  try{
    for(const raw of ["{","null",'{"routes":["<img>"],"speed":"bad","level":999}']){
      globalThis.localStorage={getItem:()=>raw};
      assert.deepEqual(preferences(),cleanPrefs());
    }
    globalThis.localStorage={getItem:()=>{throw Error("denied")}};
    assert.deepEqual(preferences(),cleanPrefs());
    assert.ok(speeds.slow<speeds.easy && speeds.easy<speeds.natural);
    for(const f of ["pathways.css","js/pathways.js","js/learning-prefs.js"]){
      assert.ok(isAllowedPath("/"+f));
      assert.ok(readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8").includes('"'+f+'"'));
    }
  }finally{globalThis.localStorage=saved}
});

test("seven stops skip prior credit; a full week never restarts an old unfinished lesson",()=>{
  for(const path of pathways)for(const level of [0,1,2]){
    const pref={routes:[path.id],level};
    const {list}=suggest(pref,{done:[]},{});
    assert.equal(new Set(list).size,7);
    for(let n=0;n<=7;n++){
      const done=list.slice(0,n);
      const course=Object.fromEntries(done.filter(x=>x.includes(".")).map(x=>[x,{done:true}]));
      const pick=suggest(pref,{done:done.filter(x=>!x.includes(".")),current:n===7?list[3]:null},course);
      assert.equal(pick.count,n);
      assert.equal(pick.id,list[n]||list[0]);
      assert.equal(pick.resume,false);
    }
  }
});
