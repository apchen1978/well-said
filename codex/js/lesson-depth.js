// lesson-depth.js: deeper teaching for hand-picked lessons. The core course lessons are in lesson-depth-core.js.
// Display only: nothing here is scored, stored or added to a review queue.
// Recordings: scripts/generate-lesson-depth-audio.py (lesson-depth-audio.js maps a line to its file).
// A lesson without an entry renders exactly as before.

import { CLIPS } from "./lesson-depth-audio.js";
import { CORE_DEPTH } from "./lesson-depth-core.js";

export const DEPTH = {
  // City conversation "coffee".
  coffee: {
    goal: "今天完成：點一杯飲料，換了條件也能自己說出來。",
    recall: {
      ask: "店員問 “For here or to go?”，你想帶走。先開口回一句。",
      hint: "不用整句，兩三個字加 please 就夠了。",
      en: "To go, please.",
      zh: "外帶，謝謝。",
      why: "to go 是美式常用說法。英國常說 “To take away, please.”，外帶餐點叫 takeaway。內用可以回 “For here, please.”。",
    },
    contrast: {
      title: "都點得到咖啡，聽起來不一樣",
      rows: [
        ["客氣自然", "Could I get a latte, please?", "點餐時可以放心用的說法。"],
        ["一樣自然", "Can I have a latte, please?", "在英國很常聽到，加上 please 就很得體。"],
        ["太直接", "I want a latte.", "文法沒錯，但容易聽起來像在下命令。"],
      ],
      mistake: "想外帶時，“for outside” 容易被聽成想坐戶外。說 to go（美式）或 takeaway（英式）比較清楚。",
      more: ["看著菜單剛決定好", "I’ll have a latte, please.", "坐下來點餐時也很常用，重點是「我決定要這個」。"],
    },
    change: {
      ask: "再換一次條件：朋友也要喝。改成兩杯紅茶外帶，一杯加牛奶，一杯不加。",
      hint: "先說要幾杯和外帶，再用 one … and one … 分開說。",
      en: "Could I get two black teas to go, one with milk and one without?",
      zh: "可以給我兩杯紅茶外帶嗎？一杯加牛奶，一杯不加。",
      checks: ["說了幾杯", "說了外帶", "兩杯的差別聽得出來"],
    },
    next: "下一步：把飲料換成你真的會點的那一杯說一次。",
    // Shown only when it is true: see nextStepHtml.
    promise: "明天這個時間以後，首頁的「今日複習」會出現這一課，先開口再看例句。",
  },

  // Course lesson: workplace scenario "quote" (intermediate).
  "biz.intermediate.quote": {
    goal: "今天完成：客戶要求 90 天付款時，先問清楚起算日，再說你會去確認，不當場答應。",
    recall: {
      ask: "客戶接著問：“Could we have 90-day payment terms?”（付款期限可以給 90 天嗎？）付款條件不是你能決定的。第一句先說什麼？",
      hint: "先別回答行不行。這 90 天從哪一天開始算？",
      en: "Would the 90 days start on the invoice date or on delivery?",
      zh: "這 90 天是從發票日起算，還是交貨日起算？",
      why: "起算日不同，約定的付款到期日也可能不同。先問清楚，財務才知道要審什麼。",
    },
    demo: {
      title: "示範：問清楚，但不答應",
      lines: [
        ["林小姐", "We’d like 90-day payment terms.", "我們希望付款期限是 90 天。"],
        ["你", "Would the 90 days start on the invoice date or on delivery?", "這 90 天是從發票日起算，還是交貨日起算？"],
        ["林小姐", "On delivery.", "交貨日起算。"],
        ["你", "Thanks. I’ll check with finance and get back to you by Thursday.", "謝謝。我會向財務確認，最晚星期四回覆您。"],
        ["林小姐", "So, is that a yes?", "所以是可以囉？"],
        ["你", "Not yet. Finance needs to approve it first.", "還不是，要先經財務核准。"],
      ],
      note: "你答應的是「什麼時候回覆」，不是付款條件。回覆時間也要確定做得到才說。",
    },
    fold: true,
    core: "問清楚不等於答應；提出申請、送審都不等於核准。",
    // Home shows this from the next day (up to a week) after the lesson; it reads the existing course record.
    again: "客戶要 90 天付款，你第一句問什麼？",
    contrast: {
      title: "釐清、提出申請、送審、核准，差在哪",
      rows: [
        ["釐清 · 隨時可問", "Do you mean 90 days from delivery?", "只是確認對方的意思，沒有答應任何事。"],
        ["提出申請 · 還沒送出", "I can ask our finance team to review your request for payment 90 days after delivery.", "你提議幫客戶向財務提出申請，這時還沒送出去。"],
        ["已送審 · 還在等結果", "I’ve asked our finance team to review your request.", "真的送出後才能說。送審不代表核准。"],
        ["已核准 · 拿到才能說", "Finance has approved payment 90 days after delivery.", "意思是「財務已核准交貨後 90 天付款」。真的核准後才能說。"],
      ],
      mistake: "不要用 “That should be fine.” 應付，客戶可能當成你答應了。“Let me see what I can do.” 可能讓對方產生期待，但它不是核准，也不是承諾。",
      more: ["寫進 Email、要更正式時", "We can’t confirm the payment terms until finance has reviewed them.", "財務審核前，我們無法確認付款條件。"],
    },
    change: {
      ask: "換一個條件：林小姐改問 “Can you deliver all 100 rolls by June 8?”，生產部還沒回覆。說兩句：先問清楚，再交代下一步。",
      hint: "“by June 8” 是最晚那天要出貨，還是要送到？",
      en: "Do the rolls need to ship by June 8, or arrive by then? I’ll check with production and get back to you tomorrow.",
      zh: "壁紙最晚 6 月 8 日要出貨，還是最晚那天要送到？我會向生產部確認，明天回覆您。",
      checks: ["問清楚出貨還是到貨", "沒有先說 Yes 或 we can", "說了找誰確認、何時回覆"],
    },
    takeaway: "I’ll check with finance and get back to you.",
    next: "下一步：到談判室第 4 場，換到另一筆交易，練習談 90 天付款與起算條件。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    link: ["negotiation.html?ep=4&from=quote", "去練 90 天付款談判 →"],
  },
  ...CORE_DEPTH,
};

