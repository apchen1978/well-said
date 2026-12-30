import { findSwItem } from "../codex/js/sw-view.js";
import { score } from "../codex/js/scoring.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHOICE_REVISION } from "../codex/js/choice-legacy.js";

// Run the shipped bootstrap and delegated click handler in this isolated test file.
// Only the browser surfaces used by home and the level selector need stand-ins.
const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url)));
const group = bank.groups.find(g => g.section === "reading");
const answers = { [group.questions[0].id]: (group.questions[0].answer + 1) % group.questions[0].options.length };
const { bySkill, bySection } = score([{ ...group.questions[0], section: group.section }], answers);
const attempt = { answers, choiceRevision: CHOICE_REVISION, groupIds: [group.id], mode: "reading" };
const data = new Map([
  ["toeic950.codex.entry-level.v1", "beginner"],
  ["toeic950.codex.business-level.v1", JSON.stringify("intermediate")],
  ["toeic950.codex.business-progress.v1", JSON.stringify({ "intermediate:greeting:0": true })],
  ["toeic950.codex.history.v1", JSON.stringify([{ ...attempt, date: 1000, bySkill, bySection, correct: 0, total: group.questions.length, secUsed: 90 }])],
  ["toeic950.codex.wrong-answers.v1", JSON.stringify({ [group.questions[0].id]: { stage: 0, dueAt: 1 } })],
  ["toeic950.codex.session.v1", JSON.stringify({ ...attempt, bankVersion: bank.meta.version, cur: 0, pausedRemainingMs: 60000 })]
]);
const original = new Map(data);
globalThis.localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
globalThis.location = { pathname: "/codex/" };
let releaseBank;
const bankReady = new Promise(resolve => { releaseBank = resolve; });
globalThis.fetch = async url => ({ json: async () => url === "data/questions.json" ? bankReady : null });
globalThis.window = { addEventListener() {}, removeEventListener() {}, scrollTo() {} };
const handlers = {};
const lesson = {};
const content = { setAttribute() {}, matches: () => false, scrollIntoView() {}, focus() {}, remove() {} };
const pending = {
  set outerHTML(html) {
    app.innerHTML = app.innerHTML.replace(/<p id="practice-pending"[^>]*>.*?<\/p>/, () => html);
  }
};
const paths = readFileSync(new URL("../codex/index.html", import.meta.url),"utf8").match(/<nav class="learning-paths".*?<\/nav>/s)[0];
const app = {
  dataset: {}, classList: { toggle() {}, remove() {} },
  addEventListener(name, fn) { handlers[name] = fn; },
  querySelectorAll: () => [],
  querySelector: selector => ({ ".learning-paths": {outerHTML:paths}, "#practice-pending": app.innerHTML?.includes('id="practice-pending"') ? pending : null, "#entry-content": content, "#entry-content .entry-fold": lesson })[selector] ?? null
};
globalThis.document = {
  documentElement: {classList: {remove(){}}},
  images: [],
  addEventListener() {}, querySelector: app.querySelector,
  getElementById: id => ({ app, "speech-rate": {} })[id] ?? null
};
await import("../codex/js/app.js");
const firstPaint = app.innerHTML;
releaseBank(bank);
await new Promise(resolve => setTimeout(resolve, 0));
const home = app.innerHTML;
const click = dataset => handlers.click({ target: { closest: () => ({ dataset }) } });

test("teaching is ready while the bank is pending and practice fills in without replacing it", () => {
  assert.match(firstPaint, /id="learn-start"/);
  assert.match(firstPaint, /id="nav-business"/);
  assert.match(firstPaint, /id="practice-pending"/);
  assert.doesNotMatch(firstPaint, /id="nav-mock"/);
  assert.doesNotMatch(home, /id="practice-pending"/);
  assert.equal(home.split('id="toeic"')[0], firstPaint.split('id="toeic"')[0]);
});

