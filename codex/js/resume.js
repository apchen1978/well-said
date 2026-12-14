// "Continue where you left off": what the learner did last, per-unit progress marks, and a way back in.
// Pure data and HTML here (testable in Node); app.js reads and writes localStorage and wires the buttons.
// Everything is stored under ONE new key. No other key is changed, moved or deleted.

import { ENTRY_VOCABULARY } from "./entry-vocab.js";
import { ENTRY_PHRASES } from "./entry-phrases.js";
import { ENTRY_GRAMMAR } from "./entry-grammar.js";
import { BUSINESS_SCENARIOS } from "./business-scenarios.js";
import { PACKS } from "./industry-packs.js";
import { TONE_SCENARIOS } from "./tone-calibration.js";
import { SW_WRITING, SW_SPEAKING } from "./speak-write.js";

export const PROGRESS_KEY = "toeic950.codex.progress.v1";
const LEVEL_NAME = { beginner: "初級", intermediate: "中級" };
const isObj = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const esc = (value) => String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- storage shape ---------- */
export function emptyProgress() { return { v: 1, last: null, units: {} }; }

// Anything that is not a version-1 object is "no record". The caller never deletes the bad value; the next
// valid learning action simply writes a fresh, valid object over this one key.
export function normalizeProgress(raw) {
  if (!isObj(raw) || raw.v !== 1 || !isObj(raw.units)) return emptyProgress();
  return { v: 1, last: isObj(raw.last) ? raw.last : null, units: raw.units };
}

/* ---------- units: read from the existing lesson data, never copied ---------- */
export function getUnit(unitId) {
  const [kind, arg] = String(unitId ?? "").split(":");
  if ((kind === "entry-words" || kind === "entry-phrases" || kind === "entry-grammar" || kind === "business") && !LEVEL_NAME[arg]) return null;
  if (kind === "entry-words") {
    return { id: unitId, kind, area: "輕鬆起步", level: LEVEL_NAME[arg], label: "單字", noun: "課", lessons: ENTRY_VOCABULARY[arg].map((group) => ({ id: group.category, title: group.category, total: 1, wordCount: group.words.length })) };
  }
  if (kind === "entry-phrases") {
    return { id: unitId, kind, area: "輕鬆起步", level: LEVEL_NAME[arg], label: "片語", noun: "個", lessons: [{ id: "_", title: null, total: ENTRY_PHRASES[arg].length }] };
  }
  if (kind === "entry-grammar") {
    return { id: unitId, kind, area: "輕鬆起步", level: LEVEL_NAME[arg], label: "文法", noun: "題", lessons: ENTRY_GRAMMAR[arg].map((topic) => ({ id: topic.id, title: topic.title, total: topic.quiz.length })) };
  }
  if (kind === "business") {
    return { id: unitId, kind, area: "商務日常", level: LEVEL_NAME[arg], label: null, noun: "個小任務", lessons: BUSINESS_SCENARIOS.filter((s) => s.level === arg).map((s) => ({ id: s.id, title: s.title, total: s.tasks.length })) };
  }
  if (kind === "ultimate") return { id: unitId, kind, area: "今日精選", level: null, label: null, noun: "題", lessons: [{ id: "_", title: null, total: null }] };
  if (kind === "tone") return { id: unitId, kind, area: "語氣光譜", level: null, label: null, noun: "題", lessons: [{ id: "_", title: null, total: TONE_SCENARIOS.length }] };
  if (kind === "industry") {
    const pack = PACKS.find((item) => item.id === arg);
    return pack ? { id: unitId, kind, area: "行業字彙包", level: null, label: null, noun: "自測", lessons: [{ id: "_", title: pack.title, total: pack.items.length }] } : null;
  }
  if (kind === "sw") {
    const item = [...SW_WRITING, ...SW_SPEAKING].find((entry) => entry.id === arg);
    return item ? { id: unitId, kind, area: "商務說與寫", level: null, label: null, noun: "", lessons: [{ id: "_", title: item.title, total: null }] } : null;
  }
  return null;
}

export const entryUnitId = (tab, level) => `entry-${tab}:${level}`;
export const businessUnitId = (level) => `business:${level}`;

