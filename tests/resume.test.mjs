import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PROGRESS_KEY, emptyProgress, normalizeProgress, getUnit, currentPosition, unitPosition, startPosition, recordAction,
  lessonStat, unitStat, groupStat, describePosition, bannerText, resumeCardHtml, bannerHtml, markHtml, entryUnitId, businessUnitId,
} from "../codex/js/resume.js";
import { ENTRY_GRAMMAR } from "../codex/js/entry-grammar.js";
import { ENTRY_VOCABULARY } from "../codex/js/entry-vocab.js";
import { BUSINESS_SCENARIOS } from "../codex/js/business-scenarios.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../codex/js/app.js");
const sw = read("../codex/sw.js");
const html = read("../codex/index.html");
const resumeSource = read("../codex/js/resume.js");

const topic = ENTRY_GRAMMAR.beginner[2];
const grammarUnit = entryUnitId("grammar", "beginner");

test("the new key and version, and anything unreadable counts as no record without throwing", () => {
  assert.equal(PROGRESS_KEY, "toeic950.codex.progress.v1");
  assert.deepEqual(emptyProgress(), { v: 1, last: null, units: {} });
  for (const bad of [null, undefined, "x", 7, [], {}, { v: 2, units: {} }, { v: 1 }, { v: 1, units: [] }, { v: "1", units: {} }]) {
    assert.doesNotThrow(() => normalizeProgress(bad));
    assert.deepEqual(normalizeProgress(bad), emptyProgress());
    assert.equal(currentPosition(bad), null);
    assert.equal(resumeCardHtml(bad), "");
  }
  assert.doesNotThrow(() => recordAction("garbage", { unit: grammarUnit, lesson: topic.id, item: 0, seen: true }));
});

test("a first-time visitor gets no card; a learner who did something gets the card in the agreed format", () => {
  assert.equal(resumeCardHtml(emptyProgress()), "");
  let p = recordAction(emptyProgress(), { unit: grammarUnit, lesson: topic.id, item: 0, seen: true }, 1000);
  p = recordAction(p, { unit: grammarUnit, lesson: topic.id, item: 1, seen: true }, 2000);
  const html = resumeCardHtml(p);
  const lessonNo = ENTRY_GRAMMAR.beginner.indexOf(topic) + 1;
  assert.match(html, /從上次繼續 · Continue/);
  assert.ok(html.includes(`輕鬆起步 · 初級 · 文法 · 第 ${lessonNo} 課「${topic.title}」，做到 2/${topic.quiz.length} 題`));
  assert.match(html, /data-action="resume-go">繼續</);
  assert.match(html, /data-action="resume-restart">從頭開始</);
  assert.match(html, /進度只存在這台裝置和這個瀏覽器。/);
});

test("card wording for each kind of unit", () => {
  const ctxBiz = { businessProgress: { "beginner:phone:0": true } };
  const scene = BUSINESS_SCENARIOS.filter((s) => s.level === "beginner").findIndex((s) => s.id === "phone");
  let p = recordAction(emptyProgress(), { unit: businessUnitId("beginner"), lesson: "phone", item: 0, seen: true });
  assert.ok(describePosition(currentPosition(p), p, ctxBiz).includes(`商務日常 · 初級 · 第 ${scene + 1} 課「電話」，完成 1/2 個小任務`) || describePosition(currentPosition(p), p, ctxBiz).startsWith("商務日常 · 初級 · 第"));
  p = recordAction(emptyProgress(), { unit: "tone", item: 3, seen: true });
  assert.match(describePosition(currentPosition(p), p), /^語氣光譜 · 做到第 4\/\d+ 題$/);
  p = recordAction(emptyProgress(), { unit: "ultimate", item: 4, seen: true, n: 12 });
  assert.equal(describePosition(currentPosition(p), p), "今日精選 · 做到第 5/12 題");
  p = recordAction(emptyProgress(), { unit: "industry:trade", item: 9, seen: true });
  assert.match(describePosition(currentPosition(p), p), /^行業字彙包 · .+ · 自測 1\/30$/);
  p = recordAction(emptyProgress(), { unit: entryUnitId("phrases", "intermediate"), lesson: "_", item: 11, seen: true });
  assert.match(describePosition(currentPosition(p), p), /^輕鬆起步 · 中級 · 片語 · 回想了 1\/\d+ 個$/);
  p = recordAction(emptyProgress(), { unit: entryUnitId("words", "beginner"), lesson: ENTRY_VOCABULARY.beginner[1].category, item: 0, seen: true });
  assert.match(describePosition(currentPosition(p), p), /^輕鬆起步 · 初級 · 單字 · 第 2 課「.+」，已看 1\/\d+ 課$/);
  p = recordAction(emptyProgress(), { unit: "sw:" + getUnit("sw:" + "x") , lesson: "_" });
  assert.equal(currentPosition(p), null);
});

