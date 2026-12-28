import {cityRecord} from "../codex/js/city-guide.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shortExchange, coreRecorded, starterReply, cityScript} from "../codex/js/city-tape.js";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {voiceDay,markVoice,remindVoice,clearReminder,VOICE_DAY} from "../codex/js/voice-day.js";
import {completeConversation,homeConversation,KEY} from "../codex/js/conversation-progress.js";

test("every city has a recorded partner question or cue before the learner speaks",()=>{
  for (const city of cities) for (const lesson of cityLessons(city)){
    const {lines,index}=shortExchange(lesson);
    assert.ok(index>0);
    assert.equal(lines.length,2);
    assert.notEqual(lines[0].role,"M");
    assert.equal(lines[1].role,"M");
    for (const line of lines)assert.ok(readFileSync(new URL("../codex/"+line.url,import.meta.url)).length>1000);
    const html=homeConversation(city.lesson,{done:[],current:lesson.id},{directLesson:true,preview:l=>{
      const {en,zh}=shortExchange(l).lines[0];
      return [en,zh];
    }});
    assert.ok(html.includes('data-quick="'+lesson.id+'"'));
    assert.ok(html.includes(lines[0].en));
    assert.ok(html.includes('href="conversation.html#'+lesson.id+'"'));
  }
});

test("only prompt IDs and local dates survive, not audio, text or an extra stamp",()=>{
  const d=new Date(2026,11,31,23,59),next=new Date(2027,0,1,0,1);
  const old=JSON.stringify({done:["tate"],current:"thames",step:1});
  const store=new Map([[KEY,old]]);
  globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  assert.equal(markVoice("city:taipei:1",d),"今天錄好了 1 段");
  assert.ok(remindVoice("taipei",d));
  assert.equal(markVoice("city:taipei:1",d,"taipei"),"今天錄好了 1 段");
  assert.equal(markVoice("call:ride:1",d),"今天錄好了 2 段");
  assert.deepEqual(voiceDay(next),{day:"2027-01-01",done:[],again:{taipei:"2027-01-01"}});
  assert.equal(markVoice("city:taipei:1",next,"taipei"),"今天錄好了 1 段");
  assert.deepEqual(voiceDay(next).again,{});
  remindVoice("coffee",next);
  clearReminder("coffee",next);
  assert.deepEqual(voiceDay(next).again,{});
  assert.equal(store.get(KEY),old);
  assert.deepEqual([...store.keys()],[KEY,VOICE_DAY]);
  store.set(VOICE_DAY,"invalid");
  assert.deepEqual(voiceDay(next).done,[]);
  globalThis.localStorage.setItem=()=>{throw Error("no storage")};
  assert.equal(remindVoice("coffee",next),false);
  assert.match(markVoice("call:ride:1",next),/無法保存/);
});

test("first Taipei model uses a short clip, with the longer dialogue still available",()=>{
  const taipei=cityLessons(cities.find(c=>c.lesson==="taipei"))[0];
  const original=shortExchange(taipei).lines[1];
  const short=starterReply(taipei,original);
  assert.equal(short.en,"It’s called dan bing.");
  assert.ok(short.en.split(" ").length<=6);
  assert.match(original.en,/pancake/);
  const bytes=line=>readFileSync(new URL("../codex/"+line.url,import.meta.url)).length;
  assert.ok(bytes(short)>1000 && bytes(short)<bytes(original));
});

test("a complete set of usable main lines counts for every city and branch without an encore",()=>{
  assert.equal(coreRecorded([],new Set()),false);
  for(const city of cities)for(const lesson of cityLessons(city))for(const path of lesson.branches||[null]){
    const lines=cityScript(lesson,path,0);
    const mine=lines.flatMap((l,i)=>l.role==="M" && l.part===undefined?[i]:[]);
    assert.ok(mine.length);
    assert.equal(coreRecorded(lines,new Set(mine)),true);
    for(const missing of mine)assert.equal(coreRecorded(lines,new Set(mine.filter(i=>i!==missing))),false);
  }
});

test("tape and regular lessons share one passport, including existing progress and retries",()=>{
  const previous=globalThis.localStorage;
  const city=cities.find(c=>c.lesson==="taipei"), ids=cityLessons(city).map(l=>l.id);
  const other=cityLessons(cities.find(c=>c!==city))[0].id;
  let value=JSON.stringify({done:[other,...ids.slice(0,2)],current:other,step:1,revisit:[other]});
  globalThis.localStorage={getItem:()=>value,setItem:(key,s)=>{assert.equal(key,KEY);value=s}};
  try {
    const third=completeConversation(ids[2]);
    assert.equal(cityRecord(city,third.state).earned,false);
    assert.equal(third.state.current,other);
    assert.equal(third.state.step,1);
    const fourth=completeConversation(ids[3]);
    assert.equal(cityRecord(city,fourth.state).earned,true);
    const again=completeConversation(ids[3]);
    assert.equal(again.first,false);
    assert.deepEqual(again.state.done,[other,...ids]);
    assert.deepEqual(again.state.revisit,[other]);
    assert.equal(completeConversation(other).state.current,null);
    globalThis.localStorage.setItem=()=>{throw Error("full")};
    assert.equal(completeConversation(ids[3]).saved,false);
  } finally {globalThis.localStorage=previous}
});