const lessonRecord = (progress, unitId, lessonId) => {
  const unit = progress?.units?.[unitId];
  const record = isObj(unit) && isObj(unit.lessons) ? unit.lessons[lessonId] : null;
  return isObj(record) ? record : null;
};
const clampItem = (item, total) => {
  const n = Number.isInteger(item) && item > 0 ? item : 0;
  return total ? Math.min(n, total - 1) : n;
};

/* ---------- reading progress ---------- */
// total: how many items the lesson has now (from the data, or the count saved with the record when the page is built at run time).
export function lessonStat(progress, unitId, lessonId, ctx = {}) {
  const desc = getUnit(unitId);
  const lesson = desc?.lessons.find((l) => l.id === lessonId);
  if (!desc || !lesson) return { seen: 0, total: 0, state: "none" };
  const record = lessonRecord(progress, unitId, lessonId);
  let total = lesson.total ?? (Number.isInteger(record?.n) && record.n > 0 ? record.n : 0);
  let seen = 0;
  if (desc.kind === "business") {
    const level = unitId.split(":")[1];
    for (let i = 0; i < total; i++) if (ctx.businessProgress?.[`${level}:${lessonId}:${i}`] === true) seen += 1; // done = answered correctly, as before
  } else if (desc.kind === "sw") {
    total = 1;
    seen = String(ctx.drafts?.[unitId.split(":")[1]] ?? "").trim() ? 1 : 0; // done = the draft has something in it
  } else {
    const list = Array.isArray(record?.seen) ? record.seen : [];
    seen = new Set(list.filter((n) => Number.isInteger(n) && n >= 0 && (!total || n < total))).size;
  }
  const state = seen === 0 ? "none" : total > 0 && seen >= total ? "done" : "partial";
  return { seen, total, state };
}

// A whole unit: how many lessons are done (or, for one-lesson units, how many items).
export function unitStat(progress, unitId, ctx = {}) {
  const desc = getUnit(unitId);
  if (!desc) return { seen: 0, total: 0, state: "none" };
  if (desc.lessons.length === 1) return lessonStat(progress, unitId, desc.lessons[0].id, ctx);
  const stats = desc.lessons.map((lesson) => lessonStat(progress, unitId, lesson.id, ctx));
  const done = stats.filter((s) => s.state === "done").length;
  const partial = stats.some((s) => s.state !== "none");
  return { seen: done, total: desc.lessons.length, state: done === desc.lessons.length ? "done" : partial ? "partial" : "none" };
}

// Home cards that cover several packs (行業字彙包) add up their packs.
export function groupStat(progress, unitIds, ctx = {}) {
  const stats = unitIds.map((id) => unitStat(progress, id, ctx));
  const seen = stats.reduce((sum, s) => sum + s.seen, 0);
  const total = stats.reduce((sum, s) => sum + s.total, 0);
  return { seen, total, state: seen === 0 ? "none" : seen >= total ? "done" : "partial" };
}

/* ---------- where was I ---------- */
function validPosition(progress, unitId, lessonId, item) {
  const desc = getUnit(unitId);
  const lesson = desc?.lessons.find((l) => l.id === lessonId);
  if (!desc || !lesson) return null;
  const record = lessonRecord(progress, unitId, lessonId);
  const total = lesson.total ?? (Number.isInteger(record?.n) && record.n > 0 ? record.n : 0);
  return { unit: unitId, lesson: lessonId, item: clampItem(item, lesson.wordCount ?? total) };
}

// The saved "last" position if it still exists; otherwise the most recent valid position of any unit; otherwise nothing.
export function currentPosition(progress) {
  const p = normalizeProgress(progress);
  if (p.last) {
    const found = validPosition(p, p.last.unit, p.last.lesson, p.last.item);
    if (found) return found;
  }
  let best = null;
  for (const [unitId, unit] of Object.entries(p.units)) {
    if (!isObj(unit) || !isObj(unit.lessons)) continue;
    for (const [lessonId, record] of Object.entries(unit.lessons)) {
      if (!isObj(record) || !Number.isFinite(record.at)) continue;
      const found = validPosition(p, unitId, lessonId, record.last);
      if (found && (!best || record.at > best.at)) best = { ...found, at: record.at };
    }
  }
  return best ? { unit: best.unit, lesson: best.lesson, item: best.item } : null;
}

