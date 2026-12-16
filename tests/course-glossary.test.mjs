import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glossary, stems, lookupWord, segment, keyWords, articleMetrics } from "../codex/js/course-glossary.js";
import { readingLevels, allLessons } from "../codex/js/course.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));
const p7 = bank.groups.filter((g) => g.part === 7);

test("the glossary is built from the app's own lists: words and multi-word phrases", () => {
  const g = glossary();
  assert.ok(g.words.size > 1000 && g.phrases.size > 500);
  assert.equal(lookupWord("procurement").meaning, "採購");
});

test("common English endings find the base word", () => {
  assert.ok(stems("companies").includes("company"));
  assert.ok(stems("shipped").includes("ship"));
  assert.ok(stems("planning").includes("plan"));
  assert.ok(stems("reviewing").includes("review"));
  assert.ok(stems("approved").includes("approve"));
  assert.equal(lookupWord("approved").term, "approve");
});

test("marking never changes the article text, and phrases win over single words", () => {
  for (const g of p7) for (const doc of g.passage.docs) assert.equal(segment(doc.text).map((s) => s.text).join(""), doc.text, g.id);
  const seg = segment("Please confirm the delivery date before Friday.");
  assert.ok(seg.some((s) => s.text === "delivery date" && s.entry), "delivery date is one phrase");
});

test("every article gets a level, a word count and reading minutes; key words are hardest first", () => {
  for (const g of p7) {
    const m = articleMetrics(g);
    assert.ok([1, 2, 3].includes(m.level) && m.words > 0 && m.readMinutes >= 1, g.id);
    assert.equal(m.label, ["入門", "標準", "進階"][m.level - 1]);
  }
  const words = keyWords(p7[0].passage.docs.map((d) => d.text), 8);
  assert.ok(words.length > 0 && words.length <= 8);
  for (let i = 1; i < words.length; i++) assert.ok(words[i - 1].level >= words[i].level);
});

test("reading lessons have stable ids and go from easier to harder inside each unit", () => {
  for (const level of readingLevels(bank.groups)) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) assert.equal(lesson.id, `reading.${lesson.groupId}`);
      if (level.id === "trade") continue;
      for (let i = 1; i < unit.lessons.length; i++) assert.ok(unit.lessons[i - 1].metrics.level <= unit.lessons[i].metrics.level, `${unit.id} order`);
    }
  }
  assert.equal(new Set(allLessons(readingLevels(bank.groups)).map((l) => l.id)).size, p7.length);
});

test("the reader wires the glossary: tappable words, word sheet, summary and offline cache", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  for (const s of ['"course-word"', '"course-word-close"', "function readingSummaryHtml", "這篇在說什麼", "本篇關鍵字", "articleMetrics(group)"]) assert.ok(view.includes(s), s);
  assert.ok(sw.includes('"js/course-glossary.js"'));
});

test("words take the meaning that fits the sentence, not just the card's first meaning", async () => {
  const { segment, senseFor } = await import("../codex/js/course-glossary.js");
  const meaningOf = (text, word) => segment(text).find((s) => s.entry && s.text.toLowerCase() === word)?.entry.meaning ?? null;
  const cases = [
    ["Pens and printed reference sheets will be supplied at the door.", "reference", "參考；參考資料"],
    ["The shuttle runs every 40 minutes on Saturdays.", "minutes", "分鐘"],
    ["Receipts for fares and lodging are required.", "fares", "票價"],
    ["Replace the feed roller on label printer LP-46.", "feed", "進紙；餵"],
    ["Employees in the accounting and design teams may work from home.", "accounting", "會計"],
    ["Either party may terminate this Agreement upon written notice.", "party", "（合約的）一方"],
    ["Patients who need an appointment may call the clinic.", "patients", "病人"],
    ["Thank you for sending the proof for the wooden signs for our gallery.", "signs", "告示牌；標示"],
    ["Please return the signed renewal form by March 14.", "signed", "簽名；簽署"],
    ["Passwords must also be changed every ninety days.", "changed", "變更；改變"],
    ["Please leave the box at the reception desk.", "desk", "櫃台；桌子"],
    ["The college will hold its annual Community Day on Saturday.", "hold", "舉辦"],
    ["Every employee who operates a forklift must hold a current certification.", "hold", "持有"],
    ["After that date, the standard fee applies.", "applies", "適用"],
    ["Our spring product clinic will take place on 22 April.", "clinic", "講習會"],
    ["Patients may call the clinic.", "clinic", "診所"],
  ];
  for (const [text, word, meaning] of cases) assert.equal(meaningOf(text, word), meaning, `${word} in: ${text}`);
  // a coin far away in the same sentence does not turn "change" into small change
  assert.equal(meaningOf("The change, expected to begin on June 1, follows complaints from shop owners that visitors often leave when they cannot find coins.", "change"), "變更；改變");
  // names are not marked
  assert.equal(meaningOf("VESPER FOLD TO BUY OAT & HINGE BAKERIES", "fold"), null);
  assert.equal(meaningOf("CINDER ROW SKILLS STUDIO", "row"), null);
  assert.equal(meaningOf("HARBOR VIEW HOTEL — GUEST NOTICE", "view"), null);
  // a day after "check on" is not the phrase "check on"
  assert.ok(!segment("It still needs a battery check on Thursday morning.").some((s) => s.entry?.term === "check on"));
  // a changed meaning drops the card's example (it was written for the other sense)
  const entry = { term: "reference", meaning: "推薦人；推薦資料", example: "She asked her manager for a reference." };
  assert.deepEqual(senseFor(entry, "reference", "printed reference sheets"), { ...entry, meaning: "參考；參考資料", example: "", sense: true });
  assert.equal(senseFor(entry, "reference", "a reference from her manager").meaning, "推薦人；參考");
});

test("the tap-a-word sheet shows the meaning picked for the article", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /e\.sense \? ` data-meaning="\$\{esc\(e\.meaning\)\}"` : ""/);
  assert.match(view, /d\.meaning \? \{ \.\.\.seg\.entry, meaning: d\.meaning, example: "", sense: true \}/);
});
