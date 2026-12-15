// course-view.js: renders the structured curriculum (#learn routes) and runs its lessons.
// Hub (#learn) → track (#learn/vocab) → lesson (#learn/vocab/<lessonId>).
import * as audio from "./audio.js";
import { ZH } from "./eve-zh.js";
import {
  TRACKS, trackLevels, findLesson, nextLesson, allLessons, loadProgress, saveProgress, markDone, levelStats, trackStats,
} from "./course.js";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LEVEL_PREF = "wellsaid.course.level.v1";
let readingGroups = null;
let readingLoad = null;
let lessonState = null;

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
  reading: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7.5 4.5 4 4.8v13c3.5-.3 6 .2 8 1.7 2-1.5 4.5-2 8-1.7v-13c-3.5-.3-6 .2-8 1.7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6.5v13" stroke="currentColor" stroke-width="1.6"/></svg>`,
};

function go(hash) {
  if (location.hash !== hash) history.pushState(null, "", hash);
  renderCourseRoute(document.getElementById("app"));
  window.scrollTo(0, 0);
}

// ---------- home section ----------
export function courseHomeHtml() {
  const progress = loadProgress();
  const cards = TRACKS.map((track) => {
    const levels = track.id === "reading" ? null : levelsFor(track.id);
    const stats = levels ? trackStats(levels, progress) : null;
    const meta = stats ? `${stats.units} 單元 · ${stats.total} 課` : "單篇 → 雙篇 → 三篇";
    return `<a class="cx-track-card cx-${track.color}" href="#learn/${track.id}" data-action="course-open" data-track="${track.id}">
      <span class="cx-track-icon">${icon[track.id]}</span>
      <span class="cx-track-text"><b>${esc(track.title)}</b><small>${esc(track.titleEn)}</small></span>
      <span class="cx-track-meta">${esc(meta)}${stats && stats.done ? ` · 完成 ${stats.done}` : ""}</span>
    </a>`;
  }).join("");
  return `<section class="card cx-home" id="nav-course" aria-labelledby="cx-home-title">
    <p class="cx-eyebrow">CURRICULUM · 課程</p>
    <h2 id="cx-home-title" class="cx-h2">四條學習路線，一課一課往上走</h2>
    <p class="cx-lead">單字、片語、文法、閱讀各自分級、分單元；每課 3–10 分鐘，學完就小測，進度留在這台裝置。</p>
    <div class="cx-track-grid">${cards}</div>
    <a class="cx-link" href="#learn" data-action="course-hub">看完整課程地圖 →</a>
  </section>`;
}

