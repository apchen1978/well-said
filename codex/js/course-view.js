import {historyData} from "./adaptive.js";
import {rating} from "./adaptive-ui.js";
import {warmup,postcard,recordStop,observe} from "./pathways.js";
import {practiceRate,preferences} from "./learning-prefs.js";
// course-view.js: renders the structured curriculum (#learn routes) and runs its lessons.
// Hub (#learn) → track (#learn/vocab) → lesson (#learn/vocab/<lessonId>).
import * as audio from "./audio.js";
import { ZH } from "./eve-zh.js";
import {
  TRACKS, trackLevels, findLesson, nextLesson, allLessons, loadProgress, saveProgress, markDone, levelStats, trackStats,
} from "./course.js";
import {
  itemKey, loadSrs, saveSrs, recordAnswer, dueKeys, learnedCount, loadSaved, toggleSaved, savedKeys, spellingMatches, questionKind, clozeParts, REVIEW_SIZE, loadSenses, setSense, withSense, grammarKey, recordGrammar,
} from "./course-srs.js";
import { GRAMMAR_WRONG } from "./grammar-why.js";
import { segment, keyWords, articleMetrics } from "./course-glossary.js";
import { READING_SUMMARY } from "./reading-summaries.js";
import { PLACEMENT_TRACKS, buildPlacement, placementResult, loadPlacement, savePlacement } from "./course-placement.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes, goalHtml, goalNoteHtml, nextGoal, minutesOn, streak } from "./course-goal.js";
import { courseReturn, returnPlan, planHtml, offersAgain } from "./return-plan.js";
import { progress as conversations } from "./conversation-progress.js";
import { voiceDay, lastRead } from "./voice-day.js";
import { lessons as talks } from "./conversations.js";
import { dueTalks, talkCardHtml } from "./conversation-review.js";
import { weekRecap, recapHtml, rangeLabel, saveRecapImage } from "./course-recap.js";
import { mgReason, mgHtml, animateMg } from "./course-mg.js";
import { backbarHtml } from "./backbar.js";
import { depthFor, clipFor, recallHtml, beforeHtml, useHtml, demoHtml, contrastHtml, changeHtml, nextStepHtml } from "./lesson-depth.js";
import { ARTICLE_PRACTICE, SCENE_READING, WARMUP_READING, linkHtml } from "./reading-links.js";
import { WARMUPS, INTROS, INTRO_FIELDS, loadIntro, saveIntro, fillParts, fillText, fillZh } from "./biz-warmup.js";

const SRS_TRACKS = new Set(["vocab", "phrase"]);
// Tracks with a "今日複習": the card tracks, plus grammar (only questions you missed).
const REVIEW_TRACKS = new Set([...SRS_TRACKS, "grammar"]);
const canSpeak = () => { try { return audio.supported(); } catch { return false; } };

// term key → item, across every level of a card track (for review sessions and the word list).
function itemIndex(levels, trackId) {
  const map = new Map();
  for (const lesson of allLessons(levels)) for (const item of lesson.items ?? []) map.set(itemKey(trackId, item.term), { item, level: lesson.level });
  return map;
}
function practiceLesson(track, levels, mode) {
  const index = itemIndex(levels, track.id);
  const keys = mode === "review" ? dueKeys(loadSrs(), track.id) : savedKeys(track.id);
  const senses = loadSenses();
  const picked = keys.map((key) => index.get(key) && { ...index.get(key), item: withSense(index.get(key).item, key, senses) }).filter(Boolean).slice(0, mode === "review" ? REVIEW_SIZE : 30);
  const title = mode === "review" ? "今日複習" : "我的生字本";
  const unit = { no: mode === "review" ? "RV" : "★", title: mode === "review" ? "間隔複習" : "收藏的字", titleEn: "" };
  const level = { label: track.title, units: levels.flatMap((l) => l.units) };
  return { id: mode, kind: "cards", practice: mode, title, titleEn: "", items: picked.map((p) => p.item), level, unit, minutes: Math.max(3, picked.length) };
}

// One grammar question as a quiz item; key ties it to the review.
function grammarQuestion(lesson, qi) {
  const q = lesson.topic.quiz[qi];
  return { prompt: q.q, options: q.options, answer: q.answer, why: q.why, whyWrong: q.wrong ?? GRAMMAR_WRONG[lesson.topic.id]?.[qi], key: lesson.kind === "grammar" ? grammarKey(lesson.id, qi) : null, missOnly: true, rule: lesson.topic.rule, topic: lesson.topic.title, zh: q.zh };
}
function grammarReviewLesson(track, levels) {
  const byKey = new Map();
  for (const lesson of allLessons(levels)) (lesson.topic?.quiz ?? []).forEach((_, qi) => byKey.set(grammarKey(lesson.id, qi), [lesson, qi]));
  const quiz = dueKeys(loadSrs(), track.id).map((key) => byKey.get(key)).filter(Boolean).slice(0, REVIEW_SIZE).map(([lesson, qi]) => grammarQuestion(lesson, qi));
  const level = { label: track.title, units: [] };
  return { id: "review", kind: "grammar-review", practice: "review", title: "今日複習", titleEn: "", quiz, level, unit: { no: "RV", title: "答錯過的文法題", titleEn: "" }, minutes: Math.max(3, quiz.length) };
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LEVEL_PREF = "wellsaid.course.level.v1";
let readingGroups = null;
let readingLoad = null;
let lessonState = null;
let placementState = null;

const trackById = (id) => TRACKS.find((track) => track.id === id) ?? null;

async function loadReading() {
  if (readingGroups) return readingGroups;
  readingLoad ??= fetch("data/questions.json").then((r) => r.json()).then((data) => (readingGroups = data.groups ?? []));
  return readingLoad;
}

function levelsFor(trackId) {
  return trackLevels(trackId, trackId === "reading" ? readingGroups : null);
}

function preferredLevel(trackId, levels) {
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(LEVEL_PREF) ?? "{}") ?? {}; } catch { /* optional */ }
  return levels.find((level) => level.id === prefs[trackId]) ?? levels[0];
}
function rememberLevel(trackId, levelId) {
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(LEVEL_PREF) ?? "{}") ?? {}; } catch { /* optional */ }
  prefs[trackId] = levelId;
  try { localStorage.setItem(LEVEL_PREF, JSON.stringify(prefs)); } catch { /* optional */ }
}

const ring = (done, total, size = 44) => {
  const r = size / 2 - 4, c = 2 * Math.PI * r, p = total ? done / total : 0;
  return `<svg class="cx-ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="cx-ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="cx-ring-fg" ${p ? "" : "stroke-opacity=\"0\""} stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
};
const bar = (done, total) => `<span class="cx-bar" aria-hidden="true"><i style="width:${total ? Math.round((done / total) * 100) : 0}%"></i></span>`;
const icon = {
  vocab: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 9h5M9 12.5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  phrase: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 9h7M8.5 12h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  grammar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l5.5-14h3L19 19M7.6 13.5h8.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  biz: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  reading: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7.5 4.5 4 4.8v13c3.5-.3 6 .2 8 1.7 2-1.5 4.5-2 8-1.7v-13c-3.5-.3-6 .2-8 1.7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6.5v13" stroke="currentColor" stroke-width="1.6"/></svg>`,
};

function go(hash) {
  if (location.hash !== hash) {
    const from=history.state?.courseFrom;
    if(from && from===hash){history.back();return}
    const list=document.querySelector(".cx-units");
    const exact=list && [...list.querySelectorAll(".cx-lesson")].find(l=>l.hash===hash);
    if(exact){
      history.replaceState({lessonAnchor:hash},"",location.href);
      history.pushState({courseFrom:location.hash},"",hash);
    }else history.pushState(null,"",hash);
  }
  renderCourseRoute(document.getElementById("app"));
  window.scrollTo(0, 0);
}

// ---------- home section ----------
const trackGoal = {
  vocab:"用例句記單字", phrase:"練常用搭配和改寫", grammar:"用規則找出語病",
  reading:"讀懂郵件與公告", biz:"練報價和開會用語"
};
export function courseHomeHtml() {
  const progress = loadProgress();
  const srs = loadSrs();
  const cards = TRACKS.map((track) => {
    const levels = track.id === "reading" ? null : levelsFor(track.id);
    const stats = levels ? trackStats(levels, progress) : null;
    const meta = stats ? `${stats.units} 單元 · ${stats.total} 課` : "單篇 → 雙篇 → 三篇";
    return `<a class="cx-track-card cx-${track.color}" href="#learn/${track.id}" data-action="course-open" data-track="${track.id}">
      <span class="cx-track-icon">${icon[track.id]}</span>
      <span class="cx-track-text"><b>${esc(track.title)}</b><small>${esc(track.titleEn)}</small></span>
      <span class="track-goal">${trackGoal[track.id]}</span>
      <span class="cx-track-meta">${esc(meta)}${stats && stats.done ? ` · 完成 ${stats.done}` : ""}${REVIEW_TRACKS.has(track.id) && dueKeys(srs, track.id).length ? ` · <b class="cx-due">待複習 ${dueKeys(srs, track.id).length}</b>` : ""}</span>
    </a>`;
  }).join("");
  return `<section class="card cx-home" id="nav-course" aria-labelledby="cx-home-title">
    <header class="library-intro">
      <div><p class="cx-eyebrow">THE LIBRARY</p>
        <h2 id="cx-home-title" class="cx-h2">分級課程與複習</h2>
        <p>每課 3–10 分鐘，從例句學會怎麼用。</p>
      </div>
      <img class="feature-art" src="images/home-library-480.webp" srcset="images/home-library-480.webp 480w, images/home-library.webp 880w" sizes="(max-width: 640px) 92vw, 520px" width="880" height="586" loading="lazy" decoding="async" alt="">
    </header>
    ${todayHtml(progress, srs)}
    <h3 class="cx-home-sub">五大課程 <span class="cx-muted">依程度選課，學完做個小測驗。</span></h3>
    <div class="cx-track-grid">${cards}</div>
    <a class="cx-link" href="#learn" data-action="course-hub">看完整課程地圖 →</a>
  </section>`;
}

// Only a returning reader needs the larger reading index to name their next article.
export function refreshPlan(root, recent, opened, now = Date.now()) {
  const progress = loadProgress();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate()-1);
  const readId = lastRead(yesterday);
  const plan = returnPlan({
    progress, srs:loadSrs(), conversation:conversations(), daily:loadDaily(),
    voice:voiceDay(new Date(now)), previousVoice:voiceDay(yesterday), read:talks.find(l=>l.id===readId),
    recent, opened, groups:readingGroups, now
  });
  const html = planHtml(plan, preferences().routes.length>0 && !historyData().off);
  if (root.innerHTML !== html) root.innerHTML = html;
  if (progress.last?.track === "reading" && progress[progress.last.lesson]?.done && !readingGroups && !readingLoad) {
    loadReading().then(() => {
      if (root.isConnected) root.dispatchEvent(new Event("reading-ready"));
    }).catch(() => { readingLoad = null; });
  }
  return plan.refreshAt;
}

