import { BUSINESS_SCENARIOS } from "./business-scenarios.js";

export const BUSINESS_LEVEL_KEY = "toeic950.codex.business-level.v1";
export const BUSINESS_PROGRESS_KEY = "toeic950.codex.business-progress.v1";
export const BUSINESS_LEVELS = ["beginner", "intermediate", "advanced"];
const levelName = { beginner: "初級 <span lang='en'>Beginner</span>", intermediate: "中級 <span lang='en'>Intermediate</span>", advanced: "進階 <span lang='en'>Advanced</span>" };
const selector = (level) => `<div class="business-levels" role="group" aria-label="選擇商務英文程度">${BUSINESS_LEVELS.map((id) => `<button type="button" class="btn${level === id ? " primary" : ""}" data-action="business-level" data-level="${id}" aria-pressed="${level === id}">${levelName[id]}</button>`).join("")}</div>`;

export function businessHomeCard(level) {
  const advanced = level === "advanced";
  const sample = BUSINESS_SCENARIOS.find(scene => scene.id === "phone" && scene.level === level);
  const focus = advanced
    ? "練寫商務信、在會議中接話，或比較同一句話的語氣。"
    : level === "intermediate"
      ? "練習追蹤訂單、說明交期，並提出下一步。"
      : "從電話自我介紹開始，練習回信和確認訂單。";
  return `<section class="card business-card" id="nav-business" aria-labelledby="business-title"><img class="entry-art" src="images/business-everyday-480.webp" srcset="images/business-everyday-480.webp 480w, images/business-everyday.webp 960w" sizes="(max-width: 640px) calc(100vw - 64px), 300px" width="960" height="640" loading="lazy" decoding="async" alt=""><p class="section-kicker">01 · BUSINESS EVERYDAY</p><h2 id="business-title" aria-label="商務日常 · Business Everyday">商務日常</h2><p class="muted">${sample ? `<em lang="en">${sample.keys[0][0]}</em>` : ""}${focus}</p>${selector(level)}<button type="button" class="btn primary business-enter" data-action="business-open">${advanced ? "選進階練習" : "選一個工作情境"}</button></section>`;
}

const sceneArt = {
  greeting: ["展場攤位上，業務與客戶看窗簾布樣", "A sales rep and client look at curtain swatches at a trade-show booth"],
  phone: ["桌上有電話、耳機與窗簾布樣", "A phone, headset and curtain swatches on a desk"],
  email: ["筆電與地板樣品放在桌上", "A laptop and flooring samples on a desk"],
  meeting: ["會議桌旁討論家飾色卡", "Colleagues discuss furnishing color swatches at a meeting table"],
  quote: ["資料夾、計算機與壁紙卷放在桌上", "A folder, calculator and wallpaper rolls on a desk"],
  order: ["整齊紙箱與壁紙卷等待出貨", "Neat cartons and wallpaper rolls ready for shipment"],
  complaint: ["打開的樣品箱旁有布樣與手機", "Fabric swatches and a phone beside an open sample box"]
};
const sceneImage = (id, esc) => `<img class="business-scene-art" src="images/biz-scene-${id}-480.webp" srcset="images/biz-scene-${id}-480.webp 480w, images/biz-scene-${id}.webp 960w" sizes="(max-width: 640px) calc(100vw - 64px), 260px" width="960" height="640" loading="lazy" decoding="async" alt="${esc(sceneArt[id].join(" · "))}">`;

// Each related exercise opens an existing lesson, never a new copy of its content.
const related = {
  greeting: [["mk-tab", "open", "會議開場"], ["sw-item", "tw-sample-followup", "寫信跟進樣品"]],
  phone: [["mk-tab", "clarify", "請對方再說一次"], ["sw-item", "ts-confirm-ship-date", "電話確認出貨日"]],
  email: [["sw-item", "tw-sample-followup", "寄出樣品後的跟進信"], ["tone-open", "tc-nudge", "有禮貌地催回覆"]],
  meeting: [["mk-tab", "pushback", "會議中委婉反對"], ["tone-open", "tc-disagree", "表達不同意見"]],
  quote: [["sw-item", "tw-price-negotiation", "回覆殺價要求"], ["sw-item", "ts-price-or-lead-time", "口說練習，價格與交期"]],
  order: [["sw-item", "tw-order-confirmation", "寫信確認訂單"], ["tone-open", "tc-delay", "提前通知交期延誤"]],
  complaint: [["sw-item", "s-voicemail-solution", "口頭提出解決方案"], ["mk-tab", "buytime", "爭取查證時間"]]
};