test("home renders every learning and TOEIC destination in its group", () => {
  assert.match(home, /<summary[^>]*>依程度速學/);
  assert.ok(home.indexOf('id="nav-course"') < home.indexOf('id="nav-ult"'), "course dashboard leads the home page");
  const [learning, exam] = home.split('<details class="card fold more-details" id="toeic">');
  assert.ok(exam);
  let previous = -1;
  for (const name of ["course", "ult", "business", "sw", "meeting", "tone", "practice", "industry", "entry-levels", "reference"]) {
    const index = learning.indexOf('id="nav-' + name + '"');
    assert.ok(index > previous, name);
    previous = index;
  }
  for (const name of ["review", "more", "listen-top", "parts", "mini", "mock", "listening-mock", "preexam"]) {
    assert.ok(exam.includes('id="nav-' + name + '"'), name);
  }
  for (const id of ["nav-review", "toeic-prep", "nav-more", "toeic-mocks", "toeic-more"]) assert.ok(exam.includes('class="card fold toeic-group" id="' + id + '"'), id);
  assert.doesNotMatch(learning, /最近成績|錯題複習|完整模考/);
});

test("main's JSON results, missed answers and paused session render intact", () => {
  for (const text of ["最近成績", "<b>0%</b>", "接續上次測驗", "複習今天 1 題"]) assert.ok(home.includes(text), text);
  for (const [key, value] of original) assert.equal(data.get(key), value, key);
});

test("level buttons open lessons and preserve the independent Business Everyday choice and tasks", () => {
  for (const level of ["beginner", "intermediate", "advanced"]) {
    assert.ok(home.includes('data-action="entry-level" data-level="' + level + '"'));
    lesson.open = false;
    click({ action: "entry-level", level });
    assert.equal(data.get("toeic950.codex.entry-level.v1"), level);
    if (level === "advanced") assert.match(app.innerHTML, /data-action="sw-item"/);
    else {
      assert.equal(lesson.open, true);
      assert.ok(content.outerHTML.includes(level === "beginner" ? "初級 Beginner" : "中級 Intermediate"));
    }
  }
  click({ action: "business-open" });
  assert.match(app.innerHTML, /data-level="intermediate" aria-pressed="true"/);
  assert.match(app.innerHTML, /已完成 1\/2/);
  for (const [key, value] of original) if (key.includes(".business-")) assert.equal(data.get(key), value);
});

test("learners can see what to practise before choosing a chapter, subject or work situation",()=>{
  const labels=(name)=>[...home.matchAll(new RegExp('<span class="'+name+'">([^<]+)</span>',"g"))].map(m=>m[1]);
  for(const [name,n] of [["chapter-goal",4],["track-goal",5],["work-skill",6]]){
    const goals=labels(name);
    assert.equal(goals.length,n,name);
    assert.equal(new Set(goals).size,n);
    assert.ok(goals.every(goal=>/\p{Script=Han}/u.test(goal)));
  }
  assert.equal((home.match(/<q lang="en">/g)||[]).length,4);
  assert.match(home,/id="tone-sampler".*data-tone-preview/s);
  assert.equal((home.match(/data-action="home-tone-pick"/g)||[]).length,3);
});

test("time shortcuts use the daily expression, a ten-minute email and the daily plan", () => {
  const menu = home.match(/<nav class="study-time"[^>]*>(.*?)<\/nav>/s)[1];
  assert.match(menu, /data-action="short-lesson"><b>3 分鐘/);
  assert.ok(home.includes('id="daily-expression"'));
  const item = findSwItem(menu.match(/data-action="sw-item" data-id="([^"]+)"/)[1]);
  assert.equal(item.kind, "email");
  assert.equal(item.minutes, 10);
  assert.match(menu, /data-action="ultimate"><b>30 分鐘/);
});

test("gallery routes reuse a single listening lesson and keep existing progress", async () => {
  const before = new Map(data);
  const stops = [
    ["alishan-tea-table", "train-platform-change", "zh"],
    ["bay-area-cable-car", "traffic-report", "en"],
    ["shanghai-slowly", "restaurant-special", "zh"]
  ];
  for (const [slug, id, lang] of stops) {
    location.hash = "#gallery/" + slug + "/" + lang;
    await import("../codex/js/app.js?test=" + slug);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(app.innerHTML.match(/data-lesson-audio=/g)?.length, 1);
    assert.ok(app.innerHTML.includes('data-lesson-audio="' + id + '"'));
    assert.match(app.innerHTML, /class="btn primary lesson-play" data-action="lesson-play"/);
    assert.match(app.innerHTML, /data-action="lesson-retry"[^>]* hidden>/);
    assert.ok(app.innerHTML.includes("https://paulstradecraft.com/gallery/?lang=" + lang + "#" + slug));
  }
  location.hash = "#gallery/unknown/en";
  await import("../codex/js/app.js?test=unknown");
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(app.innerHTML.includes('id="learn-start"'));
  assert.deepEqual(data, before);
  location.hash = "";
});