// ---------- routing ----------
export function isCourseHash(hash = location.hash) { return /^#learn(\/|$)/.test(hash); }

export function renderCourseRoute(app) {
  const m = /^#learn(?:\/([a-z]+))?(?:\/([\w.-]+))?$/.exec(location.hash);
  if (!m) return false;
  audio.stop();
  const [, trackId, lessonId] = m;
  if (!trackId) { renderHub(app); return true; }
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
  const lesson = findLesson(levels, lessonId);
  if (!lesson) { renderTrack(app, track); return true; }
  startLesson(app, track, levels, lesson);
  return true;
}

function crumbs(parts) {
  return `<nav class="cx-crumbs" aria-label="課程位置"><a href="#" data-action="course-home">首頁</a>${parts.map(([label, hash]) => hash ? `<span aria-hidden="true">›</span><a href="${hash}" data-action="course-go" data-hash="${hash}">${esc(label)}</a>` : `<span aria-hidden="true">›</span><span aria-current="page">${esc(label)}</span>`).join("")}</nav>`;
}

// ---------- hub ----------
function renderHub(app) {
  const progress = loadProgress();
  const last = progress.last;
  const rows = TRACKS.map((track) => {
    const levels = track.id === "reading" && !readingGroups ? null : levelsFor(track.id);
    const stats = levels ? trackStats(levels, progress) : null;
    const levelChips = levels ? levels.map((level) => `<span class="cx-chip">${esc(level.label)}</span>`).join("") : `<span class="cx-chip">單篇</span><span class="cx-chip">雙篇</span><span class="cx-chip">三篇</span><span class="cx-chip">貿易</span>`;
    return `<article class="cx-hub-track cx-${track.color}">
      <div class="cx-hub-head"><span class="cx-track-icon">${icon[track.id]}</span><div><h2>${esc(track.title)} <span lang="en">${esc(track.titleEn)}</span></h2><p>${esc(track.tagline)}</p></div>
      ${stats ? `<div class="cx-hub-ring">${ring(stats.done, stats.total, 56)}<span><b>${Math.round((stats.done / stats.total) * 100)}%</b></span></div>` : ""}</div>
      <div class="cx-chips">${levelChips}</div>
      <div class="cx-hub-foot"><span class="cx-muted">${stats ? `${stats.units} 個單元 · ${stats.total} 課${stats.done ? ` · 已完成 ${stats.done}` : ""}` : "依篇數分級，依文件類型分單元"}</span><button type="button" class="cx-btn cx-primary" data-action="course-open" data-track="${track.id}">進入${esc(track.title)}</button></div>
    </article>`;
  }).join("");
  const resume = last && trackById(last.track) ? `<button type="button" class="cx-resume" data-action="course-go" data-hash="#learn/${esc(last.track)}/${esc(last.lesson)}"><span class="cx-eyebrow">繼續上次</span><b>${esc(last.title ?? "")}</b><span class="cx-muted">${esc(trackById(last.track).title)} · ${esc(last.level ?? "")}</span><span class="cx-resume-go" aria-hidden="true">→</span></button>` : "";
  app.innerHTML = `<section class="cx-page">${crumbs([["課程地圖", null]])}
    <header class="cx-hero"><p class="cx-eyebrow">WELL SAID CURRICULUM</p><h1 class="cx-h1">課程地圖</h1>
      <p class="cx-lead">四條路線各自從初級到進階。每一課都是「先學、再練、立刻知道對錯」，學完的課會打勾。</p></header>
    ${resume}
    <div class="cx-hub-list">${rows}</div>
    <p class="cx-footnote">內容皆為原創練習；進度只存在這台裝置的瀏覽器。</p>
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
      const meta = [lesson.kind === "reading" ? `${lesson.questions} 題` : lesson.kind === "grammar" ? `${lesson.topic.quiz?.length ?? 0} 題` : `${lesson.items.length} 個`, `約 ${lesson.minutes} 分鐘`, p?.done ? `最佳 ${Math.round(p.score * 100)}%` : ""].filter(Boolean).join(" · ");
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
    <div class="cx-tabs" role="tablist" aria-label="程度">${tabs}</div>
    <div class="cx-level-head"><div><h2 class="cx-h2">${esc(level.label)} <span lang="en">${esc(level.labelEn)}</span></h2><p class="cx-muted">${esc(level.blurb)}</p></div>
      <div class="cx-level-ring">${ring(stats.done, stats.total, 56)}<span><b>${stats.done}</b> / ${stats.total} 課</span></div></div>
    ${nextUp ? `<button type="button" class="cx-continue" data-action="course-go" data-hash="#learn/${track.id}/${nextUp.id}"><span><small>下一課</small><b>${esc(nextUp.title)}</b></span><span class="cx-btn cx-primary" aria-hidden="true">開始 →</span></button>` : `<p class="cx-complete-note">這個程度的課都完成了，可以挑一課再練，或往下一個程度。</p>`}
    <div class="cx-units">${units}</div>
  </section>`;
}

// ---------- lessons ----------
function startLesson(app, track, levels, lesson) {
  const progress = loadProgress();
  progress.last = { track: track.id, lesson: lesson.id, title: lesson.title, level: lesson.level.label };
  saveProgress(progress);
  lessonState = { app, track, levels, lesson, phase: "learn", i: 0, answers: [], quiz: null, zh: false };
  if (lesson.kind === "reading") lessonState.phase = "read";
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

// For a cards lesson the check asks for the meaning of each term; distractors come from the same level.
function buildCardQuiz(lesson) {
  const pool = lesson.level.units.flatMap((u) => u.lessons.flatMap((l) => l.items)).map((item) => item.meaning);
  return lesson.items.map((item, qi) => {
    const others = shuffle([...new Set(pool.filter((m) => m !== item.meaning))], qi + 7).slice(0, 3);
    const options = shuffle([item.meaning, ...others], qi + lesson.items.length);
    return { prompt: item.term, sub: item.pos, options, answer: options.indexOf(item.meaning), why: item.example ? `例句：${item.example}` : "", item };
  });
}

function lessonFrame(inner, { step = "", total = 0, done = 0 } = {}) {
  const { track, lesson } = lessonState;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<section class="cx-page cx-lesson-page cx-${track.color}">${crumbs([["課程地圖", "#learn"], [track.title, `#learn/${track.id}`], [lesson.title, null]])}
    <header class="cx-lesson-head"><div><p class="cx-eyebrow">${esc(lesson.level.label)} · UNIT ${esc(lesson.unit.no)} · ${esc(lesson.unit.title)}</p><h1 class="cx-h1 cx-h1-sm">${esc(lesson.title)}</h1></div>
      <button type="button" class="cx-icon-btn" data-action="course-exit" aria-label="離開這一課">✕</button></header>
    <div class="cx-steps"><span class="cx-step-label">${esc(step)}</span><span class="cx-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span></div>
    ${inner}
  </section>`;
}

function speakButtons(item) {
  return `<div class="cx-audio"><button type="button" class="cx-btn cx-ghost" data-action="course-say" data-text="${esc(item.term.replace(/\.\.\.|…/g, ""))}">▶ 發音</button>${item.example ? `<button type="button" class="cx-btn cx-ghost" data-action="course-say" data-text="${esc(item.example)}">▶ 例句</button>` : ""}</div>`;
}

function renderLesson() {
  const st = lessonState;
  const { lesson } = st;
  if (lesson.kind === "cards") return renderCards();
  if (lesson.kind === "grammar") return renderGrammar();
  return renderReading();
}

function renderCards() {
  const st = lessonState;
  const { lesson } = st;
  const n = lesson.items.length;
  if (st.phase === "learn") {
    const item = lesson.items[st.i];
    const inner = `<article class="cx-word-card" aria-live="polite">
        <p class="cx-count">${st.i + 1} / ${n}</p>
        <h2 class="cx-term" lang="en">${esc(item.term)}</h2>
        ${item.pos ? `<span class="cx-pos">${esc(item.pos)}</span>` : ""}
        <p class="cx-meaning">${esc(item.meaning)}</p>
        ${item.note ? `<p class="cx-note"><span>也可以說</span> <b lang="en">${esc(item.note)}</b></p>` : ""}
        ${item.example ? `<blockquote class="cx-example"><p lang="en">${esc(item.example)}</p>${item.exampleZh ? `<p class="cx-zh">${esc(item.exampleZh)}</p>` : ""}</blockquote>` : ""}
        ${speakButtons(item)}
      </article>
      <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-prev" ${st.i === 0 ? "disabled" : ""}>← 上一個</button>
        ${st.i < n - 1 ? `<button type="button" class="cx-btn cx-primary" data-action="course-next">下一個 →</button>` : `<button type="button" class="cx-btn cx-primary" data-action="course-quiz">學完了，開始小測 →</button>`}</div>`;
    st.app.innerHTML = lessonFrame(inner, { step: `① 學習 · ${st.i + 1}/${n}`, total: n * 2, done: st.i + 1 });
    return;
  }
  if (st.phase === "quiz") return renderQuestion(`② 小測`, n * 2, n, "選出這個英文的意思");
  renderDone();
}

function renderQuestion(stepLabel, totalSteps, offset, instruction) {
  const st = lessonState;
  const q = st.quiz[st.i];
  const picked = st.answers[st.i];
  const answered = picked !== undefined;
  const options = q.options.map((opt, oi) => {
    const cls = !answered ? "" : oi === q.answer ? "is-right" : oi === picked ? "is-wrong" : "is-dim";
    return `<button type="button" class="cx-option ${cls}" data-action="course-answer" data-index="${oi}" ${answered ? "disabled" : ""}><span class="cx-option-key">${"ABCD"[oi]}</span><span>${esc(opt)}</span>${answered && oi === q.answer ? `<span class="cx-mark" aria-label="正確答案">✓</span>` : ""}${answered && oi === picked && oi !== q.answer ? `<span class="cx-mark" aria-label="你的答案">✗</span>` : ""}</button>`;
  }).join("");
  const right = answered && picked === q.answer;
  const feedback = answered ? `<div class="cx-feedback ${right ? "is-right" : "is-wrong"}" role="status"><b>${right ? "答對了" : "再看一次"}</b>${q.whyWrong && !right && q.whyWrong[picked] ? `<p>${esc(q.whyWrong[picked])}</p>` : ""}${q.why ? `<p>${esc(q.why)}</p>` : ""}${q.zh ? `<p class="cx-zh">${esc(q.zh)}</p>` : ""}</div>` : "";
  const inner = `<article class="cx-question">
      <p class="cx-count">${esc(instruction)} · ${st.i + 1} / ${st.quiz.length}</p>
      <h2 class="cx-prompt" lang="en">${esc(q.prompt)}</h2>${q.sub ? `<span class="cx-pos">${esc(q.sub)}</span>` : ""}
      <div class="cx-options">${options}</div>${feedback}
    </article>
    <div class="cx-nav"><span></span>${answered ? `<button type="button" class="cx-btn cx-primary" data-action="course-next-q">${st.i < st.quiz.length - 1 ? "下一題 →" : "看結果 →"}</button>` : ""}</div>`;
  st.app.innerHTML = lessonFrame(inner, { step: `${stepLabel} · ${st.i + 1}/${st.quiz.length}`, total: totalSteps, done: offset + st.i + (answered ? 1 : 0) });
}

function renderGrammar() {
  const st = lessonState;
  const t = st.lesson.topic;
  const quizLen = t.quiz?.length ?? 0;
  if (st.phase === "learn") {
    const inner = `<article class="cx-rule-card">
        <p class="cx-eyebrow">規則</p><p class="cx-rule">${esc(t.rule)}</p>
        ${t.clues?.length ? `<h3 class="cx-h3">怎麼判斷</h3><ul class="cx-clues">${t.clues.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
        ${t.examples?.length ? `<h3 class="cx-h3">例句</h3><div class="cx-examples">${t.examples.map(([en, zh]) => `<blockquote class="cx-example"><p lang="en">${esc(en)}</p>${zh ? `<p class="cx-zh">${esc(zh)}</p>` : ""}<button type="button" class="cx-mini" data-action="course-say" data-text="${esc(en)}" aria-label="播放例句">▶</button></blockquote>`).join("")}</div>` : ""}
        ${t.trap ? `<div class="cx-trap"><b>常見陷阱</b><p>${esc(t.trap)}</p></div>` : ""}
      </article>
      <div class="cx-nav"><span></span>${quizLen ? `<button type="button" class="cx-btn cx-primary" data-action="course-quiz">看懂了，做 ${quizLen} 題確認 →</button>` : `<button type="button" class="cx-btn cx-primary" data-action="course-finish">完成這一課 →</button>`}</div>`;
    st.app.innerHTML = lessonFrame(inner, { step: "① 重點", total: quizLen + 1, done: 1 });
    return;
  }
  if (st.phase === "quiz") return renderQuestion("② 練習", quizLen + 1, 1, "選出正確的答案");
  renderDone();
}

function passageHtml(text) {
  return String(text).split(/\n{2,}/).map((block) => {
    const rows = block.split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
    const width = rows[0].length;
    if (rows.length >= 2 && width >= 2 && rows.every((row) => row.length === width)) {
      const body = rows.slice(1).filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
      return `<div class="cx-table" tabindex="0" role="region" aria-label="文件表格"><table><thead><tr>${rows[0].map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${body.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    return `<p>${block.split("\n").map(esc).join("<br>")}</p>`;
  }).join("");
}

function renderReading() {
  const st = lessonState;
  const group = readingGroups.find((g) => g.id === st.lesson.groupId);
  if (!group) { st.app.innerHTML = lessonFrame(`<p class="cx-muted">找不到這篇文章。</p>`); return; }
  if (st.phase === "done") return renderDone();
  const zh = ZH.groups?.[group.id];
  st.quiz ??= group.questions.map((q) => ({ prompt: q.prompt, options: q.options, answer: q.answer, why: q.explanation, zh: ZH.questions?.[q.id]?.p ? `題目中文：${ZH.questions[q.id].p}` : "" }));
  const docs = group.passage.docs.map((doc, di) => `<article class="cx-doc"><p class="cx-doc-label">${di + 1} · ${esc(doc.label)}</p><div class="cx-doc-text" lang="en">${passageHtml(doc.text)}</div>${st.zh && zh?.docs?.[di] ? `<div class="cx-doc-zh">${passageHtml(zh.docs[di])}</div>` : ""}</article>`).join("");
  const q = st.quiz[st.i];
  const picked = st.answers[st.i];
  const answered = picked !== undefined;
  const options = q.options.map((opt, oi) => {
    const cls = !answered ? "" : oi === q.answer ? "is-right" : oi === picked ? "is-wrong" : "is-dim";
    return `<button type="button" class="cx-option ${cls}" data-action="course-answer" data-index="${oi}" ${answered ? "disabled" : ""}><span class="cx-option-key">${"ABCD"[oi]}</span><span lang="en">${esc(opt)}</span></button>`;
  }).join("");
  const right = answered && picked === q.answer;
  const inner = `<div class="cx-reader">
      <div class="cx-passage"><div class="cx-passage-bar"><span class="cx-eyebrow">${group.passage.docs.length} 份文件</span><span class="cx-bar-actions">${zh ? `<button type="button" class="cx-btn cx-ghost cx-sm" data-action="course-zh" aria-pressed="${st.zh}">${st.zh ? "隱藏中文" : "中文對照"}</button>` : ""}<button type="button" class="cx-btn cx-ghost cx-sm cx-jump" data-action="course-jump">看題目 ↓</button></span></div>${docs}</div>
      <div class="cx-qpanel"><article class="cx-question"><p class="cx-count">第 ${st.i + 1} 題，共 ${st.quiz.length} 題</p><h2 class="cx-prompt cx-prompt-sm" lang="en">${esc(q.prompt)}</h2>
        <div class="cx-options">${options}</div>
        ${answered ? `<div class="cx-feedback ${right ? "is-right" : "is-wrong"}" role="status"><b>${right ? "答對了" : `正確答案是 ${"ABCD"[q.answer]}`}</b><p lang="en">${esc(q.why)}</p>${st.zh && q.zh ? `<p class="cx-zh">${esc(q.zh)}</p>` : ""}</div>` : ""}</article>
        <div class="cx-nav"><button type="button" class="cx-btn" data-action="course-prev-q" ${st.i === 0 ? "disabled" : ""}>← 上一題</button>${answered ? `<button type="button" class="cx-btn cx-primary" data-action="course-next-q">${st.i < st.quiz.length - 1 ? "下一題 →" : "看結果 →"}</button>` : ""}</div></div>
    </div>`;
  st.app.innerHTML = lessonFrame(inner, { step: `閱讀與作答 · ${st.i + 1}/${st.quiz.length}`, total: st.quiz.length, done: st.answers.filter((a) => a !== undefined).length });
}

function renderDone() {
  const st = lessonState;
  const total = st.quiz?.length ?? 0;
  const right = st.quiz ? st.quiz.filter((q, i) => st.answers[i] === q.answer).length : 0;
  const score = total ? right / total : 1;
  const progress = loadProgress();
  markDone(progress, st.lesson.id, score);
  saveProgress(progress);
  const next = nextLesson(st.levels, st.lesson.id);
  const missed = st.quiz ? st.quiz.map((q, i) => ({ q, i })).filter(({ q, i }) => st.answers[i] !== q.answer) : [];
  const stars = score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1;
  const inner = `<article class="cx-done">
      <div class="cx-stars" aria-label="${stars} 顆星">${[1, 2, 3].map((s) => `<span class="${s <= stars ? "on" : ""}">★</span>`).join("")}</div>
      <h2 class="cx-h2">${score >= 0.9 ? "很穩，這一課完成了" : score >= 0.6 ? "完成了，再複習幾個就更穩" : "完成了，建議把錯的再看一次"}</h2>
      ${total ? `<p class="cx-score"><b>${right}</b> / ${total} 題答對</p>` : ""}
      ${missed.length ? `<div class="cx-missed"><h3 class="cx-h3">這幾題再看一次</h3><ul>${missed.map(({ q }) => `<li><b lang="en">${esc(q.prompt)}</b><span>${esc(q.options[q.answer])}</span></li>`).join("")}</ul></div>` : ""}
      <div class="cx-done-actions">${next ? `<button type="button" class="cx-btn cx-primary" data-action="course-go" data-hash="#learn/${st.track.id}/${next.id}">下一課：${esc(next.title)} →</button>` : ""}
        <button type="button" class="cx-btn" data-action="course-retry">再練一次</button>
        <button type="button" class="cx-btn cx-ghost" data-action="course-go" data-hash="#learn/${st.track.id}">回${esc(st.track.title)}課程</button></div>
    </article>`;
  st.app.innerHTML = lessonFrame(inner, { step: "③ 完成", total: 1, done: 1 });
}

// ---------- actions ----------
export function courseAction(t, d, app) {
  const st = lessonState;
  switch (d.action) {
    case "course-hub": go("#learn"); return true;
    case "course-open": go(`#learn/${d.track}`); return true;
    case "course-go": go(d.hash); return true;
    case "course-home":
      history.pushState(null, "", location.pathname + location.search);
      return false; // let the app render its home
    case "course-level": {
      rememberLevel(d.track, d.level);
      renderTrack(app, trackById(d.track), d.level);
      return true;
    }
    case "course-exit": go(`#learn/${st?.track.id ?? ""}`); return true;
    case "course-say":
      audio.stop();
      audio.playScript([{ speaker: "N", text: d.text }], { locale: "en-US" });
      return true;
  }
  if (!st) return true;
  switch (d.action) {
    case "course-next": st.i = Math.min(st.i + 1, st.lesson.items.length - 1); renderLesson(); break;
    case "course-prev": st.i = Math.max(st.i - 1, 0); renderLesson(); break;
    case "course-quiz":
      st.phase = "quiz"; st.i = 0; st.answers = [];
      st.quiz = st.lesson.kind === "grammar"
        ? st.lesson.topic.quiz.map((q) => ({ prompt: q.q, options: q.options, answer: q.answer, why: q.why, whyWrong: q.wrong }))
        : buildCardQuiz(st.lesson);
      renderLesson(); break;
    case "course-answer":
      if (st.answers[st.i] === undefined) { st.answers[st.i] = Number(d.index); renderLesson(); }
      break;
    case "course-next-q":
      if (st.i < st.quiz.length - 1) st.i += 1; else st.phase = "done";
      renderLesson(); break;
    case "course-prev-q": st.i = Math.max(0, st.i - 1); renderLesson(); break;
    case "course-zh": st.zh = !st.zh; renderLesson(); break;
    case "course-jump": st.app.querySelector(".cx-qpanel")?.scrollIntoView({ block: "start", behavior: "smooth" }); return true;
    case "course-finish": st.phase = "done"; renderLesson(); break;
    case "course-retry": startLesson(st.app, st.track, st.levels, st.lesson); break;
  }
  if (["course-next", "course-prev", "course-quiz", "course-next-q", "course-prev-q", "course-finish", "course-retry"].includes(d.action)) {
    st.app.querySelector(".cx-lesson-head")?.scrollIntoView({ block: "start" });
  }
  return true;
}
