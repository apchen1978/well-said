// course.js: the structured curriculum. Five tracks (vocabulary, phrases, grammar, reading, business),
// each split into levels, units and short lessons, built from the existing original content.
// Data only; course-view.js renders it. Progress stays in this browser (localStorage).
import { ENTRY_VOCABULARY } from "./entry-vocab.js";
import { VOCABULARY } from "./vocabulary.js";
import { PACKS } from "./industry-packs.js";
import { ENTRY_PHRASES } from "./entry-phrases.js";
import { COLLOCATIONS, PARAPHRASES, EMAIL_PHRASES } from "./phrases.js";
import { ENTRY_GRAMMAR } from "./entry-grammar.js";
import { GRAMMAR } from "./grammar.js";
import { articleMetrics } from "./course-glossary.js";
import { BUSINESS_SCENARIOS } from "./business-scenarios.js";
import { MEETING_GROUPS } from "./meeting-kit.js";
import { TONE_SCENARIOS } from "./tone-calibration.js";

export const PROGRESS_KEY = "wellsaid.course.v1";

const CAT_ZH = {
  "Family": "家人", "Food": "食物", "Time": "時間", "Weather": "天氣", "Shopping": "購物", "Home": "居家",
  "School": "學校", "Body and actions": "身體與動作", "Daily life": "日常生活", "Work": "工作",
  "Communication": "溝通", "Shopping and services": "購物與服務", "Travel": "旅行", "Health": "健康",
  "Home and community": "居家與社區", "Study and skills": "學習與技能",
};

const chunk = (list, size) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};
const pad = (n) => String(n).padStart(2, "0");

// One shape for every vocabulary or phrase card: { term, pos, meaning, example, exampleZh, note }.
const entryWord = ([term, meaning, example, pos, exampleZh]) => ({ term, pos, meaning, example, exampleZh });
const toeicWord = ([term, meaning, example, , pos]) => ({ term, pos, meaning, example, exampleZh: "" });
const packWord = ([term, meaning, example, exampleZh]) => ({ term, pos: "", meaning, example, exampleZh });
const entryPhrase = ([term, meaning, example, exampleZh, key]) => ({ term, pos: "", meaning, example, exampleZh, key });
const collocation = ([term, meaning, example, exampleZh, key]) => ({ term, pos: "", meaning, example, exampleZh, key });
const paraphrase = ([term, alternative, meaning]) => ({ term, pos: "", meaning, example: "", exampleZh: "", note: alternative });
const emailPhrase = ([term, meaning]) => ({ term, pos: "", meaning, example: "", exampleZh: "" });

function cardUnits(trackId, levelId, groups, { lessonSize = 5, minutesPerItem = 0.8 } = {}) {
  return groups.map((group, gi) => {
    const lessons = chunk(group.items, lessonSize).map((items, li, all) => ({
      id: `${trackId}.${levelId}.${gi + 1}.${li + 1}`,
      kind: "cards",
      title: all.length > 1 ? `${group.title} · 第 ${li + 1} 課` : group.title,
      titleEn: all.length > 1 ? `${group.titleEn} · Lesson ${li + 1}` : group.titleEn,
      items,
      minutes: Math.max(3, Math.round(items.length * minutesPerItem * 2)),
    }));
    return { id: `${trackId}.${levelId}.${gi + 1}`, no: pad(gi + 1), title: group.title, titleEn: group.titleEn, lessons };
  });
}

