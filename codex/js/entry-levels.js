import { ENTRY_VOCABULARY } from "./entry-vocab.js";
import { ENTRY_PHRASES } from "./entry-phrases.js";
import { ENTRY_GRAMMAR } from "./entry-grammar.js";

export const ENTRY_LEVEL_KEY = "toeic950.codex.entry-level.v1";
export const ENTRY_LEVELS = ["beginner", "intermediate", "advanced"];
export function entryLevelCard(esc, selected = "beginner") {
  return `<section class="card entry-card" id="nav-entry-levels" aria-labelledby="entry-title"><p class="section-kicker">A GENTLER START · 初學者入口</p><h2 id="entry-title">輕鬆起步 · Easy Start</h2><p class="muted">從生活英文開始，循序建立單字、常用片語與文法基礎。選擇適合現在的程度；進階仍是 Well Said 現有的商務英文內容。</p><div class="entry-levels" role="group" aria-label="選擇英文程度">
    <button class="btn ${selected === "beginner" ? "primary" : ""}" data-action="entry-level" data-level="beginner" aria-pressed="${selected === "beginner"}">初級 <span>Beginner</span></button>
    <button class="btn ${selected === "intermediate" ? "primary" : ""}" data-action="entry-level" data-level="intermediate" aria-pressed="${selected === "intermediate"}">中級 <span>Intermediate</span></button>
    <button class="btn ${selected === "advanced" ? "primary" : ""}" data-action="entry-level" data-level="advanced" aria-pressed="${selected === "advanced"}">進階 <span>Advanced</span></button>
  </div>${selected === "advanced" ? `<p class="entry-advanced-links"><a class="btn" href="#nav-phrases">進階片語</a><a class="btn" href="#nav-grammar">進階文法</a><button class="btn" type="button" data-action="flash-setup">進階單字閃卡</button></p>` : ""}</section>`;
}
export function entryContentHtml(level, tab, esc) {
  const words = ENTRY_VOCABULARY[level];
  const phrases = ENTRY_PHRASES[level];
  const grammar = ENTRY_GRAMMAR[level];
  const nav = `<div class="entry-tabs" role="tablist" aria-label="輕鬆起步內容"><button class="btn ${tab === "words" ? "primary" : ""}" role="tab" aria-selected="${tab === "words"}" data-action="entry-tab" data-tab="words">單字 ${words.reduce((sum, g) => sum + g.words.length, 0)}</button><button class="btn ${tab === "phrases" ? "primary" : ""}" role="tab" aria-selected="${tab === "phrases"}" data-action="entry-tab" data-tab="phrases">片語 ${phrases.length}</button><button class="btn ${tab === "grammar" ? "primary" : ""}" role="tab" aria-selected="${tab === "grammar"}" data-action="entry-tab" data-tab="grammar">文法 ${grammar.length}</button></div>`;
  let content = "";
  if (tab === "words") content = words.map((group) => `<details class="grammar-list entry-fold"><summary>${esc(group.category)} <span class="muted">${group.words.length} 個</span></summary><ul class="phrase-list">${group.words.map(([word, zh, example, pos]) => `<li><b lang="en">${esc(word)}</b> <span class="tag">${esc(pos)}</span> · ${esc(zh)}<br><span lang="en">${esc(example)}</span></li>`).join("")}</ul></details>`).join("");
  if (tab === "phrases") content = `<ul class="phrase-list entry-phrase-list">${phrases.map(([phrase, zh, example, translation, gap], i) => `<li><b lang="en">${esc(phrase)}</b> · ${esc(zh)}<br><span lang="en">${esc(example)}</span><br><span class="muted">${esc(translation)}</span><details class="entry-cloze"><summary>試著回想</summary><p lang="en">${esc(example.replace(gap, "_____"))}</p><p><b>${esc(phrase)}</b> · ${esc(zh)}</p></details></li>`).join("")}</ul>`;
  if (tab === "grammar") content = grammar.map((topic) => `<details class="grammar-list entry-fold"><summary>${esc(topic.title)}</summary><p>${esc(topic.rule)}</p><ul class="grammar-clues">${topic.clues.map((clue) => `<li>${esc(clue)}</li>`).join("")}</ul><div class="grammar-examples">${topic.examples.map(([en, zh]) => `<p><b lang="en">${esc(en)}</b><br><span class="muted">${esc(zh)}</span></p>`).join("")}</div><p class="grammar-trap"><b>留意：</b>${esc(topic.trap)}</p>${topic.quiz.map((item, qi) => `<div class="entry-question"><p><b>${qi + 1}.</b> ${esc(item.q)}</p><div class="entry-options" role="group" aria-label="文法練習選項">${item.options.map((option, oi) => `<button class="btn small" type="button" data-action="entry-grammar-answer" data-topic="${esc(topic.id)}" data-q="${qi}" data-i="${oi}" data-answer="${item.answer}" data-why="${esc(item.why)}">${String.fromCharCode(65 + oi)}. ${esc(option)}</button>`).join("")}</div><p class="entry-feedback" role="status" aria-live="polite"></p></div>`).join("")}</details>`).join("");
  return `<section class="card entry-content" id="entry-content" aria-labelledby="entry-content-title"><p class="section-kicker">${level === "beginner" ? "BEGINNER · CEFR A1–A2" : "INTERMEDIATE · CEFR B1"}</p><h2 id="entry-content-title">${level === "beginner" ? "初級 Beginner" : "中級 Intermediate"}</h2><p class="muted">分量不多，慢慢練；先看懂，再試著自己回想。</p>${nav}<div class="entry-panel" role="tabpanel">${content}</div></section>`;
}
