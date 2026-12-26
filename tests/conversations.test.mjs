import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chapters, lessons, cities, cityLessons, cityOf, conversationRole} from "../codex/js/conversations.js";
import {KEY, inChapter, chapterOf, nextLesson, progress, remember, homeChapters, homeConversation} from "../codex/js/conversation-progress.js";

test("four complete conversation topics with unique routes and bilingual exchanges",()=>{
  assert.equal(chapters.length,4);
  assert.equal(lessons.length,43);
  assert.equal(new Set([...chapters,...lessons].map(x=>x.id)).size,lessons.length+chapters.length);
  chapters.forEach((chapter,i)=>{
    assert.equal(inChapter(i).length,[12,11,11,9][i]);
    for(const lesson of inChapter(i)){
      assert.equal(chapterOf(lesson),chapter);
      assert.equal(lesson.lines.length,lesson.id==="soma"?7:4);
      for(const [en,zh] of lesson.lines){
        assert.match(en,/[a-z]/i);
        assert.match(zh,/\p{Script=Han}/u);
      }
      for(const field of ["cue","tip","example","setting","title"])assert.ok(lesson[field].trim());
      assert.match(lesson.example,/[a-z]/i);
    }
  });
});

test("new, interrupted, completed, saved and returning learners",()=>{
  const data=new Map([["toeic950.codex.history.v1","untouched"]]);
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.match(homeConversation(),/#coffee/);
  assert.equal(data.size,1);
  remember({current:"train",step:1,done:["coffee","coffee","obsolete"],revisit:["coffee","unknown"]});
  assert.deepEqual(progress().done,["coffee"]);
  assert.equal(progress().step,1);
  assert.match(homeConversation(),/繼續練習/);
  assert.match(homeChapters(),/#review/);
  remember({last:"train",done:["train"]});
  assert.equal(nextLesson(progress()).id,"directions");
  remember({last:lessons.at(-1).id,done:lessons.map(x=>x.id)});
  assert.match(homeConversation(),/回顧全部會話/);
  assert.equal(data.get("toeic950.codex.history.v1"),"untouched");
  data.set(KEY,"{");
  assert.equal(nextLesson(progress()).id,"coffee");
  globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}};
  assert.equal(remember(progress()),false);
  assert.equal(nextLesson(progress()).id,"coffee");
});

test("conversation routes work in the offline shell and artwork stays lightweight",()=>{
  const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url),"utf8");
  const sw=read("sw.js");
  for(const f of ["conversation.html","conversation.css","js/conversations.js","js/conversation-view.js","js/conversation-progress.js","js/course-goal.js","js/audio.js"]){
    assert.ok(sw.includes('"'+f+'"'),f);
    assert.ok(read(f).length);
  }
  assert.match(read("index.html"),/conversation\.html#continue/);
  const img=readFileSync(new URL("../codex/images/everyday-scenes.webp",import.meta.url));
  assert.equal(img.toString("ascii",8,12),"WEBP");
  assert.ok(img.length<120000);
});

test("each cover opens its own bilingual lesson without changing course progress",()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  remember({current:"train",step:2,done:["coffee"]});
  const before=data.get(KEY);
  for(const city of cities){
    const link=homeConversation(city.lesson);
    assert.ok(link.includes("conversation.html#"+city.lesson));
    assert.ok(lessons.some(l=>l.id===city.lesson));
    for(const suffix of ["","-480"]){
      const img=readFileSync(new URL(`../codex/images/${city.art}${suffix}.webp`,import.meta.url));
      assert.equal(img.toString("ascii",8,12),"WEBP");
      assert.ok(img.length<120000);
    }
  }
  assert.equal(data.get(KEY),before);
  assert.match(homeConversation(),/#train/);
  assert.deepEqual(new Set(chapters.flatMap((_,i)=>inChapter(i))),new Set(lessons));
});

test("city walks each contain four distinct illustrated topics and a learner-led exchange",()=>{
  const ids=new Set();
  for(const city of cities){
    const group=cityLessons(city);
    assert.equal(group.length,4);
    assert.ok(homeConversation(city.lesson).includes('#city-'+city.en.toLowerCase()+'" class="cover-go"'));
    for(const l of group){
      assert.equal(cityOf(l.id),city);
      ids.add(l.id);
      if(l.id===city.lesson)continue;
      assert.ok(l.speakFirst && l.place);
      assert.match(l.lines[0][0],/\?/);
      const bytes=readFileSync(new URL("../codex/images/city-"+l.id+".webp",import.meta.url));
      assert.equal(bytes.toString("ascii",8,12),"WEBP");
      assert.ok(bytes.length<100000);
    }
  }
  assert.equal(ids.size,24);
});

test("Singapore appends four sessions without moving the original routes or losing progress",()=>{
  const saved=JSON.stringify({done:lessons.slice(0,31).map(l=>l.id),last:"creek",revisit:["taipei101"]});
  globalThis.localStorage={getItem:k=>k===KEY?saved:null};
  const state=progress();
  assert.equal(state.done.length,31);
  assert.deepEqual(state.revisit,["taipei101"]);
  assert.equal(nextLesson(state).id,"singapore");
  assert.deepEqual(cityLessons(cityOf("singapore")).map(l=>l.id),["singapore","chope","kopi","joochiat"]);
  assert.match(homeConversation("singapore"),/#city-singapore/);
  assert.match(homeChapters(),/31 \/ 43/);
});

test("Seoul follows the original 35 lessons and preserves saved review choices",()=>{
  const prior=lessons.slice(0,35).map(l=>l.id);
  const saved=JSON.stringify({done:prior,last:"joochiat",revisit:["chope","coffee"]});
  globalThis.localStorage={getItem:k=>k===KEY?saved:null};
  const state=progress();
  assert.deepEqual(state.done,prior);
  assert.deepEqual(state.revisit,["chope","coffee"]);
  assert.equal(nextLesson(state).id,"seoul");
  assert.deepEqual(cityLessons(cityOf("seoul")).map(l=>l.id),["seoul","gwangjang","seongsu","hangang"]);
  assert.match(homeConversation("seoul"),/#city-seoul/);
  assert.match(readFileSync(new URL("../codex/index.html",import.meta.url),"utf8"),/data-city="seoul"/);
});

test("San Francisco adds four topics after Seoul without changing existing progress",()=>{
  const prior=lessons.slice(0,39).map(l=>l.id);
  const saved=JSON.stringify({done:prior,last:"hangang",revisit:["seoul","coffee"]});
  globalThis.localStorage={getItem:k=>k===KEY?saved:null};
  const state=progress();
  assert.equal(nextLesson(state).id,"sf");
  assert.deepEqual(state.revisit,["seoul","coffee"]);
  assert.deepEqual(cityLessons(cityOf("sf")).map(l=>l.id),["sf","crissy","ferrybread","soma"]);
  assert.match(homeConversation("sf"),/#city-sf/);
  assert.match(readFileSync(new URL("../codex/index.html",import.meta.url),"utf8"),/data-city="sf"/);
});

test("SoMa gives both guests a turn before the learner addresses their concerns",()=>{
  const talk=lessons.find(l=>l.id==="soma");
  const roles=talk.lines.map((_,i)=>conversationRole(talk,i));
  assert.deepEqual(roles,["M","W","M","W2","W","M","W2"]);
  assert.deepEqual(roles.slice(3,6).map(r=>talk.cast[r]),["Jo · 採購主管","Maya · 設計師","你"]);
});