// The position inside one unit (for the "continue" line when entering it).
export function unitPosition(progress, unitId) {
  const p = normalizeProgress(progress);
  const unit = p.units[unitId];
  if (!isObj(unit) || !isObj(unit.lessons)) return null;
  const candidates = [];
  if (typeof unit.lastLesson === "string") candidates.push(unit.lastLesson);
  for (const [id, record] of Object.entries(unit.lessons)) if (isObj(record)) candidates.push(id);
  for (const lessonId of candidates) {
    const record = lessonRecord(p, unitId, lessonId);
    const found = record && validPosition(p, unitId, lessonId, record.last);
    if (found) return found;
  }
  return null;
}

export function startPosition(unitId) {
  const desc = getUnit(unitId);
  return desc ? { unit: unitId, lesson: desc.lessons[0].id, item: 0 } : null;
}

/* ---------- writing progress ---------- */
// action: { unit, lesson?, item?, seen? (add item to the seen list), n? (item count known only when the page was built) }
export function recordAction(progress, action, now = Date.now()) {
  const p = normalizeProgress(progress);
  const desc = getUnit(action?.unit);
  if (!desc) return p;
  const lessonId = action.lesson ?? "_";
  if (!desc.lessons.some((l) => l.id === lessonId)) return p;
  if (!isObj(p.units[action.unit])) p.units[action.unit] = { lessons: {} };
  const unit = p.units[action.unit];
  if (!isObj(unit.lessons)) unit.lessons = {};
  const record = isObj(unit.lessons[lessonId]) ? unit.lessons[lessonId] : { seen: [], last: 0, at: 0 };
  unit.lessons[lessonId] = record;
  if (!Array.isArray(record.seen)) record.seen = [];
  if (Number.isInteger(action.n) && action.n > 0) record.n = action.n;
  const lesson = desc.lessons.find((l) => l.id === lessonId);
  const total = lesson.total ?? (Number.isInteger(record.n) && record.n > 0 ? record.n : 0);
  if (Number.isInteger(action.item)) {
    record.last = clampItem(action.item, lesson.wordCount ?? total);
    // Word lists have a single viewed marker in v1. Their cursor can now move within the list.
    const seenItem = lesson.wordCount ? 0 : record.last;
    if (action.seen && !record.seen.includes(seenItem)) { record.seen.push(seenItem); record.seen.sort((a, b) => a - b); }
  }
  record.at = now;
  unit.lastLesson = lessonId;
  p.last = { unit: action.unit, lesson: lessonId, item: Number.isInteger(record.last) ? record.last : 0, at: now };
  return p;
}

/* ---------- words for the card ---------- */
export function describePosition(position, progress, ctx = {}) {
  if (!position) return "";
  const desc = getUnit(position.unit);
  if (!desc) return "";
  const lessonIndex = desc.lessons.findIndex((l) => l.id === position.lesson);
  const lesson = desc.lessons[lessonIndex];
  const stat = lessonStat(progress, position.unit, position.lesson, ctx);
  const head = [desc.area, desc.level, desc.label].filter(Boolean).join(" · ");
  switch (desc.kind) {
    case "entry-words":
      if (position.item > 0 || lessonRecord(progress, position.unit, lesson.id)?.n === lesson.wordCount) {
        return `${head} · ${lesson.title} · 第 ${position.item + 1}/${lesson.wordCount} 個單字`;
      }
      return `${head} · 第 ${lessonIndex + 1} 課「${lesson.title}」，已看 ${unitStat(progress, position.unit, ctx).seen}/${desc.lessons.length} 課`;
    case "entry-phrases": return `${head} · 回想了 ${stat.seen}/${stat.total} 個`;
    case "entry-grammar": return `${head} · 第 ${lessonIndex + 1} 課「${lesson.title}」，做到 ${stat.seen}/${stat.total} 題`;
    case "business": return `${head} · 第 ${lessonIndex + 1} 課「${lesson.title}」，完成 ${stat.seen}/${stat.total} 個小任務`;
    case "tone": return `${head} · 做到第 ${position.item + 1}/${stat.total} 題`;
    case "ultimate": return stat.total ? `${head} · 做到第 ${position.item + 1}/${stat.total} 題` : `${head} · 做到第 ${position.item + 1} 題`;
    case "industry": return `${head} · ${lesson.title} · 自測 ${stat.seen}/${stat.total}`;
    case "sw": return `${head} · 「${lesson.title}」${stat.seen ? " · 有草稿" : ""}`;
    default: return "";
  }
}

