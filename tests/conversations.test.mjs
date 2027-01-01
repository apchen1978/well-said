import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chapters, lessons, cities, cityLessons, cityOf, conversationRole} from "../codex/js/conversations.js";
import {cityCards, cityRecord, passport, stamp} from "../codex/js/city-guide.js";
import {stories} from "../codex/js/city-stories.js";
import {KEY, inChapter, chapterOf, nextLesson, progress, remember, homeChapters, homeConversation} from "../codex/js/conversation-progress.js";

test("four complete conversation topics with unique routes and bilingual exchanges",()=>{
  assert.equal(chapters.length,4);
  assert.equal(lessons.length,167);
  assert.equal(new Set([...chapters,...lessons].map(x=>x.id)).size,lessons.length+chapters.length);
  chapters.forEach((chapter,i)=>{
    assert.equal(inChapter(i).length,[41,41,43,42][i]);
    for(const lesson of inChapter(i)){
      assert.equal(chapterOf(lesson),chapter);
      assert.equal(lesson.lines.length,({soma:7,mockroom:9,ginza:2,kowloon:2,heimtextil:2,studio:2,smartsuite:2,rocks:2,vila:2,watershed:2,maison:2,hudson:2,cabin:2,klcc:2,hemline:2,forno:2,lanterns:2,rainplan:2,pilotorder:2,soundrights:2,rugorder:2,lastframe:2,gastowntrial:2,inkedition:2,ninthbowl:2,jiufentape:2,rosebooks:2,poblacion:2,sanpedroweave:2,oldprint:2,kamoreturn:2,sugarloaf:2})[lesson.id]??4);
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
  for(const f of ["js/city-guide.js","js/city-stamps.js","js/city-cover.js","city.css","conversation.html","conversation.css","js/conversations.js","js/conversation-view.js","js/conversation-progress.js","js/course-goal.js","js/audio.js"]){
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
    assert.ok(homeConversation(city.lesson,{done:[]}).includes("conversation.html#"+city.lesson));
    assert.ok(link.includes("conversation.html#"+(city.lesson==="coffee"?"tate":city.lesson)));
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

test("city walks each contain four distinct illustrated topics and a learner question",()=>{
  const ids=new Set();
  for(const city of cities){
    const group=cityLessons(city);
    assert.equal(group.length,4);
    assert.ok(homeConversation(city.lesson).includes('#city-'+(city.slug ?? city.en.toLowerCase())+'" class="cover-go"'));
    for(const l of group){
      assert.equal(cityOf(l.id),city);
      ids.add(l.id);
      if(l.id===city.lesson)continue;
      assert.ok(l.place);
      const first=l.lines.findIndex((_,i)=>conversationRole(l,i)==="M");
      assert.equal(first,l.branches?-1:l.id==="mockroom"?2:0);
      if(!l.branches)assert.match(l.lines[first][0],/\?/);
      const bytes=readFileSync(new URL("../codex/images/city-"+l.id+".webp",import.meta.url));
      assert.equal(bytes.toString("ascii",8,12),"WEBP");
      assert.ok(bytes.length<100000);
    }
  }
  assert.equal(ids.size,148);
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
  assert.match(homeChapters(),/31 \/ 167/);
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
  assert.match(cityCards(progress(),null,true),/data-city="seoul"/);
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
  assert.match(cityCards(progress(),null,true),/data-city="sf"/);
});

test("SoMa gives both guests a turn before the learner addresses their concerns",()=>{
  const talk=lessons.find(l=>l.id==="soma");
  const roles=talk.lines.map((_,i)=>conversationRole(talk,i));
  assert.deepEqual(roles,["M","W","M","W2","W","M","W2"]);
  assert.deepEqual(roles.slice(3,6).map(r=>talk.cast[r]),["Jo · 採購主管","Maya · 設計師","你"]);
});

test("Dubai follows SF, preserves progress and gives the floor to both hotel guests first",()=>{
  const previous=lessons.slice(0,43).map(l=>l.id);
  const saved=JSON.stringify({done:previous,last:"soma",revisit:["soma","seoul"]});
  globalThis.localStorage={getItem:key=>key===KEY?saved:null};
  const state=progress();
  assert.equal(nextLesson(state).id,"dubai");
  assert.deepEqual(state.revisit,["soma","seoul"]);
  const group=cityLessons(cityOf("dubai"));
  assert.deepEqual(group.map(l=>l.id),["dubai","souk","downtown","mockroom"]);
  assert.match(homeConversation("dubai"),/#city-dubai/);
  assert.match(cityCards(progress(),null,true),/data-city="dubai"/);
  const talk=group.at(-1);
  assert.equal(talk.speakFirst,false);
  assert.deepEqual(talk.lines.map((_,i)=>talk.cast[conversationRole(talk,i)]),
    ["Omar · 採購","Leila · 設計師","你","Omar · 採購","Leila · 設計師","你","Omar · 採購","你","Omar · 採購"]);
});

test("three city walks follow the original 47 lessons and preserve the review queue",()=>{
  const done=lessons.slice(0,47).map(l=>l.id);
  const saved=JSON.stringify({done,last:"mockroom",revisit:["soma","mockroom"]});
  globalThis.localStorage={getItem:key=>key===KEY?saved:null};
  assert.equal(nextLesson(progress()).id,"tokyo");
  assert.deepEqual(progress().revisit,["soma","mockroom"]);
  const html=cityCards(progress(),null,true);
  assert.deepEqual([...html.matchAll(/data-city="([^"]+)"/g)].map(m=>m[1]),cities.map(c=>c.lesson));
  for (const [city,ids] of Object.entries({
    tokyo:["tokyo","tsukiji","daikanyama","ginza"],
    hk:["hk","dimsum","dingding","kowloon"],
    frankfurt:["frankfurt","greensauce","romerberg","heimtextil"],
  })){
    assert.deepEqual(cityLessons(cityOf(city)).map(l=>l.id),ids);
    assert.ok(homeConversation(city).includes("#city-"+city));
  }
});

test("each choice leads to distinct guest replies and follow-up without adding a progress ID",()=>{
  const talks=lessons.filter(l=>l.branches);
  assert.deepEqual(talks.map(l=>l.id),["ginza","kowloon","heimtextil","studio","smartsuite","rocks","vila","watershed","maison","hudson","cabin","klcc","hemline","forno","lanterns","rainplan","pilotorder","soundrights","rugorder","lastframe","gastowntrial","inkedition","ninthbowl","jiufentape","rosebooks","poblacion","sanpedroweave","oldprint","kamoreturn","sugarloaf"]);
  for(const talk of talks){
    const guests=["kamoreturn","sanpedroweave","inkedition","lanterns","soundrights","rugorder"].includes(talk.id)?["M2","W2"]:["ninthbowl","watershed","klcc","forno","rainplan","pilotorder"].includes(talk.id)?["W","W2"]:["M2","W"];
    assert.deepEqual(talk.lines.map(l=>l[2]).sort(),guests);
    assert.equal(talk.branches.length,talk.room || ["rocks","vila","cabin","klcc","hemline","forno","lanterns","rainplan","pilotorder","soundrights","rugorder","lastframe","gastowntrial","inkedition","ninthbowl","jiufentape","rosebooks","poblacion","sanpedroweave","oldprint","kamoreturn","sugarloaf"].includes(talk.id) ? 3 : 2);

    for(const branch of talk.branches){
      assert.ok(!lessons.some(l=>l.id===branch.id));
      assert.ok(branch.cue && branch.tip && branch.example && branch.label);
      assert.equal(branch.lines[0][2],"M");
      assert.match(branch.lines[0][0],/\?/);
      assert.deepEqual(branch.lines.slice(1).map(l=>l[2]).sort(),guests);
      branch.lines.forEach(([en,zh,role])=>{assert.match(en,/[a-z]/i);assert.match(zh,/\p{Script=Han}/u);assert.ok(talk.cast[role]);});
    }
    for(const role of ["M",...guests])assert.equal(new Set(talk.branches.map(b=>b.lines.find(l=>l[2]===role)[0])).size,talk.branches.length);
    assert.equal(new Set(talk.branches.map(b=>b.example)).size,talk.branches.length);
  }
});

test("Milan follows the previous 59 lessons and each studio response has its own room",()=>{
  const done=lessons.slice(0,59).map(l=>l.id);
  assert.equal(nextLesson({done,last:"heimtextil"}).id,"milan");
  const group=cityLessons(cityOf("milan"));
  assert.deepEqual(group.map(l=>l.id),["milan","brera","salone","studio"]);
  const studio=group.at(-1);
  const ids=[studio.id,...studio.branches.map(b=>b.id)];
  assert.deepEqual(Object.keys(studio.room),ids);
  const images=ids.map(id=>{
    assert.equal(studio.room[id].length,2);
    const bytes=readFileSync(new URL("../codex/images/room-"+id+".webp",import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
    assert.ok(bytes.length<100000);
    return bytes.toString("base64");
  });
  assert.equal(new Set(images).size,4);
});

test("Shenzhen follows Milan and shows four distinct states of one suite",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,63).map(l=>l.id),last:"studio"}).id,"shenzhen");
  const group=cityLessons(cityOf("shenzhen"));
  assert.deepEqual(group.map(l=>l.id),["shenzhen","robocafe","huaqiang","smartsuite"]);
  const suite=group.at(-1);
  const ids=[suite.id,...suite.branches.map(b=>b.id)];
  assert.deepEqual(Object.keys(suite.room),ids);
  const images=ids.map(id=>readFileSync(new URL("../codex/images/room-"+id+".webp",import.meta.url)).toString("base64"));
  assert.equal(new Set(images).size,4);
});

test("Sydney follows Shenzhen and three introductions count as one conversation",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,67).map(l=>l.id),last:"smartsuite"}).id,"sydney");
  const group=cityLessons(cityOf("sydney"));
  assert.deepEqual(group.map(l=>l.id),["sydney","flatwhite","bondi","rocks"]);
  assert.deepEqual(group.at(-1).branches.map(b=>b.id),["rocks-walk","rocks-project","rocks-coffee"]);
});