function businessNext(active, scenes, esc) {
  const next = scenes[scenes.indexOf(active) + 1];
  const links = related[active.id] ?? [];
  return `<section class="card business-next" aria-label="情境延伸練習">
    <p class="section-kicker">NEXT STEP</p><h2>換個情境用用看</h2>
    <div class="row">${links.map(([action, id, label]) =>
      `<button type="button" class="btn" data-related="${esc(active.title)}" data-action="${action}" data-${action === "mk-tab" ? "tab" : "id"}="${id}">${label}</button>`).join("")}</div>
    ${next ? `<button type="button" class="btn primary" data-action="business-scene" data-scene="${next.id}">下一課 · ${esc(next.title)} →</button>` : '<button type="button" class="btn primary" data-action="sw-open">繼續練商務說與寫</button>'}
    <button type="button" class="btn" data-action="home">回首頁</button>
  </section>`;
}

function businessSample(scene, esc) {
  const lines = scene.sample.map(([en, zh]) => {
    // A speaker can have consecutive turns. Keep emails in their original reading order.
    const speaker = !scene.email && en.startsWith("Chen:") ? ' class="speaker-chen"' : "";
    return `<p${speaker}><b lang="en">${esc(en)}</b><br><span class="muted">${esc(zh)}</span></p>`;
  });
  return `<div class="business-sample" data-format="${scene.email ? "email" : "dialogue"}">${lines.join("")}</div>`;
}

export function businessPageHtml(level, sceneId, progress, esc) {
  const home = `<header class="business-page-header"><button type="button" class="btn" data-action="home">← 回首頁</button><div class="lesson-cover lc-business"><p class="section-kicker">01 · BUSINESS EVERYDAY</p><h1>商務日常</h1></div><p class="practice-cue">${level === "advanced" ? "選一個工作任務，練習把話說得清楚又得體。" : "選個情境，先跟讀一句，再用兩個小任務練習怎麼回應。"}</p>${selector(level)}</header>`;
  if (level === "advanced") return `${home}<section class="card business-advanced"><h2>進階 Advanced</h2><p>接著練現有的商務說寫、會議與語氣。</p><div class="business-advanced-links"><button type="button" class="btn primary" data-action="sw-open">商務說與寫 · Trade English</button><button type="button" class="btn" data-action="mk-open">會議急救包</button><button type="button" class="btn" data-action="tone-open">語氣光譜</button><button type="button" class="btn" data-action="industry-open">行業字彙包</button></div></section>`;
  const scenes = BUSINESS_SCENARIOS.filter((item) => item.level === level);
  const active = scenes.find((item) => item.id === sceneId) ?? scenes[0];
  const count = (item) => item.tasks.reduce((n, _, index) => n + (progress[`${level}:${item.id}:${index}`] === true ? 1 : 0), 0);
  return `${home}<nav class="business-scene-nav" aria-label="商務情境">${scenes.map((item, index) => `<button type="button" class="btn${item.id === active.id ? " primary" : ""}" data-action="business-scene" data-scene="${item.id}" aria-current="${item.id === active.id ? "true" : "false"}"><span>${index + 1}. ${esc(item.title)}</span><small data-business-progress="${item.id}">已完成 ${count(item)}/${item.tasks.length}</small></button>`).join("")}</nav><section class="card business-lesson" id="business-lesson"><p class="section-kicker">${level === "beginner" ? "BEGINNER · 初級" : "INTERMEDIATE · 中級"}</p><h2>${esc(active.title)}</h2>${sceneImage(active.id, esc)}<p>${esc(active.intro)}</p><h3>先學這些句子</h3><ol class="business-key-list">${active.keys.map(([en, zh, when]) => `<li><span class="muted">${esc(when)}</span><b lang="en">${esc(en)}</b><span>${esc(zh)}</span></li>`).join("")}</ol><h3>${active.email ? "短 Email 範例" : "短對話範例"}</h3>${businessSample(active, esc)}<h3>情境小任務</h3>${active.tasks.map((task, qi) => `<div class="business-task"><p><b>${qi + 1}.</b> ${esc(task.q)}</p><div class="business-options" role="group" aria-label="第 ${qi + 1} 題選項">${task.options.map((option, oi) => `<button type="button" class="btn" data-action="business-answer" data-scene="${active.id}" data-q="${qi}" data-i="${oi}">${String.fromCharCode(65 + oi)}. ${esc(option)}</button>`).join("")}</div><p class="business-feedback" role="status" aria-live="polite"></p></div>`).join("")}<details class="business-writing"><summary>選做：寫作小任務與參考範例</summary><p>${esc(active.writing.prompt)}</p><p><b>參考範例</b><br><span lang="en">${esc(active.writing.en)}</span><br><span class="muted">${esc(active.writing.zh)}</span></p><p><b>自評清單</b></p><ul>${active.writing.checks.map((check) => `<li>${esc(check)}</li>`).join("")}</ul></details></section>${businessNext(active, scenes, esc)}`;
}