function vocabularyLevels() {
  const entry = (level) => ENTRY_VOCABULARY[level].map((cat) => ({
    title: CAT_ZH[cat.category] ?? cat.category, titleEn: cat.category, items: cat.words.map(entryWord),
  }));
  const toeic = VOCABULARY.map((cat) => ({ title: cat.category, titleEn: "Workplace vocabulary", items: cat.words.map(toeicWord) }));
  const packs = PACKS.map((pack) => ({ title: pack.title, titleEn: "Industry pack", items: pack.items.map(packWord) }));
  return [
    { id: "beginner", label: "初級", labelEn: "Beginner", blurb: "生活裡最常見的字，每課 5 個，先認得、再會用。", units: cardUnits("vocab", "beginner", entry("beginner")) },
    { id: "intermediate", label: "中級", labelEn: "Intermediate", blurb: "工作與生活都用得到的字，例句附中文。", units: cardUnits("vocab", "intermediate", entry("intermediate")) },
    { id: "advanced", label: "進階", labelEn: "Advanced", blurb: "職場與商務常見字彙，依主題分單元。", units: cardUnits("vocab", "advanced", toeic, { lessonSize: 10 }) },
    { id: "industry", label: "產業", labelEn: "Industry", blurb: "貿易、財會、建材、AI 四個產業的真實商務用語。", units: cardUnits("vocab", "industry", packs, { lessonSize: 10 }) },
  ];
}

function phraseLevels() {
  const entry = (level, names) => chunk(ENTRY_PHRASES[level], 10).map((items, i) => ({
    title: names[i] ?? `常用說法 ${i + 1}`, titleEn: `Everyday phrases ${i + 1}`, items: items.map(entryPhrase),
  }));
  const colloc = chunk(COLLOCATIONS, 10).map((items, i) => ({ title: `職場搭配詞 ${i + 1}`, titleEn: `Workplace collocations ${i + 1}`, items: items.map(collocation) }));
  const para = chunk(PARAPHRASES, 10).map((items, i) => ({ title: `同義改寫 ${i + 1}`, titleEn: `Paraphrasing ${i + 1}`, items: items.map(paraphrase) }));
  const email = [{ title: "Email 常用句", titleEn: "Email phrases", items: EMAIL_PHRASES.map(emailPhrase) }];
  return [
    { id: "beginner", label: "初級", labelEn: "Beginner", blurb: "打招呼、請求、道謝：一開口就用得到。", units: cardUnits("phrase", "beginner", entry("beginner", ["問候與禮貌", "日常應對", "購物與問路"])) },
    { id: "intermediate", label: "中級", labelEn: "Intermediate", blurb: "工作與生活裡更完整的說法。", units: cardUnits("phrase", "intermediate", entry("intermediate", ["常用動詞搭配", "時間與連接說法", "日常動作片語"])) },
    { id: "advanced", label: "進階", labelEn: "Advanced", blurb: "職場搭配詞、同義改寫與 Email 句型。", units: cardUnits("phrase", "advanced", [...colloc, ...para, ...email]) },
  ];
}

function grammarLevels() {
  const topicUnits = (trackLevel, topics, names) => chunk(topics, 3).map((group, gi) => ({
    id: `grammar.${trackLevel}.${gi + 1}`, no: pad(gi + 1), title: names[gi] ?? `文法重點 ${gi + 1}`, titleEn: `Grammar focus ${gi + 1}`,
    lessons: group.map((topic, ti) => ({
      id: `grammar.${trackLevel}.${gi + 1}.${ti + 1}`, kind: "grammar", title: topic.title, titleEn: "", topic,
      minutes: Math.max(4, 2 + (topic.quiz?.length ?? 0)),
    })),
  }));
  return [
    { id: "beginner", label: "初級", labelEn: "Beginner", blurb: "句子的骨架：be 動詞、現在式、疑問與否定。", units: topicUnits("beginner", ENTRY_GRAMMAR.beginner, ["句子的基本", "時態與能力"]) },
    { id: "intermediate", label: "中級", labelEn: "Intermediate", blurb: "時態、比較、條件句，讓句子更完整。", units: topicUnits("intermediate", ENTRY_GRAMMAR.intermediate, ["時態與比較", "語氣、連接與條件"]) },
    { id: "advanced", label: "進階", labelEn: "Advanced", blurb: "職場書面英文最常考、最常錯的規則。", units: topicUnits("advanced", GRAMMAR, ["動詞原形的位置", "詞性、代名詞與語態", "分詞、時態與一致", "介系詞與動詞形式", "子句、條件與比較", "使役、數量與連接"]) },
  ];
}

