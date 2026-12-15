import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = new Map();
globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
const { todayHtml, courseHomeHtml } = await import("../codex/js/course-view.js");

test("home today row invites a first lesson and shows no fake review when nothing is stored", () => {
  const html = todayHtml({}, {});
  assert.match(html, /data-action="course-open" data-track="vocab"/);
  assert.match(html, /從單字開始/);
  assert.match(html, /今天沒有到期的字/);
  assert.doesNotMatch(html, /data-hash="#learn\/[a-z]+\/review"/);
});

test("home today row resumes the last lesson and sends due reviews to the busiest track", () => {
  const past = Date.now() - 60_000;
  const srs = { "vocab:invoice": { box: 1, due: past }, "phrase:follow up": { box: 1, due: past }, "phrase:on behalf of": { box: 1, due: past } };
  const html = todayHtml({ last: { track: "grammar", lesson: "grammar.x", title: "現在完成式", level: "中級" } }, srs);
  assert.match(html, /data-hash="#learn\/grammar\/grammar\.x"/);
  assert.match(html, /現在完成式/);
  assert.match(html, /3 個到期/);
  assert.match(html, /data-hash="#learn\/phrase\/review"/);
});

test("course dashboard leads home; old word, phrase and grammar cards are not repeated there", () => {
  assert.match(courseHomeHtml(), /今天從這裡開始/);
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  const home = app.slice(app.indexOf("function renderHome("), app.indexOf("${homeFooter()}"));
  assert.ok(home.indexOf("${courseHomeHtml()}") < home.indexOf("${resumeCardHtml("), "dashboard sits above the old resume card");
  assert.doesNotMatch(home, /\$\{grammarSection\(\)\}|\$\{phrasesSection\(\)\}/);
  assert.doesNotMatch(app, /\["nav-grammar", "文法"\]|\["nav-phrases", "片語"\]|\["nav-industry", "字彙"\]/);
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /data-action="grammar-ref"/);
  assert.match(view, /data-action="phrases-ref"/);
});