test("São Paulo keeps its accents on screen and uses a stable ASCII city link",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,71).map(l=>l.id),last:"rocks"}).id,"saopaulo");
  const city=cityOf("vila");
  assert.equal(city.en,"São Paulo");
  assert.match(homeConversation("saopaulo"),/#city-saopaulo"/);
  assert.deepEqual(cityLessons(city).map(l=>l.id),["saopaulo","mercadao","ibirapuera","vila"]);
});

test("Cape Town adds four lessons after São Paulo and three independent suite proposals",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,75).map(l=>l.id),last:"vila"}).id,"capetown");
  const city=cityOf("watershed");
  assert.equal(city.en,"Cape Town");
  assert.match(homeConversation("capetown"),/#city-capetown"/);
  const group=cityLessons(city);
  assert.deepEqual(group.map(l=>l.id),["capetown","waterfront","zeitz","watershed"]);
  const suite=group.at(-1);
  const ids=[suite.id,...suite.branches.map(b=>b.id)];
  assert.deepEqual(Object.keys(suite.room),ids);
  assert.equal(new Set(ids.map(id=>readFileSync(new URL("../codex/images/room-"+id+".webp",import.meta.url)).toString("base64"))).size,4);
});

test("one original stamp per city, derived from the four existing lessons",()=>{
  const stamps=new Set();
  for(const city of cities){
    const ids=cityLessons(city).map(l=>l.id);
    const partial={done:[...ids.slice(0,3),ids[0],"unknown"]};
    assert.equal(cityRecord(city,partial).count,3);
    assert.equal(cityRecord(city,partial).earned,false);
    assert.equal(cityRecord(city,partial).next.id,ids[3]);
    assert.equal(cityRecord(city,{done:ids}).earned,true);
    assert.equal(cityRecord(city,{done:ids,current:ids[2]}).next.id,ids[2]);
    assert.equal((passport({done:ids},true).match(/stamp-slot collected/g)||[]).length,1);
    assert.match(stamp(city),/class="city-stamp"/);
    stamps.add(stamp(city));
  }
  assert.equal(stamps.size,cities.length);
  const all={done:lessons.map(l=>l.id)};
  assert.equal((passport(all,false).match(/stamp-slot collected/g)||[]).length,cities.length);
});

