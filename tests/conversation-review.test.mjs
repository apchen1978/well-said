import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const data=new Map();
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const {dueTalks,enrolTalk,rateTalk,daysIfGood,talkKey}=await import("../codex/js/conversation-review.js");
const {remember}=await import("../codex/js/conversation-progress.js");
const {loadSrs,saveSrs,recordAnswer}=await import("../codex/js/course-srs.js");
const DAY=86400000, now=Date.UTC(2026,11,27);
const ids=t=>dueTalks(loadSrs(),undefined,t).map(l=>l.id);

test("a finished conversation returns tomorrow, spaces out when it goes well, and comes back when it does not",()=>{
  data.clear();
  remember({done:["coffee"],revisit:[]});
  enrolTalk("coffee",now);
  assert.deepEqual(ids(now),[]);
  assert.deepEqual(ids(now+DAY),["coffee"]);
  enrolTalk("coffee",now+DAY);
  assert.deepEqual(ids(now+DAY),["coffee"],"repeating the lesson does not skip the review");
  assert.equal(daysIfGood("coffee"),3);
  rateTalk("coffee",true,now+DAY);
  assert.deepEqual(ids(now+3*DAY),[]);
  assert.deepEqual(ids(now+4*DAY),["coffee"]);
  rateTalk("coffee",false,now+4*DAY);
  assert.equal(loadSrs()[talkKey("coffee")].box,1);
  assert.deepEqual(ids(now+5*DAY),["coffee"]);
});
test("lessons finished before this feature are ready to review; unfinished ones are not",()=>{
  data.clear();
  remember({done:["train","kopi"],revisit:[]});
  assert.deepEqual(ids(now).sort(),["kopi","train"]);
});
test("word reviews stay untouched, and the home card appears only when a conversation is due",async()=>{
  data.clear();
  const srs={};recordAnswer(srs,"vocab:invoice",true,now-9*DAY);saveSrs(srs);
  const {todayHtml}=await import("../codex/js/course-view.js");
  assert.doesNotMatch(todayHtml(),/conversation\.html#recall/);
  remember({done:["coffee"],revisit:[]});
  assert.match(todayHtml(),/conversation\.html#recall/);
  assert.match(todayHtml(),/#learn\/vocab\/review/);
  const before=JSON.stringify(loadSrs()["vocab:invoice"]);
  rateTalk("coffee",true);
  assert.equal(JSON.stringify(loadSrs()["vocab:invoice"]),before);
  assert.doesNotMatch(todayHtml(),/conversation\.html#recall/);
  data.set("wellsaid.course.srs.v1","{}");data.set("wellsaid.conversations.v1","{}");
  assert.match(todayHtml(),/今天沒有到期的字/);
});
test("the review module is available offline",()=>{
  assert.match(readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8"),/"js\/conversation-review\.js"/);
});
test("the cover reminder shows at most one round and stays quiet when nothing is due",async()=>{
  const {coverReviewHtml}=await import("../codex/js/conversation-review.js");
  assert.equal(coverReviewHtml(0),"");
  assert.match(coverReviewHtml(2),/複習 2 句/);
  assert.match(coverReviewHtml(35),/複習 5 句/);
});
