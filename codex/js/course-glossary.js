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
  // "-s" before "-es": fares → fare (not far), boxes → box still works.
  if (w.endsWith("s")) push(w.slice(0, -1));
  if (w.endsWith("es")) push(w.slice(0, -2));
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

// The sentence around token i (words are the odd tokens), used to pick the right meaning.
function sentenceAround(tokens, i) {
  const left = tokens.slice(Math.max(0, i - 40), i).join("");
  const right = tokens.slice(i, i + 41).join("");
  const start = Math.max(left.lastIndexOf(". "), left.lastIndexOf("? "), left.lastIndexOf("! "), left.lastIndexOf("\n"));
  const end = right.search(/[.!?](\s|$)|\n/);
  return left.slice(start + 1) + (end >= 0 ? right.slice(0, end + 1) : right);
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
      const context = sentenceAround(tokens, i);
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
        const sense = phrases.has(key) ? senseFor(phrases.get(key), parts.join(" "), context) : null;
        if (sense) matched = { n, entry: sense };
      }
      if (matched) {
        out.push({ text: tokens.slice(i, i + 2 * matched.n - 1).join(""), entry: matched.entry });
        i += 2 * matched.n - 1;
        continue;
      }
      const entry = tok.length > 2 ? senseFor(lookupWord(tok), tok, context) : null;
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