test("city picker and passport preserve the full route list, without storing progress",()=>{
  const data=new Map([[KEY,JSON.stringify({done:["coffee","tate"],current:"train",step:1,revisit:["coffee"]})]]);
  globalThis.localStorage={getItem:k=>data.get(k),setItem:()=>assert.fail("unexpected write")};
  const state=progress();
  for(const city of cities){
    const route="#city-"+(city.slug??city.en.toLowerCase());
    assert.ok(cityCards(state,city,false).includes('href="'+route+'"'));
    assert.ok(passport(state,true).includes('href="conversation.html'+route+'"'));
    assert.ok(passport(state,false).includes('href="'+route+'"'));
  }
  assert.match(homeConversation("coffee"),/#borough/);
  assert.match(homeConversation(),/#train/);
  assert.equal(progress().step,1);
  assert.equal(data.size,1);
});

test("the primary lesson preview and the city gallery have separate controls",()=>{
  const html=readFileSync(new URL("../codex/index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../codex/js/app.js",import.meta.url),"utf8");
  assert.match(html,/class="city-postcard".*aria-live="off"/);
  assert.match(html,/class="postcard-link"/);
  assert.match(app,/mountCover\(app.querySelector/);
  for(const lesson of lessons){
    const current=homeConversation(undefined,{current:lesson.id,done:[]});
    assert.ok(current.includes("conversation.html#"+lesson.id+'" class="cover-go"'));
    assert.ok(current.includes('data-guide="passport"'));
    assert.doesNotMatch(current,/undefined/);
  }
});

test("Paris follows Cape Town and has three different displays of one wool throw",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,79).map(l=>l.id),last:"watershed"}).id,"paris");
  const group=cityLessons(cityOf("maison"));
  assert.deepEqual(group.map(l=>l.id),["paris","orsay","marais","maison"]);
  const talk=group.at(-1);
  assert.equal(talk.displayLabels.before,"單品");
  const ids=[talk.id,...talk.branches.map(b=>b.id)];
  assert.deepEqual(Object.keys(talk.room),ids);
  assert.equal(new Set(ids.map(id=>readFileSync(new URL("../codex/images/room-"+id+".webp",import.meta.url)).toString("base64"))).size,4);
});

