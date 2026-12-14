import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUSINESS_SCENARIOS } from "../codex/js/business-scenarios.js";
import { BUSINESS_LEVEL_KEY, BUSINESS_PROGRESS_KEY, businessHomeCard, businessPageHtml } from "../codex/js/business-view.js";

import { findSwItem } from "../codex/js/sw-view.js";
import { MEETING_GROUPS } from "../codex/js/meeting-kit.js";
import { TONE_SCENARIOS } from "../codex/js/tone-calibration.js";

const ids = ["greeting", "phone", "email", "meeting", "quote", "order", "complaint"];
const zh = /[一-鿿]/;
const esc = (value) => String(value).replace(/[&<>\"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));

test("all seven business scenarios exist at beginner and intermediate levels", () => {
  assert.equal(BUSINESS_SCENARIOS.length, 14);
  for (const level of ["beginner", "intermediate"]) {
    const scenes = BUSINESS_SCENARIOS.filter((scene) => scene.level === level);
    assert.deepEqual(scenes.map((scene) => scene.id), ids);
    assert.equal(new Set(scenes.map((scene) => scene.id)).size, 7);
  }
});

test("each scene has bilingual keys, a sample, two answerable tasks, and optional writing", () => {
  for (const scene of BUSINESS_SCENARIOS) {
    assert.match(scene.intro, zh, scene.id);
    assert.ok(scene.keys.length >= 6 && scene.keys.length <= 8);
    assert.ok(scene.sample.length >= 4 && scene.sample.length <= 8);
    for (const [en, translation, when] of scene.keys) {
      assert.match(en, /[A-Za-z]/);
      assert.match(translation, zh);
      assert.match(when, zh);
      if (scene.level === "beginner") assert.ok(en.split(/\s+/).length <= 11, `${scene.id}: ${en}`);
      else assert.ok(en.split(/\s+/).length <= 15, `${scene.id}: ${en}`);
    }
    for (const [en, translation] of scene.sample) { assert.match(en, /[A-Za-z]/); assert.match(translation, zh); }
    assert.ok(scene.tasks.length >= 2 && scene.tasks.length <= 3);
    for (const task of scene.tasks) {
      assert.match(task.q, zh);
      assert.match(task.why, zh);
      assert.equal(task.options.length, 3);
      assert.equal(new Set(task.options).size, 3);
      assert.ok(Number.isInteger(task.answer) && task.answer >= 0 && task.answer < 3);
    }
    assert.match(scene.writing.prompt, zh);
    assert.match(scene.writing.en, /[A-Za-z]/);
    assert.match(scene.writing.zh, zh);
    assert.ok(scene.writing.checks.length >= 3);
    if (scene.level === "intermediate") {
      const count = scene.writing.en.trim().split(/\s+/).length;
      assert.ok(count >= 40 && count <= 80, `${scene.id}: ${count} words`);
    }
  }
});

test("home selector, advanced links, task progress, and new storage keys are wired", () => {
  const home = businessHomeCard("beginner");
  const advanced = businessPageHtml("advanced", "greeting", {}, esc);
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  assert.match(home, /商務日常 · Business Everyday/);
  assert.match(home, /data-level="beginner"/);
  assert.match(home, /data-level="intermediate"/);
  assert.match(home, /data-level="advanced"/);
  for (const action of ["sw-open", "mk-open", "tone-open", "industry-open"]) assert.match(advanced, new RegExp(`data-action="${action}"`));
  assert.match(app, /nav-business/);
  assert.match(app, /businessHomeCard\(selectedBusinessLevel\(\)\)/);
  assert.match(app, /BUSINESS_PROGRESS_KEY/);
  assert.equal(BUSINESS_LEVEL_KEY, "toeic950.codex.business-level.v1");
  assert.equal(BUSINESS_PROGRESS_KEY, "toeic950.codex.business-progress.v1");
});

test("new public content avoids banned language", () => {
  const content = JSON.stringify(BUSINESS_SCENARIOS) + readFileSync(new URL("../codex/js/business-view.js", import.meta.url), "utf8");
  assert.doesNotMatch(content, /虛構|中間層|\bA2A\b|\bCDD\b/);
});

test("both business levels link to existing practice and the next scene in order", () => {
  for (const scene of BUSINESS_SCENARIOS) {
    const html = businessPageHtml(scene.level, scene.id, {}, esc).split('class="card business-next"')[1];
    const links = [...html.matchAll(/data-related="[^"]+" data-action="([^"]+)" data-(?:id|tab)="([^"]+)"/g)];
    assert.equal(links.length, 2, scene.id);
    for (const [, action, id] of links) {
      const target = action === "sw-item" ? findSwItem(id)
        : action === "mk-tab" ? MEETING_GROUPS.find(group => group.id === id)
        : action === "tone-open" && TONE_SCENARIOS.find(item => item.id === id);
      assert.ok(target, scene.id + " → " + id);
    }
    const next = ids[ids.indexOf(scene.id) + 1];
    assert.ok(html.includes(next ? 'data-scene="' + next + '"' : 'data-action="sw-open"'));
  }
});