export const depthFor = (id) => DEPTH[id] ?? null;
export const clipFor = (text) => CLIPS[text] ?? null;
// Every line with a listen button, as [speaker, line]. Lines marked "avoid" are never spoken.
export const spokenLines = (d) => [
  d.recall.en,
  ...Object.values(d.cards ?? {}).map((c) => c.en),
  ...(d.demo?.lines ?? []).map(([who, en]) => [who, en]),
  ...d.contrast.rows.filter((r) => r[3] !== "avoid").map((r) => r[1]),
  ...(d.contrast.extra?.rows ?? []).map((r) => r[1]),
  ...(d.contrast.more ? [d.contrast.more[1]] : []),
  d.change.en,
  ...(d.takeaway ? [d.takeaway] : []),
].map((x) => (Array.isArray(x) ? x : ["你", x]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// `say` turns an English line into a listen button; each page plays audio its own way.
// A folded block keeps a long page short: the learner reaches the practice sooner.
const block = (depth, title, body) => depth.fold
  ? `<details class="depth depth-fold"><summary>${esc(title)}</summary>${body}</details>`
  : `<section class="depth"><h3>${esc(title)}</h3>${body}</section>`;
export function recallHtml(depth, say, { title = "先自己說", goal = true } = {}) {
  const r = depth.recall;
  return `<section class="depth depth-recall" aria-label="${esc(title)}">
    ${goal ? `<p class="depth-goal">${esc(depth.goal)}</p>` : ""}
    <h3>${esc(title)}</h3><p>${esc(r.ask)}</p>
    <details><summary>卡住了，給我提示</summary><p>${esc(r.hint)}</p></details>
    <details><summary>說好了，看自然說法</summary><p class="depth-en" lang="en">${esc(r.en)}</p><p>${esc(r.zh)}</p><p>${esc(r.why)}</p>${say(r.en)}</details>
  </section>`;
}

// Before reading: what to look for. Never says where the answers are.
export function beforeHtml(depth) {
  const b = depth.before;
  return `<section class="depth depth-before" aria-label="閱讀前的小任務">
    <p class="depth-goal">${esc(depth.goal)}</p><p><b>你的任務</b>　${esc(b.task)}</p>
    <details><summary>不知道從哪裡看起</summary><ol class="depth-steps">${b.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></details>
  </section>`;
}

// One word card after the learner has tried to remember it: how it is really used.
export function useHtml(use, say) {
  return `<div class="depth-use"><p>${esc(use.tip)}</p><p class="depth-en" lang="en">${esc(use.en)}</p><p>${esc(use.zh)}</p>${say(use.en)}</div>`;
}

export function demoHtml(depth, say) {
  const d = depth.demo;
  if (!d) return "";
  return block(depth, d.title, `<ol class="depth-talk">${d.lines.map(([who, en, zh]) => `<li><b>${esc(who)}</b><p class="depth-en" lang="en">${esc(en)}</p><p>${esc(zh)}</p>${say(en)}</li>`).join("")}</ol>
    <p class="depth-warn">${esc(d.note)}</p>`);
}

export function contrastHtml(depth, say) {
  const c = depth.contrast;
  const [when, en, zh] = c.more ?? [];
  const rows = (list) => `<ul class="depth-rows">${list.map(([tag, line, note, avoid]) => `<li${avoid ? ` class="is-avoid"` : ""}><b>${avoid ? "✗ " : ""}${esc(tag)}</b><p class="depth-en" lang="en">${esc(line)}</p><p>${esc(note)}</p>${avoid ? "" : say(line)}</li>`).join("")}</ul>`;
  return (depth.core ? `<p class="depth depth-warn">${esc(depth.core)}</p>` : "") + block(depth, c.title,
    `${rows(c.rows)}
    ${c.mistake ? `<p class="depth-warn">${esc(c.mistake)}</p>` : ""}
    ${c.extra ? `<details class="depth-extra"><summary>${esc(c.extra.title)}</summary>${rows(c.extra.rows)}</details>` : ""}
    ${c.more ? `<details><summary>進階：${esc(when)}</summary><p class="depth-en" lang="en">${esc(en)}</p><p>${esc(zh)}</p>${say(en)}</details>` : ""}`);
}

export function changeHtml(depth, say) {
  const c = depth.change;
  return `<section class="depth depth-change"><h3>換你改說</h3><p>${esc(c.ask)}</p>
    <details><summary>卡住了，給我提示</summary><p>${esc(c.hint)}</p></details>
    ${c.write ? `<label class="depth-write"><span>想寫下來也可以（不會儲存，也不會送出）</span><textarea rows="3" lang="en" maxlength="400" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea></label>` : ""}
    ${c.record ? `<div class="depth-take" data-model="${esc(c.en)}"><button type="button" class="cx-btn cx-ghost" data-action="course-take">想錄下來聽自己說（選做）</button></div>` : ""}
    <details><summary>說好了，對照一種說法</summary><p class="depth-en" lang="en">${esc(c.en)}</p><p>${esc(c.zh)}</p>${say(c.en)}
      <p>自己檢查（不用逐字相同）：</p><ul>${c.checks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
  </section>`;
}

export function nextStepHtml(depth, say, tomorrow = false) {
  return `<section class="depth depth-next">${depth.takeaway ? `<h3>帶走這一句</h3><p class="depth-en" lang="en">${esc(depth.takeaway)}</p>${say(depth.takeaway)}` : ""}
    ${depth.memo ? `<p class="depth-warn"><b>記住這一點</b>　${esc(depth.memo)}</p>` : ""}
    <p>${esc(depth.next)}${tomorrow ? esc(depth.promise) : ""}</p>${depth.link ? `<a class="depth-link" href="${esc(depth.link[0])}">${esc(depth.link[1])}</a>` : ""}</section>`;
}