test("each tour has a scene for each real stop and its own closing memory",()=>{
  assert.deepEqual(Object.keys(stories).sort(),cities.map(c=>c.lesson).sort());
  const voices=new Set();
  for(const city of cities){
    const story=stories[city.lesson];
    assert.equal(story.scenes.length,cityLessons(city).length);
    for(const text of [story.title,...story.scenes,story.ending]){
      assert.ok(text.trim()&&!voices.has(text)&&!/[<>]/.test(text),text);
      voices.add(text);
    }
  }
  assert.match(readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8"),/"js\/city-stories.js"/);
});

test("Rovaniemi follows NYC without granting a stamp for three lessons or branch IDs",()=>{
  const previous=lessons.slice(0,87).map(l=>l.id);
  assert.equal(nextLesson({done:previous,last:"hudson"}).id,"rovaniemi");
  const city=cityOf("cabin"), group=cityLessons(city);
  assert.equal(homeConversation(city.lesson).includes("#city-rovaniemi"),true);
  assert.deepEqual(group.map(l=>l.id),["rovaniemi","arcticpost","aurora","cabin"]);
  const routes=group[3].branches.map(b=>b.id);
  assert.deepEqual(routes,["cabin-view","cabin-light","cabin-trial"]);
  const state={done:[...previous,...routes,"arcticpost","aurora","rovaniemi"]};
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).next.id,"cabin");
  state.done.push("cabin","cabin");
  assert.equal(cityRecord(city,state).count,4);
  assert.equal(cityRecord(city,state).earned,true);
  assert.match(passport(state),/18 \/ 37 枚/);
});

