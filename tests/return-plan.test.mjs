import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {courseReturn, returnPlan, planHtml} from "../codex/js/return-plan.js";
import {recordAnswer, REVIEW_SIZE} from "../codex/js/course-srs.js";
import {lessons} from "../codex/js/conversations.js";

const evening = +new Date(2026,11,31,20,4);
const morning = +new Date(2027,0,1,8);
const last = {track:"vocab",lesson:"vocab.beginner.1.1",title:"家人 · 第 1 課"};
const done = {done:true,at:new Date(evening).toISOString(),score:0};
const progress = {last,[last.lesson]:done};
const plan = patch => returnPlan({now:morning,progress:{},srs:{},conversation:{done:[]},daily:{days:{}},previousVoice:{done:[]},...patch});

test("first visits have no synthetic history or review",()=>{
  assert.equal(planHtml(plan()),"");
  assert.equal(plan({progress:{last}}).past,"上次");
  assert.equal(plan({progress:{last}}).next.hash,"#learn/vocab/"+last.lesson);
});
test("local midnight is distinct from a 24-hour review deadline, even across years",()=>{
  const srs={};
  for (const term of ["mother","father"]) recordAnswer(srs,"vocab:"+term,false,evening);
  const raw=JSON.stringify({progress,srs});
  const early=plan({progress,srs});
  assert.match(early.summary,/家人/);
  assert.equal(early.past,"昨天練過");
  assert.equal(early.next.hash,"#learn/vocab/vocab.beginner.1.2");
  assert.equal(early.review.length,0);
  assert.match(early.waiting,/單字 2 個.*20:04/);
  assert.equal(early.refreshAt,evening+86400000);
  const due=plan({progress,srs,now:early.refreshAt});
  assert.equal(due.review[0].hash,"#learn/vocab/review");
  assert.match(due.review[0].hint,/mother/);
  assert.equal(JSON.stringify({progress,srs}),raw);
  for(const k of Object.keys(srs)) recordAnswer(srs,k,true,early.refreshAt);
  assert.match(planHtml(plan({progress,srs,now:early.refreshAt})),/已複習 2 項/);
});
test("next lesson skips finished lessons and respects an unfinished lesson",()=>{
  const p={...progress,"vocab.beginner.1.2":done};
  assert.equal(courseReturn(p).hash,"#learn/vocab/vocab.beginner.1.3");
  p.last={...last,lesson:"vocab.beginner.1.4",title:"家人 · 第 4 課"};
  const state=plan({progress:p});
  assert.match(state.summary,/第 1 課/);
  assert.equal(state.next.label,"繼續上次");
  assert.match(state.next.hash,/1\.4$/);
});
test("conversation reviews and course reviews have separate links and real round limits",()=>{
  const srs={},conversation={done:lessons.slice(0,8).map(l=>l.id),last:lessons[0].id};
  for(const id of conversation.done) recordAnswer(srs,"talk:"+id,true,evening);
  for(let i=0;i<20;i++) recordAnswer(srs,"phrase:sample"+i,true,evening);
  const state=plan({srs,conversation,now:evening+86400000});
  assert.equal(state.review[0].label,"片語 "+REVIEW_SIZE+" 組");
  assert.equal(state.review[1].href,"conversation.html#recall");
  assert.equal(state.review[1].label,"會話 5 句");
  assert.ok(!conversation.done.includes(state.next.href.split("#")[1]));
});
test("review previews escape local data and old activities do not claim yesterday",()=>{
  const old=plan({now:morning+86400000,progress,srs:{"vocab:<img>":{box:1,due:morning}}});
  assert.equal(old.past,"上次");
  assert.doesNotMatch(planHtml(old),/<img>/);
  assert.match(planHtml(old),/&lt;img&gt;/);
  assert.match(planHtml(plan({previousVoice:{done:["city:one:1"]}})),/錄了 1 段/);
  assert.match(readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8"),/js\/return-plan\.js/);
});

test("opening a tool never awards a lesson, and the most recent saved position stays actionable",()=>{
  const opened = {title:"會議急救包",action:"mk-open",label:"再練一次"};
  const activity = plan({opened});
  assert.equal(activity.past,"昨天開啟");
  assert.match(planHtml(activity),/data-action="mk-open"/);
  const position=plan({recent:{at:evening,title:"商務日常",label:"接著練"}});
  assert.equal(position.past,"昨天開啟");
  assert.match(planHtml(position),/data-action="resume-go"/);
});

test("a requested speaking review never points to an unrelated course or an empty queue",()=>{
  const previousVoice={done:["city:taipei:1"]};
  const voice={day:"2027-01-01",again:{taipei:"2027-01-01"}};
  const due=plan({previousVoice,voice});
  const html=planHtml(due);
  assert.equal(due.spokenDue.id,"taipei");
  assert.match(html,/蛋餅/);
  assert.doesNotMatch(html,/沒有到期|coffee|點一杯/);
  assert.equal(plan({previousVoice}).next.href,"conversation.html#taipei");
  assert.equal(plan({previousVoice:{done:["city:lastframe-together:2"]}}).next.href,"conversation.html#prague");
  assert.ok(!plan({previousVoice:{done:["driver:1"]}}).next);
  const current=plan({previousVoice,voice,conversation:{current:"stonebird",done:[]}});
  assert.equal(current.next.href,"conversation.html#stonebird");
  assert.match(current.next.title,/布拉格/);
});