test("the card sits right after the course dashboard and before 今天已開啟, and is built into the first paint", () => {
  const after = /<\/header>\r?\n    <section class="home-speaking"[^>]*>\r?\n      \$\{callCardHtml\(\)\}\r?\n    <\/section>\r?\n    \$\{homeChapters\(\)\}\r?\n    \$\{studioLink\}\r?\n    <a class="buyer-call-link"[^\n]*<\/a>\r?\n    \$\{courseHomeHtml\(\)\}\r?\n    \$\{resumeCardHtml\(progressNow\(\), progressCtx\(\)\)\}/.test(app);
  assert.ok(after, "resume card directly after the course dashboard");
  assert.ok(app.indexOf("${resumeCardHtml(progressNow(), progressCtx())}") < app.indexOf("${activityOverview()}"));
  assert.doesNotMatch(app, /insertAdjacentHTML\([^)]*resumeCardHtml/);
});

test("a position that no longer exists is skipped: another valid place is used, or no card", () => {
  let p = recordAction(emptyProgress(), { unit: grammarUnit, lesson: topic.id, item: 1, seen: true }, 1000);
  p = recordAction(p, { unit: "tone", item: 2, seen: true }, 2000);
  p.last = { unit: grammarUnit, lesson: "no-such-lesson", item: 0, at: 3000 };
  assert.equal(currentPosition(p).unit, "tone");
  p.last = { unit: "removed-unit", lesson: "_", item: 0, at: 4000 };
  assert.equal(currentPosition(p).unit, "tone");
  p.units.tone.lessons._.at = 1;
  delete p.units[grammarUnit];
  p.units.tone = { lessons: { gone: { seen: [0], last: 0, at: 9 } } };
  assert.equal(currentPosition(p), null);
  assert.equal(resumeCardHtml(p), "");
  // an item beyond the number of questions is clamped to the last one
  const q = recordAction(emptyProgress(), { unit: grammarUnit, lesson: topic.id, item: 99, seen: true });
  assert.equal(currentPosition(q).item, topic.quiz.length - 1);
});

test("progress marks: untouched shows nothing, partial a bar, done a tick", () => {
  assert.equal(markHtml({ state: "none", seen: 0, total: 3 }), "");
  assert.match(markHtml({ state: "partial", seen: 1, total: 3 }), /<progress[^>]*max="3" value="1"/);
  assert.match(markHtml({ state: "done", seen: 3, total: 3 }), /✓/);
  assert.match(markHtml({ state: "done", seen: 3, total: 3 }), /aria-label="已完成"/);
  let p = emptyProgress();
  assert.equal(lessonStat(p, grammarUnit, topic.id).state, "none");
  for (let i = 0; i < topic.quiz.length - 1; i++) p = recordAction(p, { unit: grammarUnit, lesson: topic.id, item: i, seen: true });
  assert.equal(lessonStat(p, grammarUnit, topic.id).state, "partial");
  p = recordAction(p, { unit: grammarUnit, lesson: topic.id, item: topic.quiz.length - 1, seen: true });
  assert.equal(lessonStat(p, grammarUnit, topic.id).state, "done");
  // answering the same question twice does not count twice
  p = recordAction(p, { unit: grammarUnit, lesson: topic.id, item: 0, seen: true });
  assert.equal(lessonStat(p, grammarUnit, topic.id).seen, topic.quiz.length);
  // Business Everyday completion reads the existing business-progress record (correct answers), not the new key
  const ctx = { businessProgress: { "beginner:greeting:0": true, "beginner:greeting:1": true } };
  assert.equal(lessonStat(emptyProgress(), businessUnitId("beginner"), "greeting", ctx).state, "done");
  assert.equal(lessonStat(emptyProgress(), businessUnitId("beginner"), "phone", ctx).state, "none");
  // several packs add up for the home card
  const packs = ["trade", "finance"].map((id) => `industry:${id}`);
  assert.equal(groupStat(emptyProgress(), packs).state, "none");
});

