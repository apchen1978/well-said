import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shortExchange} from "../codex/js/city-tape.js";
import {cities,cityLessons} from "../codex/js/conversations.js";
import {voiceDay,markVoice,remindVoice,clearReminder,VOICE_DAY} from "../codex/js/voice-day.js";
import {homeConversation,KEY} from "../codex/js/conversation-progress.js";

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
