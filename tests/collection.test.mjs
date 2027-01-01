import test from "node:test";
import assert from "node:assert/strict";
import {monthly,compatible} from "../codex/js/collection.js";
import {edition} from "../codex/js/yearbook.js";
import {reunionPlan} from "../codex/js/reunion.js";
import {saveDaily,DAY_ARCHIVE} from "../codex/js/course-goal.js";
import {isAllowedPath} from "../codex/serve.mjs";
import {readFileSync} from "node:fs";
test("same-script pairing keeps take versions but never crosses buyer roles or scripts",()=>{
  const now=Date.now(),old={id:"a",time:now-7*86400000,kind:"rehearsal",role:"show:1",script:1,slot:"show:1",prompt:"How much?",model:"Which fabric?"};
  const other={...old,id:"b",time:now,version:"重練"};
  const alternatives=[{...other,role:"show:0"},{...other,script:2},{...other,prompt:"When?"},{...other,kind:"city"}];
  assert.deepEqual(compatible([old,other,...alternatives],old),[other]);
  assert.ok(reunionPlan([old,...alternatives],now).pick);
});
test("calendar distinguishes actual use from practice, no opportunity, and undated data",()=>{
  const m=monthly(["2027-01-01","2027-01-01","2027-01-04"],{"2027-01":["vancouver","vancouver","not-a-city"]},[],[0,1,2,3].map(result=>({recorded:"2027-01-01",result})),[{day:"2027-01-02"}],"2027-01-03");
  assert.deepEqual(m,[{key:"2027-01",days:1,voices:0,stops:1,used:1,stories:1}]);
  const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  saveDaily({days:{"2027-01-01":1}},storage);
  saveDaily({days:{"2027-04-01":4}},storage);
  assert.deepEqual(JSON.parse(store.get(DAY_ARCHIVE)),["2027-01-01","2027-04-01"]);
});
test("offline edition escapes text, embeds only selected assets and blocks scripts and network",()=>{
  const html=edition({art:"https://example.org/tracker",city:"<script>",pages:[{title:"</h2><img src=x>",label:"title",text:"<script>alert(1)</script>"}]});
  assert.doesNotMatch(html,/<script|<img|<audio|example.org/);
  assert.match(html,/default-src 'none'/);
  for(const f of ["collection.css","js/collection.js","js/yearbook.js"]){
    assert.ok(isAllowedPath("/"+f));
    assert.ok(readFileSync("codex/sw.js","utf8").includes('"'+f+'"'));
  }
});
