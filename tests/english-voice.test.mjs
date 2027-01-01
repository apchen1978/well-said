import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {isAllowedPath} from "../codex/serve.mjs";
import {expressions} from "../codex/js/say-better.js";
import {respond} from "../codex/js/negotiation-judge.js";
import {keepLine,shelfLabel,shelfKey} from "../codex/js/english-voice.js";
import {remindVoice,voiceDay,clearReminder} from "../codex/js/voice-day.js";

test("Every level is distinct and every scripted buyer sees a proposal without an unauthorized commitment",async()=>{
 const seen=new Set();
 for(const [s,id] of ["rules","ep2","ep3","ep4"].entries()){
   const topic=await import("../codex/js/negotiation-"+id+".js");
   for(const k of topic.phases.keys()){
     const {title,why,lines}=expressions(s,k);
     assert.ok(title&&why);assert.equal(lines.length,3);
     for(const line of lines)seen.add(line);
     for(const buyer of topic.buyers.keys()){
       const variants=expressions(s,k,buyer).lines;
       assert.equal(new Set(variants).size,3);
       for(const line of variants){
         const result=respond(s+1,topic,line,k,buyer);
         assert.equal(result.verdict,"safe",line);
       }
     }
   }
 }
 assert.equal(seen.size,60);
});
test("Shelf preserves invalid stores, deduplicates by scene and uses the existing reminder calendar",()=>{
 const map=new Map();
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 globalThis.window=new EventTarget();
 const phrase="Could we compare both quotes?";
 assert.match(keepLine(phrase,"比價",1),/收藏到/);
 assert.match(keepLine(" "+phrase,"比價",1),/已收藏這一句/);
 const rows=JSON.parse(map.get(shelfKey));assert.equal(rows.length,1);
 const key="ev:"+rows[0].id;
 const day=new Date(2026,11,31,10);
 assert.ok(remindVoice("taipei",day));
 assert.ok(remindVoice(key,day));
 assert.equal(voiceDay(day).again[key],"2027-01-01");
 assert.ok(clearReminder(key,day));
 assert.equal(voiceDay(day).again.taipei,"2027-01-01");
 assert.equal(shelfLabel(),"已收藏 1 句");
 map.set(shelfKey,"bad");
 assert.match(keepLine(phrase,"test"),/無法/);
 assert.equal(map.get(shelfKey),"bad");
 delete globalThis.localStorage;delete globalThis.window;
});
test("Desktop server and offline shell include all voice materials",()=>{
 const shell=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
 for(const name of ["english-voice.css","js/english-voice.js","js/say-better.js"]){
   assert.ok(isAllowedPath("/"+name));assert.ok(shell.includes('"'+name+'"'));
 }
});
