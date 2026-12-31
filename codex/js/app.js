import {tabBar, mountDaybook, spaceId} from "./daybook.js";
import {mountCover, takeFirstCover} from "./city-cover.js";
import {homeChapters} from "./conversation-progress.js";
import {callCardHtml} from "./daily-call.js";
import { refreshPlan, todayHtml } from "./course-view.js";
import { HOME_LISTENING_MINUTES } from "./listening-times.js";
import * as audio from "./audio.js";
import { VOCABULARY } from "./vocabulary.js";
import { GRAMMAR } from "./grammar.js";
import { PICKS } from "./vocab-picks.js";
import { PREEXAM_PRINCIPLE, PREEXAM_BLOCKS, PREEXAM_WARMUP, PREEXAM_TRAPS, PREEXAM_PACE, PREEXAM_RESCUE, PREEXAM_SOURCES } from "./preexam.js";
import { LESSONS } from "./listening-lessons.js";
import { migrateFlashcardProgress, rateCard, selectCards } from "./srs.js";
import { flatten, score, bestSectionAccuracy, estimateProgress, mergeSkillStats, weakest, groupsForSkill, updateWrongAnswerQueue, queueWrongReview, wrongAnswerDue, answeredWrong, answerLocked, formatDuration, normalizeMockSection, opensReadingAfterListening } from "./scoring.js";
import { sectionChoiceHtml, selectMockSection } from "./mock-section.js";
import { SKILLS, skillLabel } from "./skills.js";
import { remainingMs, pauseTimer, resumeTimer, elapsedSeconds, startTimedForm, startReading } from "./timer.js";
import { assembleQuickForm, avoidedGroupIds, isActiveGroup, rememberQuickDraw } from "./quick-form.js";
import { allowsReplay, buildOfficialSequence, isListeningFullForm, isOfficialForm, listenProgressLabel, playbackRateFor, progressForStep, sequenceSeconds } from "./official-listening.js";
import { graphicHtml } from "./graphic.js";
import { paceHint, paceSummary } from "./pace.js";
import { assembleReadingRotation, isReadingFullForm, originalReadingGroups } from "./reading-rotation.js";
import { CHOICE_REVISION, migrateChoiceIndexes } from "./choice-legacy.js";
import { TIP_SECTIONS, TIPS_STORAGE_KEY, tipForPart, tipsEnabled } from "./tips.js";
import { ABILITIES, abilityStats, scoreBand } from "./abilities.js";
import { PART_GUIDE, PART_GUIDE_NOTE } from "./part-guide.js";
import { questionTypeInfo, typeHintVisible, normalizeTypeMode, TYPE_MODES } from "./question-types.js";
import { isNegativePrompt, markNot, pickNotQuestions } from "./not-questions.js";
import { daysBetween, toISO, addDays, dayPlan, fullPlan, toggleDone } from "./plan.js";
import { buildDrill, summarize, KIND_LABEL } from "./drill.js";
import { COLLOCATIONS, PARAPHRASES, EMAIL_PHRASES, clozeOf } from "./phrases.js";
import { PACKS as INDUSTRY_PACKS } from "./industry-packs.js";
import { audioEntries, countCached, downloadAll, formatMB } from "./offline.js";
import { pickEveStudy, eveStudyMinutes, EVE_STUDY_NOTE, EVE_DAY_TIPS, pickReadingSkim } from "./eve-study.js";
import { ZH } from "./eve-zh.js";
import { SW_WRITING } from "./speak-write.js";
import { renderSpeakWrite, renderSwItem, swAction, stopAll as stopSpeakWrite } from "./sw-view.js";
import { renderToneCalibration, toneAction, toneIndex } from "./tone-view.js";
import { loadSavedPhraseIds, toggleSavedPhrase, meetingAction, renderMeetingKit, playMeetingPhrase } from "./meeting-view.js";
import { ALL_MEETING_PHRASES } from "./meeting-kit.js";
import { TONE_SCENARIOS, TONE_LABELS } from "./tone-calibration.js";
import { portfolioHtml } from "./portfolio-view.js";
import { ULT_DAY_TIPS, ULT_PARTS, ultimateMinutes } from "./ultimate.js";
import { ENTRY_LEVEL_KEY, entryLevelCard, entryContentHtml, entryWordQuestion, WORD_BATCH } from "./entry-levels.js";
import { BUSINESS_SCENARIOS } from "./business-scenarios.js";
import { courseHomeHtml, renderCourseRoute, courseAction, isCourseHash } from "./course-view.js";
import { backbarFor } from "./backbar.js";
import { BUSINESS_LEVEL_KEY, BUSINESS_PROGRESS_KEY, BUSINESS_LEVELS, businessHomeCard, businessPageHtml } from "./business-view.js";
import { LEVEL_GUIDE_KEY, levelGuideHtml, levelDividerHtml, levelNoteHtml, applyLevelBadges } from "./level-guide.js";
import { initMotion } from "./motion.js";
import { PROGRESS_KEY, normalizeProgress, getUnit, entryUnitId, businessUnitId, currentPosition, unitPosition, startPosition, recordAction, resumeCardHtml, bannerHtml, applyProgressMarks } from "./resume.js";

const EXAM_DATE = "2026-11-29";
const MAX_PLAYS = 2;
const LETTERS = ["A", "B", "C", "D"];
// 考試已經結束：備考相關的畫面（考前流程、備考排程、技巧）先收起來，程式還在，把這個旗標改成 true 就會回來。
const EXAM_PREP_UI = false;
const STORAGE_PREFIX = location.pathname.includes('/codex/') ? 'toeic950.codex' : 'toeic950';
const KEY_SESSION = `${STORAGE_PREFIX}.session.v1`;
const KEY_HOME_ACTIVITY = `${STORAGE_PREFIX}.home-activity.v1`;
const KEY_HISTORY = `${STORAGE_PREFIX}.history.v1`;
const KEY_WRONG_QUEUE = `${STORAGE_PREFIX}.wrong-answers.v1`;
const KEY_WRONG_REASONS = `${STORAGE_PREFIX}.wrong-reasons.v1`;
const WRONG_REASONS = [
  ["listening", "沒聽清楚", "先看逐字稿，再遮住文字重聽一次。"],
  ["vocabulary", "單字不熟", "把生字連同例句一起複習。"],
  ["grammar", "文法／句型", "找出句子的主詞、動詞與修飾關係。"],
  ["misread", "看錯題目", "先圈出題目要問的對象與條件。"],
  ["time", "時間不夠", "先練短題組，記錄每組耗時。"],
  ["careless", "其實會，粗心", "交答案前再核對否定詞、時間與選項。"]
];

function wrongReasonPicker(qid) {
  const selected = store.get(KEY_WRONG_REASONS, {})[qid];
  return `<div class="wrong-reasons" role="group" aria-label="錯因標記"><p class="muted">看完解析後，記下這次錯因：</p>${WRONG_REASONS.map(([id, label]) => `<button type="button" class="btn small" data-action="wrong-reason" data-q="${esc(qid)}" data-reason="${id}" aria-pressed="${selected === id}">${label}</button>`).join('')}<span class="muted" data-reason-status role="status"></span></div>`;
}