// "Continue from where you left off · item n" line shown inside a unit that has a record.
export function bannerText(position) {
  const desc = position && getUnit(position.unit);
  if (!desc) return "";
  if (desc.kind === "entry-words") return "從上次的位置繼續";
  if (desc.kind === "sw") return "從上次的位置繼續";
  return `從上次的位置繼續 · 第 ${position.item + 1} ${desc.kind === "entry-phrases" ? "個" : "題"}`;
}

/* ---------- HTML ---------- */
export function resumeCardHtml(progress, ctx = {}) {
  const position = currentPosition(progress);
  const text = describePosition(position, progress, ctx);
  if (!position || !text) return "";
  return `<section class="card resume-card" id="nav-resume" aria-labelledby="resume-title"><p class="section-kicker">從上次繼續 · Continue</p><h2 id="resume-title" class="resume-line">${esc(text)}</h2><div class="row resume-actions"><button type="button" class="btn primary" data-action="resume-go">繼續</button><button type="button" class="btn" data-action="resume-restart">從頭開始</button></div><p class="muted resume-note">進度只存在這台裝置和這個瀏覽器。</p></section>`;
}

export function bannerHtml(progress, unitId) {
  const position = unitPosition(progress, unitId);
  const text = bannerText(position);
  if (!text) return "";
  return `<p class="resume-banner" data-resume-unit="${esc(unitId)}">${esc(text)} <button type="button" class="btn small" data-action="resume-restart" data-unit="${esc(unitId)}">從頭開始</button></p>`;
}

export function markHtml(stat) {
  if (!stat || stat.state === "none") return "";
  if (stat.state === "done") return `<span class="prog prog-done" role="img" aria-label="已完成">✓</span>`;
  return `<progress class="prog prog-part" max="${stat.total}" value="${stat.seen}" aria-label="進度 ${stat.seen}/${stat.total}"></progress>`;
}

const PACK_UNITS = PACKS.map((pack) => `industry:${pack.id}`);

// Marks go in place (no card is redrawn, so open <details>, typed drafts and animations are untouched). Safe to call again.
export function applyProgressMarks(root, progress, ctx = {}) {
  if (!root) return;
  root.querySelectorAll(".prog").forEach((node) => node.remove());
  const add = (host, stat) => { const html = markHtml(stat); if (host && html) host.insertAdjacentHTML("beforeend", ` ${html}`); };
  const entry = ctx.entry;
  if (entry && LEVEL_NAME[entry.level]) {
    for (const tab of ["words", "phrases", "grammar"]) add(root.querySelector(`.entry-tabs [data-tab="${tab}"]`), unitStat(progress, entryUnitId(tab, entry.level), ctx));
    const folds = [...root.querySelectorAll("#entry-content details.entry-fold > summary")];
    const unitId = entryUnitId(entry.tab, entry.level);
    const desc = getUnit(unitId);
    if (desc && (entry.tab === "words" || entry.tab === "grammar")) folds.forEach((summary, i) => {
      const lesson = desc.lessons[i];
      if (!lesson) return;
      const stat = lessonStat(progress, unitId, lesson.id, ctx);
      if (entry.tab === "grammar") add(summary, stat);
      else if (stat.seen) summary.insertAdjacentHTML("beforeend", ' <small class="prog muted">已瀏覽</small>');
    });
  }
  for (const button of root.querySelectorAll("[data-business-progress]")) {
    const level = ctx.businessLevel;
    if (!LEVEL_NAME[level]) continue;
    const stat = lessonStat(progress, businessUnitId(level), button.getAttribute("data-business-progress"), ctx);
    if (stat.state === "done") add(button.parentElement?.querySelector("span") ?? button.parentElement, stat);
  }
  add(root.querySelector("#nav-ult h2"), unitStat(progress, "ultimate", ctx));
  add(root.querySelector("#nav-tone h2"), unitStat(progress, "tone", ctx));
  add(root.querySelector("#nav-industry h2"), groupStat(progress, PACK_UNITS, ctx));
}