// ---------- senses: one card meaning does not fit every article ----------
// Found by listing every word the glossary marks across all reading articles (2026-12-16).
// FORMS: a written form that is a different word from the card it would stem to (null = do not mark).
const FORMS = {
  accounting: "會計", marketing: "行銷", incoming: "進來的；收到的", lighting: "照明", lettering: "字樣；刻字",
  feed: "進紙；餵", packaging: "包裝", storing: "存放", noticed: "注意到", patients: "病人", owing: "由於（owing to）",
  hires: "新進員工（new hires）", monitoring: "監測", partly: "部分地",
};
// SENSES: [context test, meaning, written-form test?]; the first match wins, else the fallback (null = do not mark).
const SENSES = {
  account: [[/\bAccounts (Office|will|office|department|team)\b|From: .{0,40}Accounts/, "會計部"]],
  apply: [[/\b(fees?|rates?|discount|reduction|tax|prices?|charges?|surcharge|terms|rules?|policy|warranty|conditions?|offer|limit)\b[^.;]{0,40}\bappl(y|ies)\b|\bappl(y|ies) (to|only|when|if)\b|\bappl(y|ies)\.|still applies/i, "適用"], "申請；適用"],
  apron: [[/delivery apron|loading apron/i, "卸貨區（停車坪）"], "圍裙；停車坪"],
  bank: [[/elevator bank/i, "一整排（電梯）"], "銀行"],
  bench: [["", "工作台；長椅"]],
  book: [[/librar|borrow|loan|lend|return (the )?books|books remain/i, "書", /^books$/i], "預訂"],
  change: [[/\bchange\b[^.]{0,20}\b(coins?|cash)\b|\b(coins?|cash)\b[^.]{0,20}\bchange\b|exact change|small change|give (you )?change/i, "零錢；找零"], "變更；改變"],
  charge: [[/charging (cable|port|station)|charg(e|ing) (the |a |your )?(battery|device|phone|laptop)/i, "充電"], [/\b(taking|take|in) charge\b/i, "負責"], "費用；收費"],
  "check on": [[/check on (mon|tues|wednes|thurs|fri|satur|sun)day/i, null], "查看；確認進度"],
  clean: [["", "清潔；乾淨的"]],
  clinic: [[/product clinic|clinic registration|spring (product )?clinic/i, "講習會"], "診所"],
  cost: [["", "費用；成本"]],
  desk: [[/\b(my|your|his|her|their) desk\b|desk drawers|on (my|your) desk/i, "辦公桌"], "櫃台；桌子"],
  dock: [["", "卸貨平台；碼頭"]],
  fold: [["", null, /^[A-Z]/]],
  far: [[/\bso far\b/i, "目前為止（so far）"]],
  gate: [["", "大門；登機門"]],
  hold: [[/\bhold(ing)? (a |an )?(valid |current )?(certification|license|licence|tickets?|pass|badge|permit)|holding (tickets?|a valid)/i, "持有"], [/\bhold (a|an|its|the|our|their)? ?(annual |weekly |monthly |one-day |two-day |short )?(event|workshop|meeting|session|day|sale|seminar|class|community|forum|conference|training)|\b(be|been|is|are|was|were) held\b/i, "舉辦"], [/\bhold (the |a |your |our |any |an )?(production slot|reservation|rooms?|slot|order|package|parcel|booking|seats?|place|entire)|on hold|held (until|for|at)/i, "保留；暫扣"], "舉辦；保留"],
  key: [[/\bkey (\w+ )?(features|points|terms|words|dates|steps|details|information|staff|questions|product|topics)/i, "主要的；關鍵的"], "鑰匙；關鍵"],
  light: [["", "燈；光"]],
  lift: [["", "電梯（英式）；抬起"]],
  loan: [["", "借用；貸款"]],
  make: [["", "使……；製作"]],
  minutes: [[/meeting minutes|minutes of the|take (the )?minutes/i, "會議紀錄"], "分鐘"],
  monitor: [[/borrow|screens?|displays?|desk|laptop|keyboard|monitors and|wall|power cables|carton/i, "螢幕"], "螢幕；監測"],
  notice: [[/\b(who|to|may|will|you|we|they|I|staff|employees|visitors|guests) notice\b/, "注意到"], "通知；公告"],
  operate: [["", "運作；操作"]],
  party: [[/either party|other party|both parties|third party|part(y|ies) (may|shall|agree)/i, "（合約的）一方"], "派對；一方"],
  part: [[/\b(spare|replacement|machine) parts|fitting (any )?parts|parts (table|counter|are|is)|brake cables and other/i, "零件"], [/\btak(e|es|ing) part|part of/i, "部分；參加（take part）"], "部分；零件"],
  platform: [[/train|rail|track|station/i, "月台"], "平台；月台"],
  point: [["", null, /^Point$/], [/\bat this point\b/i, "此刻（at this point）"], [/points? (to|toward|left|right|in)\b/i, "指向", /^points?$/i], [/\b(collection|pickup|pick-up|drop-off|meeting|access|entry) points?/i, "地點"], [/percentage points?/i, "百分點"], "重點；指向"],
  produce: [[/fresh produce|produce, bread/i, "農產品"], "生產"],
  property: [[/property (office|manager|management)/i, "物業管理"], "房地產；財產"],
  rebook: [["", "重新預訂；改期"]],
  reference: [[/reference (sheets?|cards?|materials?|guides?|numbers?|codes?|lists?|values?)|for reference|booking reference/i, "參考；參考資料"], "推薦人；參考"],
  row: [["", null, /^[A-Z]/]],
  schedule: [["", "排定；時程表"]],
  show: [[/\b(trade|art|fashion|road) show|the show\b/i, "展覽；演出"], "顯示；展示"],
  sign: [[/\bsign (the|this|a|your|here|for|off|up|in)\b|signed|signing/i, "簽名；簽署"], "告示牌；標示"],
  stamp: [["", "蓋章；印章"]],
  station: [[/refill station|work ?station|charging station|stations will be placed|stations for|stations before/i, "站點；設置點"], "車站；站點"],
  store: [["", "商店；存放"]],
  ticket: [["", "票"]],
  transfer: [[/registration|transferred (automatically|to)|transfer (warranty|administration|ownership)|to a colleague/i, "轉移；轉給"], "轉移；轉乘"],
  unavailable: [["", "無法使用；沒空"]],
  view: [[/harbor view|\bview hotel/i, null], "景觀；看法"],
  "walk-in": [[/walk-in (refrigerator|freezer|cooler|closet)/i, "可走進的（大型）"], "未預約的訪客"],
  withdraw: [["", "退出；撤回"]],
  wrap: [[/vehicle wraps?/i, "車身貼膜"], "包裝"],
};

// The entry to show for one place in an article, or null when the card's meaning does not fit there.
export function senseFor(entry, raw, context = "") {
  if (!entry) return null;
  const form = String(raw).toLowerCase();
  if (Object.hasOwn(FORMS, form)) return FORMS[form] === null ? null : { ...entry, meaning: FORMS[form], example: "", sense: true };
  const rules = SENSES[entry.term.toLowerCase()];
  if (!rules) return entry;
  let meaning;
  for (const rule of rules) {
    if (typeof rule === "string" || rule === null) { meaning = rule; break; }
    const [test, value, rawTest] = rule;
    if (rawTest && !rawTest.test(raw)) continue;
    if (test === "" || test.test(context)) { meaning = value; break; }
  }
  if (meaning === undefined) return entry;
  if (meaning === null) return null;
  return meaning === entry.meaning ? entry : { ...entry, meaning, example: "", sense: true };
}
