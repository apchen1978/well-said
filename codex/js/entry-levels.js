import { BUSINESS_SCENARIOS } from "./business-scenarios.js";
import { ENTRY_VOCABULARY } from "./entry-vocab.js";
import { ENTRY_PHRASES } from "./entry-phrases.js";
import { ENTRY_GRAMMAR } from "./entry-grammar.js";

export const ENTRY_LEVEL_KEY = "toeic950.codex.entry-level.v1";
export const ENTRY_LEVELS = ["beginner", "intermediate", "advanced"];
const partOfSpeech = { "n.": "名詞", "v.": "動詞", "adj.": "形容詞", "adv.": "副詞" };

// The 15 words in each beginner group are all practiced in turn. Distractors
// come from the same category, so the learner must recall the actual meaning.
export const WORD_BATCH = 5;
export function entryWordQuestion(groupIndex, index, esc) {
  const words = ENTRY_VOCABULARY.beginner[groupIndex]?.words;
  if (!words) return "";
  const position = ((index % words.length) + words.length) % words.length;
  const word = words[position];
  const answer = position % 3;
  const options = [words[(position + 5) % words.length][1], words[(position + 10) % words.length][1]];
  options.splice(answer, 0, word[1]);
  return `<div class="entry-word-practice" data-group="${groupIndex}" data-index="${position}"><p><b>小練習 ${position + 1}/${words.length}</b> · <span lang="en">${esc(word[0])}</span> 是什麼意思？</p><div class="entry-options" role="group" aria-label="${esc(word[0])} 的中文意思">${options.map((option, i) => `<button type="button" class="btn small" data-action="entry-word-answer" data-i="${i}" data-answer="${answer}">${esc(option)}</button>`).join("")}</div><p class="entry-feedback" role="status" aria-live="polite"></p><button type="button" class="btn small entry-word-next" data-action="entry-word-next">${position === words.length - 1 ? "看下一步" : (position + 1) % WORD_BATCH === 0 ? "學下一組 5 個" : "下一個單字"}</button></div>`;
}
export function entryLevelCard(esc, selected = "beginner") {
  return `<section class="card entry-card" id="nav-entry-levels" aria-labelledby="entry-title"><img class="entry-art" src="images/entry-easy-start-480.webp" srcset="images/entry-easy-start-480.webp 480w, images/entry-easy-start.webp 960w" sizes="(max-width: 640px) calc(100vw - 64px), 300px" width="960" height="640" loading="lazy" decoding="async" alt=""><p class="section-kicker">EASY START · 輕鬆起步</p><h2 id="entry-title">選擇你的程度 · Choose your level</h2><p class="muted">初級練自我介紹，中級回覆客戶來信，進階練商務說寫。也可以直接選生活單字、片語或文法。</p><div class="entry-levels" role="group" aria-label="選擇英文程度">
    <button class="btn ${selected === "beginner" ? "primary" : ""}" data-action="entry-level" data-level="beginner" aria-pressed="${selected === "beginner"}">我剛開始 <span>Beginner</span></button>
    <button class="btn ${selected === "intermediate" ? "primary" : ""}" data-action="entry-level" data-level="intermediate" aria-pressed="${selected === "intermediate"}">我有基礎 <span>Intermediate</span></button>
    <button class="btn ${selected === "advanced" ? "primary" : ""}" data-action="entry-level" data-level="advanced" aria-pressed="${selected === "advanced"}">我想更進階 <span>Advanced</span></button>
  </div>${selected === "advanced" ? `<p class="entry-advanced-links"><button class="btn" type="button" data-action="phrases-ref">進階片語</button><button class="btn" type="button" data-action="grammar-ref">進階文法</button><button class="btn" type="button" data-action="flash-setup">進階單字閃卡</button></p>` : ""}</section>`;
}
function firstScenario(level, esc) {
  const beginner = level === "beginner";
  const scene = BUSINESS_SCENARIOS.find(s => s.level === level && s.id === (beginner ? "greeting" : "email"));
  const [en, zh] = scene.keys[beginner ? 0 : 3];
  return `<div class="first-scenario">
    <h3>${beginner ? "初次見面，介紹自己" : "回覆來信，確認收件地址"}</h3>
    <p lang="en">${esc(en)}</p><p class="muted">${esc(zh)}</p>
    <p>${beginner ? "把名字換成自己的，試著說一次。" : "先自己寫一句請對方確認地址的話，再對照上面的寫法。"}</p>
    <button type="button" class="btn primary" data-action="first-scene" data-scene="${scene.id}">練習完整情境</button>
    <button type="button" class="btn" data-action="word-start">學生活單字</button>
  </div>`;
}

