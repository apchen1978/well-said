import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ENTRY_VOCABULARY } from "../codex/js/entry-vocab.js";
import { ENTRY_PHRASES } from "../codex/js/entry-phrases.js";
import { ENTRY_GRAMMAR } from "../codex/js/entry-grammar.js";
import { ENTRY_LEVEL_KEY, entryWordQuestion } from "../codex/js/entry-levels.js";
import { VOCABULARY } from "../codex/js/vocabulary.js";

const levels = ["beginner", "intermediate"];
const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

test("every beginner word has a distinct three-choice recall question", () => {
  for (const [groupIndex, group] of ENTRY_VOCABULARY.beginner.entries()) for (const [index, [word, meaning]] of group.words.entries()) {
    const html = entryWordQuestion(groupIndex, index, esc);
    assert.match(html, new RegExp(`data-index="${index}"`));
    assert.ok(html.includes(esc(word)) && html.includes(esc(meaning)));
    const choices = [...html.matchAll(/data-action="entry-word-answer"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]);
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices).size, 3, `${group.category}: ${word}`);
  }
});
const normalize = (value) => value.toLowerCase().replace(/['’]/g, "").replace(/[-/&]/g, " ").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function variants(value) {
  const base = normalize(value);
  const forms = new Set([base]);
  if (base.endsWith("ies") && base.length > 4) forms.add(`${base.slice(0, -3)}y`);
  if (base.endsWith("es") && base.length > 4) forms.add(base.slice(0, -2));
  if (base.endsWith("s") && base.length > 3) forms.add(base.slice(0, -1));
  return forms;
}

test("entry levels contain the required amount of original material", () => {
  for (const level of levels) {
    const words = ENTRY_VOCABULARY[level].flatMap((group) => group.words);
    assert.equal(words.length, 120, `${level} vocabulary`);
    assert.equal(ENTRY_PHRASES[level].length, 30, `${level} phrases`);
    assert.equal(ENTRY_GRAMMAR[level].length, 6, `${level} grammar topics`);
    assert.equal(new Set(words.map((item) => normalize(item[0]))).size, words.length, `${level} unique words`);
    for (const [word, meaning, example, pos] of words) {
      assert.match(word, /[A-Za-z]/, word);
      assert.match(meaning, /[一-鿿]/, word);
      assert.match(example, /[A-Za-z].+[.?!]$/, word);
      assert.match(pos, /^(n|v|adj|adv)\.$/, word);
    }
  }
});

test("phrases have complete bilingual examples and one cloze keyword occurrence", () => {
  for (const level of levels) for (const [phrase, meaning, example, translation, gap] of ENTRY_PHRASES[level]) {
    assert.ok(phrase && meaning && example && translation && gap, `${level}: ${phrase}`);
    assert.match(meaning, /[一-鿿]/, phrase);
    assert.match(translation, /[一-鿿]/, phrase);
    assert.equal(example.toLowerCase().split(gap.toLowerCase()).length - 1, 1, phrase);
  }
});

test("grammar topics include bilingual examples and valid, unique practice items", () => {
  for (const level of levels) {
    const questionTexts = new Set();
    for (const topic of ENTRY_GRAMMAR[level]) {
      assert.ok(topic.title && topic.rule && topic.clues.length && topic.examples.length === 3 && topic.trap);
      for (const [en, zh] of topic.examples) { assert.match(en, /[A-Za-z]/); assert.match(zh, /[一-鿿]/); }
      assert.ok(topic.quiz.length >= 3 && topic.quiz.length <= 4);
      for (const item of topic.quiz) {
        assert.ok(item.q && item.why && item.options.length >= 2);
        assert.ok(item.answer >= 0 && item.answer < item.options.length, item.q);
        assert.equal(questionTexts.has(item.q), false, `${level}: repeated question ${item.q}`);
        questionTexts.add(item.q);
      }
    }
  }
});

test("entry vocabulary does not repeat existing advanced headwords or their simple plural forms", () => {
  const advanced = new Set(VOCABULARY.flatMap((group) => group.words.flatMap((item) => [...variants(item[0])])));
  for (const level of levels) for (const group of ENTRY_VOCABULARY[level]) for (const [word] of group.words) {
    for (const form of variants(word)) assert.equal(advanced.has(form), false, `${level} ${word} overlaps existing vocabulary`);
  }
});

test("home exposes the level selector, preserves the advanced destination, and uses a new storage key", async () => {
  const app = await readFile(new URL("../codex/js/app.js", import.meta.url), "utf8");
  const ui = await readFile(new URL("../codex/js/entry-levels.js", import.meta.url), "utf8");
  assert.match(app, /entryLevelCard\(esc, selectedEntryLevel\(\)\)/);
  assert.match(app, /localStorage\.setItem\(ENTRY_LEVEL_KEY/);
  assert.match(ui, /data-level="advanced"/);
  assert.match(ui, /data-action="phrases-ref"/);
  assert.match(ui, /data-action="grammar-ref"/);
  assert.equal(ENTRY_LEVEL_KEY, "toeic950.codex.entry-level.v1");
  assert.doesNotMatch(app, /toeic950\.codex\.entry-level\.v1/);
});
