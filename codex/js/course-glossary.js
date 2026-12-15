// course-glossary.js: a reading glossary built from the app's own word lists, plus reading-article metrics.
// It finds workplace words and phrases inside an article (with simple English endings handled), so the
// reader can tap them for the meaning. Nothing is looked up online.
import { VOCABULARY } from "./vocabulary.js";
import { PACKS } from "./industry-packs.js";
import { COLLOCATIONS } from "./phrases.js";

let cache = null;

// entry: { term, meaning, pos, example, level, track } ; track "vocab" when the term is a vocabulary card.
export function glossary() {
  if (cache) return cache;
  const words = new Map();
  const phrases = new Map();
  const add = (term, entry) => {
    const key = term.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
    if (!key || /[.…]{2,}/.test(key)) return;
    const target = key.includes(" ") ? phrases : words;
    if (!target.has(key)) target.set(key, { term, ...entry });
  };
  for (const cat of VOCABULARY) for (const [term, meaning, example, level, pos] of cat.words) add(term, { meaning, example, level: Number(level) || 700, pos: pos ?? "", track: "vocab" });
  for (const pack of PACKS) for (const [term, meaning, example] of pack.items) add(term, { meaning, example, level: 850, pos: "", track: "vocab" });
  for (const [term, meaning, example] of COLLOCATIONS) add(term, { meaning, example, level: 800, pos: "", track: "phrase" });
  const longest = Math.max(1, ...[...phrases.keys()].map((k) => k.split(" ").length));
  cache = { words, phrases, longest: Math.min(longest, 5) };
  return cache;
}

// Very small English stemmer: try the word as written, then common endings.
export function stems(word) {
  const w = word.toLowerCase().replace(/[’]/g, "'").replace(/'s$/, "");
  const out = [w];
  const push = (s) => { if (s.length > 2 && !out.includes(s)) out.push(s); };
  if (w.endsWith("ies")) push(w.slice(0, -3) + "y");
  if (w.endsWith("es")) push(w.slice(0, -2));
  if (w.endsWith("s")) push(w.slice(0, -1));
  if (w.endsWith("ied")) push(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) { push(w.slice(0, -2)); push(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) push(w.slice(0, -3)); }
  if (w.endsWith("ing")) { push(w.slice(0, -3)); push(w.slice(0, -3) + "e"); if (/(.)\1ing$/.test(w)) push(w.slice(0, -4)); }
  if (w.endsWith("ly")) { push(w.slice(0, -2)); if (w.endsWith("ily")) push(w.slice(0, -3) + "y"); }
  return out;
}

export function lookupWord(word) {
  const { words } = glossary();
  for (const s of stems(word)) if (words.has(s)) return words.get(s);
  return null;
}

// Split a plain text into segments: { text } or { text, entry } for glossary hits (phrases first).
export function segment(text) {
  const { phrases, longest } = glossary();
  const tokens = String(text).split(/([A-Za-z][A-Za-z'’-]*)/);
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (i % 2 === 1) {
      // try a phrase starting here: word, separator, word, ... (separators must be plain spaces)
      let matched = null;
      for (let n = longest; n >= 2 && !matched; n--) {
        const parts = [];
        let ok = true;
        for (let k = 0; k < n; k++) {
          const word = tokens[i + 2 * k];
          if (word === undefined) { ok = false; break; }
          parts.push(word);
          if (k < n - 1 && tokens[i + 2 * k + 1] !== " ") { ok = false; break; }
        }
        if (!ok) continue;
        const key = parts.join(" ").toLowerCase().replace(/[’]/g, "'");
        if (phrases.has(key)) matched = { n, entry: phrases.get(key) };
      }
      if (matched) {
        out.push({ text: tokens.slice(i, i + 2 * matched.n - 1).join(""), entry: matched.entry });
        i += 2 * matched.n - 1;
        continue;
      }
      const entry = tok.length > 2 ? lookupWord(tok) : null;
      out.push(entry ? { text: tok, entry } : { text: tok });
    } else if (tok) {
      out.push({ text: tok });
    }
    i += 1;
  }
  return out;
}

// Key words of an article: distinct glossary hits, hardest first.
export function keyWords(texts, max = 8) {
  const seen = new Map();
  for (const text of texts) for (const seg of segment(text)) if (seg.entry && !seen.has(seg.entry.term)) seen.set(seg.entry.term, seg.entry);
  return [...seen.values()].sort((a, b) => b.level - a.level || b.term.length - a.term.length).slice(0, max);
}

// Article metrics for the lesson list: word count, reading minutes (about 150 words a minute) and a 1–3 level.
export function articleMetrics(group) {
  const texts = group.passage?.docs?.map((d) => d.text) ?? [];
  const words = texts.join(" ").split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
  const hard = keyWords(texts, 99).filter((e) => e.level >= 850).length;
  let level = words <= 120 ? 1 : words <= 260 ? 2 : 3;
  if ((group.passage?.docs?.length ?? 1) >= 2) level += 1;
  if (hard >= 5) level += 1;
  level = Math.max(1, Math.min(3, level));
  return { words, readMinutes: Math.max(1, Math.round(words / 150)), level, label: ["入門", "標準", "進階"][level - 1] };
}
