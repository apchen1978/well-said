import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { itemKey, recordAnswer, dueKeys, learnedCount, loadSaved, toggleSaved, savedKeys, spellingMatches, questionKind, clozeParts, INTERVAL_DAYS, MAX_BOX } from "../codex/js/course-srs.js";

const DAY = 24 * 60 * 60 * 1000;
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test("a right answer climbs a box and spaces the next review; a wrong one comes back tomorrow", () => {
  const srs = {};
  const key = itemKey("vocab", "Colleague");
  assert.equal(key, "vocab:colleague");
  const t0 = +new Date(2026, 11, 16);
  let e = recordAnswer(srs, key, true, t0);
  assert.equal(e.box, 1);
  assert.equal(e.due, t0 + INTERVAL_DAYS[1] * DAY);
  e = recordAnswer(srs, key, true, t0);
  assert.equal(e.box, 2);
  assert.equal(e.due, t0 + INTERVAL_DAYS[2] * DAY);
  for (let i = 0; i < 10; i++) e = recordAnswer(srs, key, true, t0);
  assert.equal(e.box, MAX_BOX);
  e = recordAnswer(srs, key, false, t0);
  assert.equal(e.box, 1);
  assert.equal(e.due, t0 + DAY);
  assert.equal(e.wrong, 1);
});

test("due keys are per track, only when due, hardest first", () => {
  const srs = {};
  const t0 = Date.UTC(2026, 11, 16);
  recordAnswer(srs, "vocab:a", false, t0);
  recordAnswer(srs, "vocab:b", true, t0); recordAnswer(srs, "vocab:b", true, t0);
  recordAnswer(srs, "phrase:c", false, t0);
  assert.deepEqual(dueKeys(srs, "vocab", t0), []);
  assert.deepEqual(dueKeys(srs, "vocab", t0 + 3 * DAY), ["vocab:a", "vocab:b"]);
  assert.deepEqual(dueKeys(srs, "phrase", t0 + 3 * DAY), ["phrase:c"]);
  for (let i = 0; i < 3; i++) recordAnswer(srs, "vocab:b", true, t0);
  assert.equal(learnedCount(srs, "vocab"), 1);
});

test("the word list toggles and filters by track", () => {
  const storage = memory();
  assert.equal(toggleSaved("vocab:a", storage), true);
  assert.equal(toggleSaved("phrase:b", storage), true);
  assert.deepEqual(savedKeys("vocab", storage), ["vocab:a"]);
  assert.equal(toggleSaved("vocab:a", storage), false);
  assert.deepEqual(loadSaved(storage), ["phrase:b"]);
});

test("spelling ignores case, spacing and end punctuation but not letters", () => {
  assert.ok(spellingMatches("  Colleague ", "colleague"));
  assert.ok(spellingMatches("i'm fine", "I’m fine."));
  assert.ok(!spellingMatches("colegue", "colleague"));
  assert.ok(!spellingMatches("", "colleague"));
});

test("vocabulary mixes meaning, listening and spelling; phrases never ask for spelling", () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => questionKind("vocab", i, "invoice")), ["meaning", "listen", "spell", "meaning"]);
  const colloc = { term: "meet a deadline", meaning: "趕上期限", example: "We worked late to meet the deadline.", key: "meet" };
  assert.deepEqual([0, 1, 2, 3].map((i) => questionKind("phrase", i, colloc.term, true, colloc)), ["say", "cloze", "listen", "meaning"]);
  assert.deepEqual([0, 1].map((i) => questionKind("phrase", i, "postpone", true, { term: "postpone", note: "push back", meaning: "延後" })), ["meaning", "alt"]);
  assert.equal(questionKind("phrase", 1, "x", true, { term: "x", example: "no key here", key: "zzz" }), "say", "cloze needs the key inside the example");
  assert.equal(questionKind("phrase", 2, colloc.term, false, colloc), "say", "no speech on a phrase → situation question");
  assert.equal(questionKind("vocab", 2, "chain of command"), "meaning", "multi-word terms are not spelled");
  assert.equal(questionKind("vocab", 1, "invoice", false), "meaning", "no speech → no listening question");
});

test("the lesson view wires review, word list, listening and spelling", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  for (const action of ["course-save", "course-spell-check", "course-spell-skip"]) assert.ok(view.includes(`"${action}"`), action);
  assert.match(view, /lessonId === "review" \|\| lessonId === "saved"/);
  assert.match(view, /recordAnswer\(srs, q\.key/);
  assert.ok(sw.includes('"js/course-srs.js"'));
});

test("cloze keeps the sentence's own capitalisation and every collocation and everyday phrase has a usable blank", async () => {
  assert.deepEqual(clozeParts({ key: "make a list", example: "Let's make a list before shopping." }), { before: "Let's ", answer: "make a list", after: " before shopping." });
  assert.equal(clozeParts({ key: "hello", example: "Hello, Anna!" }).answer, "Hello");
  const { trackLevels, allLessons } = await import("../codex/js/course.js");
  for (const lesson of allLessons(trackLevels("phrase"))) {
    for (const item of lesson.items) if (item.key) assert.ok(clozeParts(item), `${item.term} has its key in the example`);
  }
});

test("a word saved from an article keeps that article's meaning in review and the word list", async () => {
  const { setSense, loadSenses, withSense, SENSE_KEY } = await import("../codex/js/course-srs.js");
  const m = new Map(); const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
  setSense("vocab:reference", "參考；參考資料", s);
  assert.deepEqual(loadSenses(s), { "vocab:reference": "參考；參考資料" });
  const card = { term: "reference", meaning: "推薦人；推薦資料", example: "She asked her manager for a reference.", exampleZh: "她請主管寫推薦信。", pos: "n." };
  assert.deepEqual(withSense(card, "vocab:reference", loadSenses(s)), { ...card, meaning: "參考；參考資料", example: "", exampleZh: "", articleSense: true });
  assert.equal(withSense(card, "vocab:invoice", loadSenses(s)), card, "other words are untouched");
  setSense("vocab:reference", null, s);
  assert.deepEqual(loadSenses(s), {});
  s.setItem(SENSE_KEY, "{bad");
  assert.deepEqual(loadSenses(s), {});
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /if \(on && d\.meaning\) setSense\(d\.key, d\.meaning\);\s*else if \(!on\) setSense\(d\.key, null\);/);
  assert.match(view, /item: withSense\(index\.get\(key\)\.item, key, senses\)/);
  assert.match(view, /e\.sense \? ` data-meaning="\$\{esc\(e\.meaning\)\}"` : ""\} aria-pressed/);
  assert.match(view, /entry\.sense \? ` data-meaning="\$\{esc\(entry\.meaning\)\}"` : ""\} aria-pressed/);
});

test("grammar questions join the review only when missed, then space out like cards", async () => {
  const { grammarKey, recordGrammar, dueKeys } = await import("../codex/js/course-srs.js");
  const srs = {};
  const now = Date.UTC(2026, 11, 21);
  const day = 24 * 60 * 60 * 1000;
  const a = grammarKey("grammar.beginner.1.1", 0), b = grammarKey("grammar.beginner.1.1", 1);
  assert.equal(recordGrammar(srs, a, true, now), null);
  assert.equal(srs[a], undefined);
  recordGrammar(srs, b, false, now);
  assert.equal(srs[b].box, 1);
  assert.deepEqual(dueKeys(srs, "grammar", now + day), [b]);
  recordGrammar(srs, b, true, now + day);
  assert.equal(srs[b].box, 2);
  assert.deepEqual(dueKeys(srs, "grammar", now + 2 * day), []);
});