function wrongReasonSummary() {
  const reasons = Object.values(store.get(KEY_WRONG_REASONS, {}));
  const ranked = WRONG_REASONS.map((reason) => ({ reason, count: reasons.filter((id) => id === reason[0]).length })).sort((a, b) => b.count - a.count);
  return ranked[0].count ? `<p>已標記錯題中最常見：<b>${ranked.filter((item) => item.count === ranked[0].count).map((item) => item.reason[1]).join('、')}</b>。${ranked[0].reason[2]}</p><p class="muted">每題保留最近一次錯因標記。</p>` : '';
}
const KEY_ACCENT = `${STORAGE_PREFIX}.accent-filter.v1`;
const KEY_TIPS = `${STORAGE_PREFIX}.${TIPS_STORAGE_KEY}`;
const KEY_PREEXAM = `${STORAGE_PREFIX}.preexam.v1`;
const KEY_VOCAB_LEVEL = `${STORAGE_PREFIX}.vocab-level.v1`;
const KEY_FLASHCARDS = `${STORAGE_PREFIX}.flashcards.v1`;
const KEY_FLASH_OPTIONS = `${STORAGE_PREFIX}.flash-options.v1`;
const KEY_QUICK_RECENT = `${STORAGE_PREFIX}.quick-recent.v1`;
const KEY_READING_ROTATION_RECENT = `${STORAGE_PREFIX}.reading-rotation-recent.v1`;
const KEY_MOCK_SECTION = `${STORAGE_PREFIX}.mock-section.v1`;
const flashItems = VOCABULARY.flatMap(group => group.words.map(item => ({ ...vocabParts(item), category: group.category, pick: PICKS.has(item[0]) })));
const KEY_HOME_FOCUS = `${STORAGE_PREFIX}.home-focus.v1`;
const KEY_SPEED = `${STORAGE_PREFIX}.speed-drill.v1`;
const KEY_SPEED_MISSED = `${STORAGE_PREFIX}.speed-missed.v1`;
const KEY_SPEED_VOICE = `${STORAGE_PREFIX}.speed-voice.v1`;
const KEY_PLAN_DONE = `${STORAGE_PREFIX}.plan-done.v1`;
const KEY_PART_GUIDE = `${STORAGE_PREFIX}.part-guide-seen.v1`;
const KEY_TYPE_MODE = `${STORAGE_PREFIX}.type-mode.v1`;
const KEY_PAPER_PREVIEW = `${STORAGE_PREFIX}.paper-preview.v1`;
const KEY_SW_DRAFTS = `${STORAGE_PREFIX}.sw-drafts.v1`;
const KEY_NOT_RECENT = `${STORAGE_PREFIX}.not-recent.v1`;
const KEY_GRAMMAR = `${STORAGE_PREFIX}.grammar.v1`;
const GRAMMAR_QUIZ = GRAMMAR.flatMap((topic) => topic.quiz.map((item, qi) => ({ topic, item, qi })));
// Saved grammar answers are keyed by question text: true = last answer was right.
function grammarProgress() { const saved = store.get(KEY_GRAMMAR, {}); return saved && typeof saved === "object" ? saved : {}; }
function grammarRight(topic, progress = grammarProgress()) { return topic.quiz.filter((item) => progress[item.q] === true).length; }
function grammarRightTotal(progress = grammarProgress()) { return GRAMMAR_QUIZ.filter(({ item }) => progress[item.q] === true).length; }
function grammarQuizHtml(topic, qi, number, label = "") {
  const item = topic.quiz[qi];
  return `<div class="grammar-quiz" data-grammar-quiz="${qi}">${label ? `<p class="section-kicker">${esc(label)}</p>` : ""}<p class="grammar-q"><b>${number}.</b> ${esc(item.q)}</p><div class="grammar-options" role="group" aria-label="選項">${item.options.map((opt, oi) => `<button type="button" class="btn small" data-action="grammar-answer" data-topic="${esc(topic.id)}" data-q="${qi}" data-i="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`).join("")}</div><p class="grammar-feedback" role="status" aria-live="polite"></p></div>`;
}
// Five questions across topics: unanswered or last-wrong first, then anything, in random order.
function grammarDrillPick(count = 5, random = Math.random) {
  const progress = grammarProgress();
  const shuffle = (list) => list.map((value) => [random(), value]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
  const open = shuffle(GRAMMAR_QUIZ.filter(({ item }) => progress[item.q] !== true));
  const done = shuffle(GRAMMAR_QUIZ.filter(({ item }) => progress[item.q] === true));
  return [...open, ...done].slice(0, count);
}
// Reference pages for the old home cards: reached from the course tracks and the toolkit.
function renderReference(kind) {
  audio.stop();
  app.classList.remove("home-focus");
  const grammar = kind === "grammar";
  app.innerHTML = `<section class="ref-page">
    <div class="row ref-top"><button type="button" class="btn small" data-action="course-open" data-track="${grammar ? "grammar" : "phrase"}">${window.history.state?.wsTool?"前往":"← 回"}${grammar ? "文法" : "片語"}課程</button><button type="button" class="btn small" data-action="home">回首頁</button></div>
    ${grammar ? grammarSection() : phrasesSection()}
  </section>`;
  const list = app.querySelector(".grammar-list");
  if (list && !grammar) list.open = true;
  window.scrollTo(0, 0);
}

// Count the answers on this screen only. Saved progress may include earlier attempts.
function practiceRecap(scope, items, target, label) {
  const rows = [...scope.querySelectorAll(items)];
  const answered = rows.filter(row => row.dataset.outcome);
  let recap = scope.querySelector(".practice-recap");
  if (!recap) {
    recap = document.createElement("section");
    recap.className = "practice-recap";
    recap.setAttribute("aria-live", "polite");
    target.before(recap);
  }
  const missed = answered.filter(row => row.dataset.outcome === "retry");
  const first = rows.find(row => !row.dataset.outcome) ?? missed[0];
  const message = answered.length < rows.length ? "接著試試還沒作答的題目。" :
    missed.length ? "先回看解析，想想哪個線索會讓你改選。" : "這輪全答對了。挑一句，用自己的話說一次。";
  recap.innerHTML = `<strong>${label} · 已答 ${answered.length} / ${rows.length} 題</strong>
    <p>答對 ${answered.length - missed.length} 題 · ${message}</p>
    ${first ? `<button class="btn" type="button">回到第 ${rows.indexOf(first)+1} 題 →</button>` : ""}`;
  const jump = recap.querySelector("button");
  if (jump) jump.onclick = () => focusItem(first);
}

function renderGrammarDrill() {
  audio.stop();
  const picked = grammarDrillPick();
  const total = GRAMMAR_QUIZ.length;
  app.innerHTML = `<section class="card grammar-card grammar-drill"><p class="section-kicker">GRAMMAR PRACTICE</p><h1>文法 5 題快練</h1>
    <p class="muted">先出還沒答對的題目。點選項就會顯示對錯與原因，進度保存在這個瀏覽器。</p>
    <p>已答對 <b data-grammar-total>${grammarRightTotal()}</b> / ${total} 題</p>
    ${picked.map(({ topic, qi }, index) => grammarQuizHtml(topic, qi, index + 1, topic.title)).join("")}
    <div class="row drill-actions"><button class="btn primary" data-action="grammar-drill">再來 5 題</button><button class="btn" data-action="home">回首頁</button></div></section>`;
  window.scrollTo(0, 0);
}
// ---- 每日備考排程 ----
let planWeak = null;
function planWeekday(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("zh-TW", { month: "numeric", day: "numeric", weekday: "short" });
}
function planTaskHtml(task, done) {
  const attrs = Object.entries(task.attrs ?? {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
  const action = task.action ? `<button type="button" class="btn small" data-action="${esc(task.action)}"${attrs}>${esc(task.button ?? "開始")}</button>` : "";
  return `<li class="plan-task${done ? " is-done" : ""}"><label><input type="checkbox" data-action="plan-toggle" data-key="${esc(task.key)}"${done ? " checked" : ""}> <span>${esc(task.label)}${task.minutes ? ` <span class="muted">· 約 ${task.minutes} 分</span>` : ""}</span></label>${action}</li>`;
}
function planCardInner() {
  const today = toISO();
  const left = daysBetween(today, EXAM_DATE);
  const head = `<p class="section-kicker">STUDY PLAN</p><h2 id="plan-title">每日排程</h2>`;
  if (left < 0) return head + `<p class="muted">考試日已過，辛苦了。</p>`;
  const plan = dayPlan(left, { weakSkill: planWeak });
  const doneKeys = new Set((store.get(KEY_PLAN_DONE, {}) ?? {})[today] ?? []);
  const allDone = plan.tasks.length > 0 && plan.tasks.every((t) => doneKeys.has(t.key));
  const later = fullPlan(left - 1, { weakSkill: planWeak });
  return head + `<p><b>今天 ${esc(planWeekday(today))}</b> · 距離考試 ${left} 天<br>${esc(plan.title)}</p>
    <ul class="plan-list">${plan.tasks.map((task) => planTaskHtml(task, doneKeys.has(task.key))).join("")}</ul>
    <p class="muted">${allDone ? "今天的都做完了，好好休息。" : `約 ${plan.minutes} 分鐘。這只是參考，做多少都可以，沒做完也沒關係。`}</p>
    ${left >= 1 && left <= 7 ? `<p class="muted">最後一週：不再追新內容，把學過的複習熟、把節奏練順就好。</p>` : ""}
    ${later.length ? `<details class="plan-later"><summary>接下來 ${later.length} 天</summary><ol class="plan-days">${later.map((day) => `<li><b>${esc(planWeekday(addDays(today, left - day.left)))}</b> · 倒數 ${day.left} 天 · ${esc(day.title)} <span class="muted">（約 ${day.minutes} 分）</span></li>`).join("")}</ol><p class="muted">排程從考試日往回排；弱項練習會依你目前最弱的題型調整。</p></details>` : ""}`;
}
function paintPlan() {
  const el = document.getElementById("plan-card");
  if (el) el.innerHTML = planCardInner();
}

// ---- 速度快練 ----
const speed = { only: null, items: [], i: 0, results: [], startedAt: null, timer: 0, locked: false, next: 0, token: 0 };
function speedStop() { clearInterval(speed.timer); clearTimeout(speed.next); speed.timer = 0; speed.token += 1; }
// 答錯或超時的題目代號，下一輪優先再出；之後答對就移除。
function speedMissed() { const list = store.get(KEY_SPEED_MISSED, []); return Array.isArray(list) ? list : []; }
function rememberSpeedResult(key, correct) {
  if (!key) return;
  const rest = speedMissed().filter((k) => k !== key);
  store.set(KEY_SPEED_MISSED, correct ? rest : [...rest, key].slice(-60));
}
// Part 2 用聽的：先唸問句，播完才開始倒數。可切換成看文字。
function speedVoiceOn() { return store.get(KEY_SPEED_VOICE, true) !== false && audio.supported(); }
function startSpeedDrill(only = null) {
  audio.stop();
  speedStop();
  speed.only = only;
  speed.items = buildDrill({ only, prefer: speedMissed() });
  speed.i = 0;
  speed.results = [];
  renderSpeedItem();
}
function speakSpeedPrompt() {
  const item = speed.items[speed.i];
  const token = speed.token;
  const index = speed.i;
  const status = document.getElementById("speed-voice-status");
  if (status) status.textContent = "正在播放問句…";
  audio.playScript([{ speaker: "W", text: item.prompt, gap: 0 }]).then(() => {
    if (token !== speed.token || index !== speed.i || !document.getElementById("speed-bar")) return;
    if (status) status.textContent = "播完了，請選回答。";
    if (speed.startedAt === null) speed.startedAt = performance.now();
  });
}
function renderSpeedItem() {
  const item = speed.items[speed.i];
  const listen = item.kind === "response" && speedVoiceOn();
  speed.locked = false;
  speed.startedAt = listen ? null : performance.now();
  const promptHtml = listen
    ? `<p class="speed-listen"><span id="speed-voice-status" role="status">正在播放問句…</span></p>
    <details class="speed-text"><summary>聽不清楚？看問句文字</summary><p class="speed-prompt" lang="en">${esc(item.prompt)}</p></details>
    <div class="row"><button type="button" class="btn small" data-action="speed-replay">再聽一次</button><button type="button" class="btn small" data-action="speed-voice" data-on="0">改成看文字</button></div>`
    : `<h1 class="speed-prompt"${item.kind === "collocation" ? "" : ' lang="en"'}>${esc(item.prompt)}</h1>${item.kind === "response" && audio.supported() ? `<div class="row"><button type="button" class="btn small" data-action="speed-voice" data-on="1">改成用聽的</button></div>` : ""}`;
  app.innerHTML = `<section class="card speed-card"><p class="section-kicker">SPEED DRILL · ${esc(KIND_LABEL[item.kind])} · ${speed.i + 1} / ${speed.items.length}</p>
    <progress id="speed-bar" aria-label="剩餘時間" value="${item.limit}" max="${item.limit}"></progress> <span id="speed-sec" class="muted">${listen ? "播完後開始計時" : `${item.limit} 秒`}</span>
    ${promptHtml}
    <div class="speed-options">${item.options.map((option, i) => `<button type="button" class="btn speed-opt" data-action="speed-answer" data-i="${i}" lang="en">${esc(option)}</button>`).join("")}</div>
    <div id="speed-feedback" role="status"></div>
    <div class="row"><button type="button" class="btn" data-action="speed-quit">結束練習</button></div></section>`;
  window.scrollTo(0, 0);
  clearInterval(speed.timer);
  speed.timer = setInterval(speedTick, 100);
  if (listen) speakSpeedPrompt();
}
function speedTick() {
  const bar = document.getElementById("speed-bar");
  if (!bar) { speedStop(); return; }
  if (speed.locked || speed.startedAt === null) return;
  const item = speed.items[speed.i];
  const left = item.limit - (performance.now() - speed.startedAt) / 1000;
  bar.value = Math.max(0, left);
  const label = document.getElementById("speed-sec");
  if (label) label.textContent = `${Math.max(0, Math.ceil(left))} 秒`;
  if (left <= 0) speedAnswer(-1);
}
function speedAnswer(choice) {
  if (speed.locked || !document.getElementById("speed-bar")) return;
  speed.locked = true;
  clearInterval(speed.timer);
  audio.stop();
  const item = speed.items[speed.i];
  const sec = speed.startedAt === null ? 0 : Math.min(item.limit, (performance.now() - speed.startedAt) / 1000);
  const correct = choice === item.answer;
  rememberSpeedResult(item.key, correct);
  speed.results.push({ kind: item.kind, prompt: item.prompt, correct, timedOut: choice < 0, sec, answerText: item.options[item.answer], note: item.note });
  document.querySelectorAll(".speed-opt").forEach((btn, i) => {
    btn.disabled = true;
    if (i === item.answer) btn.classList.add("speed-right");
    else if (i === choice) btn.classList.add("speed-wrong");
  });
  const feedback = document.getElementById("speed-feedback");
  if (correct) {
    feedback.innerHTML = `<p><b>答對</b> · ${sec.toFixed(1)} 秒</p>`;
    const token = speed.token;
    speed.next = setTimeout(() => { if (token === speed.token) speedNext(); }, 700);
  } else {
    feedback.innerHTML = `<p><b>${choice < 0 ? "時間到" : "答錯了"}</b> · 正確答案：<span lang="en">${esc(item.options[item.answer])}</span></p><p class="muted">${esc(item.note)}</p><button type="button" class="btn primary" data-action="speed-next">下一題</button>`;
  }
}
function speedNext() {
  if (!document.getElementById("speed-bar")) return;
  clearTimeout(speed.next);
  speed.i += 1;
  if (speed.i >= speed.items.length) renderSpeedSummary(); else renderSpeedItem();
}
function renderSpeedSummary() {
  speedStop();
  const sum = summarize(speed.results);
  const history = store.get(KEY_SPEED, []);
  const previous = Array.isArray(history) ? history[history.length - 1] : null;
  store.set(KEY_SPEED, [...(Array.isArray(history) ? history : []), { date: Date.now(), right: sum.right, total: sum.total, avgSec: Math.round(sum.avgSec * 10) / 10 }].slice(-20));
  app.innerHTML = `<section class="card speed-card"><p class="section-kicker">SPEED DRILL · 結果</p><h1>${sum.right} / ${sum.total} 題答對</h1>
    <div class="grid"><div class="stat"><b>${sum.avgSec.toFixed(1)} 秒</b>平均每題</div><div class="stat"><b>${sum.timeouts}</b>超時題數</div></div>
    ${previous ? `<p class="muted">上一次：${previous.right} / ${previous.total} 題，平均 ${Number(previous.avgSec).toFixed(1)} 秒。</p>` : ""}
    ${sum.missed.length ? `<h2>要再看一眼</h2><ul class="phrase-list">${sum.missed.map((r) => `<li><b lang="en">${esc(r.answerText)}</b><br><span class="muted">${esc(r.note)}</span></li>`).join("")}</ul>` : "<p>全對！下一輪試著再快一點。</p>"}
    ${sum.missed.length ? `<p class="muted">答錯或超時的題目已記下，下一輪會優先再出；答對後就移除。目前待複習 ${speedMissed().length} 題。</p>` : ""}
    <p class="muted">這是練反應速度用的小練習，秒數只供自己比較，不是考試成績。</p>
    <div class="row"><button type="button" class="btn primary" data-action="speed-start"${speed.only ? ` data-mode="${speed.only}"` : ""}>再來 10 題</button><button type="button" class="btn" data-action="home">回首頁</button></div></section>`;
  window.scrollTo(0, 0);
}

let flashQueue = [];
let flashRevealed = false;
const ACCENT_OPTIONS = [["all", "全部口音"], ["US", "美式 US"], ["UK", "英式 UK"], ["CA", "加拿大 CA"], ["AU", "澳洲 AU"]];
const ACCENT_LOCALE = { US: "en-US", UK: "en-GB", CA: "en-CA", AU: "en-AU" };

const app = document.getElementById("app");
// Where on the home page the visitor last left from, so "← 回上一層" can return there.
let homeSpot = null;
// Only navigation controls belong in browser history. Never replay a recording,
// submission, answer, timer or download on Back / Forward.
const toolLabels = new Map(Object.entries({
  "business-open":"商務日常","work-scene":"商務情境","tone-open":"語氣光譜",
  "mk-open":"會議急救包","mk-saved":"我的常用句庫","mk-tab":"跟讀練習",
  "sw-open":"商務說與寫","industry-open":"行業字彙包","lessons":"聽力小課",
  "grammar-ref":"文法速查","phrases-ref":"片語速查","portfolio":"作品介紹"
}));
function toolButton(route){
  if(!route || !toolLabels.has(route.action))return;
  return [...app.querySelectorAll('[data-action="'+route.action+'"]')].find(b=>
    (b.dataset.scene||"")===route.scene && (b.dataset.tab||"")===route.tab &&
    (b.closest("section[id], details[id]")?.id||"")===route.section);
}
function returnToControl(el){
  if(!el)return;
  if(el.closest(".today-extra"))app.querySelector(".day-tabs")?.expandToday?.();
  for(let fold=el.closest("details");fold;fold=fold.parentElement?.closest("details")){
    fold.open=true;wakeImages(fold);
  }
  focusItem(el);
}
function restoreVisit(){
  const route=window.history.state?.wsTool;
  const direct=location.hash.match(/^#tool\/(?:today|work|me|explore|speak)\/([a-z-]+)$/)?.[1];
  const tool=toolButton(route) || (toolLabels.has(direct) && !["mk-tab","work-scene"].includes(direct) &&
    app.querySelector('[data-action="'+direct+'"]'));
  if(tool){
    tool.click();
    return;
  }
  const origin=toolButton(window.history.state?.wsOrigin);
  if(origin)returnToControl(origin);
  else if(location.hash==="#business-path")returnToControl(document.getElementById("business-path"));
  else if(location.hash==="#work"){
    const ep=new URLSearchParams(location.search).get("scene");
    if(/^[1-4]$/.test(ep))returnToControl(app.querySelector('.work-choices a[href*="ep='+ep+'"]'));
  }
}
// The HTML shell already paints this illustration and title before modules load.
const homePaths = app.querySelector(".learning-paths").outerHTML;
let firstCover = takeFirstCover();
const homeHero = firstCover?.markup ?? app.querySelector(".cover-page")?.outerHTML ?? "";
const studioLink = app.querySelector("#studio-entry")?.innerHTML ?? "";

window.addEventListener("pageshow",e=>{
  if(e.persisted && app.querySelector(".home-header"))renderHome(true);
});
function accentFilter() {
  const value = store.get(KEY_ACCENT, "all");
  return ACCENT_OPTIONS.some(([id]) => id === value) ? value : "all";
}
function matchesAccent(group) {
  const selected = accentFilter();
  return selected === "all" || group?.accent === selected;
}
function accentTag(group) {
  const label = ACCENT_OPTIONS.find(([id]) => id === group?.accent)?.[1];
  return label ? `<span class="tag accent-tag">${esc(label)}</span>` : "";
}
function mockSectionChoice() {
  return normalizeMockSection(store.get(KEY_MOCK_SECTION, "full"));
}
function sectionChoiceControl(groupName) {
  return sectionChoiceHtml(mockSectionChoice(), groupName);
}
function sectionBadge(section) {
  if (section === "reading") return `<span class="tag">單科成績：閱讀</span>`;
  if (section === "listening") return `<span class="tag">單科成績：聽力</span>`;
  return "";
}
function vocabLevel() {
  const value = store.get(KEY_VOCAB_LEVEL, "all");
  return ["all", "pick", "700", "800", "850", "900"].includes(value) ? value : "all";
}
function vocabParts(item) {
  const [word, meaning, example, level, pos = "", full = ""] = item;
  return { word, meaning, example, level, pos, full };
}
function vocabName(item) { return `${esc(item.word)}${item.full ? ` <span class="vocab-full">(${esc(item.full)})</span>` : ""}`; }
function readingVariantBadge(entry) {
  if (!isReadingFullForm(entry.formId)) return "";
  return `<span class="tag reading-variant">${entry.readingVariant === "rotation" ? "微調版" : "固定版"}</span>`;
}
function readingFullLast(history, formId) {
  const attempts = history.filter((entry) => entry.formId === formId);
  const originals = attempts.filter((entry) => entry.readingVariant !== "rotation");
  const rotations = attempts.filter((entry) => entry.readingVariant === "rotation");
  const last = originals.at(-1);
  const best = (entries) => {
    const result = bestSectionAccuracy(entries, "reading");
    return result ? `${result.correct}/${result.total} 題` : "—";
  };
  return `<p class="muted">固定版最近成績 ${last ? `${last.correct}/${last.total} 題 · ${formatDuration(last.secUsed)}` : "—"} · 微調版已做 ${rotations.length} 次</p>
    ${attempts.length ? `<p class="muted">最佳成績 · 固定版 ${best(originals)} · 微調版 ${best(rotations)}</p>` : ""}`;
}
function listeningFullLast(history, formId) {
  const attempts = history.filter((entry) => entry.formId === formId);
  const last = attempts.at(-1);
  const best = attempts.reduce((top, entry) => (!top || entry.correct > top.correct ? entry : top), null);
  if (!last) return `<p class="muted">還沒做過</p>`;
  return `<p class="muted">最近 ${last.correct}/${last.total} 題 · ${formatDuration(last.secUsed)} · 已做 ${attempts.length} 次${attempts.length > 1 ? ` · 最佳 ${best.correct}/${best.total} 題` : ""}</p>`;
}
function listeningFullMinutes(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  return approxListeningMinutes(formId) ?? set?.durationMin ?? 42;
}
function vocabLevelLabel(level) {
  return level === 900 ? "900 金色證書" : level === 850 ? "進階選讀" : level === 700 ? "常考單字" : "800 核心";
}
function paintVocab() {
  const level = vocabLevel();
  for (const entry of app.querySelectorAll("[data-vocab-level]")) {
    entry.hidden = level === "pick" ? entry.dataset.vocabPick !== "1" : level !== "all" && entry.dataset.vocabLevel !== String(level);
  }
  for (const group of app.querySelectorAll("[data-vocab-group]")) {
    const items = [...group.querySelectorAll("[data-vocab-level]")];
    const shown = items.filter((entry) => !entry.hidden).length;
    group.hidden = shown === 0;
    const count = group.querySelector("[data-vocab-count]");
    if (count) count.textContent = `${shown} 個詞條`;
  }
  for (const button of app.querySelectorAll("[data-vocab-filter]")) {
    const on = button.dataset.vocabFilter === level;
    button.classList.toggle("primary", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } }
};

let bank = null;
let session = null;
let wrongQueue = {};
let timerId = null;
let activePlay = null;

function unsupportedNotice() {
  return `<div class="notice" role="status">此瀏覽器未提供語音合成，無法進行聽力。請複製連結，再自行貼到外部 Chrome 開啟；也可選純閱讀練習。<div class="row"><input id="external-link" readonly aria-label="網站連結" value="${esc(location.origin + location.pathname)}"><button class="btn small" data-action="copy-link">複製連結</button><span id="copy-status" aria-live="polite"></span></div></div>`;
}

function needsAudio(ids) { return ids.some(id => groupById(id)?.section === 'listening'); }
function allowSession(ids) {
  if (!needsAudio(ids) || ids.every((id) => { const g = groupById(id); return g.section !== 'listening' || (g.audio ? audio.fileSupported() : audio.supported()); })) return true;
  const box = document.getElementById('unsupported-message');
  if (box) box.innerHTML = unsupportedNotice();
  return false;
}

const groupById = (id) => bank.groups.find((g) => g.id === id);
function questionsFor(entry) {
  const qs = flatten(bank, entry.groupIds).filter((q) => !entry.questionIds || entry.questionIds.includes(q.id));
  if (entry.formId) qs.sort((a, b) => entry.groupIds.indexOf(a.groupId) - entry.groupIds.indexOf(b.groupId));
  return qs;
}
const sessionQuestions = () => questionsFor(session);
const saveSession = () => { if (session) { session.savedAt = Date.now(); store.set(KEY_SESSION, session); } };

function questionsById() {
  const map = {};
  for (const group of bank.groups) for (const question of group.questions) map[question.id] = question;
  return map;
}

function migrateStoredChoices() {
  const lookup = questionsById();
  if (session?.answers) {
    const migrated = migrateChoiceIndexes(session.answers, session.choiceRevision, lookup);
    session.answers = migrated.answers;
    session.choiceRevision = migrated.revision;
    if (migrated.changed) saveSession();
  }
  const history = store.get(KEY_HISTORY, []);
  let historyChanged = false;
  for (const entry of history) {
    if (!entry?.answers) continue;
    const migrated = migrateChoiceIndexes(entry.answers, entry.choiceRevision, lookup);
    if (migrated.changed) {
      entry.answers = migrated.answers;
      entry.choiceRevision = migrated.revision;
      historyChanged = true;
    }
    const questions = questionsFor(entry);
    const result = score(questions, entry.answers);
    const answered = score(questions.filter((question) => entry.answers[question.id] !== undefined && entry.answers[question.id] !== null), entry.answers);
    if (entry.correct !== result.correct || entry.total !== result.total ||
      JSON.stringify(entry.bySkill) !== JSON.stringify(answered.bySkill) ||
      JSON.stringify(entry.bySection) !== JSON.stringify(answered.bySection)) {
      entry.correct = result.correct;
      entry.total = result.total;
      entry.bySkill = answered.bySkill;
      entry.bySection = answered.bySection;
      historyChanged = true;
    }
  }
  if (historyChanged) store.set(KEY_HISTORY, history);
}

function init() {
  const flashcardMigration = migrateFlashcardProgress(store.get(KEY_FLASHCARDS, {}));
  if (flashcardMigration.changed) store.set(KEY_FLASHCARDS, flashcardMigration.progress);
  document.getElementById("open-tips")?.addEventListener("click", () => renderTips());
  if (!renderCourseRoute(app) && !renderGalleryLesson()) renderHome();
  firstCover = null;
  app.classList.remove("first-paint");
  document.documentElement.classList.remove("route-pending");
  if (location.hash === "#business") document.getElementById("business")?.scrollIntoView({behavior:"instant"});
  if(app.querySelector(".day-tabs"))restoreVisit();
  if(location.hash==="#writing-price"){
    window.history.replaceState(null,"","#work");
    app.querySelector(".day-tabs").selectSpace("work");
    renderSwItem(app,store,KEY_SW_DRAFTS,"tw-price-negotiation");
  }
  if(location.hash==="#say-now"){
    window.history.replaceState(null,"",location.pathname+location.search);
    app.querySelector(".quick-voice")?.click();
  }
  const pending = app.dataset.pendingPath;
  delete app.dataset.pendingPath;
  if (pending && !location.hash) app.querySelector(`.learning-paths [data-action="${pending}"]`)?.click();
  initMotion(app);
  // Back / forward between course pages and home.
  window.addEventListener("popstate", () => {
    if (isCourseHash()) renderCourseRoute(app);
    else {
      const nav=app.querySelector(".day-tabs");
      if(nav)nav.selectSpace(spaceId(),location.hash!=="#business");
      else if(app.querySelector(".cx-page") || spaceId()!=="today" || window.history.state?.wsOrigin || window.history.state?.wsTool)renderHome();
      if(app.querySelector(".day-tabs"))restoreVisit();
    }
  });
}

let practiceRequest;
function preparePractice() {
  if (bank) return Promise.resolve(true);
  if (!practiceRequest) practiceRequest = loadPractice().finally(() => { practiceRequest = null; });
  return practiceRequest;
}

async function loadPractice() {
  try {
    const res = await fetch("data/questions.json");
    if (res.ok === false) throw new Error("questions");
    const data = await res.json();
    for (const group of data.groups) {
      if (group.section === "listening" && group.part >= 1 && group.part <= 4) group.audio = `audio/${group.id}.mp3`;
    }
    bank = data;
  } catch {
    const pending = app.querySelector("#practice-pending");
    if (pending) pending.innerHTML = '練習資料暫時無法取得。 <button class="btn" data-action="retry-practice">重新連線</button>';
    return false;
  }
  session = store.get(KEY_SESSION, null);
  if (session && session.bankVersion !== bank.meta.version) session = null;
  migrateStoredChoices();
  wrongQueue = store.get(KEY_WRONG_QUEUE, {});

  // Only fill the waiting panel. A learner may already have opened a lesson.
  const pending = app.querySelector("#practice-pending");
  if (pending) {
    const review = reviewQueue();
    pending.outerHTML = practiceHtml(review, homeFocus());
    app.querySelector('.day-rail [data-target="toeic"]')?.insertAdjacentHTML("beforeend", reviewBadge(review.dueQuestions.length));
    showPausedTest();
    applyLevelBadges(app);
    paintVocab();
  }
  return true;
}

/* ---------- Home ---------- */
function minutesLabel(minutes) { return Number.isInteger(minutes) ? `${minutes} 分鐘` : `${Math.floor(minutes)} 分 ${Math.round((minutes % 1) * 60)} 秒`; }
function approxListeningMinutes(formId) {
  return HOME_LISTENING_MINUTES[formId];
}
function quickExamTimeCopy() {
  const section = mockSectionChoice();
  if (section === "reading") return "只考閱讀：40 題 15 分鐘、60 題 22 分 30 秒。";
  const quick40 = approxListeningMinutes("quick-40");
  const quick60 = approxListeningMinutes("quick-60");
  if (section === "listening") {
    if (!quick40 || !quick60) return "只考聽力：長度依音檔，沒有閱讀。";
    return `只考聽力：40 題約 ${quick40} 分鐘（依音檔）、60 題約 ${quick60} 分鐘（依音檔）。`;
  }
  if (!quick40 || !quick60) return "閱讀時間仍是 40 題 15 分鐘、60 題 22 分 30 秒。";
  return `40 題：聽力約 ${quick40} 分鐘（依音檔）＋閱讀 15 分鐘。<br>60 題：聽力約 ${quick60} 分鐘（依音檔）＋閱讀 22 分 30 秒。`;
}
function formExamTimeCopy() {
  const lengths = ["form-a", "form-b", "form-c", "form-d"].map((id) => approxListeningMinutes(id));
  if (lengths.some((length) => !length)) return "接著閱讀 100 題／75 分鐘。";
  const low = Math.min(...lengths);
  const high = Math.max(...lengths);
  const listening = low === high ? `約 ${low} 分鐘` : `約 ${low}–${high} 分鐘`;
  return `聽力${listening}（依音檔）＋閱讀 75 分鐘。`;
}
function vocabDueCount() {
  try { return selectCards(flashItems, store.get(KEY_FLASHCARDS, {}), { level: "all", category: "all", limit: 0 }).length; } catch { return 0; }
}

// Compact "today" row: what is waiting for review, one tap to start. Calm wording, no pressure.
function todayStrip(wrongDue, history) {
  const lastEntry = history[history.length - 1];
  const lastText = lastEntry ? `上次練習 ${Math.round((lastEntry.correct / lastEntry.total) * 100)}%` : "還沒有練習紀錄";
  const item = (count, label, action, button, extra = "") => `<div class="today-item"><b>${count}</b><span>${label}</span>${count ? `<button type="button" class="btn small" data-action="${action}"${extra}>${button}</button>` : ""}</div>`;
  const grammarDone = grammarRightTotal();
  const go = (form, label, primary = false) => `<button type="button" class="btn${primary ? " primary" : ""}" data-action="start-form" data-form="${form}">${label}</button>`;
  return `<section class="today-strip" aria-label="今日待辦"><p class="today-title">今日<span class="muted"> · ${lastText}</span></p><div class="today-items">${item(wrongDue, "錯題到期", "review-wrong", "複習錯題")}<div class="today-item"><b>${grammarDone}</b><span>/ ${GRAMMAR_QUIZ.length} 文法題答對</span></div></div>
    <p class="today-start-title">${wrongDue ? "複習完，再練一個：" : "今天沒有到期的複習。選一個開始："}</p>
    <div class="today-start">${go("part5-fast-15", "Part 5 加速 15 題（字彙＋文法）", true)}<button type="button" class="btn" data-action="grammar-drill">練 5 題文法</button>${go("part6-8", "Part 6 專練 8 題")}<button type="button" class="btn" data-action="speed-start">快速反應 10 題</button>${go("part7-12", "Part 7 專練 12 題")}${go("mini-listen-15", "聽力快練 15 題")}</div></section>`;
}

// Words, phrases and grammar live in the course now; the old reference cards open as their own pages.
const HOME_NAV = [["life-heading", "會話"], ["nav-course", "課程"], ["daily-path", "精選"], ["business-path", "商務"], ["toolkit-fold", "聽力"], ["toeic", "TOEIC"]];
let entryTab = "words";
let businessSceneId = "greeting";
// A guided lesson may differ from the learner's saved Business Everyday choice.
let guidedBusinessLevel = null;
function selectedBusinessLevel() {
  if (guidedBusinessLevel) return guidedBusinessLevel;
  const saved = store.get(BUSINESS_LEVEL_KEY, null);
  return BUSINESS_LEVELS.includes(saved) ? saved : selectedEntryLevel();
}
function renderBusinessPage() {
  stopTimer(); audio.stop();
  app.classList.remove("home-focus");
  app.innerHTML = businessPageHtml(selectedBusinessLevel(), businessSceneId, store.get(BUSINESS_PROGRESS_KEY, {}), esc);
  app.querySelector(".business-levels")?.insertAdjacentHTML("afterend", levelNoteHtml(selectedBusinessLevel()));
  const level = selectedBusinessLevel();
  if (level !== "advanced") {
    const here = unitPosition(progressNow(), businessUnitId(level));
    const html = here?.lesson === businessSceneId ? bannerHtml(progressNow(), businessUnitId(level)) : "";
    if (html) app.querySelector(".business-page-header")?.insertAdjacentHTML("afterend", html);
  }
  refreshMarks();
  wakeImages(app);
  window.scrollTo(0, 0);
}
function selectedEntryLevel() {
  try { const value = localStorage.getItem(ENTRY_LEVEL_KEY); return ["beginner", "intermediate", "advanced"].includes(value) ? value : "beginner"; }
  catch { return "beginner"; }
}
function startLearning(level) {
  if (!["beginner", "intermediate", "advanced"].includes(level)) return;
  try { localStorage.setItem(ENTRY_LEVEL_KEY, level); } catch { /* Storage may be disabled. */ }
  entryTab = "words";
  renderEntrySelection();
  if (level === "advanced") {
    renderSpeakWrite(app, store, KEY_SW_DRAFTS);
    return;
  }
  holdProgress();
  openLastEntryLesson();
  if (!app.querySelector("#entry-content .entry-fold[open]")) {
    const first = app.querySelector("#entry-content .entry-fold");
    if (first) first.open = true;
  }
  focusItem(app.querySelector("#entry-content"));
}
function renderEntrySelection() {
  const level = selectedEntryLevel();
  const card = document.querySelector("#nav-entry-levels");
  const content = document.querySelector("#entry-content");
  if (card) card.outerHTML = entryLevelCard(esc, level);
  if (level === "advanced") content?.remove();
  else if (content) content.outerHTML = entryContentHtml(level, entryTab, esc);
  else document.querySelector("#nav-entry-levels")?.insertAdjacentHTML("afterend", entryContentHtml(level, entryTab, esc));
  // Business Everyday follows the Easy Start level until the visitor picks its level themselves (its own saved choice is never overwritten).
  const business = document.querySelector("#nav-business");
  if (business && !BUSINESS_LEVELS.includes(store.get(BUSINESS_LEVEL_KEY, null))) business.outerHTML = businessHomeCard(selectedBusinessLevel());
  applyLevelBadges(app);
  afterEntryRender();
}
/* ---------- continue where you left off (data and HTML live in resume.js) ---------- */
const progressNow = () => normalizeProgress(store.get(PROGRESS_KEY, null));
function progressCtx() {
  return { businessProgress: store.get(BUSINESS_PROGRESS_KEY, {}), drafts: store.get(KEY_SW_DRAFTS, {}), entry: { level: selectedEntryLevel(), tab: entryTab }, businessLevel: selectedBusinessLevel() };
}
// While the code itself opens or scrolls something for the learner (continue / start over), nothing is recorded.
let progressQuiet = false;
function holdProgress() { progressQuiet = true; setTimeout(() => { progressQuiet = false; }, 120); }
function refreshMarks() { applyProgressMarks(app, progressNow(), progressCtx()); }
function recordProgress(action) {
  store.set(PROGRESS_KEY, recordAction(progressNow(), action));
  refreshMarks();
}
function focusItem(el) {
  if (!el) return;
  if (!el.matches("button, a, input, summary, select, textarea")) el.setAttribute("tabindex", "-1");
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
  keepItemInPlace(el);
}
// Photos on the 今日精選 page have no reserved height, so the layout above the target can still grow after the
// scroll started. Once those images are in (or after a short wait), line the target up again, unless the learner
// has scrolled or typed in the meantime.
let placeToken = 0;
function keepItemInPlace(el) {
  const token = ++placeToken;
  let cancelled = false;
  let settled = false;
  const cancel = () => { cancelled = true; };
  const events = ["wheel", "touchstart", "pointerdown", "keydown"];
  events.forEach((type) => window.addEventListener(type, cancel, { passive: true, capture: true }));
  const settle = () => {
    if (settled) return;
    settled = true;
    events.forEach((type) => window.removeEventListener(type, cancel, { capture: true }));
    if (cancelled || token !== placeToken || !el.isConnected) return;
    const top = el.getBoundingClientRect().top;
    const nav = document.querySelector(".home-nav");
    const navBottom = nav && getComputedStyle(nav).position === "sticky" ? nav.getBoundingClientRect().bottom : 0;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const wanted = Math.max(navBottom, margin);
    if (top < wanted - 1 || top > wanted + 24) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      // An earlier smooth scroll can keep animating towards its old target; pin the position once more on the next frame.
      requestAnimationFrame(() => { if (!cancelled && token === placeToken && el.isConnected) el.scrollIntoView({ behavior: "auto", block: "start" }); });
    }
  };
  const pending = [...document.images].filter((img) => !img.complete);
  let left = pending.length;
  const done = () => { if (--left <= 0) setTimeout(settle, 50); };
  pending.forEach((img) => { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); });
  setTimeout(settle, 1500);
}
function entryBanner() {
  document.querySelector("#entry-content .resume-banner")?.remove();
  const html = bannerHtml(progressNow(), entryUnitId(entryTab, selectedEntryLevel()));
  if (html) document.querySelector("#entry-content .entry-tabs")?.insertAdjacentHTML("afterend", html);
}
function afterEntryRender() { entryBanner(); refreshMarks(); }
function unitBanner(unitId) {
  const html = bannerHtml(progressNow(), unitId);
  if (html) app.insertAdjacentHTML("afterbegin", html);
}
function wordLesson(fold) {
  const unit = entryUnitId("words", selectedEntryLevel());
  const lesson = getUnit(unit).lessons[Number(fold.dataset.group)];
  return { unit, lesson: lesson.id, n: lesson.wordCount, seen: true };
}

function showWords(fold, index, save = true) {
  const start = Math.floor(index / WORD_BATCH) * WORD_BATCH;
  const batch = fold.querySelector(`.word-batch[data-start="${start}"]`);
  if (!batch) return;
  fold.querySelector(".word-finish")?.remove();
  for (const block of fold.querySelectorAll(".word-batch")) block.hidden = block !== batch;
  for (const btn of fold.querySelectorAll(".word-steps button")) btn.setAttribute("aria-pressed", String(Number(btn.dataset.index) === start));
  const practice = batch.querySelector(".entry-word-practice");
  if (practice) practice.outerHTML = entryWordQuestion(Number(fold.dataset.group), index, esc);
  if (save) recordProgress({ ...wordLesson(fold), item: index });
  return batch;
}

function openLastEntryLesson() {
  const position = unitPosition(progressNow(), entryUnitId(entryTab, selectedEntryLevel()));
  const desc = position && getUnit(position.unit);
  if (!desc || entryTab === "phrases") return;
  const fold = app.querySelectorAll("#entry-content details.entry-fold")[desc.lessons.findIndex((l) => l.id === position.lesson)];
  if (fold) {
    holdProgress();
    fold.open = true;
    if (entryTab === "words") showWords(fold, position.item, false);
  }
}
function goToPosition(position) {
  const desc = position && getUnit(position.unit);
  if (!desc) return;
  const [kind, arg] = position.unit.split(":");
  const index = Math.max(0, desc.lessons.findIndex((l) => l.id === position.lesson));
  holdProgress();
  if (kind.startsWith("entry-")) {
    if (selectedEntryLevel() !== arg) { try { localStorage.setItem(ENTRY_LEVEL_KEY, arg); } catch { /* storage unavailable */ } }
    entryTab = kind.slice(6);
    if (!app.querySelector("#nav-entry-levels")) renderHome();
    const toolkit = document.getElementById("toolkit-fold");
    if (toolkit) toolkit.open = true;
    document.getElementById("learn-start").open = true;
    renderEntrySelection();
    if (kind === "entry-phrases") focusItem(app.querySelectorAll("#entry-content .entry-phrase-list > li")[position.item] ?? app.querySelector("#entry-content"));
    else {
      const fold = app.querySelectorAll("#entry-content details.entry-fold")[index];
      if (fold) {
        fold.open = true;
        if (kind === "entry-words") {
          const batch = showWords(fold, position.item, false);
          focusItem(position.item % WORD_BATCH ? batch.querySelector(".entry-word-practice") : fold.querySelector("summary"));
        } else focusItem(fold.querySelectorAll(".entry-question")[position.item] ?? fold.querySelector("summary"));
      }
    }
  } else if (kind === "business") {
    guidedBusinessLevel = arg;
    businessSceneId = position.lesson;
    renderBusinessPage();
    focusItem(app.querySelectorAll(".business-task")[position.item] ?? app.querySelector("#business-lesson"));
  } else if (kind === "ultimate") {
    renderUltimate();
    unitBanner(position.unit);
    focusDailyQuestion(position.item);
  } else if (kind === "tone") {
    stopTimer(); audio.stop(); renderToneCalibration(app, true, position.item);
    unitBanner(position.unit);
  } else if (kind === "industry") {
    renderIndustryPack(arg);
    unitBanner(position.unit);
    focusItem(app.querySelectorAll(".phrase-quiz")[position.item]);
  } else if (kind === "sw") {
    renderSwItem(app, store, KEY_SW_DRAFTS, arg);
    unitBanner(position.unit);
  }
}
function resumeUltimate() {
  const here = unitPosition(progressNow(), "ultimate");
  unitBanner("ultimate");
  if (here && here.item > 0) focusDailyQuestion(here.item);
  recordProgress({ unit: "ultimate", n: app.querySelectorAll(".eve-q").length });
}
function businessStartScene(level) { return unitPosition(progressNow(), businessUnitId(level))?.lesson ?? "greeting"; }
function levelGuideOpen() {
  const saved = store.get(LEVEL_GUIDE_KEY, null);
  return saved && typeof saved.open === "boolean" ? saved.open : true;
}

// 考前重點模式：收起文法、聽力小課程與分項練習。沒設定過時，考前 14 天內自動開啟；手動切換後以使用者的選擇為準。
function homeFocus() {
  const saved = store.get(KEY_HOME_FOCUS, null);
  if (typeof saved === "boolean") return saved;
  const days = examDaysLeft();
  return days !== null && days >= 0 && days <= 14;
}
function focusBar(focus) {
  return `<div class="focus-bar"><p class="muted">${focus ? '<b>重點模式</b><span class="focus-detail">：已收起單字、文法、聽力小課程與分項練習。</span>' : "目前顯示全部內容。"}</p><button type="button" class="btn small" data-action="toggle-focus" aria-pressed="${focus}">${focus ? "顯示全部" : "只看考前重點"}</button></div>`;
}

function examDaysLeft() {
  const days = Math.ceil((new Date(`${EXAM_DATE}T00:00:00`) - new Date()) / 86400000);
  return Number.isFinite(days) ? days : null;
}
function preExamCard() {
  const days = examDaysLeft();
  const left = days === null || days < 0 ? "" : days === 0 ? "今天就是考試日" : `距離考試還有 ${days} 天`;
  return `<section class="card preexam-card" id="nav-preexam" aria-labelledby="preexam-title">
      <p class="vocabulary-eyebrow">BEFORE THE TEST${left ? ` · ${esc(left)}` : ""}</p>
      <h2 id="preexam-title">考前 30 分鐘：找回題感</h2>
      <p class="muted">進考場前一小時看這個：該做什麼、不該做什麼、最容易錯的 10 件事，以及 10 分鐘暖身。手機在車上就能滑完。</p>
      <div class="vocab-actions"><button type="button" class="btn primary" data-action="preexam-open">打開考前黃金流程</button><button type="button" class="btn" data-action="part-guide">7 個 Part 速查</button><button type="button" class="btn" data-action="start-warmup">Part 5 暖身 10 題</button></div>
    </section>`;
}
function partGuideSeen() { const saved = store.get(KEY_PART_GUIDE, {}); return saved && typeof saved === "object" ? saved : {}; }
function partGuideBlock(p, seen) {
  return `<article class="preexam-block pg-part" id="pg-${p.part}"><p class="section-kicker">${esc(p.section)}・${esc(p.count)}</p><h2>Part ${p.part} ${esc(p.name)}</h2><p class="pg-glance">${esc(p.glance)}</p>
    ${p.types.map((t, i) => `<div class="pg-type"><h3><span class="type-chip">題型 ${i + 1}</span> ${esc(t.name)}</h3><dl><dt>怎麼認</dt><dd>${esc(t.spot)}</dd><dt>怎麼做</dt><dd>${esc(t.how)}</dd><dt>常見陷阱</dt><dd>${esc(t.trap)}</dd></dl></div>`).join("")}
    <h3>最後提醒</h3><ul class="pg-remember">${p.remember.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
    <label class="pg-seen"><input type="checkbox" data-action="guide-tick" data-part="${p.part}"${seen[p.part] ? " checked" : ""}> 這個 Part 看過了</label></article>`;
}
// Keep the source notes intact while using plain labels in the guides.
function guideText(text) {
  return esc(text.replaceAll("，非官方", "").replaceAll("官方樣題", "公開樣題").replaceAll("官方題本", "練習題本"));
}
function renderPartGuide() {
  audio.stop();
  const seen = partGuideSeen();
  const done = PART_GUIDE.filter((p) => seen[p.part]).length;
  app.innerHTML = `<section class="card part-guide"><header class="lesson-cover lc-review"><p class="section-kicker">BEFORE THE TEST · 7 PARTS</p><h1>7 個 Part 考前速查</h1></header>
    <p class="muted">考前 30 分鐘看下面的「一頁總覽」；有 1 小時再往下看每個 Part 的 3 個經典題型。${guideText(PART_GUIDE_NOTE)} 已看 <b data-guide-done>${done}</b> / ${PART_GUIDE.length}。</p>
    <div class="pg-jump" role="navigation" aria-label="跳到 Part">${PART_GUIDE.map((p) => `<button type="button" class="btn small" data-action="guide-jump" data-target="pg-${p.part}">Part ${p.part}</button>`).join("")}</div>
    <article class="preexam-block"><p class="section-kicker">30 MIN</p><h2>一頁總覽</h2><ol class="pg-overview">${PART_GUIDE.map((p) => `<li><b>Part ${p.part} ${esc(p.name)}</b> <span class="muted">${esc(p.section)}・${esc(p.count)}</span><br>${esc(p.glance)}</li>`).join("")}</ol></article>
    ${PART_GUIDE.map((p) => partGuideBlock(p, seen)).join("")}
    <div class="row"><button type="button" class="btn" data-action="preexam-open">考前黃金流程</button><button type="button" class="btn" data-action="tips">各 Part 完整答題技巧</button><button type="button" class="btn primary" data-action="home">回首頁</button></div></section>`;
  window.scrollTo(0, 0);
}
function preExamTicks() { const saved = store.get(KEY_PREEXAM, {}); return saved && typeof saved === "object" ? saved : {}; }
function renderPreExam() {
  audio.stop();
  const ticks = preExamTicks();
  const total = PREEXAM_BLOCKS.reduce((sum, block) => sum + block.items.length, 0);
  const done = PREEXAM_BLOCKS.reduce((sum, block) => sum + block.items.filter((item) => ticks[item.id]).length, 0);
  const days = examDaysLeft();
  app.innerHTML = `<section class="card preexam-page"><header class="lesson-cover lc-review"><p class="section-kicker">BEFORE THE TEST${days !== null && days >= 0 ? ` · ${days === 0 ? "今天考試" : `還有 ${days} 天`}` : ""}</p><h1>考前黃金 30–60 分鐘</h1></header>
    <p class="preexam-principle">${esc(PREEXAM_PRINCIPLE)}</p>
    <p class="muted">整理自公開的備考建議與考生經驗，僅供練習參考；實際規定以你的考試通知為準。已勾選 <b data-preexam-done>${done}</b> / ${total} 項。</p>
    ${PREEXAM_BLOCKS.map((block) => `<article class="preexam-block"><p class="section-kicker">${esc(block.when)}</p><h2>${esc(block.title)}</h2><p class="muted">${esc(block.intro)}</p>
      <ul class="preexam-list">${block.items.map((item) => `<li><label><input type="checkbox" data-action="preexam-tick" data-id="${esc(item.id)}"${ticks[item.id] ? " checked" : ""}><span>${esc(item.text)}</span></label></li>`).join("")}</ul>
      ${block.id === "gate" ? `<h3>題感暖機（約 10 分鐘）</h3><div class="preexam-warmup">${PREEXAM_WARMUP.map((w) => `<button type="button" class="btn" data-action="${esc(w.action)}"><b>${esc(w.label)}</b><small>${esc(w.hint)}</small></button>`).join("")}</div>` : ""}
    </article>`).join("")}
    <article class="preexam-block"><p class="section-kicker">THE TEN TRAPS</p><h2>最容易錯的 10 件事</h2><p class="muted">只看，不要背。看完就收手。</p>
      <ol class="preexam-traps">${PREEXAM_TRAPS.map((t) => `<li><span class="tag">${esc(t.part)}</span> <b>${esc(t.title)}</b><br><span class="muted">${esc(t.body)}</span></li>`).join("")}</ol></article>
    <article class="preexam-block"><p class="section-kicker">PACE</p><h2>${esc(PREEXAM_PACE.title)}</h2>
      <ul class="preexam-pace">${PREEXAM_PACE.rows.map((r) => `<li><b>${esc(r.label)}</b>　${esc(r.value)}</li>`).join("")}</ul><p class="muted">${esc(PREEXAM_PACE.note)}</p></article>
    <article class="preexam-block"><p class="section-kicker">IN THE ROOM</p><h2>考試中急救</h2>
      ${PREEXAM_RESCUE.map((r) => `<h3>${esc(r.title)}</h3><p>${esc(r.body)}</p>`).join("")}</article>
    <p class="tips-sources">參考：${PREEXAM_SOURCES.map((source) => `<a href="${esc(source.href)}" target="_blank" rel="noopener noreferrer">${esc(source.name)}</a>`).join(" · ")}。個人整理，僅供練習參考。</p>
    <div class="row"><button type="button" class="btn" data-action="part-guide">7 個 Part 速查</button><button type="button" class="btn" data-action="tips">各 Part 完整答題技巧</button><button type="button" class="btn" data-action="preexam-reset">清除勾選</button><button type="button" class="btn primary" data-action="home">回首頁</button></div></section>`;
  window.scrollTo(0, 0);
}

function phrasesSection() {
  return `<section class="card phrases-card" id="nav-phrases" aria-labelledby="phrases-title">
      <header class="lesson-cover lc-phrases"><p class="vocabulary-eyebrow">PHRASES</p>
      <h2 id="phrases-title">片語與同義改寫</h2></header>
      <p class="muted">從 ${COLLOCATIONS.length} 組搭配詞、${PARAPHRASES.length} 組同義改寫和常用信件用語，學會用不同方式表達同一件事。</p>
      <div class="lesson-paths"><button class="btn" data-action="practice-jump" data-target="phrase-test">試做挖空自測 ↓</button><button class="btn" data-action="practice-jump" data-target="phrase-pairs">看同義改寫 ↓</button></div>
      <details class="grammar-list"><summary>搭配詞 ${COLLOCATIONS.length} 組（含挖空自測）</summary>
        <p class="muted">把「動詞＋名詞」或「形容詞＋介系詞」當成一個單位記，不要拆開背。</p>
        <ul class="phrase-list">${COLLOCATIONS.map((item) => `<li><b lang="en">${esc(item[0])}</b> · ${esc(item[1])}<br><span lang="en">${esc(item[2])}</span> <span class="muted">${esc(item[3])}</span></li>`).join("")}</ul>
        <h3 id="phrase-test">自測：先猜空格，再點開看答案</h3>
        ${COLLOCATIONS.map((item) => `<details class="phrase-quiz"><summary lang="en">${esc(clozeOf(item))}</summary><p><b lang="en">${esc(item[0])}</b> · ${esc(item[1])}</p></details>`).join("")}
      </details>
      <details class="grammar-list"><summary id="phrase-pairs">同義改寫 ${PARAPHRASES.length} 組</summary>
        <p class="muted">原文寫左邊那個字，選項可能換成右邊的說法。看到陌生的選項時，先想它是不是原文的改寫。</p>
        <table class="phrase-table"><thead><tr><th>原文常見</th><th>選項可能換成</th><th>意思</th></tr></thead><tbody>${PARAPHRASES.map(([a, b, c]) => `<tr><td lang="en">${esc(a)}</td><td lang="en">${esc(b)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table>
      </details>
      <details class="grammar-list"><summary>Email 常用句 ${EMAIL_PHRASES.length} 句</summary>
        <p class="muted">讀信時，先從第一段找出對方寫信的目的。</p>
        <ul class="phrase-list">${EMAIL_PHRASES.map(([a, b]) => `<li><b lang="en">${esc(a)}</b><br><span class="muted">${esc(b)}</span></li>`).join("")}</ul>
      </details>
    </section>`;
}

function grammarSection() {
  const quizCount = GRAMMAR_QUIZ.length;
  const progress = grammarProgress();
  const right = grammarRightTotal(progress);
  return `<section class="card grammar-card home-extra" id="nav-grammar" aria-labelledby="grammar-title">
      <header class="lesson-cover lc-grammar"><p class="vocabulary-eyebrow">GRAMMAR</p>
      <h2 id="grammar-title">實用文法</h2></header>
      <p class="muted">先做 5 題找出不熟的地方，或展開下方 ${GRAMMAR.length} 個主題，從中英例句看懂用法。</p>
      <p>已答對 <b data-grammar-total>${right}</b> / ${quizCount} 題</p>
      <progress aria-label="文法練習進度" data-grammar-bar value="${right}" max="${quizCount}"></progress>
      <div class="vocab-actions"><button type="button" class="btn primary" data-action="grammar-drill">練 5 題文法</button></div>
      <details class="grammar-list">
        <summary>展開文法重點與練習</summary>
        ${GRAMMAR.map((topic) => `<details class="grammar-topic" data-grammar-topic="${esc(topic.id)}"><summary>${esc(topic.title)} <span class="muted grammar-count" data-grammar-progress="${esc(topic.id)}">${grammarRight(topic, progress)}/${topic.quiz.length}</span></summary>
          <p>${esc(topic.rule)}</p>
          <ul class="grammar-clues">${topic.clues.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          <div class="grammar-examples">${topic.examples.map(([en, zh]) => `<p><b>${esc(en)}</b><br><span class="muted">${esc(zh)}</span></p>`).join("")}</div>
          <p class="grammar-trap"><b>常見陷阱：</b>${esc(topic.trap)}</p>
          ${topic.quiz.map((item, qi) => grammarQuizHtml(topic, qi, qi + 1)).join("")}
        </details>`).join("")}
      </details>
    </section>`;
}

// Section shortcuts: sticky bar on wide screens, bottom tab bar on phones. Text only, no icons.
function examInfoFolds(photoCount) {
  return `
    <details class="card fold"><summary><h2>公開樣題與練習方式</h2><span class="fold-hint">公開樣題連結</span></summary><p>先做一套練習，再從錯題解析找失分原因；閱讀可獨立練習。可選四套 200 題分段計時練習，或使用短題組；照片題目前有 ${photoCount} 題試做。</p><p><a href="https://www.ets.org/pdfs/toeic/toeic-listening-reading-sample-test.pdf" target="_blank" rel="noopener">ETS 公開樣題 PDF（含解答與聽力稿）</a> · <a href="https://toeic.com.tw/toeic/listening-reading/about/content/" target="_blank" rel="noopener">台灣公開題型與時間</a></p><p class="muted">公開內容於來源頁開啟；本機題庫與公開樣題分開。正式閱讀為 100 題、75 分鐘。</p></details>
    <details class="card fold"><summary><h2>正式考試與素材庫</h2><span class="fold-hint">正式題數、時間與公開範例</span></summary><p>正式 Listening 100 題／約 45 分鐘；Reading 100 題／75 分鐘。實際作答約 2 小時，連基本資料及問卷約 2.5 小時。</p><details><summary>查看正式題數分配</summary><p>Part 1 照片 6 題 · Part 2 應答 25 題 · Part 3 對話 39 題 · Part 4 獨白 30 題。</p><p>Part 5 句子填空 30 題 · Part 6 段落填空 16 題 · Part 7 單篇 29 題、多篇 25 題。</p></details><p>台灣公開範例（在來源頁練習與核對答案）：</p><ul><li><a href="https://www.toeic.com.tw/sample-test/toeic-listening-reading/sample03.html" target="_blank" rel="noopener">Part 3 聽力對話</a> · <a href="https://www.toeic.com.tw/sample-test/toeic-listening-reading/sample04.html" target="_blank" rel="noopener">Part 4 聽力獨白</a></li><li><a href="https://www.toeic.com.tw/sample-test/toeic-listening-reading/sample05.html" target="_blank" rel="noopener">Part 5 句子填空</a> · <a href="https://www.toeic.com.tw/sample-test/toeic-listening-reading/sample06.html" target="_blank" rel="noopener">Part 6 段落填空</a> · <a href="https://www.toeic.com.tw/sample-test/toeic-listening-reading/sample07_03.html" target="_blank" rel="noopener">Part 7 多篇閱讀</a></li></ul><p class="muted">新增挑戰 03：聽力 20 題＋閱讀 20 題；也可只選閱讀 03。做完可以依錯題與弱項，決定下一回要練聽力、閱讀或照片題。</p></details>
  `;
}
function examPrepBlocks() {
  return `
    <p class="quiet-link"><button type="button" class="linkish" data-action="tips">考前技巧</button></p>

    <details class="card tips-card">
      <summary><span>答題技巧 · Tips</span><small>聽力、閱讀與考前複習</small></summary>
      <p class="muted">整理自近年考生心得；先用練習測試哪些方法適合自己。</p>
      ${typeModeControlHtml()}
      <h3>聽力 Listening</h3>
      <ul>
        <li><b>照片題：</b>先看人物動作、物品位置，再聽完整句子；留意主詞和動作是否都符合照片。</li>
        <li><b>應答題：</b>抓住開頭是在問時間、地點、人物還是原因；間接回答也可能正確。不要只因選項出現相同單字就選或排除。</li>
        <li><b>對話與短講：</b>有時間時先看題目及圖表，聽時留意時間變更、轉折和最後決定；錯過一題就先跟上下一題。</li>
      </ul>
      <h3>閱讀 Reading</h3>
      <ul>
        <li><b>掌握時間：</b>練習時記下 Part 5、6 完成時間，保留足夠時間處理 Part 7；每次依正確率調整，不必套用固定配速。</li>
        <li><b>多篇閱讀：</b>先確認每份文件的日期、人物與目的，再交叉核對數字、限制條件和後續更新。</li>
        <li><b>卡題時：</b>先選較有把握的答案並記住題號；若還有時間，在同一測驗區內回頭檢查。</li>
      </ul>
      <h3>練完怎麼複習</h3>
      <p>聽力錯題先重聽，再對照逐字稿，分辨是沒聽清、字彙不熟還是誤解；閱讀錯題回原文找證據，再看解析。把重複錯誤留在錯題清單。</p>
      <p class="notice"><b>正式考試規則：</b>聽力和閱讀各有規定作答時間；不能在其中一區作答或修改另一區的答案。</p>
      <p class="tips-sources">參考：<a href="https://www.dcard.tw/f/english_tests/p/261823171" target="_blank" rel="noopener">Dcard 945 備考心得（2025）</a> · <a href="https://www.ptt.cc/bbs/TOEIC/M.1746338764.A.880.html" target="_blank" rel="noopener">PTT 990 考生心得（2025）</a> · <a href="https://www.toeic.com.tw/quick-links/faq/toeic-listening-reading/test-regulations/skip-section-prohibited" target="_blank" rel="noopener">台灣多益公開作答規定</a></p>
    </details>
  `;
}

function reviewBadge(reviewCount) {
  return reviewCount ? `<span class="home-nav-count" aria-label="${reviewCount} 項待複習">${reviewCount > 99 ? "99+" : reviewCount}</span>` : "";
}
// ---- 離線聽力 ----
const KEY_OFFLINE_HINT = "toeic950.codex.offlineHint.v1";
const offline = { entries: null, cached: 0, running: false, failed: 0, controller: null, error: "" };

function offlineHint() {
  const saved = store.get(KEY_OFFLINE_HINT, null);
  return saved && typeof saved === "object" && Number.isFinite(saved.total) && Number.isFinite(saved.cached) ? saved : null;
}
function saveOfflineHint() {
  if (!offline.entries?.length) return;
  const bytes = offline.entries.reduce((sum, e) => sum + e.bytes, 0);
  store.set(KEY_OFFLINE_HINT, { cached: offline.cached, total: offline.entries.length, bytes });
}
// Only a finished check of the real cache may call the audio "done"; the saved hint can be stale (cache cleared).
function offlineIsDone() {
  return Boolean(offline.entries?.length && offline.cached >= offline.entries.length && !offline.running);
}

function offlineCardHtml() {
  const head = `<p class="section-kicker">OFFLINE AUDIO</p><h2 id="offline-title">離線聽力</h2><p class="offline-invite">通勤前先下載，沒訊號也能練聽力。</p>`;
  if (typeof caches === "undefined") return head + `<p class="muted">這個瀏覽器目前不支援離線儲存（需要 https 網址）。</p>`;
  const entries = offline.entries;
  const hint = entries ? null : offlineHint();
  // Before the cache has been checked, always draw the full "not downloaded" layout, so the card never grows later.
  // A hint is only trusted for counts when it says "not done"; a "done" hint is shown as a neutral checking state.
  const checking = !entries;
  const useHint = Boolean(hint && !(hint.total > 0 && hint.cached >= hint.total));
  const total = entries ? entries.length : useHint ? hint.total : 0;
  const cached = entries ? offline.cached : useHint ? hint.cached : 0;
  const bytes = entries ? entries.reduce((sum, e) => sum + e.bytes, 0) : (useHint ? hint.bytes || 0 : 0);
  if (total && cached >= total && !offline.running) return `<p class="offline-done"><b>離線聽力</b> · ${total} 個音檔已存在這台裝置，沒有網路也能練聽力。</p>`;
  const complete = total > 0 && cached >= total;
  const pct = total ? Math.round((cached / total) * 100) : 0;
  const status = checking && !useHint ? "正在確認已下載的音檔…" : offline.running
    ? `下載中：${cached} / ${total} 個音檔${offline.failed ? `（${offline.failed} 個沒成功）` : ""}`
    : complete ? "全部音檔都已存在這台裝置，沒有網路也能做聽力。"
    : `已下載 ${cached} / ${total} 個音檔。沒下載的音檔需要網路才能播放。`;
  const button = offline.running
    ? `<button type="button" class="btn" data-action="offline-cancel">暫停下載</button>`
    : !checking && (complete || !total) ? "" : `<button type="button" class="btn primary" data-action="offline-download"${checking ? " disabled" : ""}>${cached ? "繼續下載" : "下載聽力音檔"}${bytes ? `（約 ${formatMB(bytes)}）` : ""}</button>`;
  return head + `
    <p class="offline-status">${status}</p>
    <progress aria-label="離線音檔下載進度" value="${cached}" max="${total || 1}"></progress><span class="muted offline-pct"> ${checking && !useHint ? "—" : `${pct}%`}</span>
    ${offline.error ? `<p class="muted">${esc(offline.error)}</p>` : ""}
    <div class="vocab-actions">${button}</div>
    ${complete || offline.running ? "" : `<p class="muted">建議連 Wi-Fi 時下載一次，只需要做一次；之後網站更新也不會被清掉。</p>`}`;
}
function paintOffline() {
  const el = document.getElementById("offline-card");
  if (!el) return;
  el.innerHTML = offlineCardHtml();
  el.classList.toggle("is-done", offlineIsDone());
}
async function refreshOffline() {
  if (typeof caches === "undefined" || offline.running) return paintOffline();
  try {
    const manifest = await loadAudioManifest();
    offline.entries = audioEntries(manifest, LESSONS);
    offline.cached = await countCached(offline.entries.map((e) => e.url), caches);
    offline.error = "";
    saveOfflineHint();
  } catch { offline.entries = offline.entries ?? []; offline.error = "讀不到音檔清單，請確認網路後重新整理。"; }
  paintOffline();
}
async function startOfflineDownload() {
  if (offline.running || !offline.entries) return;
  offline.running = true; offline.failed = 0; offline.error = "";
  offline.controller = new AbortController();
  try { navigator.storage?.persist?.(); } catch { /* optional */ }
  paintOffline();
  try {
    const result = await downloadAll(offline.entries.map((e) => e.url), {
      cacheStorage: caches,
      signal: offline.controller.signal,
      onProgress: ({ done, failed }) => { offline.cached = done; offline.failed = failed; paintOffline(); }
    });
    offline.cached = result.done;
    offline.failed = result.failed;
    if (result.failed && !result.aborted) offline.error = `有 ${result.failed} 個音檔沒下載成功，請確認網路後按「繼續下載」。`;
  } catch { offline.error = "下載中斷，已下載的會保留，可按「繼續下載」。"; }
  offline.running = false; offline.controller = null;
  saveOfflineHint();
  paintOffline();
}

const HOME_AREAS = [["daily", "精選"], ["speak", "說與寫"], ["tone", "語氣"], ["meeting", "會議"], ["industry", "行業"], ["review", "複習"]];
function wakeImages(root = app) {
  root?.querySelectorAll?.("img").forEach((img) => {
    if (!img.complete) img.loading = "eager";
    img.decode?.().catch(() => {});
  });
}
function areaImage(area) {
  return `<img class="area-art" src="images/area-${area}-480.webp" srcset="images/area-${area}-480.webp 480w, images/area-${area}.webp 960w" sizes="(max-width: 640px) calc(100vw - 64px), 340px" width="960" height="640" loading="lazy" decoding="async" alt="">`;
}
function dailyPick(items) {
  return items[Math.floor(Date.parse(toISO()) / 86400000) % items.length];
}

function studyTimeHtml() {
  const email = dailyPick(SW_WRITING.filter(item => item.kind === "email" && item.minutes === 10));
  return `<nav class="study-time" aria-label="依時間選練習">
    <button type="button" data-action="short-lesson"><b>3 分鐘</b>聽懂再跟讀</button>
    <button type="button" data-action="sw-item" data-id="${email.id}" title="${esc(email.titleZh)}"><b>10 分鐘</b>回一封信</button>
    <button type="button" data-action="ultimate"><b>${ultimateMinutes()} 分鐘</b>聽讀精選</button>
  </nav>`;
}

function meetingHomePreviewHtml() {
  const phrase = dailyPick(ALL_MEETING_PHRASES);
  if (!phrase) return "";
  const saved = loadSavedPhraseIds(store).has(phrase.id);
  return `<div id="daily-expression" class="home-preview mk-preview" data-phrase-id="${esc(phrase.id)}" aria-label="會議金句試聽與複製">
    <p class="home-preview-tag">跟讀練習 · ${esc(phrase.groupZh)}</p>
    <p class="short-instructions" hidden>先聽再跟讀，遮住英文後試著自己說。</p>
    <div class="short-finish" hidden>
      <button class="btn primary" data-action="short-done">我跟讀過了</button>
      <span role="status"></span>
      <button class="btn" data-action="short-return">回到時間選單</button>
    </div>
    <p class="home-preview-en" lang="en" id="daily-en">${esc(phrase.en)}</p>
    <p class="home-preview-zh" lang="zh-Hant">${esc(phrase.zh)}</p>
    <div class="row home-preview-actions">
      <button type="button" class="btn small" data-action="home-mk-speak">▶ 聽發音</button>
      <button type="button" class="btn small" data-action="daily-recall" aria-controls="daily-en" aria-expanded="true">遮住英文</button>
      <button type="button" class="btn small" data-action="home-mk-copy">複製句子</button>
      <button type="button" class="btn small" data-action="home-star" aria-pressed="${saved}">${saved ? "★ 已收藏" : "☆ 收藏"}</button>
      <button type="button" class="btn small" data-action="mk-tab" data-tab="${esc(phrase.groupId)}">看使用情境</button>
      <span class="home-preview-status muted" role="status"></span>
    </div>
  </div>`;
}
function toneHomePreviewHtml() {
  const scenario = TONE_SCENARIOS[0];
  if (!scenario) return "";
  return `<div class="home-preview tone-preview" data-tone-preview aria-label="語氣光譜即時試練">
    <p class="home-preview-tag">TRY IT HERE · ${esc(scenario.titleZh)}</p>
    <p class="home-preview-sit" lang="zh-Hant">${esc(scenario.situationZh)}</p>
    <div class="home-tone-choices">
      ${scenario.options.map((opt, idx) => `<button type="button" class="home-tone-btn" data-action="home-tone-pick" data-i="${idx}"><span class="home-tone-say" lang="en">${esc(opt.text)}</span></button>`).join("")}
    </div>
    <div class="home-tone-result" hidden aria-live="polite"></div>
  </div>`;
}
function activityData() {
  const saved = store.get(KEY_HOME_ACTIVITY, {});
  return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}
function rememberArea(area) {
  const today = toISO(), activity = activityData();
  const existing = Array.isArray(activity[today]) ? activity[today] : [];
  activity[today] = [...new Set([...existing, area])];
  const cutoff = addDays(today, -6);
  Object.keys(activity).filter(date => date < cutoff || date > today).forEach(date => delete activity[date]);
  store.set(KEY_HOME_ACTIVITY, activity);
}
function activityOverview() {
  const today = toISO(), activity = activityData();
  const opened = Array.isArray(activity[today]) ? activity[today] : [];
  const labels = HOME_AREAS.filter(([id]) => opened.includes(id)).map(([, label]) => label);
  const days = Array.from({length: 7}, (_, i) => addDays(today, i - 6));
  return `<section class="activity-overview" aria-label="最近的學習區使用紀錄">
    <div class="activity-ring" style="--filled:${Math.round((labels.length / HOME_AREAS.length) * 100)}%" aria-hidden="true"><span>${labels.length}<small>/ ${HOME_AREAS.length}</small></span></div>
    <div><p class="activity-title">今天已開啟</p><p class="activity-detail">${labels.length ? labels.join('、') : '選一個感興趣的區域開始。'}</p>
    <div class="activity-days" aria-label="最近七天開啟紀錄">${days.map(day => `<span class="activity-day${Array.isArray(activity[day]) && activity[day].length ? ' is-used' : ''}" aria-label="${day} ${Array.isArray(activity[day]) && activity[day].length ? '已開啟' : '沒有紀錄'}" title="${day}"></span>`).join('')}</div>
    <p class="activity-note">最近 7 天 · 只記在這台裝置，累了就停。</p></div></section>`;
}

// Replace only the return panel on date changes, never the active city recording.
let planTimer;
function updateReturnPlan() {
  clearTimeout(planTimer);
  const slot = app.querySelector("#return-slot");
  if (!slot) return;
  const progress = progressNow();
  const pos = currentPosition(progress);
  const unit = pos && getUnit(pos.unit);
  const lesson = unit?.lessons.find(l => l.id === pos.lesson);
  const recent = unit && {at:progress.last?.at, label:"接著練", title:[unit.area,lesson?.title || unit.label].filter(Boolean).join(" · ")};
  const areas = activityData()[addDays(toISO(), -1)];
  const routes = {meeting:["會議急救包","mk-open"],speak:["商務說與寫","sw-open"],tone:["語氣光譜","tone-open"],industry:["行業字彙包","industry-open"],daily:["今日精選","ultimate"]};
  const route = Array.isArray(areas) && areas.filter(id => Object.hasOwn(routes,id)).at(-1);
  const opened = route && {title:routes[route][0],action:routes[route][1],label:"再練一次"};
  const refreshAt = refreshPlan(slot, recent, opened);
  planTimer = setTimeout(refreshReturnDay, Math.max(1000, refreshAt - Date.now() + 100));
}
function refreshReturnDay() {
  if (!app.querySelector("#return-slot")) return;
  app.querySelector(".cover-page")?.dispatchEvent(new Event("practice-refresh"));
  updateReturnPlan();
  app.querySelector(".day-tabs")?.refreshSummary?.();
  const shelf = app.querySelector("#nav-course .cx-today");
  if (shelf) {
    const template = document.createElement("template");
    template.innerHTML = todayHtml();
    const current = template.content.querySelector(".cx-today");
    if (current && current.innerHTML !== shelf.innerHTML) shelf.replaceWith(current);
  }
}
app.addEventListener("practice-changed",refreshReturnDay);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshReturnDay(); });
window.addEventListener("storage", e => {
  if (!e.key || e.key.startsWith("wellsaid.") || e.key === PROGRESS_KEY) refreshReturnDay();
});

const homeObservers=[];
function showPausedTest(){
  const button=app.querySelector('.day-rail [data-target="toeic"]');
  if(session && button && !button.querySelector(".exam-resume-hint")){
    button.insertAdjacentHTML("beforeend",'<small class="exam-resume-hint">可接續</small>');
  }
}
function renderHome(keepGroups = false) {
  homeObservers.splice(0).forEach(observer=>observer.disconnect());
  guidedBusinessLevel = null;
  // Keep expanded groups when a setting redraws the current home page.
  const expanded = keepGroups ? [...app.querySelectorAll("details[open][id]")].map(el => el.id) : [];
  stopTimer();
  if (!firstCover) audio.stop();
  pauseOfficialPlayback();
  const review = bank ? reviewQueue() : { dueQuestions: [] };
  const { dueQuestions } = review;
  applyTypeMode();
  const focus = homeFocus();
  app.classList.toggle("home-focus", focus);
  app.innerHTML = `
    <header class="home-header">${homeHero}
      ${homePaths}
    </header>
    <section class="home-speaking" id="home-speaking" aria-label="來電練習" hidden>
      ${callCardHtml()}
    </section>
    ${homeChapters()}
    ${studioLink}
    <a class="buyer-call-link" href="buyer-call.html"><b>接聽買家來電</b><small>練習選擇回應策略，聽買家怎麼追問。這裡不錄音。</small> <span aria-hidden="true">→</span></a>
    ${courseHomeHtml()}
    ${resumeCardHtml(progressNow(), progressCtx())}
    ${tabBar()}
    ${levelDividerHtml()}
    ${studyTimeHtml()}
    <div class="practice-pair">
    ${meetingHomePreviewHtml()}
    <section class="card eve-card ult-card" id="nav-ult" aria-labelledby="ult-title">
      ${areaImage("daily")}
      <p class="section-kicker">DAILY PICK · 聽力與閱讀</p>
      <h2 id="ult-title">聽讀精選 ${ultimateMinutes()} 分鐘</h2>
      <p class="muted">練習聽出時間和數字，再從郵件與公告找出誰該做什麼。附中英對照。</p>
      <button class="btn primary" data-action="ultimate">開始聽讀練習</button>
    </section>
    </div>
    <header class="learning-group" id="business-path">
      <div id="business" class="work-moments">
        <p class="section-kicker">BUSINESS ENGLISH　/　商務英文</p>
        <h2>客戶這樣問，你怎麼回？</h2>
        <p class="work-focus">挑一句你聽過的話，練習下一句怎麼接。</p>
        <div class="work-choices">
          <a href="./negotiation.html?ep=1"><b>客戶要我降價</b><small lang="en">Can you go any lower?</small><span class="work-skill">核對比價條件</span></a>
          <a href="./negotiation.html?ep=4"><b>對方要 90 天帳期</b><small lang="en">Can we pay in 90 days?</small><span class="work-skill">問清起算日</span></a>
          <button type="button" data-action="work-scene" data-scene="order"><b>客戶在催交期</b><small lang="en">When can you ship?</small><span class="work-skill">說明出貨進度</span></button>
          <a href="./negotiation.html?ep=2"><b>客戶投訴色差</b><small lang="en">Why is the color off?</small><span class="work-skill">先致歉，再查證</span></a>
          <a href="./negotiation.html?ep=3"><b>買家要求免費寄樣</b><small lang="en">Are samples free?</small><span class="work-skill">談樣品和運費</span></a>
          <button type="button" data-action="work-scene" data-scene="meeting"><b>開會要確認細節</b><small lang="en">Could you clarify that?</small><span class="work-skill">重述會議決定</span></button>
        </div>
      </div>
      <div class="row">
        <button class="btn small" data-action="home-jump" data-target="nav-business">01 商務日常</button>
        <button class="btn small" data-action="home-jump" data-target="nav-sw">02 說與寫</button>
        <button class="btn small" data-action="home-jump" data-target="nav-meeting">03 會議</button>
        <button class="btn small" data-action="home-jump" data-target="nav-tone">04 語氣</button>
        <a class="btn primary small negotiation-shortcut" href="./negotiation.html">商務談判實戰室 · Negotiation Studio ↗</a>
      </div>
    </header>
    <div class="work-lessons">
    ${businessHomeCard(selectedBusinessLevel())}
    <section class="card sw-card" id="nav-sw" aria-labelledby="sw-title">
      <img class="area-art" src="images/home-studio-480.webp" srcset="images/home-studio-480.webp 480w, images/home-studio.webp 880w" sizes="(max-width: 640px) 92vw, 340px" width="880" height="586" loading="lazy" decoding="async" alt="">
      <p class="section-kicker">02 · SPEAK &amp; WRITE</p>
      <h2 id="sw-title">商務說與寫</h2>
      <p class="muted"><em lang="en">Could we move it to Friday?</em>試寫改期回信，提出兩個時段。也可錄音回答問題，對照範例。草稿和錄音只留在本機。</p>
      <button class="btn primary" data-action="sw-open">試寫回信或錄音</button>
    </section>

    <section class="card mk-card" id="nav-meeting" aria-labelledby="mk-title">
      ${areaImage("meeting")}
      <p class="section-kicker">03 · MEETING SURVIVAL KIT</p>
      <h2 id="mk-title">會議急救包</h2>
      <p class="muted"><em lang="en">May I jump in for ten seconds?</em>練習禮貌插話、請對方重複數字，或在散會前確認分工。</p>
      <div class="row">
        <button class="btn primary" data-action="mk-open">挑一句練習（24 句）</button>
        <button class="btn" data-action="mk-saved">★ 我的常用句庫（${loadSavedPhraseIds(store).size}）</button>
      </div>
    </section>

    <section class="card tone-card" id="nav-tone" aria-labelledby="tone-title">
      ${areaImage("tone")}
      <p class="section-kicker">04 · TONE CALIBRATION</p>
      <h2 id="tone-title">語氣光譜</h2>
      <p class="muted">催進度時，怎麼既有禮貌又說清期限？比較三種寫法，看對方可能怎麼理解。</p>
      <details class="tone-sampler" id="tone-sampler"><summary>試試看，哪一句最適合催回覆？</summary>${toneHomePreviewHtml()}</details>
      <button class="btn primary" data-action="tone-open">比較 8 種情境的說法</button>
    </section>

    </div>
    <details class="card fold toolkit-fold" id="toolkit-fold">
      <summary><h2>聽力、行業字彙包與速查</h2><span class="fold-hint">練聽力、學行業用詞，或查文法和片語。</span></summary>
      <header class="learning-group home-extra"><h2>聽懂對話 <span lang="en">Listening</span></h2><p>聽不清楚的地方，回頭對照逐字稿。</p></header>
      <section class="card lesson-entry home-extra" id="nav-practice"><img src="images/listening-rail-400.webp" width="400" height="500" alt="" loading="lazy" decoding="async"><p class="section-kicker">LISTENING LESSONS</p><h2>聽力小課程</h2><p>聽美、英、加、澳四種口音，練習抓出關鍵字和數字。共 ${LESSONS.length} 課。</p><button class="btn primary" data-action="lessons">開始聽小課程</button></section>
      <header class="learning-group"><h2>字彙與文法 <span lang="en">Words &amp; Grammar</span></h2><p>想把句子說得更自然？從工作常用詞、句型和片語中挑一個主題看例句。</p></header>
      <section class="card industry-card" id="nav-industry" aria-labelledby="industry-title">
        ${areaImage("industry")}
        <p class="section-kicker">INDUSTRY PACKS · 行業字彙包</p>
        <h2 id="industry-title">行業字彙包</h2>
        <p class="muted">從貿易、財會、家飾與 AI 工作郵件學專業用詞，再用填空練習選對字。</p>
        <button class="btn primary" data-action="industry-open">開啟行業字彙包（${INDUSTRY_PACKS.length} 包）</button>
      </section>
      <details id="learn-start">
        <summary class="btn">依程度速學 <span>初級・中級・進階的單字、片語、文法</span></summary>
        ${entryLevelCard(esc, selectedEntryLevel())}
        ${selectedEntryLevel() === "advanced" ? "" : entryContentHtml(selectedEntryLevel(), entryTab, esc)}
        ${levelGuideHtml(levelGuideOpen())}
      </details>
      <section class="card ref-card" id="nav-reference" aria-labelledby="ref-title">
        <p class="section-kicker">REFERENCE · 速查</p>
        <h2 id="ref-title">文法與片語速查</h2>
        <p class="muted">寫信卡住了？查一下搭配詞，或用五題找出容易出錯的地方。<br>${GRAMMAR.length} 個文法主題、${COLLOCATIONS.length} 組搭配詞、${PARAPHRASES.length} 組同義改寫、${EMAIL_PHRASES.length} 句 Email 常用句。</p>
        <div class="row"><button type="button" class="btn" data-action="grammar-ref">文法速查</button><button type="button" class="btn" data-action="grammar-drill">練 5 題文法</button><button type="button" class="btn" data-action="phrases-ref">片語速查</button></div>
      </section>
    </details>
    ${activityOverview()}

    <details class="card fold more-details" id="toeic">
      <summary><h2>TOEIC 練習區</h2><span class="fold-hint">完整模考、成績與錯題複習</span></summary>
      ${bank ? practiceHtml(review, focus) : '<p id="practice-pending" role="status">正在準備練習資料…</p>'}
    </details>
    ${homeFooter()}
  `;
  // Keep the working cover (and any open recording) during the first full render.
  if (firstCover) app.querySelector(".cover-page").replaceWith(firstCover.node);
  else mountCover(app.querySelector(".cover-page"));
  const journal = app.querySelector(".voice-journal");
  if (journal) {
    for (const selector of [".life-progress", "[data-goal]", ".activity-overview"]) {
      const item = app.querySelector(selector);
      if (item) journal.append(item);
    }
  }
  app.querySelector("#return-slot")?.addEventListener("reading-ready", refreshReturnDay);
  updateReturnPlan();
  for (const id of expanded) {
    const group = document.getElementById(id);
    if (group?.tagName === "DETAILS") group.open = true;
  }
  document.getElementById('speech-rate').value = String(audio.getRate());
  mountDaybook(app,reviewBadge(dueQuestions.length));
  showPausedTest();
  applyLevelBadges(app);
  afterEntryRender();
  paintVocab();
  fillVoices();
  const later = (selector,fn,margin="500px") => {
    const target=app.querySelector(selector);
    if (!target || typeof IntersectionObserver==="undefined") {setTimeout(fn,0);return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)) {
        observer.disconnect();
        fn();
      }
    },{rootMargin:margin});
    observer.observe(target);
    homeObservers.push(observer);
  };
  const shelf=app.querySelector(".life-volumes");
  if(shelf)later(".life-volumes",()=>shelf.classList.add("show-scenes"),"0px");
  if(!bank) {
    // Restore unfinished sessions and review badges without waiting for a scroll.
    if(store.get(KEY_SESSION,null)||Object.keys(store.get(KEY_WRONG_QUEUE,{})||{}).length) setTimeout(preparePractice,0);
    else later("#toeic",preparePractice);
  }
  if (!offline.entries || offline.error) {
    const check = () => { if (document.getElementById("offline-card")) refreshOffline(); };
    later("#offline-card",check);
  }
}

function reviewQueue() {
  const queued = flatten(bank).filter(q => wrongQueue[q.id]);
  return { queueCount: queued.length, dueQuestions: queued.filter(q => wrongAnswerDue(wrongQueue[q.id])) };
}

function practiceHtml({ queueCount, dueQuestions }, focus) {
  const history = store.get(KEY_HISTORY, []);
  const weak = weakest(mergeSkillStats(history), 3, 2);
  const last = history[history.length - 1];
  const n = bank.groups.reduce((sum, g) => sum + g.questions.length, 0);
  const photoCount = bank.groups.filter((g) => g.section === "listening" && g.part === 1 && matchesAccent(g)).reduce((sum, g) => sum + g.questions.length, 0);
  const listeningQuestions = bank.groups.filter(g => g.section === "listening" && matchesAccent(g)).reduce((sum, g) => sum + g.questions.length, 0);
  const readingQuestions = bank.groups.filter(g => g.section === "reading").reduce((sum, g) => sum + g.questions.length, 0);
  planWeak = weak[0]?.skill ?? null;
  return `
    ${session ? resumeCard() : ''}
    ${todayStrip(dueQuestions.length, history)}
    <p class="toeic-groups-lead muted">下面分成五組，點標題展開；一次只看一組就好。</p>
    <details class="card fold toeic-group" id="nav-review"><summary><h2>成績與錯題</h2><span class="fold-hint">${last ? `最近 ${Math.round((last.correct / last.total) * 100)}% · ` : ""}錯題 ${queueCount} 題 · 弱項與作答紀錄</span></summary>

    ${EXAM_PREP_UI ? `<section class="card plan-card" id="plan-card" aria-labelledby="plan-title">${planCardInner()}</section>` : ""}

    ${last ? `<section class="card"><h2>最近成績</h2>
      <div class="grid">
        <div class="stat"><b>${Math.round((last.correct / last.total) * 100)}%</b>正確率${last.peeked ? " · 練習成績" : ""}</div>
        <div class="stat"><b>${last.correct}/${last.total}</b>答對題數</div>
        <div class="stat"><b>${formatDuration(last.secUsed)}</b>耗時</div>
      </div></section>` : ""}

    <section class="card">
      ${areaImage("review")}
      <h2>弱項追蹤與推薦</h2>
      ${weak.length ? weak.map((w) => `
        <div class="skillrow"><div><b>${esc(skillLabel(w.skill))}</b><div class="muted">${esc(SKILLS[w.skill]?.tip ?? "")}</div></div>
        <div>${Math.round(w.acc * 100)}%<br><button class="btn small" data-action="practice" data-skill="${esc(w.skill)}">練習</button></div></div>`).join("")
        : `<p class="muted">完成第一次診斷後，這裡會列出你最弱的題型與練習建議。</p>`}
    </section>

    <section class="card">
      <h2>錯題複習</h2>
      <p>今天到期 <b>${dueQuestions.length}</b> 題／全部 <b>${queueCount}</b> 題</p>
      <p class="muted">第一次答對後隔至少 1 天再複習，第二次答對才畢業。提前重做不增加次數；答錯重新開始。聽力複習可看逐字稿、口音及重播。</p>
      <button class="btn primary" data-action="review-wrong" ${dueQuestions.length ? "" : "disabled"}>${dueQuestions.length ? `複習今天 ${dueQuestions.length} 題` : "目前沒有到期錯題"}</button>
      <div class="row">${[1,2,3,4,5,6,7].map((part) => { const count = dueQuestions.filter((q) => q.part === part).length; return count ? `<button class="btn small" data-action="review-wrong" data-part="${part}">Part ${part} · ${count} 題</button>` : ''; }).join('')}</div>
      ${wrongReasonSummary()}
    </section>
    ${history.length ? `<section class="card"><h2>作答紀錄</h2><table><thead><tr><th>日期</th><th>類型</th><th>正確率</th><th>耗時</th><th></th></tr></thead><tbody>
      ${history.slice().reverse().slice(0, 15).map((h) => `<tr><td>${new Date(h.date).toLocaleString("zh-TW", { hour12: false })}</td><td>${h.mode === "diagnostic" ? "完整／混合" : h.mode === "review" ? "錯題複習" : h.mode === "reading" ? "閱讀專練" : h.mode === "listening" ? "聽力專練" : "弱項練習"}${sectionBadge(h.section)}${readingVariantBadge(h)}${h.peeked ? ' <span class="tag practice">練習成績</span>' : ''}</td><td>${Math.round((h.correct / h.total) * 100)}%</td><td>${formatDuration(h.secUsed)}</td><td><button class="btn small" data-action="view" data-id="${h.id}">檢視</button></td></tr>`).join("")}
      </tbody></table></section>` : ""}
    </details>
    <details class="card fold toeic-group" id="toeic-prep"><summary><h2>考前準備</h2><span class="fold-hint">考前 30 分鐘流程、7 個 Part 速查</span></summary>
    ${preExamCard()}
    </details>
    <details class="card fold toeic-group" id="nav-more"><summary><h2>分項快練</h2><span class="fold-hint">聽力濃縮、圖表聽力、Part 5–7 分開練、閱讀快練</span></summary>
    <section class="card"><h2>片語與文法快練</h2>
      <div class="vocab-actions"><button type="button" class="btn primary" data-action="speed-start">快速反應 10 題</button><button type="button" class="btn" data-action="speed-start" data-mode="response">只練 Part 2 應答</button><button type="button" class="btn" data-action="speed-start" data-mode="pos">只練 Part 5 詞性</button></div>
      <p class="muted">前面的 Part 練得快，時間才留得給 Part 7。快練混合搭配詞、同義改寫、Part 2 應答和 Part 5 詞性，每題限時 8–10 秒，練的是反應速度。</p>
    </section>
    <section class="card listening-full-card mini-practice" id="nav-listen-top" aria-labelledby="listen-top-title">
      <p class="section-kicker">LISTENING · 最新聽力練習</p>
      <h2 id="listen-top-title">聽力：濃縮 40 題、圖表題、快練</h2>
      <p class="mini-intro">先練聽力。每次重新抽題，優先避開最近練過的題組；正式模式每題只播一次。</p>
      <div class="mini-options">
        <article class="mini-option mini-core" style="grid-column: 1 / -1" aria-labelledby="mini-core-title">
          <p class="mini-label">LISTENING · CORE 40 <span>Part 1–4</span></p>
          <h3 id="mini-core-title">聽力濃縮 40 題（做兩次）</h3>
          <p class="mini-measure"><strong>40<span>題</span></strong><span>約 ${approxListeningMinutes("mini-core-1") ?? 18} 分鐘</span></p>
          <p class="mini-focus">照片 3 · 應答 10 · 對話 15 · 獨白 12，其中 4 組是圖表題</p>
          <p class="mini-detail">約為整份聽力的 40%，題型比例照真實聽力。每次重新抽題、避開最近做過的；建議先做 ①，隔一天再做 ②。每題只播一次，作答間隔與完整聽力模擬相同。</p>
          <div class="mini-last">${listeningFullLast(history, "mini-core-1")}</div>
          <button class="btn primary" data-action="start-form" data-form="mini-core-1">聽力濃縮 ① </button>
          <button class="btn primary" data-action="start-form" data-form="mini-core-2">聽力濃縮 ②</button>
        </article>
        <article class="mini-option mini-graphic" style="grid-column: 1 / -1" aria-labelledby="mini-graphic-title">
          <p class="mini-label">LISTENING · LOOK AT THE GRAPHIC <span>Part 3–4</span></p>
          <h3 id="mini-graphic-title">圖表聽力專練</h3>
          <p class="mini-measure"><strong>24<span>題</span></strong><span>約 ${approxListeningMinutes("mini-graphic-24") ?? 10} 分鐘</span></p>
          <p class="mini-focus">一邊看地圖、平面圖、表格或圖表，一邊聽對話與獨白</p>
          <p class="mini-detail">對話 4 組 · 獨白 4 組，每組一題要對照圖表。<br>答案常是圖上有、但話裡沒念出來的那個詞，先掃一眼圖上的標籤再聽。每題只播一次。</p>
          <div class="mini-last">${listeningFullLast(history, "mini-graphic-24")}</div>
          <button class="btn primary" data-action="start-form" data-form="mini-graphic-24">開始圖表聽力專練</button>
        </article>
        <article class="mini-option" style="grid-column: 1 / -1" aria-labelledby="mini-listen-title">
          <p class="mini-label">LISTENING <span>Part 1–4</span></p>
          <h3 id="mini-listen-title">快速聽力</h3>
          <p class="mini-measure"><strong>15<span>題</span></strong><span>約 ${approxListeningMinutes("mini-listen-15") ?? 6} 分鐘</span></p>
          <p class="mini-focus">練抓關鍵資訊與即時理解</p>
          <p class="mini-detail">照片 1 · 應答 5 · 對話 6 · 獨白 3<br>每題只播一次，包含圖表理解。</p>
          <div class="mini-last">${listeningFullLast(history, "mini-listen-15")}</div>
          <button class="btn primary" data-action="start-form" data-form="mini-listen-15">開始聽力快練</button>
        </article>
      </div>
    </section>
    <section class="card parts-card" id="nav-parts" aria-labelledby="parts-title">
      <div class="reading-full-head"><span class="reading-full-badge">5–24 MIN</span><p class="section-kicker">READING BY PART · 閱讀分 Part 專練</p></div>
      <h2 id="parts-title">Part 5、6、7 分開練</h2>
      <p>閱讀還沒完整做過也可以從這裡開始：一次只練一個 Part，每組都有短的和整段兩種長度。時間約照正式配速，題目每次重新抽，會避開最近出過的。</p>
      <div class="reading-full-sets">
        ${PART_SETS.map(([part, title, note, short, block]) => `<div class="reading-full-set"><div class="rf-info"><h3>${esc(title)}</h3><p class="muted">${esc(note)}</p>${listeningFullLast(history, short.id)}</div><div class="rf-actions"><button class="btn primary" data-action="start-form" data-form="${short.id}">${esc(short.label)}</button><button class="btn" data-action="start-form" data-form="${block.id}">${esc(block.label)}</button></div></div>`).join("")}
      </div>
      <div class="reading-full-sets">
        <div class="reading-full-set"><div class="rf-info"><h3>Part 5＋6 限時衝刺 · 46 題</h3><p class="muted">18 分鐘 · 建議配速（Part 5 約 10 分、Part 6 約 8 分）· 把前面練快，留時間給 Part 7</p>${listeningFullLast(history, "part56-46")}</div><div class="rf-actions"><button class="btn primary" data-action="start-form" data-form="part56-46">開始限時衝刺</button></div></div>
      </div>
      <details class="card-more"><summary>配速與題型說明</summary>
        <p class="muted">正式配速參考：Part 5 約 10 分鐘 30 題、Part 6 約 8 分鐘 16 題、Part 7 約 52 分鐘 54 題。這只是參考，不是必須達到的標準。</p>
        <p class="muted">Part 5 會涵蓋詞性、時態、介系詞或連接詞、字彙四類；Part 6 每組四題、含句子插入；Part 7 整段含多篇文件的題組。作答時有題型標籤和提醒（可在「題型提示」關閉）。題目皆為原創練習。</p>
      </details>
    </section>
    <section class="card listening-full-card mini-practice" id="nav-mini" aria-labelledby="mini-title">
      <p class="section-kicker">QUICK PRACTICE · 題型快練</p>
      <h2 id="mini-title">留一點時間，練一個重點。</h2>
      <p class="mini-intro">閱讀快練。每次重新抽題，優先避開最近練過的題組。聽力練習在頁面最上面。</p>
      <div class="mini-options">
        <article class="mini-option" style="grid-column: 1 / -1" aria-labelledby="mini-read-title">
          <p class="mini-label">READING <span>Part 5–7</span></p>
          <h3 id="mini-read-title">快速閱讀</h3>
          <p class="mini-measure"><strong>12<span>題</span></strong><span>9 分鐘</span></p>
          <p class="mini-focus">練句型判斷與文章定位</p>
          <p class="mini-detail">文法字彙 5 · 段落填空 4 · 閱讀 3<br>包含句子插入，維持限時閱讀節奏。</p>
          <div class="mini-last">${listeningFullLast(history, "mini-read-12")}</div>
          <button class="btn primary" data-action="start-form" data-form="mini-read-12">開始閱讀快練</button>
        </article>
      </div>
      <div class="reading-full-sets">
        <div class="reading-full-set"><div class="rf-info"><h3>貿易閱讀 · 8 篇 24 題</h3><p class="muted">約 20 分鐘 · 報價單、裝箱單、出貨通知、品質更新、倉庫備忘、退貨政策、樣品往返信、交期觀點</p>${listeningFullLast(history, "trade-reading-8")}</div><div class="rf-actions"><button class="btn primary" data-action="start-form" data-form="trade-reading-8">開始貿易閱讀</button></div></div>
        <div class="reading-full-set"><div class="rf-info"><h3>NOT 題專練 · 10 題</h3><p class="muted">約 12 分鐘 · Part 7 · 「哪一項不是……」要逐項核對，最花時間，先把做法練熟</p></div><div class="rf-actions"><button class="btn primary" data-action="start-not">開始 NOT 題練習</button></div></div>
      </div>
      <details class="card-more"><summary>題型與時間說明</summary>
        <p class="muted">聽力：照片 1 題、應答 5 題、對話 6 題、獨白 3 題，含圖表題，至少涵蓋三種應答類型。閱讀：Part 5 涵蓋詞性、時態、介系詞或連接詞、字彙四類，Part 6 含句子插入，Part 7 是單篇短題組。</p>
        <p class="muted">閱讀每題約 45 秒，12 題 9 分鐘；聽力依音檔長度，含作答停頓。想練更多可以連做幾組，也可以搭配上方每日排程。題目皆為原創練習。</p>
      </details>
    </section>
    </details>
    <details class="card fold toeic-group" id="toeic-mocks"><summary><h2>完整模考</h2><span class="fold-hint">快速整套 40／60 題、閱讀 100 題、聽力 100 題、四套 200 題</span></summary>
    <section class="card quick-card" ><p class="section-kicker">FULL SET</p><h2>快速整套</h2>
      <p>40 題或 60 題，正式模式；可選只考閱讀或聽力。<br>${quickExamTimeCopy()}</p>
      ${sectionChoiceControl("mock-section-quick")}
      <button class="btn primary" data-action="start-form" data-form="quick-40">開始 40 題快速整套</button>
      <button class="btn primary" data-action="start-form" data-form="quick-60">開始 60 題快速整套</button>
      <p class="muted" style="margin-top:14px"><b>終極濃縮練習</b>：聽力 Part 1–4＋閱讀 Part 5–7，每個 Part 3–5 題（含圖表題、多文件題），約 17 分鐘，兩套。</p>
      <button class="btn primary" data-action="start-form" data-form="mini-ult-1">濃縮練習 ①（27 題）</button>
      <button class="btn primary" data-action="start-form" data-form="mini-ult-2">濃縮練習 ②（27 題）</button>
      <details class="card-more"><summary>正式模式與音檔說明</summary>
      <p class="muted">聽力依音檔連續播放，每題只播一次，沒有聽力倒數；整套練習聽完才進入閱讀。</p>
      <p class="muted">聽力音檔輪流使用美式、英式、加拿大與澳洲口音。作答後才看得到該題口音。</p>
      <p class="muted">真實節奏：每題只播一次，依真實節奏停頓。Part 1、Part 2 每題後約停 5 秒；Part 3、Part 4 會唸出題目，每題後約停 12 秒，有圖表的題目約停 18 秒。</p>
      <p class="muted">依正式題型與時間近似縮小；對話和文章題組保留完整，因此各 Part 題數不是精確比例。每次從全部題庫隨機組題，依正式題型比例縮小；聽力四種口音平均，最近考過的題目會盡量避開。完成後可查看解析與練習估分。</p>
      <p class="muted">音檔是練習用的合成語音，存在這個網站裡，播放時不連到外部語音服務。不是真人錄音。</p>
      </details>
    </section>
    <section id="nav-mock">
    <section class="card reading-full-card" aria-labelledby="reading-full-title">
      <div class="reading-full-head"><span class="reading-full-badge">75 MIN</span><p class="section-kicker">READING MOCK · 閱讀完整模擬</p></div>
      <h2 id="reading-full-title">閱讀 100 題 · 75 分鐘（共三組）</h2>
      <p>Part 5 30 題 → Part 6 16 題 → Part 7 54 題，依正式順序作答，75 分鐘倒數，有配速提示。</p>
      <div class="reading-full-sets">
        ${[1, 2, 3].map((n) => `<div class="reading-full-set"><div class="rf-info"><h3>閱讀模擬 ${n}</h3>${readingFullLast(history, "read-full-" + n)}</div><div class="rf-actions"><button class="btn primary" data-action="start-form" data-form="read-full-${n}">開始閱讀模擬 ${n}（固定版）</button>${history.some((entry) => entry.formId === "read-full-" + n) ? `<button class="btn" data-action="start-reading-rotation" data-form="read-full-${n}">再練一次（微調版，約 3 成換題）</button>` : ""}</div></div>`).join("")}
      </div>
      <p class="muted">固定版每次題目相同，方便比較進步；微調版約換 3 成同類型題目。兩者皆為本站原創練習。</p>
      <details class="card-more"><summary>配速提示與題目說明</summary>
        <p class="muted">可跳題與回頭修改。作答時畫面上方有配速提示：Part 5 約 10 分、Part 6 約 8 分、Part 7 約 52 分，留約 5 分檢查。提示只是參考，不是必須達到的標準。</p>
        <p class="muted">題目包含推論、NOT、句子插入位置、同義字、簡訊意圖與跨文件整合題，難度由簡單到進階混合。模擬 2、3 的 Part 7 加重推論與跨文件題（要讀字裡行間、綜合條件推算），文章也比模擬 1 長，更接近真實的閱讀量。結果頁會顯示每個 Part 的用時與錯題的題型。題目皆為原創練習。</p>
      </details>
    </section>
    <section class="card listening-full-card" id="nav-listening-mock" aria-labelledby="listening-full-title">
      <div class="reading-full-head"><span class="reading-full-badge">約 ${listeningFullMinutes("listen-full-1")} MIN</span><p class="section-kicker">LISTENING MOCK · 聽力完整模擬</p></div>
      <h2 id="listening-full-title">聽力 100 題 · 約 ${listeningFullMinutes("listen-full-1")} 分鐘（共兩套）</h2>
      <p>Part 1 6 題 → Part 2 25 題 → Part 3 39 題 → Part 4 30 題，依正式順序，每題只播一次，播完就結束，沒有倒數。</p>
      <div class="reading-full-sets">
        ${[1, 2].map((n) => `<div class="reading-full-set"><div class="rf-info"><h3>聽力模擬 ${n}</h3>${listeningFullLast(history, "listen-full-" + n)}</div><div class="rf-actions"><button class="btn primary" data-action="start-form" data-form="listen-full-${n}">開始聽力模擬 ${n}</button></div></div>`).join("")}
      </div>
      <details class="card-more"><summary>精選說明與時間</summary>
        <p class="muted">兩套各 100 題，彼此沒有重複題組：四種口音（美、英、加、澳）平均分配，每套都有圖表題與推論題。長度是依音檔加上作答停頓計算（Part 1、2 每題約停 5 秒，Part 3、4 每題約停 8 秒，圖表題約停 12 秒），約 45 分鐘，實際會依音檔略有差距。</p>
        <p class="muted">聽力和閱讀各整套練 1–2 次，感受節奏就好，不必追求分數。音檔是練習用合成語音，題目皆為原創練習。</p>
      </details>
    </section>
    <section class="card">
      <h2>四套 200 題計時練習</h2>
      <p>每套可選整套練習、只練閱讀或只練聽力。聽力依音檔連續播放一次，沒有聽力倒數。${formExamTimeCopy()}A、B、C 題目維持原樣；D 保留原有 100 題閱讀，聽力則由 B、C 與其他題池重組。聽力可暫停，暫停時音檔停在這一題。整套練習進入閱讀後不能返回聽力。</p>
      ${sectionChoiceControl("mock-section-forms")}
      <div class="row">${['a', 'b', 'c', 'd'].map((id) => `<button class="btn primary" data-action="start-form" data-form="form-${id}">開始第 ${id.toUpperCase()} 套</button>`).join('')}</div>
      <p class="muted">真實節奏：每題只播一次，依真實節奏停頓。</p>
    </section>
    </section>
    </details>
    <details class="card fold toeic-group" id="toeic-more"><summary><h2>聽讀題庫與技巧</h2><span class="fold-hint">依口音、語速練聽力，純閱讀，答題技巧，題庫說明</span></summary>
    ${focusBar(focus)}
    <section class="practice-grid home-extra" aria-label="Listening 聽力與 Reading 閱讀練習">
      <article class="card practice-card listening-card">
        <div class="section-label">LISTENING</div>
        <h2>聽力練習</h2>
        <p class="practice-count">${listeningQuestions} 題</p>
        <p class="muted">集中練習聽力題組，逐組播放與作答。整套練習仍混合四種口音。</p>
        <label for="listen-rate">錄音語速</label>
        <select id="listen-rate" class="btn" data-action="listen-rate" aria-label="錄音語速">${[0.9, 1, 1.1].map((value) => `<option value="${value}" ${audio.getListenRate() === value ? "selected" : ""}>${value.toFixed(1)}×</option>`).join("")}</select>
        <label for="accent-filter">口音練習</label>
        <select id="accent-filter" class="btn" aria-label="聽力口音">${ACCENT_OPTIONS.map(([id, label]) => `<option value="${id}" ${accentFilter() === id ? "selected" : ""}>${label}</option>`).join("")}</select>
        <button class="btn primary" data-action="start-section" data-section="listening" ${listeningQuestions ? "" : "disabled"}>開始聽力練習</button>
        <button class="btn photo-entry" data-action="start-photo" ${session || !photoCount ? "disabled" : ""}>照片題試做（${photoCount} 題）</button>
      </article>
      <article class="card practice-card reading-card">
        <div class="section-label">READING</div>
        <h2>閱讀練習</h2>
        <p class="practice-count">${readingQuestions} 題</p>
        <p class="muted">直接進入純閱讀題，不會混入聽力。</p>
        <button class="btn primary" data-action="start-section" data-section="reading">開始閱讀練習</button>
      </article>
    </section>

    ${examPrepBlocks()}
    ${EXAM_PREP_UI ? examInfoFolds(photoCount) : ""}
    <section class="card">
      <h2>題庫說明與其他練習</h2>
      <p>題庫共 ${n} 題原創練習，題型與情境皆由本站自行編寫，僅供個人學習。 All questions are original and made for personal English practice. 題目附答案與解析；聽力文字稿預設收合，可自行展開，每段最多播放 ${MAX_PLAYS} 次。</p>
      <label for="test-set">今天練哪一套？</label>
      <select id="test-set" class="btn">${bank.meta.sets.map(s=>`<option value="${s.id}">${esc(s.label)} · ${s.durationMin} 分鐘</option>`).join('')}</select>
      <div class="row">
        ${session ? '<p class="muted">上次進度已保存在上方；選擇其他練習時，會先確認是否放棄舊進度。</p><button class="btn" data-action="start-diagnostic">開始所選新練習</button>' : `<button class="btn primary" data-action="start-diagnostic">開始完整／混合測驗</button>`}
      </div>
      <div id="unsupported-message">${audio.supported() ? '' : unsupportedNotice()}</div>
    </section>
    </details>
  `;
}

function homeFooter() {
  return `
    <section class="card offline-card${offlineIsDone() ? " is-done" : ""}" id="offline-card" aria-labelledby="offline-title">${offlineCardHtml()}</section>
    <details class="card fold" id="voicecard"><summary><h2>聽力音色</h2><span class="fold-hint">試聽裝置語音，調整播放速度。</span></summary><p class="muted">先試聽，再開始。音色依此裝置與瀏覽器提供，清單優先排列較自然的候選音色。</p><label for="speech-rate">語速</label> <select class="btn" id="speech-rate"><option value="0.85">0.85× · 精聽</option><option value="1">1× · 正常</option><option value="1.1">1.1× · 挑戰</option></select><div id="voices" class="muted">載入語音中…</div></details>
      <p class="home-collab"><b>Paul × AI</b> 一起學 · <button type="button" class="linkish" data-action="portfolio">關於這個作品 About</button></p>
    <p class="home-collab-note muted"><b>Paul × AI</b> 一起學習：Paul 決定方向與取捨，AI 一起腦力激盪、協助出題，並整理文法與題型，再由 Paul 實際練習、回饋、調整。</p>
  `;
}

function flashSetup() {
  audio.stop();
  const progress = store.get(KEY_FLASHCARDS, {});
  const options = store.get(KEY_FLASH_OPTIONS, { level: 'pick', category: 'all', limit: 20 });
  const learned = flashItems.filter(item => (progress[item.word]?.box ?? 0) >= 4).length;
  const goldLearned = flashItems.filter(item => item.level === 900 && (progress[item.word]?.box ?? 0) >= 4).length;
  const started = flashItems.filter(item => progress[item.word]).length;
  const due = selectCards(flashItems, progress, { ...options, limit: 0 }).length;
  app.innerHTML = `<section class="card flash-card"><p class="section-kicker">VOCABULARY PRACTICE</p><h1>單字閃卡</h1><p>先回想意思，再翻面核對。進度保存在這個瀏覽器。</p>
    <p>已學會 ${learned} · 學習中 ${started - learned} · 未開始 ${flashItems.length - started}<br>900 金色證書：${goldLearned} / ${flashItems.filter(item => item.level === 900).length} 已學會</p><progress aria-label="900 進階學習進度" value="${goldLearned}" max="${flashItems.filter(item => item.level === 900).length}"></progress><p>目前篩選有 ${due} 個到期複習詞。</p>
    <div class="flash-settings"><label>程度 <select id="flash-level" class="btn"><option value="pick">必背精選</option><option value="all">全部</option><option value="700">常考單字</option><option value="800">800 核心</option><option value="900">900 金色證書</option><option value="850">進階選讀</option></select></label>
    <label>主題 <select id="flash-category" class="btn"><option value="all">全部主題</option>${VOCABULARY.map(group => `<option value="${esc(group.category)}">${esc(group.category)}</option>`).join('')}</select></label>
    <label>每日新字 <input id="flash-limit" type="number" min="0" max="100" value="${Math.max(0, Math.min(100, Number(options.limit) || 0))}"></label></div>
    <div class="row"><button class="btn primary" data-action="flash-start">開始練習</button><button class="btn" data-action="home">回首頁</button></div></section>`;
  document.getElementById('flash-level').value = options.level;
  document.getElementById('flash-category').value = options.category;
  window.scrollTo(0, 0);
}

function zhScriptHtml(group) {
  const entry = ZH.groups[group.id];
  if (!entry || (!entry.script && !entry.graphic)) return "";
  const lines = [entry.graphic, entry.script].filter(Boolean).map((text) => `<div class="passage zh-doc">${esc(text).split("\n").join("<br>")}</div>`).join("");
  return `<div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p>${lines}</div>`;
}
function zhPassageHtml(group) {
  const docs = ZH.groups[group.id]?.docs;
  if (!docs) return "";
  return `<div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p>${docs.map((doc) => `<div class="passage zh-doc">${esc(doc).split("\n").join("<br>")}</div>`).join("")}</div>`;
}
function eveGroupHtml(group, questionIds) {
  const qs = group.questions.filter((q) => questionIds.includes(q.id));
  const transcript = group.section === "listening" && group.part >= 2 && group.script
    ? `<div class="eve-script"><b>文字稿</b>${group.script.map((line) => `<p>${line.speaker === "N" ? "" : esc(line.speaker) + "： "}${esc(line.text)}</p>`).join("")}</div>` : "";
  return `<article class="card eve-group"><p class="muted">${esc(group.title ?? "")}</p>${group.image ? `<img class="question-image" src="${esc(group.image)}" alt="題組附圖">` : ""}${graphicHtml(group.graphicView)}${readingPassageHtml(group)}${zhPassageHtml(group)}${transcript}${zhScriptHtml(group)}${qs.map((q) => `<div class="eve-q" data-q="${esc(q.id)}"><p class="eve-prompt"><b>${esc(q.prompt)}</b></p>${ZH.questions[q.id]?.p ? `<p class="zh-line" lang="zh-Hant">${esc(ZH.questions[q.id].p)}</p>` : ""}<div class="eve-options">${q.options.map((o, i) => `<button type="button" class="btn eve-opt" data-action="eve-pick" data-q="${esc(q.id)}" data-i="${i}">${LETTERS[i]}. ${esc(o)}${ZH.questions[q.id]?.o?.[i] ? `<span class="zh-opt" lang="zh-Hant">${esc(ZH.questions[q.id].o[i])}</span>` : ""}</button>`).join("")}</div><div class="eve-result" hidden></div></div>`).join("")}</article>`;
}
function eveGuideTips(part) {
  const parts = part === 3 ? [3, 4] : [part];
  return parts.map((p) => PART_GUIDE.find((item) => item.part === p)).filter(Boolean).map((item) => `<div class="eve-guide"><p><b>Part ${item.part} Tips</b>：${esc(item.glance)}</p><ul>${item.remember.map((text) => `<li>${esc(text)}</li>`).join("")}</ul></div>`).join("");
}
function renderEveStudy() {
  stopTimer(); audio.stop();
  const sections = pickEveStudy(bank);
  app.innerHTML = `<section class="card"><p class="section-kicker">THE DAY BEFORE · 輕鬆看一遍</p><h1>考前輕鬆看一遍（約 ${eveStudyMinutes(sections)} 分鐘）</h1><p class="muted">${esc(EVE_STUDY_NOTE)}</p><div class="row"><button class="btn" data-action="home">回首頁</button></div></section>
    <section class="card eve-tips"><h2>考試當天的 6 個 tips <span class="muted">· 約 3 分</span></h2><ol>${EVE_DAY_TIPS.map((tip) => `<li><b>${esc(tip.title)}</b>：${esc(tip.body)}</li>`).join("")}</ol></section>
    ${sections.map((section) => `<section class="eve-section"><h2>${esc(section.title)} <span class="muted">· 約 ${section.minutes} 分</span></h2><p class="notice">${esc(section.hint)}</p>${eveGuideTips(section.part)}${section.items.map((item) => eveGroupHtml(item.group, item.questionIds)).join("")}</section>`).join("")}
    <section class="card"><p>看完了，就把它合上。今晚早點睡，明天證件、鉛筆、出門時間再確認一次。</p><div class="row"><button class="btn primary" data-action="home">回首頁</button></div></section>`;
  window.scrollTo(0, 0);
}
function evePick(d) {
  const q = (bank && flatten(bank).find((item) => item.id === d.q)) ?? LESSONS.flatMap((lesson) => lesson.questions ?? []).find((item) => item.id === d.q);
  const box = document.querySelector(`.eve-q[data-q="${CSS.escape(d.q)}"]`);
  if (!q || !box || box.dataset.done) return;
  box.dataset.done = "1";
  const chosen = Number(d.i);
  box.querySelectorAll(".eve-opt").forEach((button, i) => {
    button.disabled = true;
    if (i === q.answer) button.classList.add("is-right");
    else if (i === chosen) button.classList.add("is-wrong");
  });
  const result = box.querySelector(".eve-result");
  box.dataset.outcome = chosen === q.answer ? "right" : "retry";
  result.hidden = false;
  result.setAttribute("role", "status");
  const group = box.closest("[data-daily-section], #listen-stage .lesson-card");
  if (group) {
    const footer = group.querySelector(".practice-end");
    if (footer) practiceRecap(group, ".eve-q", footer, "這段練習");
  }
  result.innerHTML = `<p><b>${chosen === q.answer ? "✓ 正確" : `你選了 ${LETTERS[chosen]} · 正解是 ${LETTERS[q.answer]}`}</b></p><div class="explain">${esc(q.explanation ?? "").replace(/\n/g, "<br>")}</div>`;
  result.scrollIntoView({ block: "nearest" });
}

function zhQuestionLine(q) {
  const entry = ZH.questions[q.id];
  return entry?.p ? `<p class="zh-line" lang="zh-Hant">${esc(entry.p)}</p>` : "";
}
function zhOption(q, i) {
  const text = ZH.questions[q.id]?.o?.[i];
  return text ? `<span class="zh-opt" lang="zh-Hant">${esc(text)}</span>` : "";
}
function lessonQuizHtml(lesson) {
  if (!lesson.questions?.length) return "";
  return `<details open><summary>試做 ${lesson.questions.length} 題（答完立刻看對錯）</summary>${lesson.questions.map((q) => `<div class="eve-q" data-q="${esc(q.id)}"><p class="eve-prompt"><b>${esc(q.prompt)}</b></p>${zhQuestionLine(q)}<div class="eve-options">${q.options.map((o, i) => `<button type="button" class="btn eve-opt" data-action="eve-pick" data-q="${esc(q.id)}" data-i="${i}">${LETTERS[i]}. ${esc(o)}${zhOption(q, i)}</button>`).join("")}</div><div class="eve-result" hidden></div></div>`).join("")}</details>`;
}
function readingSkimHtml() {
  const sections = pickReadingSkim(bank);
  const minutes = eveStudyMinutes(sections) - 3;
  return `<section class="card" id="reading-skim"><p class="section-kicker">READING · 快速過一遍</p><h2>Part 5、6、7 重點題型（約 ${minutes} 分鐘）</h2><p class="muted">挑最容易卡關的型態，選一個答案就立刻看到對錯與解析。不計分、不計時；累了就停。全部是題庫既有的題目。</p></section>${sections.map((section) => `<section class="eve-section"><h2>${esc(section.title)} <span class="muted">· 約 ${section.minutes} 分</span></h2><p class="notice">${esc(section.hint)}</p>${eveGuideTips(section.part)}${section.items.map((item) => eveGroupHtml(item.group, item.questionIds)).join("")}</section>`).join("")}`;
}
function ultLessonHtml(lesson) {
  const zhText = ZH.lessons?.[lesson.id]?.transcript;
  return `<article class="card eve-group"><p class="muted">${esc(lesson.title)} · ${esc(lesson.accent)}</p>${lesson.image ? `<img class="question-image" src="${esc(lesson.image)}" alt="Part 1 練習照片">` : ""}<audio controls preload="none" src="${esc(lesson.audio)}">此瀏覽器無法播放音檔。</audio><div class="eve-script"><b>文字稿 Transcript</b><p lang="en" style="white-space: pre-line">${esc(lesson.transcript)}</p></div>${zhText ? `<div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p><div class="passage zh-doc">${esc(zhText).split("\n").join("<br>")}</div></div>` : ""}${lessonQuizHtml(lesson)}</article>`;
}
function renderUltimate() {
  stopTimer(); audio.stop();
  const tips = ULT_DAY_TIPS.map((t) => `<li><b>${esc(t.en)}（${esc(t.zh)}）</b><br>${esc(t.tip)}<br><span class="zh-line" lang="zh-Hant">${esc(t.tipZh)}</span></li>`).join("");
  // Keep whole question groups together and keep their original resume indices.
  const blocks = ULT_PARTS.flatMap(part => part.minutes <= 5 ? [part] :
    part.items.map((item,i) => ({...part, items:[item], minutes:Math.ceil(part.minutes/part.items.length),
      title:part.title+" ("+(i+1)+"/"+part.items.length+")"})));
  const sections = blocks.map((part,index) => {
    const items = part.items.map((item) => {
      if (item.kind === "lesson") { const lesson = LESSONS.find((x) => x.id === item.id); return lesson ? ultLessonHtml(lesson) : ""; }
      const group = groupById(item.id);
      return group ? eveGroupHtml(group, group.questions.map((q) => q.id)) : "";
    }).join("");
    const tipList = part.tips.map(([en, zh]) => `<li>${esc(en)}<br><span class="zh-line" lang="zh-Hant">${esc(zh)}</span></li>`).join("");
    return `<section data-daily-section="${index}" class="eve-section" hidden><h2>${esc(part.title)} <span class="muted">· 約 ${part.minutes} 分</span></h2>${EXAM_PREP_UI ? `<p class="notice"><b>${esc(part.direction.en)}</b><br><span lang="zh-Hant">${esc(part.direction.zh)}</span></p><div class="eve-guide"><p><b>Tips</b></p><ul>${tipList}</ul></div>` : ""}${items}<div class="practice-end"><button class="btn primary" data-action="daily-continue">${index < blocks.length - 1 ? "練下一段 →" : "回到精選目錄 ↑"}</button></div></section>`;
  }).join("");
  app.innerHTML = `<section class="card"><header class="lesson-cover lc-daily"><p class="section-kicker">DAILY PICK · 約 ${ultimateMinutes()} 分鐘</p><h1>今日精選</h1></header><p class="practice-cue">挑一段聽或讀，先自己選答案，再看中文解析。不計分，隨時可以停。</p><div class="row"><button class="btn" data-action="home">回首頁</button></div></section>
    ${EXAM_PREP_UI ? `<section class="card eve-tips"><h2>考試當天的 6 個 tips <span class="muted">· 約 3 分</span></h2><ol>${tips}</ol></section>` : ""}
    <nav class="card listening-desk" aria-label="今日精選分段">
      <label for="daily-section">一次練一段 · 約 2–5 分鐘</label>
      <select id="daily-section">${blocks.map((part,i)=>`<option>${i+1}. ${esc(part.title)} · ${part.minutes} 分鐘</option>`).join("")}</select>
      <div class="listen-nav"><button class="btn" id="daily-prev">← 上一段</button><button class="btn" id="daily-next">下一段 →</button></div>
    </nav>
    ${sections}
    <section class="card"><p>今天就到這裡。That is enough for today.</p><div class="row"><button class="btn primary" data-action="home">回首頁</button></div></section>`;
  const menu=app.querySelector("#daily-section");
  menu.onchange=()=>showDailySection(menu.selectedIndex);
  app.querySelector("#daily-prev").onclick=()=>showDailySection(menu.selectedIndex-1);
  app.querySelector("#daily-next").onclick=()=>showDailySection(menu.selectedIndex+1);
  showDailySection(0);
  window.scrollTo(0, 0);
}
let currentPackId = null;
const galleryLessons = [
  { slug: "alishan-tea-table", title: "阿里山・雲海茶席", lesson: "train-platform-change", cue: "出發看山景前，練習聽懂車站廣播裡的月台變更。" },
  { slug: "bay-area-cable-car", title: "灣區・纜車與坡道", lesson: "traffic-report", cue: "從畫中的街道出發，聽聽路況廣播建議怎麼改道。" },
  { slug: "shanghai-slowly", title: "上海・慢板", lesson: "restaurant-special", cue: "看完咖啡廳的街景，聽一段餐廳語音，留意供餐時間和訂位方式。" }
];

function galleryLink(stop, lang) {
  return `<a class="btn" href="https://paulstradecraft.com/gallery/?lang=${lang}#${stop.slug}">看畫聽曲 · ${stop.title} ↗</a>`;
}

function renderGalleryLesson() {
  const route = /^#gallery\/([a-z-]+)\/(zh|en)$/.exec(location.hash);
  if (!route) return false;
  const stop = galleryLessons.find(item => item.slug === route[1]);
  const index = LESSONS.findIndex(lesson => lesson.id === stop?.lesson);
  if (!stop || index < 0) return false;
  app.innerHTML = `<header class="card"><p class="section-kicker">WELL SAID · 一日四景</p>
    <h1>${stop.title}</h1><p>${stop.cue}</p><p class="muted">英文聽力練習 · 合成語音</p>
    <div class="row">${galleryLink(stop, route[2])}<button class="btn" data-action="home">回首頁</button></div>
    </header>${listeningCard(LESSONS[index], index, true)}
    <button class="btn" data-action="lessons">全部聽力小課程</button>`;
  return true;
}

function listeningCard(lesson, index, fromGallery = false) {
  const stop = galleryLessons.find(item => item.lesson === lesson.id);
  return `<article class="card lesson-card"><p class="section-kicker">LESSON ${index + 1} · ${esc(lesson.accent)}</p><h2>${esc(lesson.title)}</h2>${lesson.image ? `<img class="question-image" src="${esc(lesson.image)}" alt="Part 1 練習照片">` : ""}<audio controls preload="none" src="${esc(lesson.audio)}" data-lesson-audio="${esc(lesson.id)}">此瀏覽器無法播放音檔。</audio><div class="row"><button class="btn primary lesson-play" data-action="lesson-play">▶　播放這一課</button><button class="btn small" data-action="lesson-retry" data-lesson="${esc(lesson.id)}" hidden>重新載入並播放</button><span class="muted lesson-status" role="status"></span></div><details><summary>查看中文概要</summary><p>${esc(lesson.summary)}</p></details><details><summary>查看英文逐字稿</summary><p lang="en" style="white-space: pre-line">${esc(lesson.transcript)}</p></details>${lesson.transcriptZh ? `<details><summary>查看中文逐字稿</summary><p lang="zh-Hant" style="white-space: pre-line">${esc(lesson.transcriptZh)}</p></details>` : ""}<details><summary>實用片語</summary><ul>${lesson.phrases.map(([phrase, meaning]) => `<li><b lang="en">${esc(phrase)}</b> · ${esc(meaning)}</li>`).join('')}</ul></details>${lessonQuizHtml(lesson)}${stop && !fromGallery ? galleryLink(stop, "zh") : ""}</article>`;
}

function renderLessons() {
  stopTimer(); audio.stop();
  const today = new Date();
  const pick = Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()) / 86400000) % LESSONS.length;
  app.innerHTML = `<section class="card listening-desk has-cover">
    <img class="listen-cover" src="images/listening-rail-400.webp" srcset="images/listening-rail-400.webp 400w, images/listening-rail.webp 800w" sizes="(max-width: 760px) 126px, 200px" width="800" height="1000" decoding="async" alt="列車窗邊的耳機和手機，螢幕上有聲音波形與鐵橋水彩畫。">
    <p class="section-kicker">LISTENING　/　聽力小課程</p>
    <h1>先聽一遍，再核對逐字稿</h1>
    <label for="listen-choice">選一課 · 共 ${LESSONS.length} 課，使用合成語音</label>
    <select id="listen-choice">${LESSONS.map((l,i)=>`<option value="${i}">${i===pick?"今日推薦 · ":""}${i+1}. ${esc(l.title)}（${esc(l.accent)}）</option>`).join("")}</select>
    <div class="listen-nav"><button class="btn" id="listen-prev">← 上一課</button>
      <button class="btn" id="listen-today">今日推薦</button><button class="btn" id="listen-next">下一課 →</button></div>
    <label><input type="checkbox" id="lesson-auto" checked> 播完自動接著播下一課</label>
    </section><div id="listen-stage" aria-live="polite"></div>
    <div class="row"><button class="btn" data-action="home">回首頁</button>
      <button class="btn" data-action="skim-jump">閱讀速練 · Part 5–7</button></div>`;
  const list = app.querySelector("#listen-choice");
  const stage = app.querySelector("#listen-stage");
  const prev = app.querySelector("#listen-prev");
  const next = app.querySelector("#listen-next");
  const auto = app.querySelector("#lesson-auto");
  const visited = new Map();
  function show(index, autoplay = false) {
    if (!stage.isConnected || !LESSONS[index]) return;
    stage.querySelector("audio")?.pause();
    list.selectedIndex = index;
    prev.disabled = index === 0;
    next.disabled = index === LESSONS.length - 1;
    if (visited.has(index)) stage.replaceChildren(visited.get(index));
    else {
      stage.innerHTML = listeningCard(LESSONS[index], index);
      visited.set(index, stage.firstElementChild);
    }
    const player = stage.querySelector("audio");
    const card = stage.firstElementChild;
    if (!card.querySelector(".practice-end")) {
      const footer = document.createElement("div");
      footer.className = "practice-end";
      footer.innerHTML = `<button class="btn primary">${next.disabled ? "回選課清單 ↑" : "練下一課 →"}</button>`;
      footer.querySelector("button").onclick = () => {
        if (next.disabled) { focusItem(list); return; }
        show(index + 1);
        focusItem(stage.firstElementChild);
      };
      card.append(footer);
    }
    // A card put back on the page missed its own pause event while it was away.
    labelLessonPlay(player);
    player.onended = () => {
      if (!player.isConnected) return;
      if (auto.checked && !next.disabled) show(index + 1, true);
      else card.querySelector(".lesson-status").textContent = "這段聽完了。試著說出一句重點，再展開逐字稿核對。";
    };
    if (autoplay) player.play().catch(() => {
      player.closest(".lesson-card").querySelector(".lesson-status").textContent = "請按播放鍵，繼續聽下一課。";
    });
  }
  list.onchange = () => show(list.selectedIndex);
  prev.onclick = () => show(list.selectedIndex - 1);
  next.onclick = () => show(list.selectedIndex + 1);
  app.querySelector("#listen-today").onclick = () => show(pick);
  show(pick);
  window.scrollTo(0, 0);
}

function showDailySection(index) {
  const sections = [...app.querySelectorAll("[data-daily-section]")];
  if (!sections[index]) return;
  sections.forEach((el,i)=>{
    el.hidden = i!==index;
    if (el.hidden) el.querySelectorAll("audio").forEach(player=>player.pause());
  });
  app.querySelector("#daily-section").selectedIndex = index;
  app.querySelector("#daily-prev").disabled = index === 0;
  app.querySelector("#daily-next").disabled = index === sections.length-1;
}
function focusDailyQuestion(index) {
  const question = app.querySelectorAll(".eve-q")[index];
  if (!question) return;
  showDailySection(Number(question.closest("[data-daily-section]").dataset.dailySection));
  focusItem(question);
}

function flashRender() {
  audio.stop();
  const item = flashQueue[0];
  if (!item) { app.innerHTML = `<section class="card"><h1>這組練習完成</h1><p>今天選取的單字都練習過了。</p><button class="btn primary" data-action="flash-setup">返回單字閃卡</button><button class="btn" data-action="home">回首頁</button></section>`; return; }
  app.innerHTML = `<section class="card flash-card ${item.level === 900 ? 'flash-gold' : ''}"><p class="section-kicker">${esc(item.category)} · 剩餘 ${flashQueue.length} 個</p><span class="tag">${vocabLevelLabel(item.level)}</span><h1>${vocabName(item)}</h1>${item.pos ? `<p>${esc(item.pos)}</p>` : ''}
    <button class="btn small" data-action="flash-speak" ${audio.supported() ? '' : 'disabled'}>播放發音</button><span class="muted" id="flash-audio-status" role="status">${audio.supported() ? '' : '此瀏覽器沒有語音，仍可繼續練習。'}</span>
    ${flashRevealed ? `<div class="flash-answer"><p><b>${esc(item.meaning)}</b></p><p>${esc(item.example)}</p></div><p>你記得這個字嗎？</p><div class="row"><button class="btn" data-action="flash-rate" data-rating="again">不會</button><button class="btn" data-action="flash-rate" data-rating="hard">有點模糊</button><button class="btn primary" data-action="flash-rate" data-rating="good">會</button></div>` : '<p>先想想意思，再翻面。</p><button class="btn primary" data-action="flash-flip">翻面看答案</button>'}
    <p id="flash-save-status" role="status"></p><p><button class="btn small" data-action="flash-setup">結束練習</button></p></section>`;
  window.scrollTo(0, 0);
}

let voiceLoad = 0;
function resumeCard() {
  const qs = sessionQuestions();
  const answered = qs.filter((q) => session.answers[q.id] !== undefined).length;
  const group = groupById(session.groupIds[session.cur]);
  const title = bank.meta.sets.find((set) => set.id === session.formId)?.label ?? (session.mode === 'reading' ? '閱讀練習' : session.mode === 'listening' ? '聽力練習' : '上次練習');
  const officialListening = session.official && session.phase === "listening";
  const place = officialListening
    ? `${listenProgressLabel(session.officialProgress)} · 真實節奏：每題只播一次，依真實節奏停頓`
    : `${group?.section === 'listening' ? '聽力' : '閱讀'} · Part ${group?.part ?? ''} · 第 ${session.cur + 1} 組<br>剩餘 ${formatDuration(Math.ceil(remainingMs(session) / 1000))}${Number.isFinite(session.pausedRemainingMs) ? '（已暫停）' : ''}`;
  return `<section class="card" aria-label="上次未完成的測驗"><h2>接續上次測驗</h2><p><b>${esc(title)}</b> ${readingVariantBadge(session)} · 已答 ${answered}/${qs.length} 題</p>
    <p>${place}</p>
    <p class="muted">最後儲存：${new Date(session.savedAt ?? session.startedAt).toLocaleString('zh-TW', { hour12: false })}。同一瀏覽器開啟此網址即可接續；清除網站資料會移除進度。</p>
    <div class="row"><button class="btn primary" data-action="resume">繼續上次測驗</button><button class="btn" data-action="discard">放棄這次進度</button></div></section>`;
}
async function fillVoices() {
  const request = ++voiceLoad;
  const box = document.getElementById("voices");
  if (!box) return;
  const voices = await audio.getVoices();
  if (request !== voiceLoad || document.getElementById("voices") !== box) return;
  const roles = [["M", "男聲"], ["W", "女聲"], ["N", "旁白（Part 2 選項）"]];
  const voiceNote = '<p class="muted">聽力題已使用四種口音的固定音檔。下方音色只在音檔載入失敗時，以及這裡的試聽使用。語速仍適用所有題目。</p>' + (voices.length < 2 ? '<p class="muted">此裝置可選英文音色少於兩種，語音合成備援會嘗試用音高區分角色。</p>' : '');
  box.innerHTML = voiceNote + roles.map(([r, label]) => `<div class="row" style="margin:6px 0"><label style="min-width:9em">${label}</label>
    <select data-voice="${r}" style="flex:1;min-width:0;font:inherit;padding:6px"><option value="">自動（推薦）</option>${voices.map((v) => `<option value="${esc(v.name)}" ${audio.getPref(r) === v.name ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")}</select>
    <button class="btn small" data-action="sample" data-role="${r}">試聽</button></div><p class="muted">目前：${esc(audio.roleVoiceInfo(r).name)}${audio.roleVoiceInfo(r).maleFallback ? '。未辨識到男聲，已調低音高；請試聽，或從清單指定更合適的音色。' : ''}</p>`).join("") + '<div class="row"><button class="btn small" data-action="retry-voices">重新載入音色</button><button class="btn small" data-action="reset-role-voices">恢復自動配音</button><span id="voice-status" role="status" aria-live="polite"></span></div>';
}

async function sampleVoice(role, button) {
  const status = document.getElementById('voice-status');
  if (status) status.textContent = '試聽中…';
  button.disabled = true;
  const ok = await audio.sample(role);
  if (button.isConnected) button.disabled = false;
  if (status?.isConnected) status.textContent = ok ? '試聽完成' : audio.errorMessage();
}

if (audio.supported()) speechSynthesis.addEventListener?.('voiceschanged', () => {
  if (document.getElementById('voices')) fillVoices();
});

/* ---------- Session ---------- */
function startSession(mode, groupIds, minutes, questionIds = null, formId = null, timing = {}, extra = null) {
  if (session && !confirm("目前有未完成的測驗。開始新測驗會放棄原進度，確定繼續？")) return false;
  if (!allowSession(groupIds)) return false;
  const now = Date.now();
  session = {
    bankVersion: bank.meta.version, choiceRevision: CHOICE_REVISION, mode, groupIds, questionIds, answers: {}, flags: {}, plays: {},
    cur: 0, startedAt: now, endsAt: now + minutes * 60000, minutes
  };
  if (formId) startTimedForm(session, formId, now, timing);
  if (extra) Object.assign(session, extra);
  if (session.section === "reading") {
    const reading = timing.reading ?? session.readingMinutes ?? 75;
    session.phase = "reading";
    session.phaseMinutes = reading;
    session.readingMinutes = reading;
    session.completedSeconds = 0;
    session.endsAt = now + reading * 60000;
  }
  saveSession();
  renderTest();
  return true;
}

let audioManifest = null;
async function loadAudioManifest() {
  if (audioManifest) return audioManifest;
  const res = await fetch("audio/manifest.json");
  if (!res.ok) throw new Error("manifest");
  audioManifest = await res.json();
  return audioManifest;
}

function officialExtra(listeningMinutes) {
  return {
    official: true,
    officialCursor: { index: 0, offset: 0 },
    officialProgress: null,
    officialStartedAt: Date.now(),
    officialPausedMs: 0,
    phaseMinutes: listeningMinutes
  };
}
function markOfficialHold() {
  if (session?.official && session.phase === "listening" && !session.officialHoldStartedAt) session.officialHoldStartedAt = Date.now();
}
function clearOfficialHold() {
  if (!session?.officialHoldStartedAt) return;
  session.officialPausedMs = (session.officialPausedMs ?? 0) + (Date.now() - session.officialHoldStartedAt);
  delete session.officialHoldStartedAt;
}

async function startQuickForm(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  const recent = store.get(KEY_QUICK_RECENT, []);
  let manifest = { groups: {} };
  try { manifest = await loadAudioManifest(); } catch { manifest = { groups: {} }; }
  const accents = Object.fromEntries(Object.entries(manifest.groups ?? {}).map(([id, entry]) => [id, entry.accent]));
  const section = mockSectionChoice();
  const draw = assembleQuickForm(bank, formId, { avoid: avoidedGroupIds(recent), accents, section });
  const readingMinutes = set.timing?.reading ?? 75;
  const listeningMinutes = section === "reading" ? 0 : officialListeningMinutes(draw.groupIds, manifest);
  const started = section === "reading"
    ? startSession("diagnostic", draw.groupIds, readingMinutes, null, set.id, { reading: readingMinutes }, { official: true, section: "reading" })
    : startSession("diagnostic", draw.groupIds, listeningMinutes + (section === "listening" ? 0 : readingMinutes), null, set.id, { listening: listeningMinutes, reading: section === "listening" ? 0 : readingMinutes }, { ...officialExtra(listeningMinutes), section });
  if (started) store.set(KEY_QUICK_RECENT, rememberQuickDraw(recent, draw.groupIds, formId));
}

function officialListeningMinutes(groupIds, manifest) {
  const groups = groupIds.map((id) => groupById(id)).filter(Boolean);
  return sequenceSeconds(buildOfficialSequence(groups, manifest)) / 60;
}

function startReadingFull(formId, rotate = false) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  const originalIds = originalReadingGroups(bank, formId).map((group) => group.id);
  const minutes = set.timing?.reading ?? 75;
  const extra = { official: true, section: "reading", partSecs: { 5: 0, 6: 0, 7: 0 }, readingVariant: "original" };
  if (!rotate || !store.get(KEY_HISTORY, []).some((entry) => entry.formId === formId)) {
    startSession("diagnostic", originalIds, minutes, null, set.id, { reading: minutes }, extra);
    return;
  }
  const recent = store.get(KEY_READING_ROTATION_RECENT, []);
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const draw = assembleReadingRotation(bank, formId, seed, recent);
  if (draw.fallback) extra.readingRotationFallback = true;
  else Object.assign(extra, { readingVariant: "rotation", rotationSeed: seed });
  const started = startSession("diagnostic", draw.groupIds, minutes, null, set.id, { reading: minutes }, extra);
  if (started && !draw.fallback) store.set(KEY_READING_ROTATION_RECENT, rememberQuickDraw(recent, draw.groupIds, formId));
}

function startNotPractice() {
  const recent = store.get(KEY_NOT_RECENT, []);
  const pick = pickNotQuestions(bank, { count: 10, isActive: isActiveGroup, recent: Array.isArray(recent) ? recent : [] });
  if (!pick.questionIds.length) return;
  const started = startSession("practice", orderedGroupIds(pick.groupIds), Math.max(5, Math.ceil(pick.questionIds.length * 1.2)), pick.questionIds);
  if (started) store.set(KEY_NOT_RECENT, [...(Array.isArray(recent) ? recent : []), ...pick.questionIds].slice(-40));
}

function startPartSet(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  const recent = store.get(KEY_QUICK_RECENT, []);
  const draw = assembleQuickForm(bank, formId, { avoid: avoidedGroupIds(recent), section: "reading" });
  const minutes = set.timing?.reading ?? draw.minutes;
  const started = startSession("diagnostic", draw.groupIds, minutes, null, set.id, { reading: minutes }, { section: "reading" });
  if (started) store.set(KEY_QUICK_RECENT, rememberQuickDraw(recent, draw.groupIds, formId));
}

async function startMiniForm(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  const listening = formId === "mini-listen-15" || formId === "mini-graphic-24" || formId === "mini-core-1" || formId === "mini-core-2";
  const recent = store.get(KEY_QUICK_RECENT, []);
  let manifest = { groups: {} };
  try { manifest = await loadAudioManifest(); } catch { manifest = { groups: {} }; }
  const accents = Object.fromEntries(Object.entries(manifest.groups ?? {}).map(([id, entry]) => [id, entry.accent]));
  const draw = assembleQuickForm(bank, formId, { avoid: avoidedGroupIds(recent), accents, section: listening ? "listening" : "reading" });
  let started;
  if (listening) {
    const minutes = officialListeningMinutes(draw.groupIds, manifest);
    started = startSession("diagnostic", draw.groupIds, minutes, null, set.id, { listening: minutes, reading: 0 }, { ...officialExtra(minutes), section: "listening" });
  } else {
    const minutes = set.timing?.reading ?? 9;
    started = startSession("diagnostic", draw.groupIds, minutes, null, set.id, { reading: minutes }, { official: true, section: "reading" });
  }
  if (started) store.set(KEY_QUICK_RECENT, rememberQuickDraw(recent, draw.groupIds, formId));
}

async function startListeningFull(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  let manifest = { groups: {} };
  try { manifest = await loadAudioManifest(); } catch { manifest = { groups: {} }; }
  const ids = idsForSection(set.groupIds, "listening");
  const listeningMinutes = officialListeningMinutes(ids, manifest);
  startSession("diagnostic", ids, listeningMinutes, null, set.id, { listening: listeningMinutes, reading: 0 }, { ...officialExtra(listeningMinutes), section: "listening" });
}

async function startOfficialSet(formId) {
  const set = bank.meta.sets.find((item) => item.id === formId);
  if (!set) return;
  let manifest = { groups: {} };
  try { manifest = await loadAudioManifest(); } catch { manifest = { groups: {} }; }
  const section = mockSectionChoice();
  const ids = idsForSection(set.groupIds, section);
  const readingMinutes = set.timing?.reading ?? 75;
  const listeningMinutes = section === "reading" ? 0 : officialListeningMinutes(ids, manifest);
  if (section === "reading") startSession("diagnostic", ids, readingMinutes, null, set.id, { reading: readingMinutes }, { official: true, section: "reading" });
  else startSession("diagnostic", ids, listeningMinutes + (section === "listening" ? 0 : readingMinutes), null, set.id, { listening: listeningMinutes, reading: section === "listening" ? 0 : readingMinutes }, { ...officialExtra(listeningMinutes), section });
}

function idsForSection(ids, section) {
  const ordered = orderedGroupIds(ids).sort((a, b) => groupById(a).part - groupById(b).part);
  if (section === "reading") return ordered.filter((id) => groupById(id).section === "reading");
  if (section === "listening") return ordered.filter((id) => groupById(id).section === "listening");
  return ordered;
}

function orderedGroupIds(ids) {
  return bank.groups.filter((g) => ids.includes(g.id)).map((g) => g.id);
}

function startTimer() {
  stopTimer();
  if (session?.official && session.phase === "listening") return;
  const tick = () => {
    if (session?.partSecs && !Number.isFinite(session.pausedRemainingMs)) {
      const part = groupById(session.groupIds[session.cur])?.part;
      if (part in session.partSecs) session.partSecs[part] += 1;
    }
    const left = Math.ceil(remainingMs(session) / 1000);
    updatePaceHint(left);
    const el = document.getElementById("timer");
    if (el) {
      el.textContent = formatDuration(left);
      el.classList.toggle("low", left <= 300);
    }
    if (left <= 0) {
      if (session?.official && session.phase === "listening") return;
      stopTimer();
      if (session.phase === 'listening') {
        startReading(session, Date.now(), true);
        session.cur = session.groupIds.findIndex((id) => groupById(id).section === 'reading');
        saveSession();
        renderTest();
      } else submit(true);
    }
  };
  tick();
  if (session && !Number.isFinite(session.pausedRemainingMs) && !timerId) timerId = setInterval(tick, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

function updatePaceHint(leftSeconds) {
  if (!session?.partSecs) return;
  const el = document.getElementById("pace-hint");
  if (!el) return;
  const part = groupById(session.groupIds[session.cur])?.part;
  const hint = paceHint(part, leftSeconds, session.partSecs);
  el.textContent = hint.text;
  el.classList.toggle("behind", hint.behind);
}

function paceHintBlock(g) {
  if (!EXAM_PREP_UI) return "";
  if (!session?.partSecs || !isReadingFullForm(session.formId)) return "";
  const hint = paceHint(g.part, Math.ceil(remainingMs(session) / 1000), session.partSecs);
  return `<section class="pace-card"><p class="pace-summary">${esc(paceSummary())}</p></section>`;
}

// The live hint sits inside the sticky top bar so it stays visible while scrolling a long passage.
function paceLine(g) {
  if (!EXAM_PREP_UI) return "";
  if (!session?.partSecs || !isReadingFullForm(session.formId)) return "";
  const hint = paceHint(g.part, Math.ceil(remainingMs(session) / 1000), session.partSecs);
  return `<p id="pace-hint" class="pace-hint pace-inline${hint.behind ? " behind" : ""}" aria-live="polite">${esc(hint.text)}</p>`;
}

/* ---------- Test view ---------- */
function showTips() {
  return tipsEnabled(store.get(KEY_TIPS, true));
}

function isPartIntro(group) {
  if (!session) return false;
  return session.groupIds.find((id) => {
    const other = groupById(id);
    return other && other.part === group.part && other.section === group.section;
  }) === group.id;
}

function partTipBlock(group) {
  if (!EXAM_PREP_UI || !isPartIntro(group)) return "";
  const tip = tipForPart(group.part);
  if (!tip) return "";
  if (!showTips()) return `<p class="part-tip"><button type="button" class="linkish" data-action="show-tips">顯示考前技巧</button></p>`;
  return `<p class="part-tip"><b>考前技巧</b> ${esc(tip.short)} <button type="button" class="linkish" data-action="hide-tips">隱藏技巧</button></p>`;
}

function renderTips() {
  app.innerHTML = `<section class="card tips-page"><header class="lesson-cover lc-review"><p class="section-kicker">BEFORE THE TEST</p><h1>考前技巧</h1></header><p class="muted">先挑一種常錯的題型，選一個做法帶進下一次練習。這些建議不會改變測驗時間，也不保證分數。</p>
    ${TIP_SECTIONS.map((section) => `<article><h2>${guideText(section.title)}</h2><p>${esc(section.short)}</p>
      ${section.tips.map((tip) => `<h3>${guideText(tip.title)}</h3><p>${esc(tip.body)}</p><p class="muted">為什麼：${guideText(tip.why)}</p>`).join("")}
      <p class="tips-sources">${section.personal ? "個人整理，僅供練習參考。" : `參考：${section.sources.map((source) => `<a href="${esc(source.href)}" target="_blank" rel="noopener">${guideText(source.name)}</a>`).join(" · ")}`}</p>
    </article>`).join("")}
    <button type="button" class="btn" data-action="home">回首頁</button></section>`;
}

function passageTextHtml(text) {
  return text.split(/\n{2,}/).map((block) => {
    const rows = block.split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
    const width = rows[0].length;
    if (rows.length < 2 || width < 2 || !rows.every((row) => row.length === width)) return esc(block);
    const body = rows.slice(1).filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
    return `<div class="passage-table" tabindex="0" role="region" aria-label="文件表格"><table><thead><tr>${rows[0].map((cell) => `<th scope="col">${esc(cell)}</th>`).join("")}</tr></thead><tbody>${body.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }).join("\n\n");
}

function readingPassageHtml(group) {
  if (!group.passage) return "";
  const docs = group.passage.docs;
  const docId = (index) => `doc-${esc(group.id)}-${index}`;
  const links = group.id.startsWith("p7f-") && docs.length > 1
    ? `<nav class="passage-links" aria-label="跳至文件">${docs.map((doc, index) => `<a class="btn small" href="#${docId(index)}">${index + 1}. ${esc(doc.label)}</a>`).join("")}</nav>` : "";
  return links + docs.map((doc, index) => `<div class="doclabel" id="${docId(index)}">${esc(doc.label)}</div><div class="passage">${passageTextHtml(doc.text)}</div>`).join("");
}

function renderTest() {
  if (!officialRunning) audio.stop();
  const officialListening = session.official && session.phase === "listening";
  if (officialListening && !session.officialProgress) {
    session.officialProgress = progressForStep(session.groupIds.map(groupById).filter(Boolean), { groupId: session.groupIds[session.cur] });
  }
  if (!officialListening && session.phase && !Number.isFinite(session.pausedRemainingMs) && remainingMs(session) <= 0) {
    if (session.phase === 'listening') { startReading(session, Date.now(), true); saveSession(); }
    if (remainingMs(session) <= 0) { submit(true); return; }
  }
  const allowed = session.groupIds.map((id, i) => ({ id, i })).filter(({ id }) => !session.phase || groupById(id).section === session.phase);
  if (!allowed.some(({ i }) => i === session.cur)) session.cur = allowed[0].i;
  if (Number.isFinite(session.pausedRemainingMs)) {
    stopTimer();
    const pausedNote = officialListening
      ? `${listenProgressLabel(session.officialProgress)}。音檔停在這一題，繼續後從剛才的位置接著播。真實節奏：每題只播一次，依真實節奏停頓`
      : `剩餘時間 <b>${formatDuration(Math.ceil(remainingMs(session) / 1000))}</b>。作答與倒數已暫停，進度已存在這個瀏覽器。`;
    const mistakes = answeredWrong(sessionQuestions(), session.answers);
    app.innerHTML = `<section class="card"><h1>${officialListening ? "聽力已暫停" : "測驗已暫停"}</h1><p>${pausedNote}</p>
      <div class="row"><button class="btn primary" data-action="resume-timer">繼續測驗</button><button class="btn" data-action="open-peek" ${mistakes.length ? "" : "disabled"}>看目前錯題（${mistakes.length}）</button><button class="btn" data-action="home">暫停並回首頁</button></div>
      <div class="peek-confirm notice" id="peek-confirm" hidden><p>看錯題後，這次會改記為練習成績，不計入五力估分與最佳成績。</p><div class="row"><button class="btn primary" data-action="confirm-peek">確定看錯題</button><button class="btn" data-action="cancel-peek">取消</button></div></div>
      </section>${session.peeked ? `<section class="card"><p><span class="tag practice">練習成績</span> 已看過錯題，這次不計入五力估分與最佳成績。已作答的題目不能再改。</p></section>` : progressCard(sessionQuestions(), session.answers)}`;
    return;
  }
  const qs = sessionQuestions();
  const g = groupById(session.groupIds[session.cur]);
  const answeredCount = qs.filter((q) => session.answers[q.id] !== undefined).length;
  const isLast = session.cur === allowed.at(-1).i;
  const spoken = !!g.spokenOptions;
  const clock = officialListening
    ? `<b id="listen-progress">${listenProgressLabel(session.officialProgress)}</b>`
    : `${session.phase ? `<b>${session.phase === 'listening' ? '聽力' : '閱讀'} ${minutesLabel(session.phaseMinutes)}</b>` : ''}<span class="timer" id="timer">--:--</span>`;

  applyTypeMode();
  app.innerHTML = `
    <div class="topbar">
      <div><span class="tag">${session.mode === "review" ? "錯題複習" : g.section === "listening" ? "Listening" : "Reading"}</span><span class="tag">Part ${g.part}</span><span class="muted">${esc(g.title ?? "")}</span>${readingVariantBadge(session)}${session.official ? `<span class="tag">真實節奏：每題只播一次，依真實節奏停頓</span>` : ""}</div>
      <div class="row">${clock}<span class="muted" id="count">${answeredCount}/${qs.length} 已答</span><button class="btn small" data-action="pause-timer">暫停／看估分</button><button class="btn small" data-action="leave-test">回首頁</button><button class="btn small primary" data-action="submit">提前交卷</button></div>
      ${paceLine(g)}
    </div>

    ${session.readingRotationFallback ? '<p class="notice" role="status">目前無法抽到符合規格的微調版，本次改用固定版題目。</p>' : ""}
    ${paceHintBlock(g)}
    ${partTipBlock(g)}
    ${typeModeControlHtml()}
    <section class="card">
      ${g.image ? `<img class="question-image" src="${esc(g.image)}" alt="${g.part === 1 ? "照片題圖片" : "聽力題組附圖"}；若圖片載入失敗，請連網重新開啟。">` : ""}
      ${graphicHtml(g.graphicView)}
      ${g.script ? audioBlock(g) : ""}
      ${readingPassageHtml(g)}
      ${g.questions.filter((q) => !session.questionIds || session.questionIds.includes(q.id)).map((q) => questionBlock(q, qs, spoken)).join("")}
      ${g.script ? `${session.mode === 'review' ? accentTag(g) : ''}${transcriptBlock(g, session.mode !== 'review')}` : ''}
    </section>
    ${paperPreviewBlock()}

    <div class="row nav-bar">
      <button class="btn" data-action="prev" ${session.cur === allowed[0].i ? "disabled" : ""}>← 上一組</button>
      <span class="muted">${session.cur + 1} / ${session.groupIds.length}</span>
      <button class="btn ${isLast ? "" : "primary"}" data-action="next" ${isLast ? "disabled" : ""}>下一組 →</button>
      ${isLast && session.phase === 'listening' && !session.official ? `<button class="btn primary" data-action="begin-reading">結束聽力，開始閱讀 ${minutesLabel(session.readingMinutes ?? 75)}</button>` : ''}
    </div>

    <section class="card"><h3>題號${session.phase ? '（只能作答目前區段）' : ''}</h3><div class="palette">${qs.map((q, i) => `<button class="pal ${session.answers[q.id] !== undefined ? "answered" : ""} ${session.flags[q.id] ? "flag" : ""} ${q.groupId === g.id ? "current" : ""}" data-action="jump" data-group="${q.groupId}" ${session.phase && q.section !== session.phase ? 'disabled' : ''} aria-label="第 ${i + 1} 題">${i + 1}</button>`).join("")}</div></section>
  `;
  startTimer();
  if (session.official && session.phase === "listening" && !Number.isFinite(session.pausedRemainingMs) && !officialRunning) {
    officialRunning = true;
    runOfficialSequence();
  }
}

function progressCard(questions, answers) {
  const progress = estimateProgress(questions, answers);
  const wrong = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== q.answer);
  const labels = { listening: '聽力', structure: '句型／結構（Part 6）', grammar: '文法', reading: '閱讀理解（Part 7）', vocabulary: '詞彙' };
  const range = (key) => {
    const section = progress.sections[key];
    const estimate = progress.ranges[key];
    return estimate ? `${estimate.low}–${estimate.high}（中間值約 ${estimate.mid}；已答 ${section.n} 題）` : `已答 ${section.n} 題；至少 5 題後顯示粗估`;
  };
  const listening = progress.ranges.listening;
  const reading = progress.ranges.reading;
  const total = listening && reading ? `${listening.low + reading.low}–${listening.high + reading.high}（中間值約 ${listening.mid + reading.mid}）` : '聽力與閱讀各至少答 5 題後顯示';
  const wrongReview = wrong.length ? `<section class="pause-review" aria-labelledby="pause-review-title"><h2 id="pause-review-title">本次錯題 <span class="muted">${wrong.length} 題</span></h2><p class="muted">先看你的答案與正解；需要時再展開解析。</p>
    ${wrong.map((q) => {
      const chosen = answers[q.id];
      const group = groupById(q.groupId);
      const number = questions.findIndex((item) => item.id === q.id) + 1;
      return `<article class="pause-review-item"><p class="pause-review-meta">第 ${number} 題 · Part ${q.part}${group?.title ? ` · ${esc(group.title)}` : ''} ${accentTag(group)}</p><p class="pause-review-prompt">${esc(q.prompt)}</p>
        <p class="pause-review-answer"><span class="pause-review-wrong">你的答案：${LETTERS[chosen] ?? ''}. ${esc(q.options[chosen] ?? '')}</span><span class="pause-review-correct">正確答案：${LETTERS[q.answer] ?? ''}. ${esc(q.options[q.answer] ?? '')}</span></p>
        <details class="pause-review-explanation"><summary>查看答錯原因</summary><div class="explain">${q.explanation ? esc(q.explanation) : '此題尚未提供解析，可先依正確答案自行檢查。'}</div>${wrongReasonPicker(q.id)}</details></article>`;
    }).join('')}
  </section>` : `<section class="pause-review"><h2>本次錯題</h2><p class="muted">目前沒有已答錯的題目。未作答題目不列為錯題。</p></section>`;
  return `<section class="card"><h2>目前作答表現</h2><p class="notice">僅依已答題推算，空白題不算錯。下列分數區間是練習參考，僅供練習參考；選題難度和樣本量會影響結果。ETS 每份試卷另行換算量尺分數，<a href="https://www.ets.org/content/dam/ets-org/fr/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf" target="_blank" rel="noopener">公開說明</a>。</p>
    <p><b>總分粗估：</b>${total}<br><b>聽力粗估：</b>${range('listening')}<br><b>閱讀粗估：</b>${range('reading')}</p>
    ${Object.entries(labels).map(([key, label]) => { const v = progress.categories[key]; return `<div class="skillrow"><div>${label}</div><div>${v.n ? `${v.c}/${v.n}（${Math.round(v.c / v.n * 100)}%）` : '尚無已答題'}</div></div>`; }).join('')}
  </section>${wrongReview}`;
}

function transcriptBlock(g, duringPractice = false) {
  return `<details class="script" ${session?.mode === 'review' && duringPractice === false ? 'open' : ''}><summary>查看聽力文字稿 · Transcript</summary>
    ${duringPractice ? '<p class="muted">練習提示：展開會看到聽力內容，計時仍會繼續。</p>' : ''}
    ${g.script.map((line) => `<p><span class="tag">${line.speaker === 'M' ? 'Man' : line.speaker === 'W' ? 'Woman' : 'Narrator'}</span>${esc(line.text)}</p>`).join('')}
    ${g.spokenOptions ? g.questions.map((q) => q.options.map((option, i) => `<p><b>${LETTERS[i]}.</b> ${esc(option)}</p>`).join('')).join('') : ''}
  </details>`;
}

function listenRateControl() {
  const rate = audio.getListenRate();
  return `<label class="listen-rate">語速 <select class="btn small" data-action="listen-rate" aria-label="錄音語速">${[0.9, 1, 1.1].map((value) => `<option value="${value}" ${rate === value ? "selected" : ""}>${value.toFixed(1)}×</option>`).join("")}</select></label>`;
}

function audioBlock(g) {
  if (!allowsReplay(session)) {
    return `<div class="audio official-audio" data-gid="${g.id}">
      <p class="muted official-label">真實節奏：每題只播一次，依真實節奏停頓</p>
      <p class="muted"><span class="status" data-official-status role="status">聽力連續播放中</span> <button class="btn small" data-action="official-resume-audio" hidden>點一下繼續播放</button></p>
    </div>`;
  }
  const used = session.plays[g.id] ?? 0;
  const left = MAX_PLAYS - used;
  const recording = g.audio;
  return `<div class="audio" data-gid="${g.id}">
    <button class="btn primary" data-action="play" data-group="${g.id}" ${left <= 0 || !(recording ? audio.fileSupported() : audio.supported()) ? "disabled" : ""}>▶ 播放語音</button>
    ${listenRateControl()}
    ${left <= 0 ? `<button class="btn small" data-action="reset-plays" data-group="${g.id}">恢復本題播放次數</button>` : ''}
    <button class="btn small" data-action="stop-play" disabled>停止播放</button>
    <span class="muted"><span class="plays">剩餘 ${left} 次</span> · <span class="status" role="status" aria-live="polite">完整播放才計次；中斷或失敗不扣次數。</span></span>
  </div>`;
}

function questionBlock(q, qs, spoken) {
  const num = qs.findIndex((x) => x.id === q.id) + 1;
  const picked = session.answers[q.id];
  const locked = answerLocked(session, q.id);
  return `<div class="q" data-qid="${q.id}">
    <div class="row" style="justify-content:space-between"><b>${num}. ${markNot(esc(q.prompt))}</b>
    <button class="btn small" data-action="flag" data-q="${q.id}">${session.flags[q.id] ? "取消標記" : "標記"}</button></div>
    ${isNegativePrompt(q.prompt, qs.find((x) => x.id === q.id)?.part) ? `<p class="not-hint test-type-line"><b>否定題：</b>四個選項有三個符合文章，要選<b>不符合</b>的那一個。逐項回文章找一次，找到就排除。</p>` : typeChipHtml(q, qs.find((x) => x.id === q.id)?.part, true, true)}
    ${locked ? `<p class="muted">這題已作答，看過錯題後不能再改。</p>` : ""}
    <div class="opts">${q.options.map((o, i) => `<button class="opt ${spoken ? "letter-only" : ""} ${picked === i ? "selected" : ""}" data-action="pick" data-q="${q.id}" data-i="${i}" aria-label="選項 ${LETTERS[i]}" ${locked ? "disabled" : ""}><span class="letter">${LETTERS[i]}</span>${spoken ? "" : `<span>${esc(o)}</span>`}</button>`).join("")}</div>
  </div>`;
}

function renderPeek() {
  audio.stop();
  const questions = sessionQuestions();
  const mistakes = answeredWrong(questions, session.answers);
  app.innerHTML = `<div class="peek-bar"><button class="btn primary" data-action="resume-timer">回到練習</button><span class="muted">看目前錯題（${mistakes.length}）</span></div>
    <h1>目前錯題</h1>
    ${session.peeked ? `<p><span class="tag practice">練習成績</span> 這次不計入五力估分與最佳成績。回到練習後，已作答的題不能再改。</p>` : ""}
    <div class="peek-list">${mistakes.length ? mistakes.map((q) => peekItem(q, questions)).join("") : `<section class="card"><p>目前沒有已答錯的題目。未作答的題不算錯。</p></section>`}</div>`;
  window.scrollTo(0, 0);
}

function peekItem(q, questions) {
  const chosen = session.answers[q.id];
  const group = groupById(q.groupId);
  const number = questions.findIndex((item) => item.id === q.id) + 1;
  const queued = (session.reviewQueued ?? []).includes(q.id) || (wrongQueue[q.id] && wrongQueue[q.id].stage !== 1);
  return `<article class="peek-item"><h3>第 ${number} 題 · Part ${q.part}${group?.title ? ` · ${esc(group.title)}` : ""}</h3>
    <p class="pause-review-prompt">${esc(q.prompt)}</p>
    <div class="opts">${q.options.map((option, index) => `<div class="opt ${index === q.answer ? "correct" : index === chosen ? "wrong" : ""}"><span class="letter">${LETTERS[index]}</span><span>${esc(option)}${index === q.answer ? " ✓" : ""}${index === chosen && index !== q.answer ? " （你的答案）" : ""}</span></div>`).join("")}</div>
    <div class="explain">${q.explanation ? esc(q.explanation) : "此題尚未提供解析。"}</div>
    ${group?.script ? `${transcriptBlock(group, false)}${group.audio ? `<div class="audio"><button class="btn small" data-action="peek-play" data-group="${group.id}">▶ 播放這一題音檔</button><span class="status muted" role="status"></span></div>` : ""}` : ""}
    <button class="btn small" data-action="queue-wrong" data-q="${q.id}" ${queued ? "disabled" : ""}>${queued ? "已在錯題複習" : "加入錯題複習"}</button>
  </article>`;
}

let officialToken = 0;
let officialRunning = false;
let officialPlayer = null;
let officialSilence = null;
let officialFinish = null;
let officialAudioRetry = null;

function pauseOfficialPlayback() {
  if (!session?.official) return;
  officialToken += 1;
  officialRunning = false;
  if (officialSilence) officialSilence.stop();
  if (officialPlayer && session.officialCursor) {
    session.officialCursor.offset = Number(officialPlayer.currentTime) || 0;
    officialPlayer.pause();
    officialPlayer = null;
  }
  const finish = officialFinish;
  officialFinish = null;
  finish?.(false);
}

function showOfficialProgress(groups, step) {
  session.officialProgress = progressForStep(groups, step);
  const el = document.getElementById("listen-progress");
  if (el) el.textContent = listenProgressLabel(session.officialProgress);
}

function waitOfficialSilence(totalSec, alreadySec, token) {
  const ms = Math.max(0, (totalSec - alreadySec) * 1000);
  return new Promise((resolve) => {
    const started = Date.now();
    const timer = setTimeout(() => {
      officialSilence = null;
      resolve(token === officialToken);
    }, ms);
    officialSilence = {
      stop() {
        if (session?.officialCursor) session.officialCursor.offset = alreadySec + (Date.now() - started) / 1000;
        clearTimeout(timer);
        officialSilence = null;
        resolve(false);
      }
    };
  });
}

function playOfficialClip(url, offset, token, onTime) {
  return new Promise((resolve) => {
    const player = new Audio(url);
    officialPlayer = player;
    player.preload = "auto";
    player.playbackRate = playbackRateFor(session, audio.getListenRate());
    player.preservesPitch = true;
    player.webkitPreservesPitch = true;
    player.mozPreservesPitch = true;
    let settled = false;
    let timer = null;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (officialPlayer === player) officialPlayer = null;
      if (officialFinish === finish) officialFinish = null;
      resolve(ok);
    };
    const arm = () => { clearTimeout(timer); timer = setTimeout(() => finish(false), 20000); };
    officialFinish = finish;
    player.onended = () => finish(token === officialToken);
    player.onerror = () => finish(false);
    player.ontimeupdate = () => { if (token === officialToken) { arm(); onTime(player.currentTime || 0); } };
    arm();
    const begin = () => {
      if (token !== officialToken) return finish(false);
      if (offset > 0.25) {
        try { player.currentTime = offset; } catch { /* seek when the browser allows it */ }
      }
      player.play().then(() => {
        const button = document.querySelector('[data-action="official-resume-audio"]');
        if (button) button.hidden = true;
      }).catch(() => {
        clearTimeout(timer);
        const status = document.querySelector("[data-official-status]");
        if (status) status.textContent = "瀏覽器需要再點一次才會播放。";
        const button = document.querySelector('[data-action="official-resume-audio"]');
        if (button) button.hidden = false;
        officialAudioRetry = () => {
          arm();
          player.play().then(() => { if (button) button.hidden = true; }).catch(() => finish(false));
        };
      });
    };
    if (player.readyState >= 1) begin();
    else player.onloadedmetadata = begin;
  });
}

function finishOfficialListening() {
  officialRunning = false;
  officialPlayer = null;
  if (!session || session.phase !== "listening") return;
  clearOfficialHold();
  const listened = Math.max(1, Math.round((Date.now() - (session.officialStartedAt ?? session.startedAt) - (session.officialPausedMs ?? 0)) / 1000));
  session.completedSeconds = 0;
  session.phaseMinutes = listened / 60;
  session.endsAt = Date.now();
  delete session.pausedRemainingMs;
  if (!opensReadingAfterListening(session)) {
    submit(true);
    return;
  }
  startReading(session);
  session.cur = session.groupIds.findIndex((id) => groupById(id).section === "reading");
  delete session.officialCursor;
  saveSession();
  renderTest();
}

async function runOfficialSequence() {
  const token = ++officialToken;
  let manifest;
  try { manifest = await loadAudioManifest(); }
  catch { officialRunning = false; return; }
  if (token !== officialToken || !session?.official || session.phase !== "listening") { officialRunning = false; return; }
  const groups = session.groupIds.map(groupById).filter(Boolean);
  const steps = buildOfficialSequence(groups, manifest);
  let index = session.officialCursor?.index ?? 0;
  while (token === officialToken && session?.official && session.phase === "listening") {
    if (Number.isFinite(session.pausedRemainingMs)) { officialRunning = false; return; }
    if (index >= steps.length) { officialRunning = false; finishOfficialListening(); return; }
    const step = steps[index];
    const cursor = session.officialCursor ?? { index, offset: 0 };
    cursor.index = index;
    session.officialCursor = cursor;
    showOfficialProgress(groups, step);
    const groupIndex = session.groupIds.indexOf(step.groupId);
    if (groupIndex !== -1 && groupIndex !== session.cur) {
      session.cur = groupIndex;
      saveSession();
      renderTest();
    }
    if (token !== officialToken) return;
    const offset = cursor.offset || 0;
    cursor.offset = 0;
    const status = document.querySelector("[data-official-status]");
    if (status) status.textContent = step.type === "pause" ? "作答時間" : "播放中";
    const finished = step.type === "pause"
      ? await waitOfficialSilence(step.durationSec, offset, token)
      : await playOfficialClip(step.file, offset, token, () => {});
    if (token !== officialToken) { officialRunning = false; return; }
    if (!finished && status) status.textContent = "這一段音檔無法播放，已跳到下一段。";
    index += 1;
    session.officialCursor = { index, offset: 0 };
    saveSession();
  }
  officialRunning = false;
}

async function playGroup(gid, btn) {
  if (!allowsReplay(session) || activePlay || (session.plays[gid] ?? 0) >= MAX_PLAYS) return;
  const playingSession = session;
  const g = groupById(gid);
  const box = btn.closest(".audio");
  const play = { box, playingSession };
  activePlay = play;
  const status = box.querySelector(".status");
  btn.disabled = true;
  box.querySelector('[data-action="stop-play"]').disabled = false;
  status.textContent = "播放中…";
  const lines = g.spokenOptions ? audio.withSpokenOptions(g) : g.script;
  let finished = false;
  const recording = g.audio;
  const locale = ACCENT_LOCALE[g.accent] ?? null;
  try {
    if (recording && audio.fileSupported()) {
      finished = await audio.playFile(recording);
      if (!finished && audio.shouldFallbackFromRecording(audio.lastErrorCode())) finished = await audio.playScript(lines, { locale });
    } else finished = await audio.playScript(lines, { locale });
  } catch { finished = false; }
  if (activePlay !== play) return;
  activePlay = null;
  if (finished && session === playingSession) {
    session.plays[gid] = (session.plays[gid] ?? 0) + 1;
    saveSession();
  }
  if (!box.isConnected || session !== playingSession) return;
  box.querySelector('[data-action="stop-play"]').disabled = true;
  box.querySelector('.plays').textContent = '剩餘 ' + (MAX_PLAYS - (session.plays[gid] ?? 0)) + ' 次';
  status.textContent = finished ? '播放完畢' : audio.errorMessage() + ' 本次不扣次數。';
  btn.textContent = finished ? '▶ 播放語音' : '重試播放';
  btn.disabled = (session.plays[gid] ?? 0) >= MAX_PLAYS;
  if (btn.disabled && !box.querySelector('[data-action="reset-plays"]')) {
    const recovery = document.createElement('button');
    recovery.className = 'btn small';
    recovery.dataset.action = 'reset-plays';
    recovery.dataset.group = gid;
    recovery.textContent = '恢復本題播放次數';
    btn.after(recovery);
  }
}

function cancelPlayback(reason = 'canceled') {
  if (!activePlay) return;
  audio.stop(reason);
}

function pauseForExit() {
  if (session?.official && session.phase === "listening") {
    if (!Number.isFinite(session.pausedRemainingMs)) {
      pauseOfficialPlayback();
      markOfficialHold();
      session.pausedRemainingMs = 1;
    }
    stopTimer();
    saveSession();
    return;
  }
  cancelPlayback('background');
  if (session) { pauseTimer(session); stopTimer(); saveSession(); }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseForExit();
  else if (session && Number.isFinite(session.pausedRemainingMs)) {
    if (app.querySelector('[data-action="pause-timer"]')) renderTest();
    else if (app.querySelector('[data-action="resume"]')) renderHome();
  }
});
window.addEventListener('pagehide', pauseForExit);

function resumePausedExam() {
  audio.stop();
  if (!session) return;
  if (session.official && session.phase === "listening") {
    clearOfficialHold();
    delete session.pausedRemainingMs;
    saveSession();
    renderTest();
    return;
  }
  if (resumeTimer(session)) { saveSession(); renderTest(); }
}

async function playPeek(gid, button) {
  if (activePlay) return;
  const group = groupById(gid);
  const box = button.closest(".audio") ?? button.parentElement;
  const status = box.querySelector(".status");
  button.disabled = true;
  if (status) status.textContent = "播放中…";
  const finished = group?.audio && audio.fileSupported() ? await audio.playFile(group.audio) : false;
  if (!button.isConnected) return;
  button.disabled = false;
  if (status) status.textContent = finished ? "播放完畢" : audio.errorMessage();
}

function pick(qid, i) {
  if (answerLocked(session, qid)) return;
  if (session.phase && sessionQuestions().find((q) => q.id === qid)?.section !== session.phase) return;
  session.answers[qid] = i;
  saveSession();
  const row = app.querySelector(`.q[data-qid="${qid}"]`);
  row.querySelectorAll(".opt").forEach((b, idx) => b.classList.toggle("selected", idx === i));
  const qs = sessionQuestions();
  document.getElementById("count").textContent = `${qs.filter((q) => session.answers[q.id] !== undefined).length}/${qs.length} 已答`;
  const idx = qs.findIndex((q) => q.id === qid);
  app.querySelectorAll(".pal")[idx]?.classList.add("answered");
}

function toggleFlag(qid) {
  session.flags[qid] = !session.flags[qid];
  saveSession();
  renderTest();
}

function go(delta) {
  const target = Math.min(session.groupIds.length - 1, Math.max(0, session.cur + delta));
  if (session.phase && groupById(session.groupIds[target]).section !== session.phase) return;
  session.cur = target;
  saveSession();
  renderTest();
  window.scrollTo(0, 0);
}

function submit(auto = false) {
  pauseOfficialPlayback();
  const qs = sessionQuestions();
  const unanswered = qs.filter((q) => session.answers[q.id] === undefined).length;
  if (!auto && !confirm(unanswered ? `還有 ${unanswered} 題未作答，確定交卷？` : "確定交卷？")) return;
  stopTimer();
  audio.stop();
  const result = score(qs, session.answers);
  const answeredResult = score(qs.filter((q) => session.answers[q.id] !== undefined && session.answers[q.id] !== null), session.answers);
  wrongQueue = updateWrongAnswerQueue(wrongQueue, qs, session.answers, Date.now(), session.reviewQueued ?? []);
  store.set(KEY_WRONG_QUEUE, wrongQueue);
  const entry = {
    id: String(Date.now()), date: Date.now(), mode: session.mode, formId: session.formId ?? null,
    peeked: !!session.peeked,
    section: normalizeMockSection(session.section),
    secUsed: elapsedSeconds(session),
    partSecs: session.partSecs ?? null,
    ...(isReadingFullForm(session.formId) ? { readingVariant: session.readingVariant ?? "original", ...(session.readingVariant === "rotation" ? { rotationSeed: session.rotationSeed } : {}) } : {}),
    groupIds: session.groupIds, questionIds: session.questionIds ?? null, answers: session.answers,
    choiceRevision: session.choiceRevision ?? CHOICE_REVISION,
    correct: result.correct, total: result.total, bySkill: answeredResult.bySkill, bySection: answeredResult.bySection
  };
  const history = store.get(KEY_HISTORY, []);
  history.push(entry);
  store.set(KEY_HISTORY, history);
  store.del(KEY_SESSION);
  session = null;
  renderResult(entry);
}

/* ---------- Result / review ---------- */
function renderResult(entry, showAll = false) {
  stopTimer();
  audio.stop();
  const qs = questionsFor(entry);
  const r = score(qs, entry.answers);
  const answeredQs = qs.filter((q) => entry.answers[q.id] !== undefined);
  const answeredStats = score(answeredQs, entry.answers);
  const byAbility = abilityStats(answeredQs, entry.answers);
  const progress = estimateProgress(qs, entry.answers);
  const L = progress.ranges.listening;
  const R = progress.ranges.reading;
  const weak = weakest(answeredStats.bySkill, 3, 1);
  const skills = Object.entries(answeredStats.bySkill).sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t);
  const testedAbilities = new Set(qs.map((question) => question.ability));
  const abilityReport = Object.entries(ABILITIES).map(([id, definition]) => {
    const stats = byAbility[id];
    const percent = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : null;
    const note = !testedAbilities.has(id) ? "本套未測" : stats.answered < 5 ? `題數少，僅供參考 · ${stats.answered} 題` : `${stats.answered} 題`;
    return `<div class="ability-row"><div class="ability-head"><div><b>${id}</b> ${esc(definition.title)}</div><strong>${percent === null ? "—" : `${percent}%`}</strong></div><div class="muted">${note}</div><div class="bar ${percent !== null && percent < 60 ? "weak" : ""}" role="progressbar" aria-label="${id} ${esc(definition.title)} 正答率" aria-valuemin="0" aria-valuemax="100" ${percent === null ? "aria-valuetext=\"未作答\"" : `aria-valuenow="${percent}"`}><i style="width:${percent ?? 0}%"></i></div></div>`;
  }).join("");
  const resultGroups = isReadingFullForm(entry.formId) ? entry.groupIds.map(groupById).filter(Boolean) : bank.groups.filter((g) => entry.groupIds.includes(g.id));
  const groups = resultGroups.filter((g) => showAll || g.questions.some((q) => entry.answers[q.id] !== q.answer));

  const single = normalizeMockSection(entry.section);
  const sectionLine = single === "listening"
    ? (L ? `Listening ≈ ${L.low}–${L.high}（${L.answered} 題）` : "聽力樣本不足")
    : single === "reading"
      ? (R ? `Reading ≈ ${R.low}–${R.high}（${R.answered} 題）` : "閱讀樣本不足")
      : `${L && R ? `總分 ≈ ${L.low + R.low}–${L.high + R.high}（中間值約 ${L.mid + R.mid}）<br>` : ''}${L ? `Listening ≈ ${L.low}–${L.high}（${L.answered} 題）` : "聽力樣本不足"}　${R ? `Reading ≈ ${R.low}–${R.high}（${R.answered} 題）` : "閱讀樣本不足"}`;
  const estimate = entry.peeked
    ? `<p class="notice" style="margin-top:12px"><span class="tag practice">練習成績</span> 這次看過暫停中的錯題，不計入五力估分與最佳成績。錯題仍會留在錯題複習。</p>`
    : `<p class="notice" style="margin-top:12px">已答題粗估（空白題不納入；各區至少答 5 題才顯示；僅供練習參考）。本站依目前答對比例推估；真實測驗會依難度等化，將原始答對數換成量尺分數，因此兩者可能不同，也沒有通過或不通過：<br>${sectionLine}</p>`;
  const bandSummary = [
    ["聽力", L && scoreBand("listening", L.mid)],
    ["閱讀", R && scoreBand("reading", R.mid)]
  ].filter(([, band]) => band).map(([label, band]) => `<article class="score-band"><h3>${label} ${band.level}</h3><p><b>目前強項：</b>${band.strength}</p><p><b>可加強：</b>${band.gap}</p><p><b>下一步：</b>${band.next}</p></article>`).join("");
  app.innerHTML = `
    <h1>測驗結果 ${sectionBadge(entry.section)} ${readingVariantBadge(entry)} ${entry.peeked ? '<span class="tag practice">練習成績</span>' : ''}</h1>
    <section class="card result-overview"><div class="grid">
      <div class="stat"><b>${r.answered ? `${Math.round((r.correct / r.answered) * 100)}%` : '—'}</b>已答正確率</div>
      <div class="stat"><b>${r.correct}/${r.answered}</b>已答對／已作答</div>
      <div class="stat"><b>${formatDuration(entry.secUsed)}</b>耗時</div>
      <div class="stat"><b>${r.answered}/${r.total}</b>已作答</div>
    </div>
    ${estimate}<div class="lesson-paths"><button class="btn" data-action="practice-jump" data-target="result-plan">看練習建議 ↓</button>${groups.length ? '<button class="btn" data-action="practice-jump" data-target="result-explain">查看解析 ↓</button>' : ""}</div></section>

    <section class="card"><h2>目標能力正答率</h2><p class="muted">依本次已作答題目呈現的練習統計，僅供練習參考。每項少於 5 題時，結果僅供參考。</p><div class="ability-list">${abilityReport}</div></section>

    ${bandSummary ? `<section class="card"><h2>分數區間能力參考</h2><p class="muted">依本站練習估分提供練習方向。以下為原創改寫的學習建議，不是 ETS 對個人的能力診斷。</p>${bandSummary}<p class="tips-sources">參考：<a href="https://www.ets.org/content/dam/ets-org/fr/pdfs/toeic/toeic-listening-reading-score-descriptors.pdf" target="_blank" rel="noopener">ETS 聽力與閱讀分數描述</a> · <a href="https://www.ets.org/content/dam/ets-org/fr/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf" target="_blank" rel="noopener">ETS 應試者手冊：量尺分數與等化</a></p></section>` : ""}

    <section class="card"><h2>各題型表現</h2>
      ${skills.map(([k, v]) => `<div class="skillrow"><div>${esc(skillLabel(k))}</div><div>${v.c}/${v.t}</div><div class="bar ${v.c / v.t < 0.6 ? "weak" : ""}" style="grid-column:1 / -1"><i style="width:${(v.c / v.t) * 100}%"></i></div></div>`).join("")}
    </section>

    ${readingFullReport(entry, qs)}

    <section class="card" id="result-plan"><h2>下一次練習建議</h2>
      ${weak.length ? weak.map((w) => `<div class="skillrow"><div><b>${esc(skillLabel(w.skill))}</b>（${w.c}/${w.t}）<div class="muted">${esc(SKILLS[w.skill]?.tip ?? "")}</div></div><div><button class="btn small" data-action="practice" data-skill="${esc(w.skill)}">練習</button></div></div>`).join("")
        : `<p>${r.answered ? '已答題目前沒有錯題；可繼續練習其他題型。' : '尚未作答，沒有足夠資料建議下一次練習。'}</p>`}
    </section>

    <section class="card" id="result-explain"><div class="row" style="justify-content:space-between"><h2>${showAll ? "全部題目解析" : "錯題解析"}</h2>
      <button class="btn small" data-action="toggle-all" data-id="${entry.id}" data-all="${showAll ? 0 : 1}">${showAll ? "只看錯題" : "顯示全部"}</button></div>
      ${groups.length ? groups.map((g) => reviewGroup(g, entry)).join("") : "<p>沒有錯題。</p>"}
    </section>
    <div class="row"><button class="btn primary" data-action="home">回首頁</button></div>
  `;
  window.scrollTo(0, 0);
}

const TYPE_LABELS = {
  "part-of-speech": "詞性", "verb-tense-voice": "時態／語態", "preposition-conjunction": "介系詞／連接詞", pronoun: "代名詞",
  "relative-pronoun": "關係詞", "vocabulary-collocation": "字彙搭配", vocabulary: "字彙", grammar: "文法", "conjunctive-adverb": "連接副詞",
  "sentence-insertion": "句子插入", "main-purpose": "主旨／目的", detail: "細節", inference: "推論", "not-question": "NOT 題",
  synonym: "同義字", "text-insertion": "插入位置", "chat-intent": "簡訊／聊天意圖", "cross-document": "跨文件整合"
};
const PART_PACE = { 5: 10, 6: 8, 7: 52 };
const PART_SETS = [
  [5, "Part 5 · 句子填空", "一題一題的文法與字彙，最適合練反應速度", { id: "part5-15", label: "15 題 · 5 分" }, { id: "part5-30", label: "30 題 · 10 分" }, { id: "part5-fast-15", label: "加速 15 題 · 4.5 分（字彙＋動詞形式）" }, { id: "part5-fast-30", label: "加速 30 題 · 9 分" }],
  [6, "Part 6 · 段落填空", "每組四題，含句子插入；要看前後文", { id: "part6-8", label: "8 題 · 4 分" }, { id: "part6-16", label: "16 題 · 8 分" }],
  [7, "Part 7 · 閱讀理解", "單篇與多篇文件，含 NOT、推論、同義字", { id: "part7-12", label: "12 題 · 12 分" }, { id: "part7-25", label: "25 題 · 24 分" }]
];
function typeMode() { return normalizeTypeMode(store.get(KEY_TYPE_MODE, "practice")); }
// 題型提示用 CSS 開關：切換時不重畫畫面，聽力播放不會被打斷。
function applyTypeMode() {
  app.dataset.typeMode = typeMode();
  app.dataset.typeShowTest = typeHintVisible(typeMode(), session?.official) ? "1" : "0";
}
// 紙本考試可以在播音時預讀下一組題目；聽力正式模式預設顯示「下一組預讀」，可關閉來練螢幕版的做法。
function paperPreviewOn() { return store.get(KEY_PAPER_PREVIEW, true) !== false; }
function paperPreviewBlock() {
  if (!(session?.official && session.phase === "listening")) return "";
  const next = groupById(session.groupIds[session.cur + 1]);
  const current = groupById(session.groupIds[session.cur]);
  const target = next && next.part >= 3 ? next : null;
  const toggle = `<label class="muted paper-preview-toggle"><input type="checkbox" id="paper-preview"${paperPreviewOn() ? " checked" : ""}> 紙本預讀：顯示下一組題目（紙本練習可以直接看到，看得到下一組）</label>`;
  if (!target || current?.part < 3 && target.part < 3) return `<p class="type-switch">${toggle}</p>`;
  const qsHtml = target.questions.map((q) => `<div class="preview-q"><p><b>${esc(q.prompt)}</b></p><ol type="A" class="preview-options">${q.options.map((o) => `<li>${esc(o)}</li>`).join("")}</ol></div>`).join("");
  return `<p class="type-switch">${toggle}</p><section class="card preview-card"${paperPreviewOn() ? "" : " hidden"} aria-label="下一組預讀"><p class="section-kicker">NEXT · 預讀下一組 Part ${target.part}</p>${target.image ? `<img class="question-image" src="${esc(target.image)}" alt="下一組附圖">` : ""}${graphicHtml(target.graphicView)}${qsHtml}</section>`;
}
function typeModeControlHtml() {
  const mode = typeMode();
  return `<p class="type-switch"><label for="type-mode">題型提示</label> <select id="type-mode" class="btn small" aria-label="題型提示">${TYPE_MODES.map(([id, label]) => `<option value="${id}"${id === mode ? " selected" : ""}>${esc(label)}</option>`).join("")}</select></p>`;
}
function typeChipHtml(q, part, withHint, inTest = false) {
  const info = questionTypeInfo(q.questionType, part);
  if (!info) return "";
  return `<p class="type-line${inTest ? " test-type-line" : ""}"><span class="type-chip">題型：${esc(info.label)}</span>${withHint ? ` <span class="muted">${esc(info.hint)}</span>` : ""}</p>`;
}

function readingFullReport(entry, qs) {
  if (!isReadingFullForm(entry.formId)) return "";
  const partOf = (q) => groupById(q.groupId)?.part;
  const rows = [5, 6, 7].map((part) => {
    const list = qs.filter((q) => partOf(q) === part);
    const right = list.filter((q) => entry.answers[q.id] === q.answer).length;
    const secs = entry.partSecs?.[part];
    const used = Number.isFinite(secs) ? formatDuration(secs) : "—";
    const over = Number.isFinite(secs) && secs > PART_PACE[part] * 60;
    return `<tr><td>Part ${part}</td><td>${right}/${list.length}</td><td>${used}${over ? ' <span class="tag practice">比參考時間多一些</span>' : ""}</td><td>${PART_PACE[part]} 分</td></tr>`;
  }).join("");
  const byType = new Map();
  for (const q of qs) {
    const key = `${partOf(q)}|${q.questionType ?? "other"}`;
    const cell = byType.get(key) ?? { part: partOf(q), type: q.questionType ?? "other", wrong: 0, total: 0 };
    cell.total += 1;
    if (entry.answers[q.id] !== q.answer) cell.wrong += 1;
    byType.set(key, cell);
  }
  const ranked = [...byType.values()].sort((a, b) => b.wrong - a.wrong || b.wrong / b.total - a.wrong / a.total);
  const worst = ranked[0] && ranked[0].wrong > 0 ? ranked[0] : null;
  return `<section class="card"><h2>各 Part 與題型統計</h2>
    <p class="muted">用時只計算停在該 Part 題目上的時間。參考配速：Part 5 約 10 分、Part 6 約 8 分、Part 7 約 52 分，最後留約 5 分檢查；這是個人整理的練習起點，可依自己的狀況調整。</p>
    <table><thead><tr><th>Part</th><th>答對</th><th>實際用時</th><th>參考配速</th></tr></thead><tbody>${rows}</tbody></table>
    ${worst ? `<p><b>錯最多的題型：</b>Part ${worst.part}・${esc(TYPE_LABELS[worst.type] ?? worst.type)}（錯或未答 ${worst.wrong}／${worst.total} 題）</p>` : "<p>本次沒有錯題。</p>"}
    <table><thead><tr><th>題型</th><th>錯題（含未作答）</th><th>題數</th></tr></thead><tbody>${ranked.map((c) => `<tr><td>Part ${c.part}・${esc(TYPE_LABELS[c.type] ?? c.type)}</td><td>${c.wrong}</td><td>${c.total}</td></tr>`).join("")}</tbody></table>
  </section>`;
}

function reviewGroup(g, entry) {
  const qs = questionsFor(entry);
  return `<div class="q">
    <div class="doclabel">Part ${g.part} ${esc(g.title ?? "")} ${accentTag(g)}</div>
    ${g.image ? `<img class="question-image" src="${esc(g.image)}" alt="${g.part === 1 ? "本題照片" : "本題附圖"}；若載入失敗，請連網重新開啟。">` : ""}
    ${g.script ? transcriptBlock(g) : ""}
    ${readingPassageHtml(g)}
    ${g.questions.filter((q) => !entry.questionIds || entry.questionIds.includes(q.id)).map((q) => {
      const a = entry.answers[q.id];
      const num = qs.findIndex((x) => x.id === q.id) + 1;
      return `<div class="q"><b>${num}. ${markNot(esc(q.prompt))}</b>
        ${typeChipHtml(q, g.part, false)}
        <div class="opts">${q.options.map((o, i) => `<div class="opt ${i === q.answer ? "correct" : i === a ? "wrong" : ""}"><span class="letter">${LETTERS[i]}</span><span>${esc(o)}${i === q.answer ? " ✓" : ""}${i === a && i !== q.answer ? " （你的答案）" : ""}</span></div>`).join("")}</div>
        ${a === undefined ? `<p class="muted">未作答</p>` : ""}
        <div class="explain">${esc(q.explanation)}</div>${a !== undefined && a !== q.answer ? wrongReasonPicker(q.id) : ''}</div>`;
    }).join("")}
  </div>`;
}

function renderIndustryPacks() {
  stopTimer();
  audio.stop();
  const total = INDUSTRY_PACKS.reduce((sum, pack) => sum + pack.items.length, 0);
  app.innerHTML = `<section class="card industry-view" aria-labelledby="industry-list-title">
    <div class="row"><button type="button" class="btn small" data-action="home">← 回首頁</button></div>
    <header class="lesson-cover lc-industry"><p class="section-kicker">INDUSTRY PACKS</p>
    <h1 id="industry-list-title">行業字彙包（共 ${total} 筆）</h1></header>
    <p class="muted">選一個行業，從郵件例句學搭配詞，再試著填空。每包 30 筆。</p>
    <div class="industry-packs-grid">
      ${INDUSTRY_PACKS.map((pack) => `<article class="industry-pack-card">
        <div>
          <p class="section-kicker" style="color:var(--area-industry)">${pack.items.length} 筆搭配詞</p>
          <h2>${esc(pack.title)}</h2>
          <p class="muted">${esc(pack.blurb)}</p>
        </div>
        <button type="button" class="btn primary" data-action="industry-pack" data-pack="${esc(pack.id)}">進入練習</button>
      </article>`).join("")}
    </div>
    <div class="row"><button type="button" class="btn" data-action="home">回首頁</button></div>
  </section>`;
  window.scrollTo(0, 0);
}

function renderIndustryPack(packId) {
  const pack = INDUSTRY_PACKS.find((item) => item.id === packId);
  if (!pack) { renderIndustryPacks(); return; }
  currentPackId = pack.id;
  stopTimer();
  audio.stop();
  app.innerHTML = `<section class="card industry-pack-view" aria-labelledby="industry-pack-title">
    <div class="row">
      <button type="button" class="btn small" data-action="industry-open">← 回行業字彙包</button>
      <button type="button" class="btn small" data-action="home">回首頁</button>
    </div>
    <p class="section-kicker" style="color:var(--area-industry)">INDUSTRY PACK · ${pack.items.length} 筆</p>
    <h1 id="industry-pack-title">${esc(pack.title)}</h1>
    <p class="muted">${esc(pack.blurb)}</p>
    <button class="btn" data-action="practice-jump" data-target="pack-test">直接試做挖空自測 ↓</button><h2>搭配詞與商務郵件例句（${pack.items.length} 筆）</h2>
    <ul class="phrase-list">${pack.items.map((item) => `<li><b lang="en">${esc(item[0])}</b> · ${esc(item[1])}<br><span lang="en">${esc(item[2])}</span> <span class="muted">${esc(item[3])}</span></li>`).join("")}</ul>
    <h2 id="pack-test">自測：先猜空格，再點開看答案</h2>
    <p class="muted">重用搭配詞挖空練習：先在心裡補上缺字，再點開核對片語與中文意思。</p>
    ${pack.items.map((item) => `<details class="phrase-quiz"><summary lang="en">${esc(clozeOf(item))}</summary><p><b lang="en">${esc(item[0])}</b> · ${esc(item[1])}</p></details>`).join("")}
    <div class="row">
      <button type="button" class="btn primary" data-action="industry-open">切換其他行業包</button>
      <button type="button" class="btn" data-action="home">回首頁</button>
    </div>
  </section>`;
  window.scrollTo(0, 0);
}

/* ---------- Events ---------- */
app.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-action]");
  if (!t) return;
  const d = t.dataset;
  app.querySelector(".day-tabs")?.rememberSpace?.();
  if (app.querySelector(".home-header") && !d.action.startsWith("ws-")) {
    // The home area the click sits in: the last area marker that comes before it on the page.
    const area = HOME_NAV.filter(([id]) => { const m = document.getElementById(id); return m && m.offsetParent !== null && (m === t || m.contains(t) || (m.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)); }).pop();
    const section = t.closest("section[id], details[id]");
    const label=toolLabels.get(d.action);
    homeSpot = area ? { target: section?.id ?? area[0], label: area[1] } : null;
    if(label){
      const route={action:d.action,section:section?.id||"",scene:d.scene||"",tab:d.tab||""};
      const target=section?.id || (d.action==="mk-tab"?"daily-expression":"nav-course");
      const place={work:"職場",me:"我的",explore:"探索",speak:"開口"}[spaceId()];
      const group=t.closest("#toolkit-fold")?"學習工具":t.closest(".work-lessons,#business-path")?"商務英文":"今日";
      homeSpot={target,label:place||group};
      if(!window.history.state?.wsTool){
        const backURL=location.hash.startsWith("#tool/")?"#"+spaceId():location.href;
        window.history.replaceState({wsOrigin:route},"",backURL);
        window.history.pushState({wsTool:route},"","#tool/"+spaceId()+"/"+route.action);
      }
    }else if(["grammar-drill","part-guide","tips","preexam-open"].includes(d.action)){
      homeSpot={target:section?.id||"toeic",label:t.closest("#toeic")?"TOEIC 練習區":"文法速查"};
    }
  }
  // Leaving a course page for an app tool (e.g. the tone page): the way back is that course page.
  else if (app.querySelector(".cx-page") && !d.action.startsWith("course-") && !d.action.startsWith("ws-") && location.hash) {
    const here = app.querySelector(".cx-crumbs [aria-current]")?.textContent?.trim();
    homeSpot = { hash: location.hash, label: here || "上一頁" };
  }
  if (d.action?.startsWith("course-")) {
    e.preventDefault();
    if (d.action === "course-home") { window.history.pushState(null, "", location.pathname + location.search); renderHome(); window.scrollTo(0, 0); return; }
    courseAction(t, d, app);
    return;
  }
  if (d.action === "retry-practice") {
    t.disabled = true;
    await preparePractice();
    return;
  }
  const resumePractice = (d.action === "resume-go" || d.action === "resume-restart") &&
    (d.unit ?? currentPosition(progressNow())?.unit) === "ultimate";
  if (!bank && (resumePractice || ["ultimate", "eve-study", "reading-skim", "skim-jump"].includes(d.action))) {
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.textContent = "正在準備課程…";
    t.after(status);
    t.disabled = true;
    const ready = await preparePractice();
    t.disabled = false;
    if (!t.isConnected) return;
    if (!ready) {
      status.textContent = "請確認連線後再試一次。";
      t.addEventListener("click", () => status.remove(), { once: true });
      return;
    }
    status.remove();
  }
  const relatedTitle = d.related || app.querySelector('[data-action="back-to-business"]')?.dataset.title;
  const areaActions = { "short-lesson": "daily", "sw-item": "speak", "mk-tab": "meeting", ultimate: "daily", "sw-open": "speak", "tone-open": "tone", "mk-open": "meeting", "mk-saved": "meeting", "industry-open": "industry", "industry-pack": "industry", "review-wrong": "review" };
  if (areaActions[d.action]) rememberArea(areaActions[d.action]);
  if (d.action === "home-jump" && d.target === "nav-review") rememberArea("review");
  if ((d.action === "home" || d.action === "lessons") && location.hash?.startsWith("#gallery/")) {
    window.history.replaceState(null, "", location.pathname + location.search);
  }
  switch (d.action) {
    case "daily-continue": {
      const menu = app.querySelector("#daily-section");
      if (menu.selectedIndex + 1 < menu.options.length) {
        showDailySection(menu.selectedIndex + 1);
        focusItem(app.querySelector("[data-daily-section]:not([hidden])"));
      } else focusItem(menu);
      break;
    }
    case "practice-jump": {
      const target = document.getElementById(d.target);
      const fold = target?.closest("details");
      if (fold) fold.open = true;
      focusItem(target);
      break;
    }
    case "short-lesson": {
      const card = document.getElementById("daily-expression");
      if(card.closest(".today-folded"))card.dataset.foldOnReturn="true";
      app.querySelector(".day-tabs")?.expandToday?.();
      card.querySelector(".short-instructions").hidden=false;
      const finish=card.querySelector(".short-finish");
      finish.hidden=false;
      card.append(finish);
      focusItem(card);
      break;
    }
    case "short-done": {
      audio.stop();
      t.disabled=true;
      t.nextElementSibling.textContent="已跟讀 ✓　想再試一次，可以遮住英文。";
      t.parentElement.querySelector('[data-action="short-return"]').focus();
      break;
    }
    case "short-return": {
      audio.stop();
      const card=t.closest("#daily-expression");
      if(card.dataset.foldOnReturn){
        delete card.dataset.foldOnReturn;
        app.querySelector('.today-more[aria-expanded="true"]')?.click();
      }
      focusItem(app.querySelector('[data-action="short-lesson"]'));
      break;
    }
    case "daily-recall": {
      const sentence = document.getElementById("daily-en");
      sentence.hidden = !sentence.hidden;
      t.textContent = sentence.hidden ? "核對原句" : "遮住英文";
      t.setAttribute("aria-expanded", String(!sentence.hidden));
      break;
    }
    case "back-to-business":
      stopSpeakWrite();
      renderBusinessPage();
      focusItem(app.querySelector(".business-next"));
      break;
    case "business-level": {
      if (!BUSINESS_LEVELS.includes(d.level)) break;
      guidedBusinessLevel = null;
      store.set(BUSINESS_LEVEL_KEY, d.level);
      businessSceneId = d.level === "advanced" ? "greeting" : businessStartScene(d.level);
      if (app.querySelector(".business-page-header")) renderBusinessPage();
      else {
        const card = app.querySelector("#nav-business");
        if (card) card.outerHTML = businessHomeCard(d.level);
        applyLevelBadges(app);
      }
      break;
    }
    case "level-start":
      startLearning("beginner");
      break;
    case "work-scene":
    case "first-scene":
      guidedBusinessLevel = d.action === "work-scene"
        ? (selectedBusinessLevel() === "beginner" ? "beginner" : "intermediate")
        : selectedEntryLevel();
      businessSceneId = d.scene;
      renderBusinessPage();
      recordProgress({ unit: businessUnitId(guidedBusinessLevel), lesson: d.scene });
      focusItem(app.querySelector("#business-lesson"));
      break;
    case "business-open": {
      if (selectedBusinessLevel() !== "advanced") businessSceneId = businessStartScene(selectedBusinessLevel());
      renderBusinessPage();
      const here = unitPosition(progressNow(), businessUnitId(selectedBusinessLevel()));
      if (here && here.lesson === businessSceneId && here.item > 0) focusItem(app.querySelectorAll(".business-task")[here.item]);
      recordProgress({ unit: businessUnitId(selectedBusinessLevel()), lesson: businessSceneId });
      break;
    }
    case "business-scene": businessSceneId = d.scene; renderBusinessPage(); recordProgress({ unit: businessUnitId(selectedBusinessLevel()), lesson: d.scene }); break;
    case "business-answer": {
      const level = selectedBusinessLevel();
      const scene = BUSINESS_SCENARIOS.find((item) => item.level === level && item.id === d.scene);
      const task = scene?.tasks[Number(d.q)];
      const feedback = t.closest(".business-task")?.querySelector(".business-feedback");
      if (!task || !feedback) break;
      const correct = Number(d.i) === task.answer;
      const reason = task.wrong?.[Number(d.i)];
      feedback.textContent = correct ? `答對了。${task.why}` : `再想想。${reason || task.why}`;
      feedback.className = `business-feedback ${correct ? "is-correct" : "is-incorrect"}`;
      if (correct) {
        const taskBox = t.closest(".business-task");
        taskBox.dataset.solved = "true";
        const more = app.querySelector(".business-task:not([data-solved])");
        feedback.append(more ? " 接著試試另一個任務。" : " 兩個任務都答對了。試著不用提示，自己回應一次。");
      }
      feedback.scrollIntoView({ block: "nearest" });
      if (!correct && reason) { t.classList.add("is-wrong"); t.setAttribute("aria-disabled", "true"); }
      recordProgress({ unit: businessUnitId(level), lesson: scene.id, item: Number(d.q), seen: true });
      if (correct) {
        const progress = store.get(BUSINESS_PROGRESS_KEY, {});
        progress[`${level}:${scene.id}:${d.q}`] = true;
        store.set(BUSINESS_PROGRESS_KEY, progress);
        const label = app.querySelector(`[data-business-progress="${scene.id}"]`);
        if (label) label.textContent = `已完成 ${scene.tasks.reduce((sum, _, qi) => sum + (progress[`${level}:${scene.id}:${qi}`] === true ? 1 : 0), 0)}/${scene.tasks.length}`;
      }
      break;
    }
    case "entry-level":
      startLearning(d.level);
      break;
    case "entry-tab": {
      if (!["words", "phrases", "grammar"].includes(d.tab)) break;
      entryTab = d.tab;
      const content = document.querySelector("#entry-content");
      if (content) content.outerHTML = entryContentHtml(selectedEntryLevel(), entryTab, esc);
      afterEntryRender();
      openLastEntryLesson();
      break;
    }
    case "word-view": {
      const list = t.closest(".entry-fold");
      list.dataset.view = d.view;
      for (const button of list.querySelectorAll("[data-view-mode]")) {
        button.setAttribute("aria-pressed", String(button === t));
      }
      break;
    }
    case "word-start": {
      const fold = app.querySelector(".entry-fold[open]") ?? app.querySelector(".entry-fold");
      fold.open = true;
      focusItem(fold.querySelector("summary"));
      break;
    }
    case "word-group": {
      const fold = t.closest(".entry-fold");
      showWords(fold, Number(d.index));
      focusItem(fold.querySelector(".word-steps"));
      break;
    }
    case "entry-word-answer": {
      const practice = t.closest(".entry-word-practice");
      const feedback = practice?.querySelector(".entry-feedback");
      if (!feedback) break;
      const correct = Number(d.i) === Number(d.answer);
      const batch = practice.closest(".word-batch");
      const index = Number(practice.dataset.index);
      recordProgress({ ...wordLesson(practice.closest(".entry-fold")), item: index });
      if (!correct) {
        const word = batch.querySelectorAll("li")[index % WORD_BATCH];
        word.classList.add("word-review");
        const review = [...batch.querySelectorAll(".word-review b")].map(el => el.textContent);
        batch.querySelector(".review-words").textContent = "這組再看一次 · " + review.join("、");
      }
      feedback.textContent = correct ? "答對了！讀一次例句，再試下一個。" : "再看一次上面的意思，然後重試。";
      feedback.className = `entry-feedback ${correct ? "is-correct" : "is-incorrect"}`;
      break;
    }
    case "entry-word-next": {
      const fold = t.closest(".entry-fold");
      const practice = t.closest(".entry-word-practice");
      const index = practice ? Number(practice.dataset.index) + 1 : Number(t.closest(".word-batch").dataset.start) + WORD_BATCH;
      const info = wordLesson(fold);
      if (index >= info.n) {
        const next = fold.nextElementSibling;
        const label = next ? `下一課 · ${esc(wordLesson(next).lesson)}` : "接著學生活片語";
        if (!fold.querySelector(".word-finish")) fold.insertAdjacentHTML("beforeend", `<div class="word-finish"><p>試著挑一個剛學的單字，說一句和自己有關的話。</p>
          <button class="btn primary" data-action="next-words">${label}</button>
          <button class="btn" data-action="word-group" data-index="0">再看第一組</button></div>`);
        focusItem(fold.querySelector(".word-finish"));
      } else {
        const batch = showWords(fold, index);
        focusItem(index % WORD_BATCH ? batch.querySelector(".entry-word-practice") : fold.querySelector(".word-steps"));
      }
      break;
    }
    case "next-words": {
      const fold = t.closest(".entry-fold");
      const next = fold.nextElementSibling;
      if (!next) {
        app.querySelector('[data-tab="phrases"]').click();
        focusItem(app.querySelector(".entry-tabs"));
        break;
      }
      fold.open = false;
      next.open = true;
      showWords(next, 0);
      focusItem(next.querySelector("summary"));
      break;
    }
    case "entry-grammar-answer": {
      const feedback = t.closest(".entry-question")?.querySelector(".entry-feedback");
      if (!feedback) break;
      const correct = Number(d.i) === Number(d.answer);
      // A wrong pick is explained (why this option does not fit); the full rule shows once the learner gets it right.
      feedback.textContent = correct ? `答對了。${d.why}` : `再試一次。${d.reason || d.why}`;
      feedback.className = `entry-feedback ${correct ? "is-correct" : "is-incorrect"}`;
      if (!correct && d.reason) { t.classList.add("is-wrong"); t.setAttribute("aria-disabled", "true"); }
      recordProgress({ unit: entryUnitId("grammar", selectedEntryLevel()), lesson: d.topic, item: Number(d.q), seen: true });
      break;
    }
    case "start-reading-rotation": startReadingFull(d.form, true); break;
    case "start-diagnostic": {
      const set = bank.meta.sets.find((s) => s.id === document.getElementById('test-set').value);
      const ids = orderedGroupIds(set.groupIds);
      if (set.id.startsWith('form-') || set.timing) ids.sort((a, b) => groupById(a).part - groupById(b).part);
      startSession("diagnostic", ids, set.durationMin, null, set.id.startsWith('form-') || set.timing ? set.id : null, set.timing);
      break;
    }
    case "start-form": {
      if (d.form === "quick-40" || d.form === "quick-60" || d.form === "mini-ult-1" || d.form === "mini-ult-2" || d.form === "mini-eve" || d.form === "mini-last") { startQuickForm(d.form); break; }
      if (isReadingFullForm(d.form)) { startReadingFull(d.form); break; }
      if (d.form === "mini-listen-15" || d.form === "mini-graphic-24" || d.form === "mini-core-1" || d.form === "mini-core-2" || d.form === "mini-read-12") { startMiniForm(d.form); break; }
      if (/^part(?:[567]|56)-(?:fast-)?\d+$/.test(d.form)) { startPartSet(d.form); break; }
      if (isListeningFullForm(d.form)) { startListeningFull(d.form); break; }
      if (isOfficialForm(d.form)) { startOfficialSet(d.form); break; }
      const set = bank.meta.sets.find((s) => s.id === d.form);
      const ids = orderedGroupIds(set.groupIds).sort((a, b) => groupById(a).part - groupById(b).part);
      startSession('diagnostic', ids, set.durationMin, null, set.id, set.timing);
      break;
    }
    case "begin-reading":
      if (session.phase === 'listening' && confirm('結束聽力並開始閱讀？開始後不能返回聽力。')) {
        startReading(session);
        session.cur = session.groupIds.findIndex((id) => groupById(id).section === 'reading');
        saveSession(); renderTest();
      }
      break;
    case "start-section": {
      const groups = bank.groups.filter((g) => isActiveGroup(g) && g.section === d.section && (d.section !== "listening" || matchesAccent(g)));
      const groupIds = groups.map((g) => g.id);
      const questionCount = groups.reduce((sum, g) => sum + g.questions.length, 0);
      if (!questionCount) break;
      startSession(d.section, groupIds, Math.max(5, Math.ceil(questionCount * 1.2)));
      break;
    }
    case "start-photo": {
      const set = bank.meta.sets.find((item) => item.id === "photo-pilot");
      const ids = set ? orderedGroupIds(set.groupIds).filter((id) => matchesAccent(groupById(id))) : [];
      if (set && ids.length && !session) startSession("practice", ids, set.durationMin);
      break;
    }
    case "resume":
      if (allowSession(session.groupIds)) {
        if (session.official && session.phase === "listening") clearOfficialHold();
        resumeTimer(session);
        saveSession();
        renderTest();
      }
      break;
    case "pause-timer":
      if (session?.official && session.phase === "listening") {
        pauseOfficialPlayback();
        markOfficialHold();
        if (!Number.isFinite(session.pausedRemainingMs)) session.pausedRemainingMs = 1;
        saveSession();
        renderTest();
        break;
      }
      if (pauseTimer(session)) { saveSession(); renderTest(); } else if (remainingMs(session) <= 0) { if (session.phase) renderTest(); else submit(true); }
      break;
    case "leave-test": {
      if (session?.official && session.phase === "listening") {
        pauseOfficialPlayback();
        markOfficialHold();
        if (!Number.isFinite(session.pausedRemainingMs)) session.pausedRemainingMs = 1;
        saveSession();
      } else if (session && pauseTimer(session)) saveSession();
      renderHome();
      break;
    }
    case "official-resume-audio": officialAudioRetry?.(); break;
    case "resume-timer": resumePausedExam(); break;
    case "open-peek":
      if (session.official && !session.peeked) {
        document.getElementById("peek-confirm")?.removeAttribute("hidden");
        break;
      }
      renderPeek();
      break;
    case "cancel-peek": document.getElementById("peek-confirm")?.setAttribute("hidden", ""); break;
    case "confirm-peek":
      session.peeked = true;
      saveSession();
      renderPeek();
      break;
    case "queue-wrong": {
      const question = sessionQuestions().find((item) => item.id === d.q);
      if (!question) break;
      const result = queueWrongReview(wrongQueue, question);
      wrongQueue = result.queue;
      store.set(KEY_WRONG_QUEUE, wrongQueue);
      session.reviewQueued = [...new Set([...(session.reviewQueued ?? []), question.id])];
      saveSession();
      t.disabled = true;
      t.textContent = "已在錯題複習";
      break;
    }
    case "peek-play": playPeek(d.group, t); break;
    case "discard": if (confirm("放棄目前作答進度？")) { pauseOfficialPlayback(); store.del(KEY_SESSION); session = null; renderHome(); } break;
    case "practice": {
      const ids = groupsForSkill(bank, d.skill);
      const n = flatten(bank, ids).length;
      startSession("practice", orderedGroupIds(ids), Math.max(5, Math.ceil(n * 1.2)));
      break;
    }
    case "review-wrong": {
      const qs = flatten(bank).filter((q) => wrongAnswerDue(wrongQueue[q.id]) && (!d.part || q.part === Number(d.part)));
      if (!qs.length) { renderHome(); break; }
      const questionIds = qs.map((q) => q.id);
      const ids = orderedGroupIds([...new Set(qs.map((q) => q.groupId))]);
      startSession("review", ids, Math.max(5, Math.ceil(qs.length * 1.2)), questionIds);
      break;
    }
    case "view": renderResult(store.get(KEY_HISTORY, []).find((h) => h.id === d.id)); break;
    case "toggle-all": renderResult(store.get(KEY_HISTORY, []).find((h) => h.id === d.id), d.all === "1"); break;
    case "home": stopSpeakWrite(); if(window.history.state?.wsTool)window.history.pushState(null,"",location.pathname+location.search); renderHome(); if(spaceId()==="today") window.scrollTo(0, 0); break;
    case "ws-home": case "ws-up": {
      stopSpeakWrite();
      if(d.action==="ws-up" && window.history.state?.wsTool){window.history.back();break;}
      if (d.action==="ws-up" && spaceId()!=="today") {renderHome();break;}
      if (location.hash || window.history.state?.wsTool) window.history.pushState(null, "", location.pathname + location.search);
      renderHome();
      const el = d.action === "ws-up" && document.getElementById(d.target);
      if(el)returnToControl(el);else window.scrollTo(0,0);
      break;
    }
    case "preexam-open": renderPreExam(); break;
    case "preexam-reset": store.set(KEY_PREEXAM, {}); renderPreExam(); break;
    case "start-warmup": {
      const pool = bank.groups.filter((g) => isActiveGroup(g) && g.section === "reading" && g.part === 5);
      if (!pool.length) break;
      const picked = pool.map((g) => [Math.random(), g.id]).sort((a, b) => a[0] - b[0]).slice(0, 10).map((pair) => pair[1]);
      const ids = orderedGroupIds(picked);
      const count = ids.reduce((sum, id) => sum + groupById(id).questions.length, 0);
      startSession("practice", ids, Math.max(5, Math.ceil(count * 0.6)));
      break;
    }
    case "tips": renderTips(); break;
    case "hide-tips": store.set(KEY_TIPS, false); if (session) renderTest(); else renderHome(); break;
    case "show-tips": store.set(KEY_TIPS, true); if (session) renderTest(); else renderHome(); break;
    case "lessons": renderLessons(); break;
    case "eve-study": renderEveStudy(); break;
    case "ultimate": renderUltimate(); resumeUltimate(); break;
    case "portfolio": stopTimer(); audio.stop(); app.innerHTML = portfolioHtml(); window.scrollTo(0, 0); break;
    case "sw-open": renderSpeakWrite(app, store, KEY_SW_DRAFTS); break;
    case "sw-item": audio.stop(); renderSwItem(app, store, KEY_SW_DRAFTS, d.id); recordProgress({ unit: `sw:${d.id}` }); refreshMarks(); break;
    case "sw-timer": case "sw-speak": case "sw-stop": swAction(d.action, d); break;
    case "tone-open": {
      stopTimer(); audio.stop();
      const here = unitPosition(progressNow(), "tone");
      const linked = TONE_SCENARIOS.findIndex(item => item.id === d.id);
      renderToneCalibration(app, true, linked >= 0 ? linked : here?.item ?? 0);
      if (here && linked < 0) unitBanner("tone");
      recordProgress({ unit: "tone", item: toneIndex() });
      break;
    }
    case "mk-copy": case "tone-copy": {
      const label = t.textContent;
      t.disabled = true;
      try {
        await navigator.clipboard.writeText(d.phrase);
        t.textContent = "已複製 ✓";
      } catch {
        t.textContent = "請選取句子手動複製";
      }
      setTimeout(() => { t.textContent = label; t.disabled = false; }, 2200);
      break;
    }
    case "tone-pick": case "tone-next": case "tone-prev": case "tone-reset": case "tone-resume":
      toneAction(app, d.action, d, t);
      if (d.action === "tone-resume" || d.action === "tone-pick" || d.action === "tone-next" || d.action === "tone-prev") recordProgress({ unit: "tone", item: toneIndex(), seen: d.action === "tone-pick" });
      break;
    case "mk-open": stopTimer(); audio.stop(); renderMeetingKit(app, store, "all"); break;
    case "mk-saved": stopTimer(); audio.stop(); renderMeetingKit(app, store, "saved"); break;
    case "mk-tab": case "mk-star": case "mk-speak": meetingAction(app, store, d.action, d, t); break;
    case "home-star": {
      const id = t.closest(".mk-preview").dataset.phraseId;
      const saved = toggleSavedPhrase(store, id);
      const status = t.closest(".mk-preview").querySelector(".home-preview-status");
      status.textContent = saved.has(id) === (t.getAttribute("aria-pressed") === "true")
        ? "無法儲存，請檢查瀏覽器的儲存權限。" : saved.has(id) ? "已加入我的常用句庫。" : "已取消收藏。";
      t.setAttribute("aria-pressed", String(saved.has(id)));
      t.textContent = saved.has(id) ? "★ 已收藏" : "☆ 收藏";
      app.querySelector('[data-action="mk-saved"]').textContent = `★ 我的常用句庫（${saved.size}）`;
      break;
    }
    case "home-mk-speak": {
      const phrase = ALL_MEETING_PHRASES.find(p => p.id === t.closest(".mk-preview").dataset.phraseId);
      const box = t.closest(".mk-preview");
      const status = box?.querySelector(".home-preview-status");
      if (!phrase) break;
      audio.stop();
      if (status) status.textContent = "播放中…";
      playMeetingPhrase(phrase).then((ok) => {
        if (status) status.textContent = ok ? "已播放。可跟著複誦一次。" : "英文配音暫時無法播放，請確認網路後重試。";
      });
      break;
    }
    case "home-mk-copy": {
      const phrase = ALL_MEETING_PHRASES.find(p => p.id === t.closest(".mk-preview").dataset.phraseId);
      const status = t.closest(".mk-preview")?.querySelector(".home-preview-status");
      if (!phrase) break;
      const copy = navigator.clipboard?.writeText(phrase.en);
      const retry = () => { if (status) status.textContent = "請長按或選取上方英文句子複製。"; };
      if (!copy) retry();
      else copy.then(() => { if (status) status.textContent = "已複製，可貼到會議備忘或信件。"; }, retry);
      break;
    }
    case "home-tone-pick": {
      const scenario = TONE_SCENARIOS[0];
      const box = t.closest("[data-tone-preview]");
      const idx = Number(d.i);
      const picked = scenario?.options?.[idx];
      if (!scenario || !box || !picked) break;
      box.querySelectorAll(".home-tone-btn").forEach((btn, i) => {
        const opt = scenario.options[i];
        const toneMeta = TONE_LABELS[opt.tone] || { zh: opt.tone, en: opt.tone };
        const isWellSaid = opt.tone === "wellSaid";
        const isSelected = i === idx;
        btn.classList.toggle("is-picked", isSelected);
        btn.classList.toggle("is-best", isWellSaid);
        btn.classList.toggle("is-miss", isSelected && !isWellSaid);
        btn.innerHTML = `<span class="tone-badge tone-badge-${opt.tone}">${esc(toneMeta.zh)}</span><span class="home-tone-say" lang="en">${esc(opt.text)}</span>`;
      });
      const result = box.querySelector(".home-tone-result");
      if (result) {
        const prefix = picked.tone === "wellSaid" ? "✓ 這正是外商高階溝通的精準語氣：" : "💡 試試對比旁邊的 Well Said 專業版：";
        result.hidden = false;
        result.className = `home-tone-result ${picked.tone === "wellSaid" ? "is-best" : "is-info"}`;
        result.innerHTML = `<p class="home-tone-verdict"><strong>${prefix}</strong>${esc(picked.verdictZh)}</p><p class="home-tone-takeaway">${esc(scenario.takeawayZh)}</p>`;
      }
      break;
    }
    case "industry-open": renderIndustryPacks(); break;
    case "industry-pack": {
      const unit = `industry:${d.pack}`;
      const here = unitPosition(progressNow(), unit);
      renderIndustryPack(d.pack);
      if (here) { unitBanner(unit); if (here.item > 0) focusItem(app.querySelectorAll(".phrase-quiz")[here.item]); }
      recordProgress({ unit });
      break;
    }
    case "reading-skim":
    case "skim-jump":
      stopTimer(); audio.stop();
      app.querySelector("audio[data-lesson-audio]")?.pause();
      app.innerHTML = `<div class="row"><button class="btn" data-action="lessons">聽力小課程</button><button class="btn" data-action="home">回首頁</button></div>${readingSkimHtml()}`;
      window.scrollTo(0,0);
      break;
    case "eve-pick": {
      evePick(d);
      if (app.querySelector(".section-kicker")?.textContent.includes("DAILY PICK")) {
        const boxes = [...app.querySelectorAll(".eve-q")];
        const index = boxes.findIndex((box) => box.dataset.q === d.q);
        if (index >= 0) recordProgress({ unit: "ultimate", item: index, seen: true, n: boxes.length });
      }
      break;
    }
    case "resume-go": goToPosition(currentPosition(progressNow())); break;
    case "resume-restart": goToPosition(startPosition(d.unit ?? currentPosition(progressNow())?.unit)); break;
    case "lesson-play": {
      const player = t.closest('.lesson-card').querySelector('audio');
      if (!player.paused) { player.pause(); break; }
      player.play().catch((err) => { if (err.name !== 'AbortError') lessonFailed(player); });
      break;
    }
    case "lesson-retry": {
      const card = t.closest('.lesson-card');
      const player = card.querySelector('audio');
      card.querySelector('.lesson-status').textContent = '';
      player.load();
      player.play().catch((err) => { if (err.name !== 'AbortError') lessonFailed(player); });
      break;
    }
    case "sample": sampleVoice(d.role, t); break;
    case "retry-voices": fillVoices(); break;
    case "reset-role-voices": for (const role of ['M', 'W', 'N']) audio.setPref(role, ''); fillVoices(); break;
    case "play": playGroup(d.group, t); break;
    case "stop-play": cancelPlayback(); break;
    case "reset-plays": if (allowsReplay(session) && !activePlay) { session.plays[d.group] = 0; saveSession(); renderTest(); } break;
    case "copy-link": {
      const input = document.getElementById('external-link');
      const feedback = document.getElementById('copy-status');
      const done = ok => { feedback.textContent = ok ? '已複製，請自行貼到外部 Chrome。' : '複製失敗，請長按上方連結手動複製。'; };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(input.value).then(() => done(true), () => done(false));
      else { input.select(); try { done(document.execCommand('copy')); } catch { done(false); } }
      break;
    }
    case "pick": pick(d.q, Number(d.i)); break;
    case "flag": toggleFlag(d.q); break;
    case "prev": go(-1); break;
    case "next": go(1); break;
    case "jump": if (!session.phase || groupById(d.group)?.section === session.phase) { session.cur = session.groupIds.indexOf(d.group); saveSession(); renderTest(); } break;
    case "submit": submit(false); break;
    case "wrong-reason": {
      if (!WRONG_REASONS.some(([id]) => id === d.reason)) break;
      const reasons = store.get(KEY_WRONG_REASONS, {});
      reasons[d.q] = d.reason;
      store.set(KEY_WRONG_REASONS, reasons);
      const group = t.closest('.wrong-reasons');
      for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === t));
      group.querySelector('[data-reason-status]').textContent = '已儲存';
      break;
    }
    case "vocab-filter": store.set(KEY_VOCAB_LEVEL, d.vocabFilter); paintVocab(); break;
    case "grammar-answer": {
      const topic = GRAMMAR.find((x) => x.id === d.topic);
      const item = topic?.quiz[Number(d.q)];
      const box = t.closest("[data-grammar-quiz]");
      if (!item || !box) break;
      const picked = Number(d.i);
      const right = picked === item.answer;
      box.querySelectorAll("[data-action='grammar-answer']").forEach((button, index) => {
        button.classList.toggle("grammar-correct", index === item.answer);
        button.classList.toggle("grammar-wrong", index === picked && !right);
      });
      const feedback = box.querySelector(".grammar-feedback");
      if (feedback) feedback.textContent = `${right ? "答對了。" : `答錯了，正確答案是 ${String.fromCharCode(65 + item.answer)}。`}${item.why}`;
      feedback?.scrollIntoView({ block: "nearest" });
      box.dataset.outcome = right ? "right" : "retry";
      const drill = box.closest(".grammar-drill");
      if (drill) practiceRecap(drill, ".grammar-quiz", drill.querySelector(".drill-actions"), "這輪文法");
      const saved = grammarProgress();
      saved[item.q] = right;
      store.set(KEY_GRAMMAR, saved);
      const count = app.querySelector(`[data-grammar-progress="${topic.id}"]`);
      if (count) count.textContent = `${grammarRight(topic, saved)}/${topic.quiz.length}`;
      const totalRight = grammarRightTotal(saved);
      app.querySelectorAll("[data-grammar-total]").forEach((el) => { el.textContent = totalRight; });
      const bar = app.querySelector("[data-grammar-bar]");
      if (bar) bar.value = totalRight;
      break;
    }
    case "grammar-drill": renderGrammarDrill(); break;
    case "grammar-ref": renderReference("grammar"); break;
    case "phrases-ref": renderReference("phrases"); break;
    case "flash-quick": {
      // Ten new picks on top of whatever was already introduced today, plus any picks that are due.
      const progress = store.get(KEY_FLASHCARDS, {});
      const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
      const introduced = Object.values(progress).filter((x) => x.introducedAt >= dayStart.getTime()).length;
      flashQueue = selectCards(flashItems, progress, { level: "pick", category: "all", limit: introduced + 10 });
      flashRevealed = false; flashRender(); break;
    }
    case "plan-toggle": store.set(KEY_PLAN_DONE, toggleDone(store.get(KEY_PLAN_DONE, {}), toISO(), d.key)); paintPlan(); break;
    case "part-guide": renderPartGuide(); break;
    case "guide-jump": document.getElementById(d.target)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); break;
    case "guide-tick": {
      const seen = partGuideSeen();
      if (t.checked) seen[d.part] = true; else delete seen[d.part];
      store.set(KEY_PART_GUIDE, seen);
      app.querySelectorAll("[data-guide-done]").forEach((el) => { el.textContent = PART_GUIDE.filter((p) => seen[p.part]).length; });
      break;
    }
    case "start-not": startNotPractice(); break;
    case "speed-start": startSpeedDrill(d.mode || null); break;
    case "speed-answer": speedAnswer(Number(d.i)); break;
    case "speed-next": speedNext(); break;
    case "speed-replay": if (!speed.locked) speakSpeedPrompt(); break;
    case "speed-voice": if (!speed.locked) { store.set(KEY_SPEED_VOICE, d.on === "1"); audio.stop(); speed.token += 1; clearInterval(speed.timer); renderSpeedItem(); } break;
    case "speed-quit": speedStop(); renderHome(); break;
    case "toggle-focus": { store.set(KEY_HOME_FOCUS, !homeFocus()); renderHome(true); break; }
    case "offline-download": startOfflineDownload(); break;
    case "offline-cancel": offline.controller?.abort(); break;
    case "toggle-calls": {
      const calls=document.getElementById("home-speaking");
      calls.hidden=!calls.hidden;
      t.setAttribute("aria-expanded",String(!calls.hidden));
      if(!calls.hidden)calls.scrollIntoView({block:"nearest"});
      break;
    }
    case "home-jump": {
      const el = document.getElementById(d.target);
      if(el && el.closest(".today-extra"))app.querySelector(".day-tabs")?.expandToday?.();
      // Open the target and every fold around it (the TOEIC area has folds inside a fold).
      for (let fold = el?.closest?.("details"); fold; fold = fold.parentElement?.closest?.("details")) {
        if (!fold.open) { fold.open = true; wakeImages(fold); }
      }
      focusItem(el);
      break;
    }
    case "vocab-open": {
      flashSetup();
      break;
    }
    case "flash-setup": flashSetup(); break;
    case "flash-start": {
      const options = { level: document.getElementById('flash-level').value, category: document.getElementById('flash-category').value, limit: Math.max(0, Math.min(100, Number(document.getElementById('flash-limit').value) || 0)) };
      store.set(KEY_FLASH_OPTIONS, options);
      flashQueue = selectCards(flashItems, store.get(KEY_FLASHCARDS, {}), options);
      flashRevealed = false; flashRender(); break;
    }
    case "flash-flip": flashRevealed = true; flashRender(); break;
    case "flash-speak": {
      const item = flashQueue[0];
      if (item) audio.playFlashPronunciation(item.word).then(ok => { const status = document.getElementById('flash-audio-status'); if (status) status.textContent = ok ? '' : audio.errorMessage(); });
      break;
    }
    case "flash-rate": {
      const item = flashQueue[0];
      if (!item || !flashRevealed || !['again', 'hard', 'good'].includes(d.rating)) break;
      const progress = store.get(KEY_FLASHCARDS, {});
      progress[item.word] = rateCard(progress[item.word], d.rating);
      try { localStorage.setItem(KEY_FLASHCARDS, JSON.stringify(progress)); }
      catch { document.getElementById('flash-save-status').textContent = '無法儲存進度，請檢查瀏覽器儲存空間或隱私設定後重試。'; break; }
      flashQueue.shift(); flashRevealed = false; flashRender(); break;
    }
    case "vocab-gold": {
      store.set(KEY_VOCAB_LEVEL, "900");
      paintVocab();
      const list = app.querySelector(".vocabulary-list");
      if (list) { list.open = true; list.scrollIntoView({ block: "start" }); }
      break;
    }
  }
  // Meeting tabs and tone answers redraw their page. Keep a way back to the source lesson.
  if (relatedTitle && (d.related || d.action.startsWith("mk-") || d.action.startsWith("tone-")) &&
      !app.querySelector('[data-action="back-to-business"]')) {
    app.insertAdjacentHTML("afterbegin", `<button type="button" class="btn small business-return" data-action="back-to-business" data-title="${esc(relatedTitle)}">← 回到「${esc(relatedTitle)}」</button>`);
  }
});

// The level guide remembers whether the visitor folded it (toggle does not bubble, so listen in the capture phase).
app.addEventListener("toggle", (e) => {
  if (e.target?.id === "learn-start" && e.target.open && e.target.querySelector("summary") === document.activeElement) focusItem(e.target);
  if (e.target?.id === "level-guide") store.set(LEVEL_GUIDE_KEY, { open: e.target.open });
  const node = e.target;
  if (!node?.open || progressQuiet || !node.matches) return;
  // Opening a lesson or a "try to recall" item is the learner's own action (toggle does not bubble, so this is in the capture phase).
  if (node.matches("#entry-content details.entry-fold") && entryTab !== "phrases") {
    const unit = entryUnitId(entryTab, selectedEntryLevel());
    const desc = getUnit(unit);
    const lesson = desc?.lessons[[...app.querySelectorAll("#entry-content details.entry-fold")].indexOf(node)];
    if (lesson && entryTab === "words") {
      const saved = progressNow().units[unit]?.lessons?.[lesson.id]?.last ?? 0;
      if (saved > 0 && saved < lesson.wordCount) showWords(node, saved, false);
      recordProgress({ unit, lesson: lesson.id, item: saved, seen: true });
    } else if (lesson) recordProgress({ unit, lesson: lesson.id });
  } else if (node.matches("#entry-content details.entry-cloze")) {
    recordProgress({ unit: entryUnitId("phrases", selectedEntryLevel()), lesson: "_", item: [...app.querySelectorAll("#entry-content details.entry-cloze")].indexOf(node), seen: true });
  } else if (node.matches("details.phrase-quiz") && currentPackId) {
    recordProgress({ unit: `industry:${currentPackId}`, lesson: "_", item: [...app.querySelectorAll("details.phrase-quiz")].indexOf(node), seen: true });
  }
}, true);
app.addEventListener("change", (e) => {
  if (e.target.dataset?.action === "preexam-tick") {
    const ticks = preExamTicks();
    if (e.target.checked) ticks[e.target.dataset.id] = true; else delete ticks[e.target.dataset.id];
    store.set(KEY_PREEXAM, ticks);
    const done = PREEXAM_BLOCKS.reduce((sum, block) => sum + block.items.filter((item) => ticks[item.id]).length, 0);
    app.querySelectorAll("[data-preexam-done]").forEach((el) => { el.textContent = done; });
    return;
  }
  if (typeof e.target.name === "string" && e.target.name.startsWith("mock-section")) { store.set(KEY_MOCK_SECTION, selectMockSection(e.target.value)); renderHome(true); return; }
  if (e.target.id === "paper-preview") { store.set(KEY_PAPER_PREVIEW, e.target.checked); const card = document.querySelector(".preview-card"); if (card) card.hidden = !e.target.checked; return; }
  if (e.target.id === "type-mode") { store.set(KEY_TYPE_MODE, normalizeTypeMode(e.target.value)); applyTypeMode(); return; }
  if (e.target.id === "accent-filter") { store.set(KEY_ACCENT, e.target.value); renderHome(true); return; }
  if (e.target.dataset.action === "listen-rate") { audio.setListenRate(Number(e.target.value)); return; }
  if (e.target.id === 'speech-rate') audio.setRate(Number(e.target.value));
  const s = e.target.closest("select[data-voice]");
  if (s) { audio.setPref(s.dataset.voice, s.value); fillVoices(); }
});

app.addEventListener('error', (e) => {
  if (!e.target.matches?.('audio[data-lesson-audio]')) return;
  lessonFailed(e.target);
}, true);
// The reload button only appears when a lesson could not be played.
function lessonFailed(player) {
  const card = player.closest('.lesson-card');
  card.querySelector('.lesson-status').textContent = '音檔載入失敗，請檢查連線後按「重新載入並播放」。';
  card.querySelector('[data-action="lesson-retry"]').hidden = false;
  card.querySelector('.lesson-play').hidden = true;
}
function labelLessonPlay(player) {
  player.closest('.lesson-card').querySelector('.lesson-play').textContent = !player.paused ? '❚❚　暫停'
    : player.currentTime > 0 && !player.ended ? '▶　繼續播放' : '▶　播放這一課';
}
app.addEventListener('pause', (e) => {
  if (e.target.matches?.('audio[data-lesson-audio]')) labelLessonPlay(e.target);
}, true);

app.addEventListener('play', (e) => {
  if (!e.target.matches?.('audio[data-lesson-audio]')) return;
  for (const player of app.querySelectorAll('audio[data-lesson-audio]')) if (player !== e.target) player.pause();
  const card = e.target.closest('.lesson-card');
  card.querySelector('.lesson-status').textContent = '';
  labelLessonPlay(e.target);
}, true);
// Sound is really coming out: put the play button back after a reload.
app.addEventListener('playing', (e) => {
  if (!e.target.matches?.('audio[data-lesson-audio]')) return;
  const card = e.target.closest('.lesson-card');
  card.querySelector('.lesson-play').hidden = false;
  card.querySelector('[data-action="lesson-retry"]').hidden = true;
}, true);

init();

// Every page below home gets the same back bar (course pages draw their own from the breadcrumb).
function ensureBackbar() {
  const bar = backbarFor(app, homeSpot);
  if (!bar) return;
  const parents = new Set(bar.remove.map((el) => el.parentElement));
  for (const el of bar.remove) el.remove();
  for (const box of parents) if (box && box !== app && !box.children.length && !box.textContent.trim()) box.remove();
  for (const row of app.querySelectorAll(".page-head-row, .ref-top")) if (!row.querySelector("button, a")) row.remove();
  app.insertAdjacentHTML("afterbegin", bar.html);
}
if (typeof MutationObserver === "function") new MutationObserver(ensureBackbar).observe(app, { childList: true });
ensureBackbar();