// Home "today" row: where you left off, and what is due for review across tracks.
export function todayHtml(progress = loadProgress(), srs = loadSrs()) {
  const last = courseReturn(progress, readingGroups);
  const resume = last
    ? `<button type="button" class="cx-today-card cx-today-go" data-action="course-go" data-hash="${esc(last.hash)}"><span class="cx-eyebrow">${last.label}</span><b>${esc(last.title ?? "")}</b><small>${esc(trackById(last.track).title)}${last.level ? ` · ${esc(last.level)}` : ""}</small><span class="cx-today-arrow" aria-hidden="true">→</span></button>`
    : `<button type="button" class="cx-today-card cx-today-go" data-action="course-go" data-hash="#learn/vocab/placement"><span class="cx-eyebrow">選做 · 約 2 分鐘</span><b>單字程度測驗</b><small>12 題，找出該從哪一級開始；也可以直接進課程</small><span class="cx-today-arrow" aria-hidden="true">→</span></button>`;
  const due = [...REVIEW_TRACKS].map((id) => [id, dueKeys(srs, id).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const total = due.reduce((sum, [, n]) => sum + n, 0);
  const talks = dueTalks(srs).length;
  const review = total
    ? `<button type="button" class="cx-today-card cx-today-review" data-action="course-go" data-hash="#learn/${due[0][0]}/review"><span class="cx-eyebrow">到期複習</span><b>${total} 個到期</b><small>${due.map(([id, n]) => `${esc(trackById(id).title)} ${n}`).join(" · ")}</small><span class="cx-today-arrow" aria-hidden="true">↻</span></button>`
    : talks ? "" : `<div class="cx-today-card cx-today-idle"><span class="cx-eyebrow">到期複習</span><b>${last ? "目前沒有到期項目" : "今天沒有到期的字"}</b><small>單字、片語、文法錯題和會話會自動排進複習</small></div>`;
  return `<div class="cx-today">${resume}${talks ? talkCardHtml(talks) : ""}${review}</div>${goalHtml()}`;
}

// ---------- routing ----------
export function isCourseHash(hash = location.hash) { return /^#learn(\/|$)/.test(hash); }

export function renderCourseRoute(app) {
  const m = /^#learn(?:\/([a-z]+))?(?:\/([\w.-]+))?$/.exec(location.hash);
  if (!m) return false;
  audio.stop();
  const [, trackId, lessonId] = m;
  if (!trackId) { renderHub(app); return true; }
  if (trackId === "recap") { renderRecap(app); return true; }
  const track = trackById(trackId);
  if (!track) { renderHub(app); return true; }
  if (trackId === "reading" && !readingGroups) {
    app.innerHTML = `<section class="cx-page"><div class="cx-loading" role="status">正在載入閱讀文章…</div></section>`;
    loadReading().then(() => renderCourseRoute(app)).catch(() => {
      app.innerHTML = `<section class="cx-page"><div class="cx-loading" role="alert">閱讀文章暫時載不到，請確認連線後再試一次。<button class="cx-btn" data-action="course-hub">回課程地圖</button></div></section>`;
    });
    return true;
  }
  if (!lessonId) { renderTrack(app, track); return true; }
  const levels = levelsFor(trackId);
  if (trackId === "grammar" && lessonId === "cards") { renderRuleCards(app, track); return true; }
  if (lessonId === "placement" && PLACEMENT_TRACKS.has(trackId)) { startPlacement(app, track, levels); return true; }
  if (trackId === "grammar" && lessonId === "review") {
    const practice = grammarReviewLesson(track, levels);
    if (!practice.quiz.length) { renderTrack(app, track); return true; }
    startLesson(app, track, levels, practice);
    return true;
  }
  if (SRS_TRACKS.has(trackId) && (lessonId === "review" || lessonId === "saved")) {
    const practice = practiceLesson(track, levels, lessonId);
    if (!practice.items.length) { renderTrack(app, track); return true; }
    startLesson(app, track, levels, practice);
    return true;
  }
  if (trackId === "biz" && lessonId === "warmup") { renderWarmupChooser(app, track); return true; }
  if (trackId === "biz" && lessonId === "intro") { renderIntro(app, track); return true; }
  const wm = trackId === "biz" && /^(warmup|drill)\.([a-z]+)$/.exec(lessonId);
  const warm = wm && WARMUPS.find((w) => w.id === wm[2]);
  if (warm) {
    if (wm[1] === "warmup") renderWarmup(app, track, warm);
    else startLesson(app, track, levels, warmupDrill(warm));
    return true;
  }
  if (lessonId.startsWith("again.")) {
    const lesson = findLesson(levels, lessonId.slice(6));
    if (lesson && depthFor(lesson.id)?.again) { lessonState = { app, track, levels, lesson, phase: "again" }; renderAgain(); return true; }
  }
  const lesson = findLesson(levels, lessonId);
  if (!lesson) { renderTrack(app, track); return true; }
  startLesson(app, track, levels, lesson);
  return true;
}

// The back bar goes one level up the breadcrumb (from the course map: back to the home page's course section).
function crumbs(parts) {
  const up = [...parts].reverse().find(([, hash]) => hash);
  const parent = up ? { label: up[0], action: "course-go", data: { hash: up[1] } } : { label: "課程", action: "ws-up", data: { target: "nav-course" } };
  return `${backbarHtml(parent)}<nav class="cx-crumbs" aria-label="課程位置"><a href="#" data-action="course-home">首頁</a>${parts.map(([label, hash]) => hash ? `<span aria-hidden="true">›</span><a href="${hash}" data-action="course-go" data-hash="${hash}">${esc(label)}</a>` : `<span aria-hidden="true">›</span><span aria-current="page">${esc(label)}</span>`).join("")}</nav>`;
}

// ---------- hub ----------
function renderHub(app) {
  const progress = loadProgress();
  const last = courseReturn(progress, readingGroups);
  const rows = TRACKS.map((track) => {
    const levels = track.id === "reading" && !readingGroups ? null : levelsFor(track.id);
    const stats = levels ? trackStats(levels, progress) : null;
    const levelChips = levels ? levels.map((level) => `<span class="cx-chip">${esc(level.label)}</span>`).join("") : `<span class="cx-chip">單篇</span><span class="cx-chip">雙篇</span><span class="cx-chip">三篇</span><span class="cx-chip">貿易</span>`;
    return `<article class="cx-hub-track cx-${track.color}">
      <div class="cx-hub-head"><span class="cx-track-icon">${icon[track.id]}</span><div><h2>${esc(track.title)} <span lang="en">${esc(track.titleEn)}</span></h2><p>${esc(track.tagline)}</p></div>
      ${stats ? `<div class="cx-hub-ring">${ring(stats.done, stats.total, 56)}<span><b>${Math.round((stats.done / stats.total) * 100)}%</b></span></div>` : ""}</div>
      <div class="cx-chips">${levelChips}${REVIEW_TRACKS.has(track.id) && dueKeys(loadSrs(), track.id).length ? `<span class="cx-chip cx-chip-due">↻ 待複習 ${dueKeys(loadSrs(), track.id).length}</span>` : ""}</div>
      <div class="cx-hub-foot"><span class="cx-muted">${stats ? `${stats.units} 個單元 · ${stats.total} 課${stats.done ? ` · 已完成 ${stats.done}` : ""}` : "依篇數分級，依文件類型分單元"}</span><button type="button" class="cx-btn cx-primary" data-action="course-open" data-track="${track.id}">進入${esc(track.title)}</button></div>
    </article>`;
  }).join("");
  const resume = last && trackById(last.track) ? `<button type="button" class="cx-resume" data-action="course-go" data-hash="${esc(last.hash)}"><span class="cx-eyebrow">${last.label}</span><b>${esc(last.title ?? "")}</b><span class="cx-muted">${esc(trackById(last.track).title)} · ${esc(last.level ?? "")}</span><span class="cx-resume-go" aria-hidden="true">→</span></button>` : "";
  app.innerHTML = `<section class="cx-page">${crumbs([["課程地圖", null]])}
    <header class="cx-hero"><p class="cx-eyebrow">WELL SAID CURRICULUM</p><h1 class="cx-h1">課程地圖</h1>
      <p class="cx-lead">挑一科，選程度，從第一堂還沒完成的課開始。先看例句，再做小測驗，完成後會打勾。</p></header>
    ${resume}
    <div class="cx-hub-list">${rows}</div>
    <p class="cx-footnote">內容皆為原創練習；進度只存在這台裝置的瀏覽器。</p>
  </section>`;
}

// ---------- placement ----------
function placementCard(track, levels, progress) {
  if (!PLACEMENT_TRACKS.has(track.id)) return "";
  const saved = loadPlacement()[track.id];
  const label = (id) => levels.find((l) => l.id === id)?.label ?? id;
  if (saved) {
    return `<p class="cx-place-line">程度測驗建議：<b>${esc(label(saved.level))}</b>${saved.allPassed ? "（三級都答得不錯）" : ""} · <a href="#learn/${track.id}/placement" data-action="course-go" data-hash="#learn/${track.id}/placement">重新測一次</a></p>`;
  }
  const started = allLessons(levels).some((lesson) => progress[lesson.id]?.done);
  if (started) return `<p class="cx-place-line">不確定自己在哪一級？<a href="#learn/${track.id}/placement" data-action="course-go" data-hash="#learn/${track.id}/placement">做 2 分鐘程度測驗</a></p>`;
  const n = track.id === "vocab" ? 12 : 9;
  return `<button type="button" class="cx-place-card" data-action="course-go" data-hash="#learn/${track.id}/placement"><span class="cx-practice-icon" aria-hidden="true">◎</span><span><b>不知道從哪一級開始？</b><small>${n} 題、約 2 分鐘，測完直接帶你到建議的程度</small></span><span class="cx-today-arrow" aria-hidden="true">→</span></button>`;
}

function startPlacement(app, track, levels) {
  audio.stop();
  placementState = { app, track, levels, questions: buildPlacement(track.id, levels), answers: [], result: null };
  renderPlacement();
}

function renderPlacement() {
  const st = placementState;
  const { track, questions, answers } = st;
  const i = answers.length;
  const head = `<section class="cx-page cx-lesson-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, `#learn/${track.id}`], ["程度測驗", null]])}
    <header class="cx-lesson-head"><div><p class="cx-eyebrow">PLACEMENT · ${esc(track.titleEn.toUpperCase())}</p><h1 class="cx-h1 cx-h1-sm">${esc(track.title)}程度測驗</h1></div>
      <button type="button" class="cx-icon-btn" data-action="course-open" data-track="${track.id}" aria-label="離開測驗">✕</button></header>`;
  if (i < questions.length) {
    const q = questions[i];
    const pct = Math.round((i / questions.length) * 100);
    const prompt = track.id === "vocab"
      ? `<p class="cx-count">這個字是什麼意思？</p><h2 class="cx-prompt" lang="en">${esc(q.prompt)}${q.pos ? ` <span class="cx-pos">${esc(q.pos)}</span>` : ""}</h2>`
      : `<p class="cx-count">選出最適合填入空格的答案</p><h2 class="cx-prompt cx-prompt-sm" lang="en">${esc(q.prompt)}</h2>`;
    const options = q.options.map((opt, oi) => `<button type="button" class="cx-option" data-action="course-place-pick" data-index="${oi}"><span class="cx-option-key">${"ABCD"[oi]}</span><span ${track.id === "grammar" ? 'lang="en"' : ""}>${esc(opt)}</span></button>`).join("");
    st.app.innerHTML = `${head}
      <div class="cx-steps"><span class="cx-step-label">第 ${i + 1} / ${questions.length} 題</span><span class="cx-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span></div>
      <article class="cx-question cx-place-q">${prompt}<div class="cx-options">${options}</div>
        <button type="button" class="cx-btn cx-ghost cx-place-skip" data-action="course-place-pick" data-index="-1">不知道，下一題</button></article>
      <p class="cx-footnote">不會就按「不知道」，不用猜；這樣建議會比較準。測驗不計分、不記錯題。</p>
    </section>`;
    return;
  }
  st.result ??= placementResult(questions, answers, st.levels);
  const r = st.result;
  const label = st.levels.find((l) => l.id === r.level)?.label ?? r.level;
  const rows = r.bands.map((b) => `<li class="${b.id === r.level ? "is-pick" : ""}"><span>${esc(b.label)}</span>${bar(b.right, b.total)}<small>${b.right} / ${b.total}</small></li>`).join("");
  st.app.innerHTML = `${head}
    <article class="cx-done cx-place-done">
      <p class="cx-eyebrow">建議起點</p>
      <h2 class="cx-h2">從「${esc(label)}」開始</h2>
      <p class="cx-muted">${r.allPassed ? (track.id === "vocab" ? "三級都答得不錯，從進階開始；也可以去「產業」看各行業用語。" : "三級都答得不錯，從進階開始，練職場書面英文最常錯的規則。") : r.level === r.bands[0]?.id ? "從最基礎的開始最穩；每課很短，熟了就會往上走。" : "前面的程度答得穩，這一級開始有不熟的，正好從這裡學。"}</p>
      <ul class="cx-place-bands">${rows}</ul>
      <p class="cx-footnote">這是 ${questions.length} 題的粗略估計，不是考試分數；覺得太簡單或太難，隨時可以在課程頁換程度。</p>
      <div class="cx-done-actions"><button type="button" class="cx-btn cx-primary" data-action="course-place-start" data-track="${track.id}" data-level="${r.level}">從${esc(label)}開始 →</button>
        <button type="button" class="cx-btn cx-ghost" data-action="course-open" data-track="${track.id}">先看看${esc(track.title)}課程</button></div>
    </article>
  </section>`;
}

// ---------- track ----------
function renderTrack(app, track, levelId = null) {
  const progress = loadProgress();
  const levels = levelsFor(track.id);
  const level = levels.find((l) => l.id === levelId) ?? preferredLevel(track.id, levels);
  const stats = levelStats(level, progress);
  const tabs = levels.map((l) => {
    const s = levelStats(l, progress);
    return `<button type="button" role="tab" class="cx-tab" aria-selected="${l.id === level.id}" data-action="course-level" data-track="${track.id}" data-level="${l.id}"><b>${esc(l.label)}</b><small>${esc(l.labelEn)} · ${s.done}/${s.total}</small></button>`;
  }).join("");
  const nextUp = level.units.flatMap((u) => u.lessons).find((lesson) => !progress[lesson.id]?.done);
  const units = level.units.map((unit) => {
    const done = unit.lessons.filter((lesson) => progress[lesson.id]?.done).length;
    const open = unit.lessons.includes(nextUp) || (!nextUp && unit === level.units[0]);
    const lessons = unit.lessons.map((lesson, i) => {
      const p = progress[lesson.id];
      const state = p?.done ? "done" : lesson === nextUp ? "next" : "";
      const meta = [lesson.kind === "reading" ? `${lesson.metrics?.label ?? ""} · 約 ${lesson.metrics?.words ?? "?"} 字 · ${lesson.questions} 題` : lesson.kind === "grammar" || lesson.kind === "scenario" ? `${lesson.topic.quiz?.length ?? 0} 題` : `${lesson.items.length} 個`, `約 ${lesson.minutes} 分鐘`, p?.done ? `最佳 ${Math.round(p.score * 100)}%` : ""].filter(Boolean).join(" · ");
      return `<li><a class="cx-lesson ${state ? `is-${state}` : ""}" href="#learn/${track.id}/${lesson.id}" data-action="course-go" data-hash="#learn/${track.id}/${lesson.id}">
        <span class="cx-lesson-no" aria-hidden="true">${p?.done ? "✓" : i + 1}</span>
        <span class="cx-lesson-text"><b>${esc(lesson.title)}</b>${lesson.titleEn ? `<small lang="en">${esc(lesson.titleEn)}</small>` : ""}<small>${esc(meta)}</small></span>
        ${state === "next" ? `<span class="cx-pill">下一課</span>` : `<span class="cx-chev" aria-hidden="true">›</span>`}
      </a></li>`;
    }).join("");
    return `<details class="cx-unit" ${open ? "open" : ""}><summary><span class="cx-unit-no">UNIT ${unit.no}</span><span class="cx-unit-title"><b>${esc(unit.title)}</b><small lang="en">${esc(unit.titleEn)}</small></span><span class="cx-unit-progress">${bar(done, unit.lessons.length)}<small>${done}/${unit.lessons.length}</small></span></summary><ol class="cx-lessons">${lessons}</ol></details>`;
  }).join("");
  app.innerHTML = `<section class="cx-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, null]])}
    <header class="cx-track-hero"><span class="cx-track-icon cx-lg">${icon[track.id]}</span><div><p class="cx-eyebrow">${esc(track.titleEn.toUpperCase())}</p><h1 class="cx-h1">${esc(track.title)}</h1><p class="cx-lead">${esc(track.tagline)}</p></div></header>
    ${placementCard(track, levels, progress)}
    <div class="cx-tabs" role="tablist" aria-label="程度">${tabs}</div>
    <div class="cx-level-head"><div><h2 class="cx-h2">${esc(level.label)} <span lang="en">${esc(level.labelEn)}</span></h2><p class="cx-muted">${esc(level.blurb)}</p></div>
      <div class="cx-level-ring">${ring(stats.done, stats.total, 56)}<span><b>${stats.done}</b> / ${stats.total} 課</span></div></div>
    ${nextUp ? `<button type="button" class="cx-continue" data-action="course-go" data-hash="#learn/${track.id}/${nextUp.id}"><span><small>下一課</small><b>${esc(nextUp.title)}</b></span><span class="cx-btn cx-primary" aria-hidden="true">開始 →</span></button>` : `<p class="cx-complete-note">這個程度的課都完成了，可以挑一課再練，或往下一個程度。</p>`}
    ${SRS_TRACKS.has(track.id) ? practiceStrip(track) : track.id === "grammar" ? grammarStrip(track) : track.id === "biz" ? bizStrip() : ""}
    <div class="cx-units">${units}</div>
  </section>`;
  const anchor=history.state?.lessonAnchor;
  if(anchor){
    const link=[...app.querySelectorAll(".cx-lesson")].find(el=>el.hash===anchor);
    if(link){
      link.closest(".cx-unit").open=true;
      requestAnimationFrame(()=>{
        if(!link.isConnected)return;
        link.focus({preventScroll:true});
        link.scrollIntoView({block:"center",behavior:"instant"});
      });
    }
  }
}

// Grammar rule cards: a compact summary of each rule, collected from finished or saved lessons.
const ruleKey = (lessonId) => `grammar:${lessonId}`;
function ruleSaveButton(lessonId) {
  const key = ruleKey(lessonId);
  const on = loadSaved().includes(key);
  return `<button type="button" class="cx-btn cx-ghost cx-save" data-action="course-save" data-key="${esc(key)}" aria-pressed="${on}">${on ? "★ 已收藏" : "☆ 收藏小卡"}</button>`;
}
function ruleCardHtml(lesson, { save = true } = {}) {
  const t = lesson.topic;
  const example = t.examples?.[0];
  return `<article class="cx-rule-mini">
    <p class="cx-eyebrow">${esc(lesson.level.label)} · ${esc(lesson.unit.title)}</p>
    <h3 class="cx-rule-mini-title">${esc(t.title)}</h3>
    <p class="cx-rule-mini-rule">${esc(t.rule)}</p>
    ${t.clues?.length ? `<ul class="cx-clues">${t.clues.slice(0, 2).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
    ${example ? `<p class="cx-rule-mini-ex" lang="en">${esc(example[0])}${example[1] ? `<span class="cx-zh" lang="zh-Hant">${esc(example[1])}</span>` : ""}</p>` : ""}
    ${t.trap ? `<p class="cx-rule-mini-trap"><b>陷阱</b> ${esc(t.trap)}</p>` : ""}
    ${save ? `<div class="cx-rule-mini-foot">${ruleSaveButton(lesson.id)}<a class="cx-link" href="#learn/grammar/${esc(lesson.id)}" data-action="course-go" data-hash="#learn/grammar/${esc(lesson.id)}">再上一次 →</a></div>` : ""}
  </article>`;
}
function ruleCardLessons(levels) {
  const progress = loadProgress();
  const saved = new Set(loadSaved());
  const lessons = allLessons(levels);
  const starred = lessons.filter((l) => saved.has(ruleKey(l.id)));
  const done = lessons.filter((l) => progress[l.id]?.done && !saved.has(ruleKey(l.id)));
  return { starred, done };
}
function renderRuleCards(app, track) {
  const levels = levelsFor(track.id);
  const { starred, done } = ruleCardLessons(levels);
  const section = (title, list) => list.length ? `<h2 class="cx-h2 cx-cards-h">${title} <span>${list.length}</span></h2><div class="cx-rule-grid">${list.map((l) => ruleCardHtml(l)).join("")}</div>` : "";
  app.innerHTML = `<section class="cx-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, `#learn/${track.id}`], ["重點小卡", null]])}
    <header class="cx-hero"><p class="cx-eyebrow">GRAMMAR CARDS</p><h1 class="cx-h1">文法重點小卡</h1>
      <p class="cx-lead">每上完一課，那條規則就會收成一張小卡：規則、怎麼判斷、一句例句、常見陷阱。考前或開會前翻一遍就夠。</p></header>
    ${starred.length || done.length ? section("收藏的小卡", starred) + section("上過的課", done) : `<p class="cx-complete-note">還沒有小卡。上完任何一課文法，這裡就會出現第一張。</p>`}
  </section>`;
}
function grammarStrip(track) {
  const { starred, done } = ruleCardLessons(levelsFor(track.id));
  const n = starred.length + done.length;
  const srs = loadSrs();
  const due = dueKeys(srs, track.id).length;
  const soon = dueKeys(srs, track.id, Date.now() + 24 * 60 * 60 * 1000).length - due;
  return `<div class="cx-practice"><button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/grammar/review" ${due ? "" : "disabled"}>
    <span class="cx-practice-icon" aria-hidden="true">↻</span><span><b>今日複習</b><small>${due ? `${Math.min(due, REVIEW_SIZE)} 題答錯過的文法題到期，再確認一次` : soon ? `明天會有 ${soon} 題回來複習` : "做題答錯的文法題，會排進這裡再練"}</small></span><span class="cx-practice-n">${due}</span></button>
    <button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/grammar/cards" ${n ? "" : "disabled"}>
    <span class="cx-practice-icon" aria-hidden="true">▤</span><span><b>文法重點小卡</b><small>${n ? `${n} 張小卡${starred.length ? `，收藏 ${starred.length} 張` : ""}，一次翻完重點` : "上完一課，規則就會收成一張小卡"}</small></span><span class="cx-practice-n">${n}</span></button>
    <button type="button" class="cx-ref-link" data-action="grammar-ref">文法速查 · 5 題快練 →</button></div>`;
}

// Business: the full tools stay one tap away (writing and speaking practice, the meeting phrasebook, the tone page).
function bizStrip() {
  return `<div class="cx-practice">
    <button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/biz/warmup"><span class="cx-practice-icon" aria-hidden="true">⏱</span><span><b>5 分鐘會前暖身</b><small>選會議類型：自我介紹、最可能用到的 6 句、2 分鐘小測</small></span><span class="cx-practice-n">${WARMUPS.length}</span></button>
    <button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/biz/intro"><span class="cx-practice-icon" aria-hidden="true">👋</span><span><b>自我介紹範本</b><small>填一次資料，${INTROS.length} 個情境的自我介紹自動帶入</small></span><span class="cx-practice-n">${INTROS.length}</span></button>
  </div>
  <div class="cx-biz-links"><span class="cx-muted">完整工具</span>
    <button type="button" class="cx-ref-link" data-action="sw-open">商務說與寫：寫 Email、錄音練口說 →</button>
    <button type="button" class="cx-ref-link" data-action="mk-open">會議急救包・我的句庫 →</button>
    <button type="button" class="cx-ref-link" data-action="tone-open">語氣光譜：8 個情境 →</button></div>`;
}

function practiceStrip(track) {
  const srs = loadSrs();
  const due = dueKeys(srs, track.id).length;
  const soon = dueKeys(srs, track.id, Date.now() + 24 * 60 * 60 * 1000).length - due;
  const saved = savedKeys(track.id).length;
  const learned = learnedCount(srs, track.id);
  const noun = track.id === "vocab" ? "字" : "句";
  return `<div class="cx-practice">
    <button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/${track.id}/review" ${due ? "" : "disabled"}>
      <span class="cx-practice-icon" aria-hidden="true">↻</span><span><b>今日複習</b><small>${due ? `${Math.min(due, REVIEW_SIZE)} 個${noun}到期，記不住的會再回來` : soon ? `明天會有 ${soon} 個${noun}回來複習` : "學完新課，答過的字就會排進複習"}</small></span><span class="cx-practice-n">${due}</span></button>
    <button type="button" class="cx-practice-card" data-action="course-go" data-hash="#learn/${track.id}/saved" ${saved ? "" : "disabled"}>
      <span class="cx-practice-icon" aria-hidden="true">★</span><span><b>我的生字本</b><small>${saved ? `收藏了 ${saved} 個${noun}，集中再練` : `在字卡上按「☆ 收藏」，想留的${noun}會放在這裡`}</small></span><span class="cx-practice-n">${saved}</span></button>
    <p class="cx-practice-note">已熟記 ${learned} 個${noun}（連續答對三次以上）</p>
    ${track.id === "phrase" ? `<button type="button" class="cx-ref-link" data-action="phrases-ref">搭配詞・同義改寫・Email 常用句速查 →</button>` : ""}
  </div>`;
}

// ---------- lessons ----------
function startLesson(app, track, levels, lesson) {
  const progress = loadProgress();
  if (!lesson.practice) {
    progress.last = { track: track.id, lesson: lesson.id, title: lesson.title, level: lesson.level.label };
    saveProgress(progress);
  }
  lessonState = { app, track, levels, lesson, phase: "learn", i: 0, answers: [], results: [], quiz: null, zh: false, startedAt: Date.now(), timed: false };
  if (lesson.kind === "reading") lessonState.phase = "read";
  if (depthFor(lesson.id)?.cards) lessonState.phase = "intro";
  if (lesson.practice) { lessonState.phase = "quiz"; lessonState.quiz = lesson.quiz ?? buildCardQuiz(lesson, track.id); }
  renderLesson();
}

function shuffle(list, seed) {
  const out = [...list];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The check after a cards lesson mixes three kinds of question: pick the meaning, listen and pick the
// word, and spell it from the meaning. Distractors come from the same level.
function buildCardQuiz(lesson, trackId) {
  const all = lesson.level.units.flatMap((u) => u.lessons.flatMap((l) => l.items ?? []));
  const speak = canSpeak();
  const pick = (values, answer, seed) => {
    const others = shuffle([...new Set(values.filter((v) => v && v !== answer))], seed).slice(0, 3);
    const options = shuffle([answer, ...others], seed + 5);
    return { options, answer: options.indexOf(answer) };
  };
  return lesson.items.map((item, qi) => {
    const kind = questionKind(trackId, qi, item.term, speak, item);
    const base = { kind, item, key: SRS_TRACKS.has(trackId) ? itemKey(trackId, item.term) : null, why: item.example ? `例句：${item.example}` : "", sub: item.pos };
    if (kind === "spell") return { ...base, prompt: item.meaning, answer: item.term };
    if (kind === "listen") return { ...base, prompt: "", ...pick(all.map((x) => x.term), item.term, qi + 11) };
    if (kind === "say") return { ...base, prompt: item.meaning, sub: "", ...pick(all.map((x) => x.term), item.term, qi + 13) };
    if (kind === "alt") return { ...base, prompt: item.term, sub: "", ...pick(all.map((x) => x.note), item.note, qi + 17) };
    if (kind === "cloze") {
      const parts = clozeParts(item);
      const words = (k) => k.trim().split(/\s+/).length;
      const same = all.filter((x) => x.key && Math.abs(words(x.key) - words(item.key)) <= 1).map((x) => x.key.toLowerCase());
      return { ...base, prompt: "", cloze: parts, sub: item.exampleZh, why: `完整句子：${item.example}`, ...pick(same, parts.answer.toLowerCase(), qi + 19) };
    }
    return { ...base, prompt: item.term, ...pick(all.map((x) => x.meaning), item.meaning, qi + 7) };
  });
}

const isRight = (q, r) => r !== undefined && (q.kind === "spell" ? r.correct : r.picked === q.answer);

function lessonFrame(inner, { step = "", total = 0, done = 0 } = {}) {
  const { track, lesson } = lessonState;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<section class="cx-page cx-lesson-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, `#learn/${track.id}`], [lesson.title, null]])}
    <header class="cx-lesson-head"><div><p class="cx-eyebrow">${lesson.practice ? `${esc(lesson.level.label)} · ${esc(lesson.unit.title)}` : `${esc(lesson.level.label)} · UNIT ${esc(lesson.unit.no)} · ${esc(lesson.unit.title)}`}</p><h1 class="cx-h1 cx-h1-sm">${esc(lesson.title)}</h1></div>
      <button type="button" class="cx-icon-btn" data-action="course-exit" aria-label="離開這一課">✕</button></header>
    <div class="cx-steps"><span class="cx-step-label">${esc(step)}</span><span class="cx-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span></div>
    ${inner.includes('class="cx-done"')?"":warmup(lesson.id)}
    ${inner}
  </section>`;
}

function saveButton(trackId, term) {
  if (!SRS_TRACKS.has(trackId)) return "";
  const key = itemKey(trackId, term);
  const on = loadSaved().includes(key);
  return `<button type="button" class="cx-btn cx-ghost cx-save" data-action="course-save" data-key="${esc(key)}" aria-pressed="${on}">${on ? "★ 已收藏" : "☆ 收藏"}</button>`;
}
function speakButtons(item) {
  const trackId = lessonState?.track.id;
  return `<div class="cx-audio"><button type="button" class="cx-btn cx-ghost" data-action="course-say" data-text="${esc(item.term.replace(/\.\.\.|…/g, ""))}">▶ 發音</button>${item.example ? `<button type="button" class="cx-btn cx-ghost" data-action="course-say" data-text="${esc(item.example)}">▶ 例句</button>` : ""}${saveButton(trackId, item.term)}</div>`;
}

function renderLesson() {
  const st = lessonState;
  const { lesson } = st;
  if (lesson.kind === "cards") return renderCards();
  if (lesson.kind === "grammar" || lesson.kind === "scenario") return renderGrammar();
  if (lesson.kind === "grammar-review") return st.phase === "quiz" ? renderQuestion("複習", st.quiz.length, 0) : renderDone();
  return renderReading();
}

function renderCards() {
  const st = lessonState;
  const { lesson } = st;
  const n = lesson.items.length;
  const depth = depthFor(lesson.id);
  if (st.phase === "intro") {
    st.app.innerHTML = lessonFrame(`${recallHtml(depth, depthSay)}
      <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-quiz">直接小測</button><button type="button" class="cx-btn cx-primary" data-action="course-cards">開始學 ${n} 個 →</button></div>`, { step: "先自己說", total: n * 2, done: 0 });
    return;
  }
  if (st.phase === "compare") {
    // One thing open at a time: the short talk if there is one, otherwise the comparison.
    st.app.innerHTML = lessonFrame(`${demoHtml(depth, depthSay)}${contrastHtml({ ...depth, fold: Boolean(depth.demo) }, depthSay)}
      <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-cards-back">← 回字卡</button><button type="button" class="cx-btn cx-primary" data-action="course-quiz">開始小測 →</button></div>`, { step: "分清楚用法", total: n * 2, done: n });
    return;
  }
  const use = depth?.cards?.[lesson.items[st.i]?.term];
  if (st.phase === "learn" && use && !st.open?.has(st.i)) {
    // Try to remember it first: the situation and the Chinese, then the English.
    const item = lesson.items[st.i];
    const word = item.term.replace(/[.!?]+$/, "");
    st.app.innerHTML = lessonFrame(`<article class="cx-question depth-front"><p class="cx-count">${st.i + 1} / ${n} · 英文怎麼說？</p>
        <h2 class="cx-prompt cx-prompt-zh">${esc(item.meaning)}</h2><p class="depth-cue">${esc(use.cue)}</p>
        <details><summary>給我提示</summary><p>${word.includes(" ") ? `${word.split(" ").length} 個字，第一個字是 <b lang="en">${esc(word.split(" ")[0])}</b>` : `${word.length} 個字母，第一個字母是 <b lang="en">${esc(word[0])}</b>`}</p></details>
      </article>
      <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-prev" ${st.i === 0 ? "disabled" : ""}>← 上一個</button><button type="button" class="cx-btn cx-primary" data-action="course-open-card">想好了，看英文</button></div>`, { step: `① 學習 · ${st.i + 1}/${n}`, total: n * 2, done: st.i });
    return;
  }
  if (st.phase === "learn") {
    const item = lesson.items[st.i];
    const inner = `<article class="cx-word-card" aria-live="polite">
        <div class="cx-word-face"><p class="cx-count">${st.i + 1} / ${n}</p>
        <h2 class="cx-term${item.term.length > 14 ? " is-long" : ""}" lang="en">${esc(item.term)}</h2>
        ${item.pos ? `<span class="cx-pos">${esc(item.pos)}</span>` : ""}</div>
        <div class="cx-word-body">
        <p class="cx-meaning">${esc(item.meaning)}</p>
        ${item.articleSense ? `<p class="cx-note"><span>在文章裡收藏的意思</span></p>` : ""}
        ${item.note ? `<p class="cx-note"><span>也可以說</span> <b lang="en">${esc(item.note)}</b></p>` : ""}
        ${item.example ? `<blockquote class="cx-example"><p lang="en">${esc(item.example)}</p>${item.exampleZh ? `<p class="cx-zh">${esc(item.exampleZh)}</p>` : ""}</blockquote>` : ""}
        ${speakButtons(item)}${use ? useHtml(use, depthSay) : ""}</div>
      </article>
      <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-prev" ${st.i === 0 ? "disabled" : ""}>← 上一個</button>
        ${st.i < n - 1 ? `<button type="button" class="cx-btn cx-primary" data-action="course-next">下一個 →</button>` : depth?.cards ? `<button type="button" class="cx-btn cx-primary" data-action="course-compare">分清楚用法 →</button>` : `<button type="button" class="cx-btn cx-primary" data-action="course-quiz">學完了，開始小測 →</button>`}</div>`;
    st.app.innerHTML = lessonFrame(inner, { step: `① 學習 · ${st.i + 1}/${n}`, total: n * 2, done: st.i + 1 });
    return;
  }
  if (st.phase === "quiz") return st.lesson.practice ? renderQuestion(st.lesson.practice === "review" ? "複習" : st.lesson.practice === "warmup" ? "暖身" : "生字本", n, 0) : renderQuestion("② 小測", n * 2, n);
  renderDone();
}

const KIND_LABEL = { meaning: "選出這個英文的意思", listen: "聽發音，選出你聽到的說法", spell: "看中文，拼出英文", say: "情境：這時候該怎麼說？", cloze: "把缺的字放回句子裡", alt: "選出意思最接近的說法", grammar: "選出正確的答案" };

function renderQuestion(stepLabel, totalSteps, offset) {
  const st = lessonState;
  const q = st.quiz[st.i];
  const r = st.results[st.i];
  const answered = r !== undefined;
  const right = isRight(q, r);
  const kind = q.kind ?? "grammar";
  let body = "";
  if (kind === "spell") {
    const hint = q.answer.replace(/\.\.\.|…/g, "").trim();
    body = `<h2 class="cx-prompt cx-prompt-zh">${esc(q.prompt)}</h2>${q.sub ? `<span class="cx-pos">${esc(q.sub)}</span>` : ""}
      <form class="cx-spell" data-spell-form>
        <label class="cx-sr" for="cx-spell-input">輸入英文拼字</label>
        <input id="cx-spell-input" class="cx-spell-input ${answered ? (right ? "is-right" : "is-wrong") : ""}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" value="${esc(r?.text ?? "")}" placeholder="${esc(hint[0])}${"・".repeat(Math.max(0, hint.length - 1))}" ${answered ? "disabled" : ""}>
        <p class="cx-spell-hint">${hint.length} 個字母，第一個字母是 <b lang="en">${esc(hint[0])}</b></p>
        ${answered ? "" : `<div class="cx-spell-actions"><button type="button" class="cx-btn cx-ghost" data-action="course-spell-skip">不會，看答案</button><button type="submit" class="cx-btn cx-primary" data-action="course-spell-check">確認</button></div>`}
      </form>`;
  } else {
    const head = kind === "listen"
      ? `<div class="cx-listen"><button type="button" class="cx-listen-btn" data-action="course-say" data-text="${esc(q.item.term.replace(/\.\.\.|…/g, ""))}" aria-label="播放發音"><span aria-hidden="true">▶</span></button><span class="cx-muted">按下播放，可以重複聽</span></div>`
      : kind === "say"
        ? `<p class="cx-situation-label">你想表達</p><h2 class="cx-prompt cx-prompt-zh">${esc(q.prompt)}</h2>`
        : kind === "cloze"
          ? `<p class="cx-cloze" lang="en">${esc(q.cloze.before)}<span class="cx-blank ${answered ? (right ? "is-right" : "is-wrong") : ""}">${answered ? esc(q.cloze.answer) : "&nbsp;"}</span>${esc(q.cloze.after)}</p>${q.sub ? `<p class="cx-zh">${esc(q.sub)}</p>` : ""}`
          : `<h2 class="cx-prompt${q.zh ? " cx-prompt-zh" : ""}" lang="${q.zh ? "zh-Hant" : "en"}">${esc(q.prompt)}</h2>${q.sub ? `<span class="cx-pos">${esc(q.sub)}</span>` : ""}`;
    const options = q.options.map((opt, oi) => {
      const cls = !answered ? "" : oi === q.answer ? "is-right" : oi === r.picked ? "is-wrong" : "is-dim";
      return `<button type="button" class="cx-option ${cls}" data-action="course-answer" data-index="${oi}" ${answered ? "disabled" : ""}><span class="cx-option-key">${"ABCD"[oi]}</span><span ${(kind !== "meaning" && kind !== "grammar") || q.zh ? 'lang="en"' : ""}>${esc(opt)}</span>${answered && oi === q.answer ? `<span class="cx-mark" aria-label="正確答案">✓</span>` : ""}${answered && oi === r.picked && oi !== q.answer ? `<span class="cx-mark" aria-label="你的答案">✗</span>` : ""}</button>`;
    }).join("");
    body = `${head}<div class="cx-options">${options}</div>`;
  }
  const reveal = q.item ? `<p class="cx-reveal"><b lang="en">${esc(q.item.term)}</b> <span>${esc(q.item.meaning)}</span></p>` : "";
  const feedback = answered ? `<div class="cx-feedback ${right ? "is-right" : "is-wrong"}" role="status"><b>${right ? "答對了" : "再看一次"}</b>${q.item ? reveal : !right ? `<p class="cx-reveal">正解 · ${esc(q.options[q.answer])}</p>` : ""}${q.whyWrong && !right && q.whyWrong[r.picked] ? `<p>${esc(q.whyWrong[r.picked])}</p>` : ""}${q.why ? `<p>${esc(q.why)}</p>` : ""}${q.rule && st.lesson.practice ? `<p class="cx-rule-hint"><b>${esc(q.topic)}</b> ${esc(q.rule)}</p>` : ""}${q.item ? `<div class="cx-feedback-actions">${saveButton(st.track.id, q.item.term)}</div>` : ""}</div>` : "";
  const inner = `<article class="cx-question">
      <p class="cx-count">${esc(KIND_LABEL[kind])} · ${st.i + 1} / ${st.quiz.length}</p>
      ${body}${feedback}
    </article>
    <div class="cx-nav"><span></span>${answered ? `<button type="button" class="cx-btn cx-primary" data-action="course-next-q">${st.i < st.quiz.length - 1 ? "下一題 →" : "看結果 →"}</button>` : ""}</div>`;
  st.app.innerHTML = lessonFrame(inner, { step: `${stepLabel} · ${st.i + 1}/${st.quiz.length}`, total: totalSteps, done: offset + st.i + (answered ? 1 : 0) });
  if (kind === "spell" && !answered) st.app.querySelector("#cx-spell-input")?.focus({ preventScroll: true });
  if (kind === "listen" && !answered && !st.autoplayed?.[st.i]) {
    st.autoplayed = { ...(st.autoplayed ?? {}), [st.i]: true };
    sayLine(q.item.term.replace(/\.\.\.|…/g, ""), null, { own: true });
  }
}

const depthSay = (text) => `<button type="button" class="cx-btn cx-ghost cx-sm depth-say" data-action="course-clip" data-text="${esc(text)}" aria-label="聽這句：${esc(text)}">▶ 聽</button>`;

// Plays a line and turns its button into Stop; pressing it again stops. The recording comes first and
// the device voice only if the file cannot be played. A learner who chose their own device voice, or a
// slower speed, keeps them for the lesson's words and examples.
let saying = null;
function quietButton() {
  if (!saying) return;
  saying.button.innerHTML = saying.label;
  saying.button.removeAttribute("aria-pressed");
  saying = null;
}
async function sayLine(text, button = null, { own = false } = {}) {
  const again = button && saying?.button === button;
  quietButton();
  take?.pauseTake();
  audio.stop();
  if (again) return;
  button?.parentElement?.querySelector(":scope > .depth-fail")?.remove();
  const mine = button ? (saying = { button, label: button.innerHTML }) : null;
  if (button) { button.innerHTML = button.matches(".cx-mini, .cx-listen-btn") ? "■" : "■ 停止"; button.setAttribute("aria-pressed", "true"); }
  const clip = own && audio.getPref("N") ? null : clipFor(text);
  let done = Boolean(clip) && await audio.playFile(clip, own ? audio.getRate() : practiceRate());
  let code = audio.lastErrorCode();
  if (!done && (!clip || audio.shouldFallbackFromRecording(code)) && (!mine || saying === mine)) {
    done = canSpeak() && await audio.playScript([{ speaker: "N", text }], { locale: "en-US", rate:own?audio.getRate():practiceRate() });
    code = canSpeak() ? audio.lastErrorCode() : "unsupported";
  }
  if (!mine || saying !== mine) return;
  quietButton();
  if (!done && code !== "canceled" && button.isConnected) button.insertAdjacentHTML("afterend", `<span class="depth-fail" role="status">這句暫時播不出來，請檢查連線後再按一次。</span>`);
}

// Optional recording for a line said aloud. The recorder loads on the first tap and is cleared on leaving.
let take = null;
let takeHost = null;
async function openTake(host) {
  audio.stop(); quietButton();
  take = await import("./conversation-take.js");
  if (!host.isConnected) return;
  takeHost = host;
  host.innerHTML = take.takeHtml();
  host.addEventListener("click", (e) => {
    const button = e.target.closest("[data-take]");
    if (!button) return;
    audio.stop(); quietButton();
    take.onTakeClick(button, () => ({ url: clipFor(host.dataset.model), rate: 1 }));
  });
  host.querySelector("[data-take]")?.focus();
}
const leaveTake = () => { if (takeHost && !takeHost.isConnected) { takeHost = null; take.dropTake(); } };
globalThis.addEventListener?.("click", () => setTimeout(leaveTake));
globalThis.addEventListener?.("popstate", () => setTimeout(leaveTake));
globalThis.addEventListener?.("pagehide", () => { if (takeHost) take.dropTake(); });

// The text stays folded in a reading review: remember first, then check.
function againPassageHtml(st) {
  const docs = st.lesson.kind === "reading" ? readingGroups.find((g) => g.id === st.lesson.groupId)?.passage.docs ?? [] : [];
  return docs.length ? `<details class="depth depth-fold"><summary>說好了，回去看原文</summary>${docs.map((doc) => `<article class="cx-doc"><p class="cx-doc-label">${esc(doc.label)}</p><div class="cx-doc-text" lang="en">${passageHtml(doc.text)}</div></article>`).join("")}</details>` : "";
}

// The next-day review of a deeper lesson: recall first, the material folded below. No score, no new place.
function renderAgain(said = false) {
  const st = lessonState;
  const depth = depthFor(st.lesson.id);
  const inner = said
    ? `<article class="cx-done"><h2 class="cx-h2" tabindex="-1">這一題複習完了</h2><p class="cx-takeaway">原本在學的課沒有變動，可以回首頁接著學。</p><div class="cx-done-actions"><button type="button" class="cx-btn cx-primary" data-action="course-home">回首頁</button></div></article>`
    : `${recallHtml(depth, depthSay)}${againPassageHtml(st)}${demoHtml(depth, depthSay)}${contrastHtml(depth, depthSay)}${changeHtml(depth, depthSay)}
      <div class="cx-nav"><span></span><button type="button" class="cx-btn cx-primary" data-action="course-again-done">我說出來了，完成複習</button></div>`;
  st.app.innerHTML = lessonFrame(inner, { step: "再說一次", total: 1, done: said ? 1 : 0 });
  if (said) st.app.querySelector(".cx-done h2")?.focus();
}

function renderGrammar() {
  const st = lessonState;
  const t = st.lesson.topic;
  const quizLen = t.quiz?.length ?? 0;
  const L = t.labels ?? {};
  const depth = depthFor(st.lesson.id);
  if (st.phase === "learn") {
    const inner = `${depth ? recallHtml(depth, depthSay) : ""}${depth?.fold && quizLen ? `<div class="cx-nav depth-jump"><span></span><button type="button" class="cx-btn" data-action="course-quiz">直接做 ${quizLen} 題練習 →</button></div>` : ""}<article class="cx-rule-card">
        <p class="cx-eyebrow">${esc(L.rule ?? "規則")}</p><p class="cx-rule">${esc(t.rule)}</p>
        ${t.clues?.length ? `<h3 class="cx-h3">${esc(L.clues ?? "怎麼判斷")}</h3><ul class="cx-clues">${t.clues.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
        ${t.examples?.length ? `<h3 class="cx-h3">${esc(L.examples ?? "例句")}</h3><div class="cx-examples">${t.examples.map(([en, zh]) => `<blockquote class="cx-example"><p lang="en">${esc(en)}</p>${zh ? `<p class="cx-zh">${esc(zh)}</p>` : ""}<button type="button" class="cx-mini" data-action="course-say" data-text="${esc(en)}" aria-label="播放例句">▶</button></blockquote>`).join("")}</div>` : ""}
        ${t.trap ? `<div class="cx-trap"><b>${esc(L.trap ?? "常見陷阱")}</b><p>${esc(t.trap)}</p></div>` : ""}
        ${st.lesson.kind === "grammar" ? `<div class="cx-audio">${ruleSaveButton(st.lesson.id)}</div>` : ""}
      </article>${depth ? demoHtml(depth, depthSay) + contrastHtml(depth, depthSay) : ""}
      <div class="cx-nav"><span></span>${quizLen ? `<button type="button" class="cx-btn cx-primary" data-action="course-quiz">${esc(L.start ?? `看懂了，做 ${quizLen} 題確認 →`)}</button>` : `<button type="button" class="cx-btn cx-primary" data-action="course-finish">完成這一課 →</button>`}</div>`;
    st.app.innerHTML = lessonFrame(inner, { step: "① 重點", total: quizLen + 1, done: 1 });
    return;
  }
  if (st.phase === "quiz") return renderQuestion("② 練習", quizLen + 1, 1);
  renderDone();
}

// Workplace words and phrases from the app's own lists become tappable (first time each appears in an article).
function markWords(text, seen) {
  if (!seen) return esc(text);
  return segment(text).map((seg) => {
    const e = seg.entry;
    if (!e || !(e.level >= 800 || seg.text.includes(" ")) || seen.has(e.term)) return esc(seg.text);
    seen.add(e.term);
    return `<button type="button" class="cx-gw" data-action="course-word" data-term="${esc(e.term)}"${e.sense ? ` data-meaning="${esc(e.meaning)}"` : ""}>${esc(seg.text)}</button>`;
  }).join("");
}

function passageHtml(text, seen = null) {
  return String(text).split(/\n{2,}/).map((block) => {
    const rows = block.split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
    const width = rows[0].length;
    if (rows.length >= 2 && width >= 2 && rows.every((row) => row.length === width)) {
      const body = rows.slice(1).filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
      return `<div class="cx-table" tabindex="0" role="region" aria-label="文件表格"><table><thead><tr>${rows[0].map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${body.map((row) => `<tr>${row.map((c) => `<td>${markWords(c, seen)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    return `<p>${block.split("\n").map((line) => markWords(line, seen)).join("<br>")}</p>`;
  }).join("");
}

const levelDots = (n) => `<span class="cx-dots" aria-label="難度 ${n} / 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;

// Bottom sheet for a tapped word: meaning, example, pronunciation, save.
function wordSheetHtml(entry) {
  const track = entry.track;
  const key = itemKey(track, entry.term);
  const on = loadSaved().includes(key);
  return `<div class="cx-sheet" role="dialog" aria-label="單字：${esc(entry.term)}">
    <div class="cx-sheet-head"><div><b class="cx-sheet-term" lang="en">${esc(entry.term)}</b>${entry.pos ? ` <span class="cx-pos">${esc(entry.pos)}</span>` : ""}</div><button type="button" class="cx-icon-btn" data-action="course-word-close" aria-label="關閉">✕</button></div>
    <p class="cx-sheet-meaning">${esc(entry.meaning)}</p>
    ${entry.example ? `<p class="cx-sheet-example" lang="en">${esc(entry.example)}</p>` : ""}
    <div class="cx-audio"><button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-say" data-text="${esc(entry.term)}">▶ 發音</button><button type="button" class="cx-btn cx-ghost cx-sm cx-save" data-action="course-save" data-key="${esc(key)}"${entry.sense ? ` data-meaning="${esc(entry.meaning)}"` : ""} aria-pressed="${on}">${on ? "★ 已收藏" : "☆ 收藏"}</button></div>
    <p class="cx-sheet-note">收藏的字會進${track === "vocab" ? "單字" : "片語"}的「我的生字本」。</p>
  </div>`;
}

function renderReading() {
  const st = lessonState;
  const group = readingGroups.find((g) => g.id === st.lesson.groupId);
  if (!group) { st.app.innerHTML = lessonFrame(`<p class="cx-muted">找不到這篇文章。</p>`); return; }
  if (st.phase === "done") return renderDone();
  const zh = ZH.groups?.[group.id];
  st.quiz ??= group.questions.map((q) => ({ prompt: q.prompt, options: q.options, answer: q.answer, why: q.explanation, zh: ZH.questions?.[q.id]?.p ? `題目中文：${ZH.questions[q.id].p}` : "" }));
  const seen = new Set();
  const m = articleMetrics(group);
  const docs = group.passage.docs.map((doc, di) => `<article class="cx-doc"><p class="cx-doc-label">${di + 1} · ${esc(doc.label)}</p><div class="cx-doc-text" lang="en">${passageHtml(doc.text, seen)}</div>${st.zh && zh?.docs?.[di] ? `<div class="cx-doc-zh">${passageHtml(zh.docs[di])}</div>` : ""}</article>`).join("");
  const q = st.quiz[st.i];
  const picked = st.answers[st.i];
  const answered = picked !== undefined;
  const options = q.options.map((opt, oi) => {
    const cls = !answered ? "" : oi === q.answer ? "is-right" : oi === picked ? "is-wrong" : "is-dim";
    return `<button type="button" class="cx-option ${cls}" data-action="course-answer" data-index="${oi}" ${answered ? "disabled" : ""}><span class="cx-option-key">${"ABCD"[oi]}</span><span lang="en">${esc(opt)}</span></button>`;
  }).join("");
  const right = answered && picked === q.answer;
  const before = depthFor(st.lesson.id)?.before ? beforeHtml(depthFor(st.lesson.id)) : "";
  const inner = `${before}<div class="cx-reader">
      <div class="cx-passage"><div class="cx-passage-bar"><span class="cx-article-meta">${levelDots(m.level)}<b>${m.label}</b><span>${group.passage.docs.length} 份文件 · 約 ${m.words} 字 · 讀約 ${m.readMinutes} 分鐘</span></span><span class="cx-bar-actions">${zh ? `<button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-zh" aria-pressed="${st.zh}">${st.zh ? "隱藏中文" : "中文對照"}</button>` : ""}<button type="button" class="cx-btn cx-ghost cx-sm cx-jump" data-action="course-jump">看題目 ↓</button></span></div>${docs}</div>
      <div class="cx-qpanel"><article class="cx-question"><p class="cx-count">第 ${st.i + 1} 題，共 ${st.quiz.length} 題</p><h2 class="cx-prompt cx-prompt-sm" lang="en">${esc(q.prompt)}</h2>
        <div class="cx-options">${options}</div>
        ${answered ? `<div class="cx-feedback ${right ? "is-right" : "is-wrong"}" role="status"><b>${right ? "答對了" : `正確答案是 ${"ABCD"[q.answer]}`}</b><p lang="en">${esc(q.why)}</p>${st.zh && q.zh ? `<p class="cx-zh">${esc(q.zh)}</p>` : ""}</div>` : ""}</article>
        <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-prev-q" ${st.i === 0 ? "disabled" : ""}>← 上一題</button>${answered ? `<button type="button" class="cx-btn cx-primary" data-action="course-next-q">${st.i < st.quiz.length - 1 ? "下一題 →" : "看結果 →"}</button>` : ""}</div></div>
    </div>`;
  st.app.innerHTML = lessonFrame(inner + `<p class="cx-gw-hint">畫虛線的是職場常用字或片語，點一下看意思。</p>`, { step: `閱讀與作答 · ${st.i + 1}/${st.quiz.length}`, total: st.quiz.length, done: st.answers.filter((a) => a !== undefined).length });
}

function renderDone() {
  const st = lessonState;
  const total = st.quiz?.length ?? 0;
  const rightAt = (q, i) => (st.lesson.kind === "reading" ? st.answers[i] === q.answer : isRight(q, st.results[i]));
  const right = st.quiz ? st.quiz.filter((q, i) => rightAt(q, i)).length : 0;
  const score = total ? right / total : 1;
  if (!st.lesson.practice) {
    const progress = loadProgress();
    markDone(progress, st.lesson.id, score, Boolean(depthFor(st.lesson.id)?.again));
    saveProgress(progress);
  }
  // Count the real time once per run of the lesson (the done screen can redraw).
  if (!st.timed) {
    st.timed = true;
    if(!st.lesson.practice){
      recordStop(st.lesson.id);
      if(total){
        // Only fixed question sequences have meaningful question numbers on return.
        const missed=["reading","grammar","scenario"].includes(st.lesson.kind)
          ? st.quiz.flatMap((q,i)=>rightAt(q,i)?[]:[i+1]).slice(0,3):undefined;
        st.attempt=observe(st.lesson.id,"quiz",{right,total,missed});
      }
    }
    const estimate = st.lesson.minutes ?? Math.max(2, Math.ceil((st.quiz?.length ?? 6) / 2));
    const daily = loadDaily();
    const before = minutesOn(daily, Date.now());
    saveDaily(addMinutes(daily, lessonMinutes(st.startedAt, Date.now(), estimate)));
    st.mg = mgReason({ before, after: minutesOn(daily, Date.now()), goal: daily.goal, streakCount: streak(daily).count });
  }
  const next = st.lesson.practice ? null : nextLesson(st.levels, st.lesson.id);
  const missed = st.quiz ? st.quiz.map((q, i) => ({ q, i })).filter(({ q, i }) => !rightAt(q, i)) : [];
  const stars = score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1;
  const grammarNote = st.track.id === "grammar" && st.quiz?.length ? `<p class="cx-srs-note">${missed.length ? `答錯的 ${missed.length} 題明天會出現在文法的「今日複習」。` : st.lesson.practice ? "這輪都答對了，下次會隔久一點再確認。" : depthFor(st.lesson.id)?.again ? "選擇題全部答對，不用再排進複習。" : "全部答對，這課的題目不用排進複習。"}</p>` : "";
  const srsNote = grammarNote || (SRS_TRACKS.has(st.track.id) && st.quiz ? `<p class="cx-srs-note">${missed.length ? `答錯的 ${missed.length} 個明天會再出現在「今日複習」；` : ""}答對的會隔幾天再複習一次，越熟間隔越長。</p>` : "");
  const missedRow = ({ q }) => q.item
    ? `<li><span class="cx-missed-text"><b lang="en">${esc(q.item.term)}</b><span>${esc(q.item.meaning)}</span></span>${saveButton(st.track.id, q.item.term)}</li>`
    : `<li><span class="cx-missed-text"><b lang="en">${esc(q.prompt)}</b><span>${esc(q.options[q.answer])}</span></span></li>`;
  const revisit = missed.length > 0;
  const retry = `<button type="button" class="cx-btn${revisit ? " cx-primary" : ""}" data-action="course-retry">${revisit ? "重練這一輪" : "再練一次"}</button>`;
  const card=postcard(st.lesson.id);
  const forward = !card && next ? `<button type="button" class="cx-btn${revisit ? "" : " cx-primary"}" data-action="course-go" data-hash="#learn/${st.track.id}/${next.id}">下一課 · ${esc(next.title)} →</button>` : "";
  const tip = {
    vocab: "先看中文，試著說出英文，再核對拼字。",
    phrase: "先看中文，試著把整個片語說出來。",
    reading: "回文章找出支持答案的那一句，再讀一次。",
    grammar: "先看原題，想想哪個字決定了答案。",
    biz: "把正確的回應說一遍，想想對方會怎麼聽。"
  }[st.track.id];
  // The lesson's last teaching steps (say it without the text, change it, the line to keep) come
  // before "next lesson", so the learner meets them before the way out.
  const depth = depthFor(st.lesson.id);
  const depthBlocks = depth
    ? (depth.before ? recallHtml(depth, depthSay, { title: "不看信，說說看", goal: false }) + contrastHtml(depth, depthSay) : "")
      + changeHtml(depth, depthSay) + nextStepHtml(depth, depthSay, offersAgain(loadProgress()[st.lesson.id], Date.now() + 86400000))
    : "";
  const inner = `<article class="cx-done">${card}
      <div class="cx-finish-banner">
      <div class="cx-stars" aria-label="${stars} 顆星">${[1, 2, 3].map((s) => `<span class="${s <= stars ? "on" : ""}">★</span>`).join("")}</div>
      <h2 class="cx-h2">${st.lesson.practice ? "這輪複習完成了" : "這一課完成了"}</h2>
      ${total ? `<p class="cx-score"><b>${right}</b> / ${total} 題答對</p>` : ""}
      </div>
      <p class="cx-takeaway">${revisit ? `回看 ${missed.length} 題 · ${tip ?? "看完解析，試著再答一次。"}` : total ? "這輪全答對了。選一句剛學的英文，換成自己的情境說一次。" : "挑一句今天用得到的英文，試著不看提示說一遍。"}</p>
      ${rating(st.attempt)}
      ${depthBlocks}
      ${preferences().routes.length?'<a class="cx-link" href="#paths">回我的學習路線 →</a>':""}
      <div class="cx-done-actions">${revisit ? retry + forward : forward + retry}
        <button type="button" class="cx-btn cx-ghost" data-action="course-go" data-hash="#learn/${st.track.id}">回${esc(st.track.title)}課程</button></div>
      ${goalNoteHtml()}
      ${mgHtml(st.mg)}
      ${srsNote}
      ${missed.length ? `<div class="cx-missed"><h3 class="cx-h3">這幾題再看一次</h3><ul>${missed.map(missedRow).join("")}</ul></div>` : ""}
      ${st.lesson.kind === "reading" ? readingSummaryHtml(st) + linkHtml(ARTICLE_PRACTICE[st.lesson.groupId], "讀完就練：") : ""}
      ${st.lesson.kind === "scenario" ? linkHtml(SCENE_READING[/^biz\.(?:beginner|intermediate)\.(\w+)$/.exec(st.lesson.id)?.[1]], "延伸閱讀：") : ""}
      ${st.lesson.kind === "grammar" ? `<div class="cx-done-card"><h3 class="cx-h3">這一課的重點小卡</h3>${ruleCardHtml(st.lesson)}<p class="cx-muted">收在「文法重點小卡」裡，隨時可以翻。</p></div>` : ""}

    </article>`;
  st.app.innerHTML = lessonFrame(inner, { step: "③ 完成", total: 1, done: 1 });
  animateMg(st.app);
}

// ---------- 5-minute warm-up & self-introductions ----------
const warmItems = (w) => w.lines.map(([term, meaning, when]) => ({ term, meaning, pos: when, example: "", exampleZh: "" }));
function warmupDrill(w) {
  // Distractors come from every warm-up set, so the right line is not obvious by topic alone.
  const units = [{ lessons: WARMUPS.map((x) => ({ items: warmItems(x) })) }];
  return { id: `drill.${w.id}`, kind: "cards", practice: "warmup", title: `暖身：${w.title}`, titleEn: "", items: warmItems(w), level: { label: "5 分鐘會前暖身", units }, unit: { no: "WU", title: w.title, titleEn: "" }, minutes: 2 };
}
function renderWarmupChooser(app, track) {
  app.innerHTML = `<section class="cx-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, "#learn/biz"], ["5 分鐘會前暖身", null]])}
    <header class="cx-hero"><p class="cx-eyebrow">PRE-MEETING WARM-UP</p><h1 class="cx-h1">5 分鐘會前暖身</h1>
      <p class="cx-lead">開會前選一下這場是什麼會：先順一遍自我介紹，再把最可能用到的 6 句大聲念過，最後 2 分鐘確認。</p></header>
    <div class="cx-warm-grid">${WARMUPS.map((w) => `<button type="button" class="cx-warm-card" data-action="course-go" data-hash="#learn/biz/warmup.${w.id}"><b>${esc(w.title)}</b><small lang="en">${esc(w.titleEn)}</small><span>${esc(w.blurb)}</span></button>`).join("")}</div>
  </section>`;
}
function introLine(t, values) {
  return fillParts(t.en, values).map((p) => (typeof p === "string" ? esc(p) : `<span class="cx-fill${p.empty ? " is-empty" : ""}" data-fill="${p.field}">${esc(p.value)}</span>`)).join("");
}
function renderWarmup(app, track, w) {
  const intro = INTROS.find((t) => t.id === w.intro);
  const values = loadIntro();
  const all = w.lines.map(([en]) => en).join(" ");
  app.innerHTML = `<section class="cx-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, "#learn/biz"], ["會前暖身", "#learn/biz/warmup"], [w.title, null]])}
    <header class="cx-hero"><p class="cx-eyebrow">WARM-UP · ${esc(w.titleEn.toUpperCase())}</p><h1 class="cx-h1">${esc(w.title)}</h1><p class="cx-lead">${esc(w.blurb)}</p></header>
    <ol class="cx-warm-steps">
      <li><h2 class="cx-h3">① 自我介紹 <small class="cx-muted">${esc(intro.length)}</small></h2>
        <blockquote class="cx-example"><p lang="en">${introLine(intro, values)}</p><p class="cx-zh">${esc(fillZh(intro.zh, values))}</p>
          <button type="button" class="cx-mini" data-action="course-say" data-text="${esc(fillText(intro.en, values))}" aria-label="播放自我介紹">▶</button></blockquote>
        <a class="cx-link" href="#learn/biz/intro" data-action="course-go" data-hash="#learn/biz/intro">${values.name ? "改我的資料・看其他範本 →" : "填入你的名字與職稱 →"}</a></li>
      <li><h2 class="cx-h3">② 這 6 句先念一遍 <button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-say" data-text="${esc(all)}">▶ 全部聽一遍</button></h2>
        <ul class="cx-warm-lines">${w.lines.map(([en, zh, when]) => `<li><span class="cx-pos">${esc(when)}</span><span class="cx-warm-text"><b lang="en">${esc(en)}</b><small>${esc(zh)}</small></span><button type="button" class="cx-mini" data-action="course-say" data-text="${esc(en)}" aria-label="播放">▶</button></li>`).join("")}</ul></li>
      <li><h2 class="cx-h3">③ 2 分鐘確認</h2><p class="cx-muted">看中文選出英文說法，答錯的會告訴你正確的那句。</p>
        <button type="button" class="cx-btn cx-primary" data-action="course-go" data-hash="#learn/biz/drill.${w.id}">開始練一遍 →</button></li>
    </ol>
    ${linkHtml(WARMUP_READING[w.id], "有空再讀：")}
    <p class="cx-footnote">小技巧：會議前小聲念出來，比默讀有效得多。</p>
  </section>`;
}
function renderIntro(app, track) {
  const values = loadIntro();
  const fields = INTRO_FIELDS.map(([key, label, ph]) => `<label class="cx-intro-field"><span>${esc(label)}</span><input type="text" name="${key}" value="${esc(values[key] ?? "")}" placeholder="${esc(ph)}" autocomplete="off" lang="en" spellcheck="false"></label>`).join("");
  const cards = INTROS.map((t) => `<article class="cx-intro-card" data-intro="${t.id}">
      <p class="cx-eyebrow">${esc(t.length)}</p><h2 class="cx-h3">${esc(t.title)}</h2>
      <p class="cx-intro-en" lang="en">${introLine(t, values)}</p>
      <p class="cx-zh cx-intro-zh">${esc(fillZh(t.zh, values))}</p>
      <ul class="cx-clues">${t.tips.map((tip) => `<li>${esc(tip)}</li>`).join("")}</ul>
      <div class="cx-audio"><button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-intro-say" data-id="${t.id}">▶ 聽一遍</button><button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-intro-copy" data-id="${t.id}">複製</button></div>
    </article>`).join("");
  app.innerHTML = `<section class="cx-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, "#learn/biz"], ["自我介紹範本", null]])}
    <header class="cx-hero"><p class="cx-eyebrow">SELF-INTRODUCTIONS</p><h1 class="cx-h1">自我介紹範本</h1>
      <p class="cx-lead">填一次你的資料（英文），下面 ${INTROS.length} 個情境的自我介紹會自動帶入。資料只存在這台裝置。</p></header>
    <form class="cx-intro-form" data-intro-form>${fields}</form>
    <div class="cx-intro-grid">${cards}</div>
  </section>`;
  app.querySelector("[data-intro-form]").addEventListener("input", (e) => {
    const form = e.currentTarget;
    const next = Object.fromEntries(INTRO_FIELDS.map(([key]) => [key, form.elements[key].value]));
    saveIntro(next);
    for (const t of INTROS) {
      const card = app.querySelector(`[data-intro="${t.id}"]`);
      card.querySelector(".cx-intro-en").innerHTML = introLine(t, next);
      card.querySelector(".cx-intro-zh").textContent = fillZh(t.zh, next);
    }
  });
  app.querySelector("[data-intro-form]").addEventListener("submit", (e) => e.preventDefault());
}

// ---------- weekly recap ----------
function renderRecap(app) {
  const r = weekRecap(loadDaily(), loadProgress(), loadSrs());
  app.innerHTML = `<section class="cx-page cx-violet">${crumbs([["課程地圖", "#learn"], ["本週回顧", null]])}
    ${recapHtml(r, { label: `最近 7 天 · ${rangeLabel(r)}` })}
    <div class="cx-done-actions"><button type="button" class="cx-btn cx-primary" data-action="course-recap-save" ${r.activeDays ? "" : "disabled"}>存成圖片</button>
      <button type="button" class="cx-btn cx-ghost" data-action="course-go" data-hash="#learn">回課程地圖</button></div>
    <p class="cx-muted cx-recap-status" role="status"></p>
    <p class="cx-footnote">數字來自這台裝置記錄的學習時間與作答，不會上傳。</p>
  </section>`;
}

function readingSummaryHtml(st) {
  const group = readingGroups?.find((g) => g.id === st.lesson.groupId);
  if (!group) return "";
  // Only a main-purpose explanation works as a one-line summary; test-prep notes ("正解…【考點】") do not.
  const main = group.questions.find((q) => q.questionType === "main-purpose" && q.explanation && !/[【正解]/.test(q.explanation));
  const words = keyWords(group.passage.docs.map((d) => d.text), 8);
  const m = articleMetrics(group);
  return `<div class="cx-summary">
    ${main ? `<h3 class="cx-h3">這篇在說什麼</h3><p class="cx-summary-main" lang="en">${esc(main.explanation)}</p>` : READING_SUMMARY[group.id] ? `<h3 class="cx-h3">這篇在說什麼</h3><p class="cx-summary-main cx-summary-zh">${esc(READING_SUMMARY[group.id])}</p>` : `<h3 class="cx-h3">讀完這篇</h3>`}
    <p class="cx-muted">${levelDots(m.level)} ${m.label} · 約 ${m.words} 字 · ${group.passage.docs.length} 份文件</p>
    ${words.length ? `<h3 class="cx-h3">本篇關鍵字</h3><ul class="cx-keywords">${words.map((e) => {
      const key = itemKey(e.track, e.term); const on = loadSaved().includes(key);
      return `<li><span><b lang="en">${esc(e.term)}</b><small>${esc(e.meaning)}</small></span><button type="button" class="cx-btn cx-ghost cx-save" data-action="course-save" data-key="${esc(key)}"${e.sense ? ` data-meaning="${esc(e.meaning)}"` : ""} aria-pressed="${on}">${on ? "★ 已收藏" : "☆ 收藏"}</button></li>`;
    }).join("")}</ul>` : ""}
  </div>`;
}

// ---------- actions ----------
const MOVES = new Set(["course-next", "course-prev", "course-quiz", "course-next-q", "course-prev-q", "course-finish", "course-retry", "course-cards", "course-open-card", "course-compare", "course-cards-back"]);
export function courseAction(t, d, app) {
  const st = lessonState;
  switch (d.action) {
    case "course-hub": go("#learn"); return true;
    case "course-intro-say": {
      const t = INTROS.find((x) => x.id === d.id);
      if (t) { audio.stop(); audio.playScript([{ speaker: "N", text: fillText(t.en, loadIntro()) }], { locale: "en-US" }); }
      return true;
    }
    case "course-intro-copy": {
      const t = INTROS.find((x) => x.id === d.id);
      if (t) {
        navigator.clipboard?.writeText(fillText(t.en, loadIntro())).catch(() => {});
        const target = app.querySelector(`[data-action="course-intro-copy"][data-id="${d.id}"]`);
        if (target) { target.textContent = "已複製 ✓"; setTimeout(() => { target.textContent = "複製"; }, 1600); }
      }
      return true;
    }
    case "course-recap-save": {
      t.disabled = true;
      saveRecapImage(weekRecap(loadDaily(), loadProgress(), loadSrs())).then((how) => {
        t.disabled = false;
        const note = app.querySelector(".cx-recap-status");
        if (note) note.textContent = how === "downloaded" ? "圖片已下載。" : how === "shared" ? "已開啟分享。" : how === "failed" ? "這個瀏覽器存不了圖片，可以直接截圖。" : "";
      });
      return true;
    }
    case "course-open": go(`#learn/${d.track}`); return true;
    case "course-go": go(d.hash); return true;
    case "course-goal": {
      const daily = loadDaily();
      daily.goal = nextGoal(daily.goal);
      saveDaily(daily);
      t.closest?.("[data-goal]")?.insertAdjacentHTML("afterend", goalHtml(daily));
      const old = t.closest?.("[data-goal]");
      old?.nextElementSibling?.querySelector(".cx-goal-set")?.focus();
      old?.remove();
      return true;
    }
    case "course-home":
      history.pushState(null, "", location.pathname + location.search);
      return false; // let the app render its home
    case "course-place-pick": {
      if (!placementState) return true;
      placementState.answers.push(Number(d.index));
      renderPlacement();
      if (placementState.answers.length === placementState.questions.length) savePlacement(placementState.track.id, placementState.result);
      placementState.app.querySelector(".cx-lesson-head")?.scrollIntoView({ block: "start" });
      return true;
    }
    case "course-place-start":
      rememberLevel(d.track, d.level);
      go(`#learn/${d.track}`);
      return true;
    case "course-level": {
      rememberLevel(d.track, d.level);
      renderTrack(app, trackById(d.track), d.level);
      return true;
    }
    case "course-exit": go(`#learn/${st?.track.id ?? ""}`); return true;
    case "course-clip": sayLine(d.text, t); return true;
    case "course-say": sayLine(d.text, t, { own: true }); return true;
    case "course-take": openTake(t.closest(".depth-take")); return true;
    case "course-word": {
      const seg = segment(d.term).find((x) => x.entry);
      // The article may use the word in another sense than its card: show that meaning, without the card's example.
      const entry = seg?.entry && d.meaning ? { ...seg.entry, meaning: d.meaning, example: "", sense: true } : seg?.entry;
      if (!entry) return true;
      app.querySelector(".cx-sheet")?.remove();
      app.querySelector(".cx-lesson-page")?.insertAdjacentHTML("beforeend", wordSheetHtml(entry));
      for (const w of app.querySelectorAll(".cx-gw.is-on")) w.classList.remove("is-on");
      t.classList.add("is-on");
      return true;
    }
    case "course-word-close":
      app.querySelector(".cx-sheet")?.remove();
      for (const w of app.querySelectorAll(".cx-gw.is-on")) w.classList.remove("is-on");
      return true;
    case "course-save": {
      const on = toggleSaved(d.key);
      // Saved from an article where the word means something else than its card: remember that meaning.
      if (on && d.meaning) setSense(d.key, d.meaning);
      else if (!on) setSense(d.key, null);
      for (const b of app.querySelectorAll(`[data-action="course-save"][data-key="${CSS.escape(d.key)}"]`)) { b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "★ 已收藏" : "☆ 收藏"; }
      return true;
    }
  }
  if (!st) return true;
  // Moving on stops the line that is still playing.
  if (MOVES.has(d.action)) { quietButton(); audio.stop(); }
  switch (d.action) {
    case "course-cards": st.phase = "learn"; st.i = 0; renderLesson(); break;
    case "course-open-card":
      (st.open ??= new Set()).add(st.i);
      renderLesson();
      { const word = st.app.querySelector(".cx-term"); if (word) { word.tabIndex = -1; word.focus({ preventScroll: true }); } }
      break;
    case "course-compare": st.phase = "compare"; renderLesson(); break;
    case "course-cards-back": st.phase = "learn"; st.i = st.lesson.items.length - 1; (st.open ??= new Set()).add(st.i); renderLesson(); break;
    case "course-next": st.i = Math.min(st.i + 1, st.lesson.items.length - 1); renderLesson(); break;
    case "course-prev": st.i = Math.max(st.i - 1, 0); renderLesson(); break;
    case "course-quiz":
      st.phase = "quiz"; st.i = 0; st.answers = [];
      st.results = [];
      st.quiz = st.lesson.kind === "grammar" || st.lesson.kind === "scenario"
        ? st.lesson.topic.quiz.map((_, qi) => grammarQuestion(st.lesson, qi))
        : buildCardQuiz(st.lesson, st.track.id);
      renderLesson(); break;
    case "course-answer":
      if (st.lesson.kind === "reading") {
        if (st.answers[st.i] === undefined) { st.answers[st.i] = Number(d.index); renderLesson(); }
      } else if (st.results[st.i] === undefined) {
        const picked = Number(d.index);
        const q = st.quiz[st.i];
        st.results[st.i] = { picked };
        if (q.key) { const srs = loadSrs(); (q.missOnly ? recordGrammar : recordAnswer)(srs, q.key, picked === q.answer); saveSrs(srs); }
        renderLesson();
      }
      break;
    case "course-spell-check":
      if (st.results[st.i] === undefined) {
        const q = st.quiz[st.i];
        const text = st.app.querySelector("#cx-spell-input")?.value ?? "";
        if (!text.trim()) { st.app.querySelector("#cx-spell-input")?.focus(); break; }
        const correct = spellingMatches(text, q.answer);
        st.results[st.i] = { text, correct };
        if (q.key) { const srs = loadSrs(); recordAnswer(srs, q.key, correct); saveSrs(srs); }
        renderLesson();
      }
      break;
    case "course-spell-skip":
      if (st.results[st.i] === undefined) {
        const q = st.quiz[st.i];
        st.results[st.i] = { text: "", correct: false };
        if (q.key) { const srs = loadSrs(); recordAnswer(srs, q.key, false); saveSrs(srs); }
        renderLesson();
      }
      break;
    case "course-next-q":
      if (st.i < st.quiz.length - 1) st.i += 1; else st.phase = "done";
      renderLesson(); break;
    case "course-prev-q": st.i = Math.max(0, st.i - 1); renderLesson(); break;
    case "course-zh": st.zh = !st.zh; renderLesson(); break;
    case "course-jump": st.app.querySelector(".cx-qpanel")?.scrollIntoView({ block: "start", behavior: "smooth" }); return true;
    case "course-finish": st.phase = "done"; renderLesson(); break;
    case "course-again-done": {
      const progress = loadProgress();
      if (progress[st.lesson.id]) { progress[st.lesson.id].reviewed = new Date().toISOString(); saveProgress(progress); }
      renderAgain(true);
      return true;
    }
    case "course-retry": startLesson(st.app, st.track, st.levels, st.lesson); break;
  }
  if (["course-answer", "course-spell-check", "course-spell-skip"].includes(d.action)) {
    const feedback = st.app.querySelector(".cx-feedback");
    if (feedback) {
      feedback.tabIndex = -1;
      feedback.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: "center" });
    }
  }
  if (MOVES.has(d.action)) {
    const readingQuestion = st.lesson.kind === "reading" && st.phase !== "done" && ["course-next-q", "course-prev-q"].includes(d.action);
    const heading = st.app.querySelector(readingQuestion ? ".cx-qpanel" : ".cx-lesson-head");
    heading?.scrollIntoView({ block: "start" });
  }
  return true;
}