test("New Orleans closes the umbrella story only after four lessons, with separate film and practice tracks",()=>{
  const city=cityOf("rainplan"), stops=cityLessons(city), story=stories.nola;
  const state={done:lessons.slice(0,107).map(l=>l.id),last:"lanterns"};
  assert.equal(nextLesson(state).id,"nola");
  assert.deepEqual(stops.map(l=>l.id),["nola","beignets","linocut","rainplan"]);
  assert.match(homeConversation("nola"),/#city-new-orleans/);
  assert.equal(story.soundscape.labels.length,4);
  assert.match(story.curtainCall.answer,/squeeze in/);
  assert.match(stops[0].lines[0][0],/squeeze in/);
  for(const stop of stops){
    const bytes=key=>readFileSync(new URL("../codex/audio/conversations-v1/"+stop.id+"-"+key+".mp3",import.meta.url)).length;
    const extra=bytes("scene")/10000-bytes("all")/6000;
    assert.ok(extra>3.4 && extra<3.9,stop.id);
  }
  const routes=stops[3].branches;
  assert.deepEqual(routes.map(b=>b.id),["rainplan-space","rainplan-fee","rainplan-sign"]);
  assert.match(routes[1].example,/hasn’t been approved/);
  state.done.push("nola","linocut","beignets",...routes.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("rainplan","rainplan");
  assert.equal(cityRecord(city,state).count,4);
  assert.match(passport(state),/23 \/ 37 枚/);
});

test("Istanbul gives Claire four soundscapes without advancing a lesson on playback",()=>{
  const city=cityOf("lanterns"), group=cityLessons(city);
  const prior=lessons.slice(0,103).map(l=>l.id);
  assert.equal(nextLesson({done:prior,last:"forno"}).id,"istanbul");
  assert.deepEqual(group.map(l=>l.id),["istanbul","lokum","mosaic","lanterns"]);
  assert.equal(stories.istanbul.soundscape.labels.length,group.length);
  for(const part of group){
    assert.match(part.cast.M,/Claire/);
    const read=key=>readFileSync(new URL("../codex/audio/conversations-v1/"+part.id+"-"+key+".mp3",import.meta.url));
    const mix=read("scene"),voice=read("all");
    assert.ok(!mix.equals(voice) && mix.length<320000);
    // 80 kbps stereo soundscape, 48 kbps mono speech. Includes intro and tail.
    const extra=mix.length/10000-voice.length/6000;
    assert.ok(extra>3.4 && extra<3.9,part.id);
  }
  const state={done:[...prior,"istanbul","lokum","mosaic","lanterns-six"]};
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("lanterns");
  assert.match(passport(state),/22 \/ 37 枚/);
});

test("Lisbon: only the four distinct scenes finish the tile wall, and the bakery leaves room for the shop",()=>{
  const city=cityOf("forno"),group=cityLessons(city);
  const previous=lessons.slice(0,99).map(l=>l.id);
  assert.equal(nextLesson({done:previous,last:"hemline"}).id,"lisbon");
  assert.deepEqual(group.map(l=>l.id),["lisbon","nata","azulejo","forno"]);
  assert.match(homeConversation("lisbon"),/#city-lisbon/);
  assert.equal(stories.lisbon.tile.clues.length,4);
  for(const clue of stories.lisbon.tile.clues)assert.ok(clue[0] && clue[1]);
  for(const image of [stories.lisbon.panorama,stories.lisbon.tile.image]){
    const bytes=readFileSync(new URL("../codex/"+image,import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
    assert.ok(bytes.length<120000);
  }
  const deal=group[3];
  assert.match(deal.branches[1].lines[1][0],/twelve/);
  assert.match(deal.branches[2].lines[1][0],/forty-eight at most/);
  const state={done:[...previous,"lisbon","nata","azulejo",...deal.branches.map(b=>b.id)]};
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(cityRecord(city,state).next.id,"forno");
  state.done.push("forno","forno");
  assert.equal(cityRecord(city,state).count,4);
  assert.match(passport(state),/21 \/ 37 枚/);
});

test("Buenos Aires follows Kuala Lumpur with four photo clues and a single closing credit",()=>{
  const city=cityOf("hemline"),group=cityLessons(city);
  const original=lessons.slice(0,95).map(l=>l.id);
  assert.equal(nextLesson({done:original,last:"klcc"}).id,"baires");
  assert.deepEqual(group.map(l=>l.id),["baires","dorrego","milonga","hemline"]);
  assert.match(homeConversation("baires"),/#city-buenos-aires/);
  assert.ok(group.every(l=>l.cast.M.includes("Kai")));
  const {keepsake,panorama}=stories.baires;
  assert.equal(keepsake.clues.length,4);
  assert.equal(keepsake.translations.length,4);
  for(const f of [panorama,keepsake.src]){
    const bytes=readFileSync(new URL("../codex/"+f,import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
    assert.ok(bytes.length<120000);
  }
  const state={done:[...original,"dorrego","milonga","baires","hemline-first","hemline-cost","hemline-backup"]};
  assert.equal(cityRecord(city,state).count,3);
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("hemline");
  assert.equal(cityRecord(city,state).earned,true);
  assert.match(passport(state),/20 \/ 37 枚/);
});

test("Kuala Lumpur continues Jia Wen's story and a trial does not commit the hotel order",()=>{
  const city=cityOf("kl"),group=cityLessons(city);
  assert.deepEqual(group.map(l=>l.id),["kl","manggis","alor","klcc"]);
  assert.equal(nextLesson({done:lessons.slice(0,91).map(l=>l.id),last:"cabin"}).id,"kl");
  assert.match(homeConversation("kl"),/#city-kuala-lumpur/);
  assert.match(group[0].setting,/嘉雯/);
  assert.match(group[2].lines.at(-1)[0],/sauce/);
  const trial=group[3].branches.find(b=>b.id==="klcc-trial");
  assert.match(trial.lines[2][0],/sixty/);
  assert.match(trial.example,/before I confirm/);
  const state={done:["kl","manggis","alor",trial.id]};
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("klcc");
  assert.equal(cityRecord(city,state).earned,true);
  assert.ok(readFileSync(new URL("../codex/"+stories.kl.panorama,import.meta.url)).length<120000);
});

test("New York follows Paris, with a different buyer response to each pitch",()=>{
  assert.equal(nextLesson({done:lessons.slice(0,83).map(l=>l.id),last:"maison"}).id,"nyc");
  const group=cityLessons(cityOf("nyc"));
  assert.deepEqual(group.map(l=>l.id),["nyc","deli","soho","hudson"]);
  const talk=group.at(-1);
  assert.equal(talk.pitchSeconds,30);
  assert.equal(lessons.filter(l=>l.pitchSeconds).length,1);
  const ids=[talk.id,...talk.branches.map(b=>b.id)];
  assert.deepEqual(Object.keys(talk.room),ids);
  assert.equal(new Set(ids.map(id=>readFileSync(new URL("../codex/images/room-"+id+".webp",import.meta.url)).toString("base64"))).size,4);
});

test("homepage postcard recommendations directly open the displayed lesson and retain its state",()=>{
  for(const city of cities){
    const group=cityLessons(city);
    const state={done:[group[0].id],current:group[1].id,step:2};
    const result=homeConversation(city.lesson,state,{directLesson:true});
    assert.ok(result.includes('conversation.html#'+group[1].id+'" class="cover-go"'));
    assert.match(result,/繼續練習/);
    assert.ok(result.includes(group[1].title));
    assert.ok(result.includes(city.name));
    assert.ok(homeConversation(city.lesson,{done:group.map(l=>l.id)},{directLesson:true}).includes('再練一次'));
    assert.equal(state.step,2);
  }
});

test("Mexico City adds four stops; only the parent trial order earns the last stamp",()=>{
  const city=cityOf("pilotorder"), stops=cityLessons(city);
  assert.deepEqual(stops.map(l=>l.id),["cdmx","fresco","dahlia","pilotorder"]);
  assert.equal(city.slug,"mexico-city");
  const state={done:lessons.slice(0,111).map(l=>l.id),last:"rainplan"};
  assert.equal(nextLesson(state).id,"cdmx");
  const routes=stops[3].branches;
  assert.deepEqual(routes.map(b=>b.id),["pilotorder-range","pilotorder-cost","pilotorder-time"]);
  assert.match(routes[1].lines[1][0],/twenty or more/);
  assert.match(routes[2].lines[2][0],/not a shipping date/);
  state.done.push("cdmx","fresco","dahlia",...routes.map(b=>b.id));
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("pilotorder","pilotorder");
  assert.equal(cityRecord(city,state).count,4);
  assert.match(passport(state),/24 \/ 37 枚/);
  assert.equal(nextLesson(state).id,"venice");
});

test("Venice unlocks the dawn recording on four distinct lessons and is the 25th stamp",()=>{
  const city=cityOf("soundrights"), group=cityLessons(city);
  assert.equal(cities.indexOf(city),24);
  assert.deepEqual(group.map(l=>l.id),["venice","cicchetti","squero","soundrights"]);
  const prior=lessons.slice(0,115).map(l=>l.id);
  const state={done:[...prior,"venice","squero","cicchetti","soundrights-terms"],last:"squero"};
  assert.equal(cityRecord(city,state).earned,false);
  assert.equal(nextLesson(state).id,"soundrights");
  const [scope,consent,terms]=group[3].branches;
  assert.match(scope.example,/territory/);
  assert.match(consent.example,/don’t publish/);
  assert.match(terms.example,/approval process/);
  const read=id=>readFileSync(new URL("../codex/audio/conversations-v1/"+id+".mp3",import.meta.url));
  for (const lesson of group) {
    assert.match(lesson.cast.M,/Evelyn/);
    assert.match(lesson.cast.M2,/Matteo/);
    const mix=read(lesson.id+"-scene");
    const dry=read(lesson.id+"-all");
    const extra=mix.length/10000-dry.length/6000;
    assert.ok(extra>4 && extra<4.5,lesson.id);
  }
  assert.ok(read("venice-dawn").length>180000);
  state.done.push("soundrights","soundrights");
  assert.equal(cityRecord(city,state).count,4);
  assert.match(passport(state),/25 \/ 37 枚/);
  assert.equal(nextLesson(state).id,"marrakech");
});

test("Marrakech: three light studies, one hotel decision and a single 26th stamp",async()=>{
  const {lightStudies,dawnCue}=await import("../codex/js/marrakech.js");
  const city=cityOf("rugorder"), stops=cityLessons(city);
  assert.equal(cities.indexOf(city),25);
  assert.deepEqual(stops.map(l=>l.id),["marrakech","madder","woollight","rugorder"]);
  const state={done:lessons.slice(0,119).map(l=>l.id),last:"soundrights"};
  assert.equal(nextLesson(state).id,"marrakech");
  const file=name=>readFileSync(new URL("../codex/"+name,import.meta.url));
  const audio=id=>file("audio/conversations-v1/"+id+".mp3");
  for(const l of stops){
    assert.match(l.cast.M,/Vivian/);
    assert.match(l.cast.W2,/Zoe/);
    assert.ok(audio(l.id+"-scene").length>audio(l.id+"-all").length);
  }
  const colors=new Set();
  for(const [id] of lightStudies){
    colors.add(file("images/rug-"+id+".webp").toString("base64"));
    assert.ok(audio("woollight-"+id).length>4000);
  }
  assert.equal(colors.size,3);
  const [range,trial,batch]=stops[3].branches;
  assert.match(range.example,/written approval/);
  assert.match(trial.example,/credited/);
  assert.match(batch.example,/estimated ship date/);
  state.done.push(...stops.slice(0,3).map(l=>l.id),range.id,trial.id,batch.id);
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("rugorder","rugorder");
  assert.equal(cityRecord(city,state).count,4);
  assert.match(passport(state),/26 \/ 37 枚/);
  assert.equal(nextLesson(state).id,"prague");
  assert.match(dawnCue(19.3).html,/shoulder/);
  assert.ok(dawnCue(31).html.includes(stories.marrakech.lastLine));
  assert.ok(audio("marrakech-window").length>295000);
  assert.match(file("sw.js").toString(),/js\/marrakech\.js/);
});

test("Prague keeps the previous 26 stamps and three endings share one lesson",async()=>{
  const {chooseFrame,frameCue,ending,streetStudy}=await import("../codex/js/prague.js");
  const city=cityOf("lastframe");
  const state={done:lessons.slice(0,123).map(l=>l.id),last:"rugorder"};
  assert.equal(cities.indexOf(city),26);
  assert.equal(nextLesson(state).id,"prague");
  assert.match(passport(state),/26 \/ 37 枚/);
  assert.match(streetStudy(),/type="range"/);
  const file=name=>readFileSync(new URL("../codex/"+name,import.meta.url));
  for(const place of ["prague-then","prague-now","prague-dawn"])assert.ok(file("images/"+place+".webp").length);
  for(const stop of cityLessons(city)){
    assert.ok(file("audio/conversations-v1/"+stop.id+"-scene.mp3").length>100000);
    if(!stop.branches)state.done.push(stop.id);
    else for(const b of stop.branches){
      chooseFrame(b.id);
      const stem=b.id.replace("lastframe-","frame-");
      assert.ok(ending().includes("images/"+stem+".webp"));
      assert.ok(file("images/"+stem+".webp").length);
      assert.ok(file("audio/conversations-v1/"+stem+".mp3").length/10000>frameCue(99).at);
      state.done.push(b.id);
    }
  }
  assert.match(frameCue(9).html,/here now/);
  assert.equal(cityRecord(city,state).earned,false);
  state.done.push("lastframe");
  assert.match(passport(state),/27 \/ 37 枚/);
  assert.equal(nextLesson(state).id,"vancouver");
});

test("resume the active step or first missed stop, then skip completed cities",()=>{
  for(const [i,city] of cities.entries()){
    const group=cityLessons(city);
    const following=cities[(i+1)%cities.length];
    const later=cityLessons(cities[(i+2)%cities.length]);
    const state={done:[group[2].id],last:group[2].id};
    assert.equal(nextLesson(state),group[0]);
    assert.equal(nextLesson({...state,current:group[3].id}),group[3]);
    state.done.push(...group.map(l=>l.id),...cityLessons(following).map(l=>l.id),later[0].id);
    assert.equal(nextLesson(state),later[1]);
  }
});