// Business: the workplace content (scenarios, meeting phrases, tone) as one track with lessons.
// Scenario and tone lessons use the grammar lesson shape (a "topic": what to read first, then questions);
// meeting phrases are card lessons.
function scenarioTopic(sc) {
  return {
    id: `biz-${sc.level}-${sc.id}`, title: sc.title,
    labels: { rule: "情境", examples: "這幾句會用到", trap: "寫寫看" },
    rule: sc.intro,
    examples: sc.keys.map(([en, zh, use]) => [en, use ? `${zh}（${use}）` : zh]),
    trap: `${sc.writing.prompt} 參考：${sc.writing.en}`,
    quiz: sc.tasks.map((t) => ({ q: t.q, options: t.options, answer: t.answer, why: t.why, wrong: t.wrong, zh: true })),
  };
}
function toneTopic(tc) {
  const order = tc.options;
  return {
    id: tc.id, title: tc.titleZh,
    labels: { rule: "情境", clues: "這一課要練", start: "選出最好的說法 →" },
    rule: tc.situationZh,
    clues: [`${tc.tag} · ${tc.titleEn}`, "三種說法：太直白、太客套，和剛好的專業版。先自己判斷，再看說明。"],
    quiz: [{ q: "哪一句最適合這個情境？", options: order.map((o) => o.text), answer: order.findIndex((o) => o.tone === "wellSaid"), why: tc.takeawayZh, wrong: order.map((o) => (o.tone === "wellSaid" ? null : o.verdictZh)), zh: true }],
  };
}
function businessLevels() {
  const scenarioUnits = (level) => {
    const list = BUSINESS_SCENARIOS.filter((sc) => sc.level === level);
    const names = [["見面、電話與郵件", "Meeting, calls & email"], ["報價、訂單與客訴", "Quotes, orders & complaints"]];
    return [list.slice(0, 4), list.slice(4)].filter((g) => g.length).map((group, gi) => ({
      id: `biz.${level}.${gi + 1}`, no: pad(gi + 1), title: names[gi][0], titleEn: names[gi][1],
      lessons: group.map((sc) => ({ id: `biz.${level}.${sc.id}`, kind: "scenario", title: sc.title, titleEn: "", topic: scenarioTopic(sc), minutes: 5 })),
    }));
  };
  const meetingUnits = chunk(MEETING_GROUPS, 3).map((groups, ui) => ({
    id: `biz.meeting.${ui + 1}`, no: pad(ui + 1), title: ui ? "推進與收尾" : "開場與討論", titleEn: ui ? "Moving on & wrapping up" : "Opening & discussion",
    lessons: groups.map((g) => ({
      id: `biz.meeting.${g.id}`, kind: "cards", title: g.labelZh, titleEn: g.labelEn, minutes: 4,
      items: g.phrases.map((p) => ({ term: p.en, pos: p.cue, meaning: p.zh, example: "", exampleZh: "" })),
    })),
  }));
  const toneUnits = chunk(TONE_SCENARIOS, 4).map((list, ui) => ({
    id: `biz.tone.${ui + 1}`, no: pad(ui + 1), title: ui ? "語氣練習 2" : "語氣練習 1", titleEn: `Say it better ${ui + 1}`,
    lessons: list.map((tc) => ({ id: `biz.tone.${tc.id}`, kind: "scenario", title: tc.titleZh, titleEn: tc.titleEn, topic: toneTopic(tc), minutes: 3 })),
  }));
  return [
    { id: "basic", label: "情境入門", labelEn: "Scenarios", blurb: "寒暄、電話、郵件到報價、訂單、客訴：先看會用到的句子，再選出最得體的說法。", units: scenarioUnits("beginner") },
    { id: "more", label: "情境進階", labelEn: "More scenarios", blurb: "同樣七個情境，換成更完整、更專業的說法。", units: scenarioUnits("intermediate") },
    { id: "meeting", label: "會議", labelEn: "Meetings", blurb: "跨國會議最常用的 24 句：開場、轉場、推進到收尾。", units: meetingUnits },
    { id: "tone", label: "語氣", labelEn: "Tone", blurb: "同一件事三種說法：太直白、太客套，和剛好的專業版。", units: toneUnits },
  ];
}