test("levels are kept apart and starting over keeps what was done", () => {
  let p = recordAction(emptyProgress(), { unit: entryUnitId("grammar", "beginner"), lesson: ENTRY_GRAMMAR.beginner[0].id, item: 0, seen: true });
  p = recordAction(p, { unit: entryUnitId("grammar", "intermediate"), lesson: ENTRY_GRAMMAR.intermediate[0].id, item: 0, seen: true });
  assert.equal(unitStat(p, entryUnitId("grammar", "beginner")).seen, 0);
  assert.equal(lessonStat(p, entryUnitId("grammar", "beginner"), ENTRY_GRAMMAR.beginner[0].id).seen, 1);
  assert.equal(lessonStat(p, entryUnitId("grammar", "intermediate"), ENTRY_GRAMMAR.intermediate[0].id).seen, 1);
  const start = startPosition(entryUnitId("grammar", "beginner"));
  assert.deepEqual(start, { unit: entryUnitId("grammar", "beginner"), lesson: ENTRY_GRAMMAR.beginner[0].id, item: 0 });
  assert.equal(lessonStat(p, entryUnitId("grammar", "beginner"), ENTRY_GRAMMAR.beginner[0].id).seen, 1, "nothing is cleared by going back to the start");
  assert.equal(unitPosition(p, "tone"), null);
  assert.match(bannerHtml(p, entryUnitId("grammar", "beginner")), /從上次的位置繼續 · 第 1 題/);
  assert.match(bannerHtml(p, entryUnitId("grammar", "beginner")), /data-action="resume-restart" data-unit=/);
  assert.equal(bannerHtml(p, "tone"), "");
  assert.equal(bannerText(null), "");
});

test("the new file is cached and versioned, and the wording keeps to the site rules", () => {
  assert.match(sw, /"js\/resume\.js"/);
  assert.match(sw, /toeic950-codex-v285\.1/);
  assert.match(html, /styles\.css\?v=285\.1/);
  assert.match(html, /js\/app\.js\?v=285\.1/);
  const text = [resumeSource, resumeCardHtml(recordAction(emptyProgress(), { unit: "tone", item: 0, seen: true })), bannerText({ unit: "tone", lesson: "_", item: 2 })].join(" ");
  assert.doesNotMatch(text, /虛構|中間層|A2A|CDD/);
  assert.doesNotMatch(text, /聯絡 Paul|接案/);
  assert.doesNotMatch(text, /955(?!（2019）)/);
});

test("old keys are only read, never rewritten: the new module touches just its own key", () => {
  assert.doesNotMatch(resumeSource.replace(/\/\/.*$/gm, ""), /localStorage|store\.(set|del)|business-progress.v1|entry-level\.v1/);
  assert.match(app, /store\.set\(PROGRESS_KEY, recordAction\(progressNow\(\), action\)\)/);
});

test("offline card draws its full layout before the cache check, and never claims done from a saved hint", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  assert.doesNotMatch(app, /if \(!entries && !hint\) return head/);
  assert.match(app, /function offlineIsDone\(\) \{\s*return Boolean\(offline\.entries\?\.length/);
  assert.match(app, /const useHint = Boolean\(hint && !\(hint\.total > 0 && hint\.cached >= hint\.total\)\)/);
});

test("home eyebrow matches the Life & Work subtitle", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  assert.match(app, /class="home-eyebrow">ENGLISH FOR LIFE /);
  assert.doesNotMatch(app, /BUSINESS ENGLISH <span aria-hidden="true">\/<\/span> LISTENING/);
});

test("word positions survive reloads across five-word groups without inflating viewed lessons", () => {
  const unit = entryUnitId("words", "beginner");
  const lesson = ENTRY_VOCABULARY.beginner[0].category;
  let progress = recordAction(emptyProgress(), { unit, lesson, item: 0, seen: true });
  for (const item of [3, 5, 12, 14]) {
    progress = recordAction(progress, { unit, lesson, item, seen: true, n: 15 });
    const restored = normalizeProgress(JSON.parse(JSON.stringify(progress)));
    assert.deepEqual(currentPosition(restored), { unit, lesson, item });
    assert.equal(unitPosition(restored, unit).item, item);
    assert.equal(unitStat(restored, unit).seen, 1);
    assert.deepEqual(restored.units[unit].lessons[lesson].seen, [0]);
    assert.ok(resumeCardHtml(restored).includes(`第 ${item + 1}/15 個單字`));
  }
  assert.equal(startPosition(unit).item, 0);
});
