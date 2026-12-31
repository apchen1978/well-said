// course-srs.js: spaced review and the personal word list for the curriculum's word and phrase cards.
// A Leitner-style box per item: a right answer moves it up a box and spaces the next review further out;
// a wrong answer sends it back to box 1 (review tomorrow). Everything stays in this browser.
export const SRS_KEY = "wellsaid.course.srs.v1";
export const SAVED_KEY = "wellsaid.course.saved.v1";
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30]; // box 1..5 → days until the next review
export const MAX_BOX = INTERVAL_DAYS.length - 1;
export const REVIEW_SIZE = 12;

// New intervals use local calendar days. Existing absolute deadlines remain valid.
function reviewDay(now,days){
  const date=new Date(now);
  date.setDate(date.getDate()+days);
  return date.setHours(0,0,0,0);
}
export const itemKey = (trackId, term) => `${trackId}:${String(term).trim().toLowerCase()}`;

function read(key, fallback, storage) {
  try { return JSON.parse(storage?.getItem(key) ?? "null") ?? fallback; } catch { return fallback; }
}
function write(key, value, storage) {
  try { storage?.setItem(key, JSON.stringify(value)); } catch { /* private mode: optional */ }
}

export const loadSrs = (storage = globalThis.localStorage) => read(SRS_KEY, {}, storage);
export const saveSrs = (srs, storage = globalThis.localStorage) => write(SRS_KEY, srs, storage);

// Record one answer. Returns the updated entry.
export function recordAnswer(srs, key, correct, now = Date.now()) {
  const before = srs[key] ?? { box: 0, seen: 0, wrong: 0 };
  const box = correct ? Math.min(MAX_BOX, Math.max(1, before.box + 1)) : 1;
  const days = correct ? INTERVAL_DAYS[box] : 1;
  srs[key] = { box, seen: before.seen + 1, wrong: before.wrong + (correct ? 0 : 1), due: reviewDay(now,days), last: now };
  return srs[key];
}

export function dueKeys(srs, trackId, now = Date.now()) {
  return Object.entries(srs)
    .filter(([key, entry]) => key.startsWith(`${trackId}:`) && entry.due <= now)
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
    .map(([key]) => key);
}

export function learnedCount(srs, trackId) {
  return Object.entries(srs).filter(([key, entry]) => key.startsWith(`${trackId}:`) && entry.box >= 3).length;
}

export const loadSaved = (storage = globalThis.localStorage) => read(SAVED_KEY, [], storage);
export function toggleSaved(key, storage = globalThis.localStorage) {
  const saved = loadSaved(storage);
  const i = saved.indexOf(key);
  if (i >= 0) saved.splice(i, 1); else saved.unshift(key);
  write(SAVED_KEY, saved, storage);
  return i < 0;
}
// Words saved from an article keep the meaning they had there (e.g. reference = 參考資料, not the card's 推薦人).
export const SENSE_KEY = "wellsaid.course.saved-sense.v1";
export const loadSenses = (storage = globalThis.localStorage) => read(SENSE_KEY, {}, storage);
export function setSense(key, meaning, storage = globalThis.localStorage) {
  const senses = loadSenses(storage);
  if (meaning) senses[key] = meaning; else delete senses[key];
  write(SENSE_KEY, senses, storage);
  return senses;
}
// A card item as it should be practised: with the saved article meaning, and without the card's example (written for the other sense).
export function withSense(item, key, senses) {
  const meaning = senses?.[key];
  return meaning && meaning !== item.meaning ? { ...item, meaning, example: "", exampleZh: "", articleSense: true } : item;
}
export const savedKeys = (trackId, storage = globalThis.localStorage) => loadSaved(storage).filter((key) => key.startsWith(`${trackId}:`));

// Spelling check: case, spacing and trailing punctuation do not matter.
export function normalizeSpelling(text) {
  return String(text ?? "").toLowerCase().replace(/[’']/g, "'").replace(/[.!?,;:…]+$/g, "").replace(/\s+/g, " ").trim();
}
export const spellingMatches = (typed, term) => normalizeSpelling(typed) === normalizeSpelling(term.replace(/\.\.\.|…/g, ""));

// Which kind of question a card item gets in a lesson.
// Vocabulary: pick the meaning, listen and pick the word, spell it from the Chinese.
// Phrases: say it for a situation (Chinese → English), put it back into its sentence (cloze), listen, meaning.
// Paraphrases (items with an alternative) alternate meaning and "closest alternative".
export function questionKind(trackId, index, term, canSpeak = true, item = null) {
  let kinds = ["meaning", "listen", "spell"];
  if (trackId === "phrase" || trackId === "biz") kinds = item?.note ? ["meaning", "alt"] : item && !item.example ? ["say", "meaning"] : ["say", "cloze", "listen", "meaning"];
  let kind = kinds[index % kinds.length];
  if (kind === "listen" && !canSpeak) kind = trackId === "phrase" ? "say" : "meaning";
  if (kind === "spell" && (/\s|\.\.\.|…/.test(term.trim()) || term.length > 16)) kind = "meaning";
  if (kind === "cloze" && !clozeParts(item)) kind = "say";
  return kind;
}

// Split an example around its key words for a cloze question; null when the key is not in the sentence.
export function clozeParts(item) {
  const key = item?.key, example = item?.example;
  if (!key || !example) return null;
  const at = example.toLowerCase().indexOf(key.toLowerCase());
  if (at < 0) return null;
  return { before: example.slice(0, at), answer: example.slice(at, at + key.length), after: example.slice(at + key.length) };
}

// Grammar questions join the review only once they are missed: a key per lesson question,
// e.g. "grammar:grammar.beginner.1.2#3". A miss puts it in box 1 (back tomorrow); once it is in
// the review, right answers space it out like any card.
export const grammarKey = (lessonId, qi) => `grammar:${lessonId}#${qi}`;
export function recordGrammar(srs, key, correct, now = Date.now()) {
  if (correct && !srs[key]) return null;
  return recordAnswer(srs, key, correct, now);
}