// Reading: levels by passage structure, units by the kind of document.
const GENRES = [
  ["email", "電子郵件與信件", "Emails & letters", /mail|letter|reply|message from/i],
  ["notice", "公告與通知", "Notices & announcements", /notice|announcement|bulletin|circular|update|policy/i],
  ["article", "文章與報導", "Articles & reports", /article|news|report|press|newsletter|opinion|review/i],
  ["ad", "廣告、傳單與網頁", "Ads, flyers & web pages", /advert|flyer|web|posting|listing|faq|invitation/i],
  ["chat", "訊息與對話", "Messages & chats", /chat|text|message|thread/i],
  ["form", "表格、時程與單據", "Forms, schedules & documents", /schedule|invoice|order|receipt|form|timetable|agenda|itinerary|rate|table|list|guide|map|calendar|program|summary|cart|contract|agreement|terms/i],
];
export function genreOf(label = "") {
  for (const [id, zh, en, re] of GENRES) if (re.test(label)) return { id, zh, en };
  return { id: "other", zh: "其他文件", en: "Other documents" };
}

// Lesson titles: drop structural prefixes ("單篇・", "Single passage:") and give bare labels a subject.
export function readingTitle(g) {
  let title = String(g.title ?? "").replace(/^(單篇長閱讀|單篇|雙篇|三篇)\s*[・·:：]\s*/, "").replace(/^(Single|Double|Triple) passage\s*[:：—-]\s*/i, "").replace(/\s*[—-]\s*(single passage|two documents|three documents)$/i, "").trim();
  const bare = /^(email|e-mail|notice|letter|memo|contract|text-message chain|two documents|three documents|article|advertisement|web page)$/i.test(title);
  if (bare || !title) {
    const text = g.passage?.docs?.[0]?.text ?? "";
    const subject = /Subject:\s*([^\n]+)/i.exec(text)?.[1] ?? /^([^\n]{8,70})/.exec(text.replace(/^(From|To|Date):[^\n]*\n/gim, ""))?.[1] ?? "";
    title = subject ? `${g.passage.docs[0].label}: ${subject.trim()}` : (title || g.passage?.docs?.[0]?.label || "Reading");
  }
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return title.length > 64 ? `${title.slice(0, 61).trim()}…` : title;
}

export function readingLevels(groups) {
  const p7 = groups.filter((g) => g.part === 7 && g.passage?.docs?.length && g.questions?.length);
  const trade = p7.filter((g) => /^g-trade-/.test(g.id));
  const rest = p7.filter((g) => !/^g-trade-/.test(g.id));
  const byDocs = (test) => rest.filter((g) => test(g.passage.docs.length));
  const lesson = (g, level, unit, i) => ({
    id: `reading.${g.id}`, kind: "reading", groupId: g.id,
    title: readingTitle(g), titleEn: g.passage.docs.map((d) => d.label).join(" + "),
    minutes: Math.max(4, Math.round(g.questions.length * 1.5 + g.passage.docs.length)), questions: g.questions.length,
    metrics: articleMetrics(g),
  });
  const genreUnits = (level, list) => {
    const map = new Map();
    for (const g of list) {
      const genre = genreOf(g.passage.docs[0].label);
      if (!map.has(genre.id)) map.set(genre.id, { genre, items: [] });
      map.get(genre.id).items.push(g);
    }
    // inside a unit, easiest articles first (level, then length)
    for (const entry of map.values()) entry.items.sort((x, y) => { const a = articleMetrics(x), b = articleMetrics(y); return a.level - b.level || a.words - b.words; });
    const order = [...GENRES.map(([id]) => id), "other"];
    return [...map.values()].sort((a, b) => order.indexOf(a.genre.id) - order.indexOf(b.genre.id)).map(({ genre, items }, gi) => ({
      id: `reading.${level}.${genre.id}`, no: pad(gi + 1), title: genre.zh, titleEn: genre.en,
      lessons: items.map((g, i) => lesson(g, level, genre.id, i)),
    }));
  };
  return [
    { id: "single", label: "單篇", labelEn: "Single passage", blurb: "一篇文件、幾個問題：先練抓主旨和細節。", units: genreUnits("single", byDocs((n) => n === 1)) },
    { id: "double", label: "雙篇", labelEn: "Double passage", blurb: "兩份文件對照著讀，找出前後的差異。", units: genreUnits("double", byDocs((n) => n === 2)) },
    { id: "triple", label: "三篇", labelEn: "Triple passage", blurb: "三份文件交叉比對，練最完整的閱讀判斷。", units: genreUnits("triple", byDocs((n) => n >= 3)) },
    { id: "trade", label: "貿易", labelEn: "Trade", blurb: "報價、裝箱、出貨、品質與退貨：貿易實務短文。", units: [{ id: "reading.trade.1", no: "01", title: "貿易實務閱讀", titleEn: "Trade reading", lessons: trade.map((g, i) => lesson(g, "trade", "1", i)) }] },
  ];
}

