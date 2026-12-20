import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TRACKS, trackLevels, allLessons, findLesson, nextLesson, readingLevels, readingTitle, markDone, levelStats, trackStats } from "../codex/js/course.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));

test("the curriculum has five tracks, each with levels, units and lessons", () => {
  assert.deepEqual(TRACKS.map((t) => t.id), ["vocab", "phrase", "grammar", "reading", "biz"]);
  for (const track of TRACKS) {
    const levels = trackLevels(track.id, bank.groups);
    assert.ok(levels.length >= 3, `${track.id} has at least three levels`);
    for (const level of levels) {
      assert.ok(level.units.length > 0, `${track.id}/${level.id} has units`);
      for (const unit of level.units) {
        assert.match(unit.no, /^\d{2}$/);
        assert.ok(unit.title && unit.lessons.length > 0, `${unit.id} has a title and lessons`);
      }
    }
  }
});

test("lesson ids are unique and can be found again, with a next lesson", () => {
  for (const track of TRACKS) {
    const levels = trackLevels(track.id, bank.groups);
    const lessons = allLessons(levels);
    assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length, `${track.id} ids are unique`);
    const first = lessons[0];
    assert.equal(findLesson(levels, first.id).id, first.id);
    assert.equal(nextLesson(levels, first.id).id, lessons[1].id);
    assert.equal(nextLesson(levels, lessons.at(-1).id), null);
  }
});

test("card lessons always have a term and a meaning; grammar lessons have a rule and a quiz", () => {
  for (const id of ["vocab", "phrase"]) {
    for (const lesson of allLessons(trackLevels(id))) {
      assert.ok(lesson.items.length >= 1 && lesson.items.length <= 10, `${lesson.id} size`);
      for (const item of lesson.items) assert.ok(item.term && item.meaning, `${lesson.id}: ${JSON.stringify(item)}`);
    }
  }
  for (const lesson of allLessons(trackLevels("grammar"))) {
    assert.ok(lesson.topic.rule, `${lesson.id} rule`);
    assert.ok(Array.isArray(lesson.topic.quiz) && lesson.topic.quiz.length > 0, `${lesson.id} quiz`);
    for (const q of lesson.topic.quiz) assert.ok(q.options[q.answer] !== undefined, `${lesson.id} answer index`);
  }
});

test("reading covers every Part 7 passage exactly once, in four levels", () => {
  const levels = readingLevels(bank.groups);
  assert.deepEqual(levels.map((l) => l.id), ["single", "double", "triple", "trade"]);
  const ids = allLessons(levels).map((l) => l.groupId);
  const p7 = bank.groups.filter((g) => g.part === 7).map((g) => g.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.deepEqual([...ids].sort(), [...p7].sort());
  for (const level of levels.slice(0, 3)) {
    const want = { single: 1, double: 2, triple: 3 }[level.id];
    for (const lesson of allLessons([level])) {
      const g = bank.groups.find((x) => x.id === lesson.groupId);
      if (level.id === "triple") assert.ok(g.passage.docs.length >= 3); else assert.equal(g.passage.docs.length, want);
    }
  }
});

test("reading titles drop structural prefixes and never stay a bare document label", () => {
  for (const lesson of allLessons(readingLevels(bank.groups))) {
    assert.doesNotMatch(lesson.title, /^(單篇|雙篇|三篇|Single passage|Double passage)/i, lesson.title);
    assert.doesNotMatch(lesson.title, /^(Email|Notice|Letter|Memo|Contract)$/i, lesson.title);
    assert.ok(lesson.title.length <= 64);
  }
  assert.equal(readingTitle({ title: "Single passage: atrium floor refinishing", passage: { docs: [{ label: "Notice", text: "" }] } }), "Atrium floor refinishing");
});

test("progress keeps the best score and counts finished lessons", () => {
  const levels = trackLevels("grammar");
  const [a, b] = allLessons(levels);
  const p = {};
  markDone(p, a.id, 0.5);
  markDone(p, a.id, 0.3);
  assert.equal(p[a.id].score, 0.5);
  markDone(p, b.id, 1);
  assert.equal(trackStats(levels, p).done, 2);
  assert.equal(levelStats(levels[0], p).done, 2);
});

test("the app wires the curriculum: home section, routes, actions and offline shell", () => {
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  assert.match(app, /import \{ courseHomeHtml, renderCourseRoute, courseAction, isCourseHash \} from "\.\/course-view\.js";/);
  assert.match(app, /\$\{courseHomeHtml\(\)\}/);
  assert.match(app, /renderCourseRoute\(app\) && !renderGalleryLesson\(\)/);
  assert.match(app, /d\.action\?\.startsWith\("course-"\)/);
  assert.match(view, /id="nav-course"/);
  for (const file of ["js/course.js", "js/course-view.js"]) assert.ok(sw.includes(`"${file}"`), `${file} is cached offline`);
});