function wordBatches(level, group, groupIndex, esc) {
  const batches = [];
  for (let start = 0; start < group.words.length; start += WORD_BATCH) {
    const list = group.words.slice(start, start + WORD_BATCH).map(([word, zh, example, pos, exampleZh]) =>
      `<li><b lang="en">${esc(word)}</b> <span class="tag">${esc(partOfSpeech[pos] ?? pos)}</span><span class="word-meaning"> · ${esc(zh)}</span><br><span lang="en">${esc(example)}</span><br><span class="muted">${esc(exampleZh)}</span></li>`).join("");
    const last = start + WORD_BATCH >= group.words.length;
    batches.push(`<div class="word-batch" data-start="${start}" ${start ? "hidden" : ""}>
      <ul class="phrase-list">${list}</ul>
      <p class="review-words" aria-live="polite"></p>
      ${level === "beginner" ? entryWordQuestion(groupIndex, start, esc) : `<button class="btn" data-action="entry-word-next">${last ? "看下一步" : "學下一組 5 個"}</button>`}
    </div>`);
  }
  return `<div class="row word-steps">${batches.map((_, i) => `<button type="button" class="btn small" data-action="word-group" data-index="${i * WORD_BATCH}" aria-pressed="${!i}">第 ${i+1} 組</button>`).join("")}</div>
    <div class="row word-modes" role="group" aria-label="單字顯示方式">
      ${[["both", "中英對照"], ["en", "只看英文"], ["zh", "只看中文"]].map(([view, label]) =>
        `<button type="button" class="btn small" data-action="word-view" data-view-mode data-view="${view}" aria-pressed="${view === "both"}">${label}</button>`).join("")}
    </div>${batches.join("")}`;
}

export function entryContentHtml(level, tab, esc) {
  const words = ENTRY_VOCABULARY[level];
  const phrases = ENTRY_PHRASES[level];
  const grammar = ENTRY_GRAMMAR[level];
  const nav = `<div class="entry-tabs" role="tablist" aria-label="輕鬆起步內容"><button class="btn ${tab === "words" ? "primary" : ""}" role="tab" aria-selected="${tab === "words"}" data-action="entry-tab" data-tab="words">單字 ${words.reduce((sum, g) => sum + g.words.length, 0)}</button><button class="btn ${tab === "phrases" ? "primary" : ""}" role="tab" aria-selected="${tab === "phrases"}" data-action="entry-tab" data-tab="phrases">片語 ${phrases.length}</button><button class="btn ${tab === "grammar" ? "primary" : ""}" role="tab" aria-selected="${tab === "grammar"}" data-action="entry-tab" data-tab="grammar">文法 ${grammar.length}</button></div>`;
  let content = "";
  if (tab === "words") content = words.map((group, index) => `<details class="grammar-list entry-fold" data-group="${index}">
    <summary>${esc(group.category)} <span class="muted">${group.words.length} 個</span></summary>
    ${wordBatches(level, group, index, esc)}
  </details>`).join("");
  if (tab === "phrases") content = `<ul class="phrase-list entry-phrase-list">${phrases.map(([phrase, zh, example, translation, gap], i) => `<li><b lang="en">${esc(phrase)}</b> · ${esc(zh)}<br><span lang="en">${esc(example)}</span><br><span class="muted">${esc(translation)}</span><details class="entry-cloze"><summary>試著回想</summary><p lang="en">${esc(example.replace(gap, "_____"))}</p><p><b>${esc(phrase)}</b> · ${esc(zh)}</p></details></li>`).join("")}</ul>`;
  if (tab === "grammar") content = grammar.map((topic) => `<details class="grammar-list entry-fold"><summary>${esc(topic.title)}</summary><p><b>先看規則：</b>${esc(topic.rule)}</p><ul class="grammar-clues">${topic.clues.map((clue) => `<li>${esc(clue)}</li>`).join("")}</ul><h3 class="entry-step-title">再看例句</h3><div class="grammar-examples">${topic.examples.map(([en, zh]) => `<p><b lang="en">${esc(en)}</b><br><span class="muted">${esc(zh)}</span></p>`).join("")}</div><p class="grammar-trap"><b>留意：</b>${esc(topic.trap)}</p><h3 class="entry-step-title">自己試試</h3>${topic.quiz.map((item, qi) => `<div class="entry-question"><p><b>${qi + 1}.</b> ${esc(item.q)}</p><div class="entry-options" role="group" aria-label="文法練習選項">${item.options.map((option, oi) => `<button class="btn small" type="button" data-action="entry-grammar-answer" data-topic="${esc(topic.id)}" data-q="${qi}" data-i="${oi}" data-answer="${item.answer}" data-why="${esc(item.why)}" data-reason="${esc(item.wrong?.[oi] ?? "")}">${String.fromCharCode(65 + oi)}. ${esc(option)}</button>`).join("")}</div><p class="entry-feedback" role="status" aria-live="polite"></p></div>`).join("")}</details>`).join("");
  return `<section class="card entry-content" id="entry-content" aria-labelledby="entry-content-title"><p class="section-kicker">${level === "beginner" ? "BEGINNER · CEFR A1–A2" : "INTERMEDIATE · CEFR B1"}</p><h2 id="entry-content-title">${level === "beginner" ? "初級 Beginner" : "中級 Intermediate"}</h2>${tab === "words" ? firstScenario(level, esc) : ""}<button type="button" class="btn small" data-action="home">回首頁</button>${nav}<div class="entry-panel" role="tabpanel">${content}</div></section>`;
}