export const TRACKS = [
  { id: "vocab", title: "單字", titleEn: "Vocabulary", tagline: "從生活字到產業用語，每課 5–10 個字，學完立刻小測。", color: "sky" },
  { id: "phrase", title: "片語", titleEn: "Phrases", tagline: "把字組成會說的句子：常用說法、搭配詞與改寫。", color: "teal" },
  { id: "grammar", title: "文法", titleEn: "Grammar", tagline: "一課一個規則：重點、例句、陷阱，再做題確認。", color: "violet" },
  { id: "reading", title: "閱讀", titleEn: "Reading", tagline: "郵件、公告、報導到三篇對照，練出讀懂商務文件的節奏。", color: "amber" },
  { id: "biz", title: "商務情境", titleEn: "Business", tagline: "寒暄、報價、開會到語氣拿捏：把學過的英文用在真實的工作場合。", color: "rose" },
];

let cachedLevels = null;
export function trackLevels(trackId, readingGroups = null) {
  cachedLevels ??= { vocab: vocabularyLevels(), phrase: phraseLevels(), grammar: grammarLevels(), biz: businessLevels() };
  if (trackId === "reading") return readingGroups ? readingLevels(readingGroups) : [];
  return cachedLevels[trackId] ?? [];
}

export const allLessons = (levels) => levels.flatMap((level) => level.units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, level, unit }))));

export function findLesson(levels, lessonId) {
  return allLessons(levels).find((lesson) => lesson.id === lessonId) ?? null;
}

export function nextLesson(levels, lessonId) {
  const list = allLessons(levels);
  const i = list.findIndex((lesson) => lesson.id === lessonId);
  return i >= 0 ? list[i + 1] ?? null : null;
}

// Progress: { [lessonId]: { done: true, score: 0..1, at: ISO } } plus { last: { track, lesson } }.
export function loadProgress(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(PROGRESS_KEY) ?? "{}") ?? {}; } catch { return {}; }
}
export function saveProgress(progress, storage = globalThis.localStorage) {
  try { storage?.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch { /* private mode: progress is optional */ }
}
export function markDone(progress, lessonId, score, comesBack = false) {
  const before = progress[lessonId];
  // `first` and `reviewed` are optional: only lessons that come back to "say it again" have them.
  // A record from before `first` existed keeps its old completion date, so a redo starts no new week.
  const at = new Date().toISOString();
  const { reviewed } = before ?? {};
  const first = before?.first ?? (comesBack ? (Number.isFinite(Date.parse(before?.at)) ? before.at : at) : undefined);
  progress[lessonId] = { done: true, score: Math.max(score, before?.score ?? 0), at, ...(first && { first }), ...(reviewed && { reviewed }) };
  return progress;
}
export function levelStats(level, progress) {
  const lessons = level.units.flatMap((unit) => unit.lessons);
  const done = lessons.filter((lesson) => progress[lesson.id]?.done).length;
  return { done, total: lessons.length, units: level.units.length };
}
export function trackStats(levels, progress) {
  const lessons = allLessons(levels);
  const done = lessons.filter((lesson) => progress[lesson.id]?.done).length;
  return { done, total: lessons.length, units: levels.reduce((n, level) => n + level.units.length, 0) };
}
