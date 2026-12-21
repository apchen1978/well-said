// biz-warmup.js: "5 分鐘會前暖身" and self-introduction templates. Original practice content;
// every name and company is a blank the learner fills in (or a generic first name in an example line).

// Six lines per kind of meeting, in the order they tend to be needed: [English, 中文, when].
export const WARMUPS = [
  {
    id: "client", title: "客戶初次會議", titleEn: "First meeting with a client", intro: "client",
    blurb: "第一次和客戶談：開場、問需求、答不出來時、確認理解、收尾。",
    lines: [
      ["Thanks for making time today.", "謝謝您今天撥出時間。", "開場"],
      ["Before we start, could you share what you'd like to get out of this meeting?", "開始前，可以先說說您希望這次會議有什麼收穫嗎？", "對齊目標"],
      ["Could you tell me a bit more about how you handle this today?", "可以多說一點您現在是怎麼處理這件事的嗎？", "了解需求"],
      ["That's a great question. Let me check and get back to you by Friday.", "好問題，我確認一下，週五前回覆您。", "答不出來時"],
      ["Just to make sure I understand: you need the first samples by the end of next month, right?", "確認一下我的理解：您需要在下個月底前拿到第一批樣品，對嗎？", "確認理解"],
      ["I'll send a short summary and next steps by tomorrow.", "我明天前會寄一份簡短摘要和下一步。", "收尾"],
    ],
  },
  {
    id: "internal", title: "內部週會", titleEn: "Team update meeting", intro: "internal",
    blurb: "輪到你報告：進度、風險、需要的決定，最後講清楚誰做什麼。",
    lines: [
      ["Quick update from my side.", "我這邊快速更新一下。", "開場"],
      ["We're on track for the launch, but the design review is running a few days late.", "上線進度正常，但設計審查晚了幾天。", "報告進度"],
      ["The main risk right now is the supplier's delivery date.", "目前最大的風險是供應商的交期。", "點出風險"],
      ["I need a decision on the budget by Wednesday.", "我需要在週三前得到預算的決定。", "提出需求"],
      ["Can we take this offline and come back with a proposal?", "這個我們會後再談，再帶提案回來好嗎？", "討論太久時"],
      ["So the action items are: I'll update the schedule, and Mia will confirm the price.", "待辦事項是：我更新時程，Mia 確認價格。", "收尾"],
    ],
  },
  {
    id: "price", title: "報價與議價", titleEn: "Price negotiation", intro: "client",
    blurb: "談價格：說明報價基礎、交換條件、守住底線但給替代方案。",
    lines: [
      ["Thank you for considering our proposal.", "謝謝您考慮我們的方案。", "開場"],
      ["This price is based on an order of 1,000 units.", "這個價格是以 1,000 件的訂單為基礎。", "說明報價"],
      ["If you can increase the quantity, we can look at the unit price again.", "如果您能提高數量，我們可以再檢視單價。", "交換條件"],
      ["I understand your budget is tight. Let me see what flexibility we have.", "我理解您的預算很緊，我看看我們有多少彈性。", "對方嫌貴時"],
      ["We can't go lower on price, but we can offer faster delivery.", "價格無法再低，但我們可以提供更快的交期。", "守住底線"],
      ["I'll confirm the final terms in writing by Thursday.", "我會在週四前用書面確認最終條件。", "收尾"],
    ],
  },
  {
    id: "delay", title: "出貨延誤溝通", titleEn: "Explaining a delay", intro: "client",
    blurb: "壞消息要先說：講清楚狀況、原因、補救方案，再約好更新頻率。",
    lines: [
      ["I wanted to update you on the shipment as soon as possible.", "想盡快向您更新這批貨的狀況。", "開場"],
      ["Unfortunately, the shipment will be about five days late.", "很抱歉，這批貨會晚大約五天。", "說壞消息"],
      ["Here's what happened, and here's what we're doing about it.", "這是發生的原因，以及我們正在做的處理。", "說明原因"],
      ["We can send part of the order by air at our cost.", "我們可以自費先空運部分貨物。", "提出補救"],
      ["I'm sorry for the trouble this causes your team.", "很抱歉造成貴團隊的困擾。", "道歉"],
      ["I'll update you every Monday until it arrives.", "到貨前我每週一都會向您更新。", "收尾"],
    ],
  },
  {
    id: "video", title: "跨國視訊會議", titleEn: "International video call", intro: "video",
    blurb: "線上會議的小狀況：收音、斷訊、分享螢幕、搶話，和準時收尾。",
    lines: [
      ["Can everyone hear me okay?", "大家都聽得到我嗎？", "開場"],
      ["Sorry, you broke up a little. Could you say that again?", "抱歉，剛剛斷訊了，可以再說一次嗎？", "斷訊時"],
      ["Let me share my screen.", "我來分享螢幕。", "分享畫面"],
      ["Sorry, go ahead. You first.", "抱歉，您先請。", "同時開口時"],
      ["We have about ten minutes left, so let's agree on next steps.", "我們還剩大約十分鐘，來確定下一步吧。", "控制時間"],
      ["Thanks, everyone. Have a good rest of your day, or a good night!", "謝謝大家，祝大家接下來順利，或者晚安！", "收尾"],
    ],
  },
];

// Fields the templates use. The placeholder shows when a field is empty.
export const INTRO_FIELDS = [
  ["name", "名字（英文）", "your name"],
  ["role", "職稱（英文）", "your role"],
  ["company", "公司（英文）", "your company"],
  ["team", "部門（英文）", "your team"],
  ["focus", "你負責的事（英文）", "what you look after"],
  ["city", "所在城市（英文）", "your city"],
];
export const INTRO_KEY = "wellsaid.intro.v1";

export const INTROS = [
  {
    id: "client", title: "客戶初次見面", length: "約 20 秒",
    en: "Hi, I'm {name}, {role} at {company}. I look after {focus}. Thanks for making time today. I'd love to hear what you're working on and see where we can help.",
    zh: "嗨，我是{name}，{company}的{role}，負責{focus}。謝謝您今天撥出時間，想先聽聽您目前在忙什麼，看看我們能在哪裡幫上忙。",
    tips: ["先說名字和角色，再把話題交給對方：客戶最想被聽見。", "「Thanks for making time」比「Thank you for your time」更自然。"],
  },
  {
    id: "video", title: "跨國視訊會議", length: "約 20 秒",
    en: "Good morning, everyone, or good evening, depending on where you are. I'm {name}, {role} at {company}, joining from {city}. I'll be your main contact for {focus}.",
    zh: "大家早安，或晚安，看您在哪個時區。我是{name}，{company}的{role}，從{city}連線。{focus}的部分由我擔任主要窗口。",
    tips: ["一句話照顧到不同時區，會議氣氛馬上放鬆。", "說清楚「我是哪件事的窗口」，會後大家才知道找誰。"],
  },
  {
    id: "internal", title: "跨部門會議", length: "約 15 秒",
    en: "Hi all, I'm {name} from the {team} team. I'm working on {focus}, so I'm here to understand your timeline and flag anything that might affect us.",
    zh: "大家好，我是{team}團隊的{name}。我在負責{focus}，今天來了解各位的時程，也提醒可能影響我們的地方。",
    tips: ["說出「我為什麼在這個會裡」，別人就知道什麼時候該問你。", "flag 是職場常用字：主動提出、提醒。"],
  },
  {
    id: "booth", title: "展場與活動攤位", length: "約 10 秒",
    en: "Hello, welcome! I'm {name} from {company}. We help teams with {focus}. What brings you to the show today?",
    zh: "您好，歡迎！我是{company}的{name}。我們協助團隊處理{focus}。今天是什麼讓您來看展呢？",
    tips: ["展場上越短越好，最後一定用問題把話題交給對方。", "What brings you here? 是最好接的開場問題。"],
  },
  {
    id: "newteam", title: "新團隊第一天", length: "約 15 秒",
    en: "Hi everyone, I'm {name}. I've just joined as {role}, and I'll be working on {focus}. I'm looking forward to working with you, so please feel free to reach out anytime.",
    zh: "大家好，我是{name}，剛加入擔任{role}，會負責{focus}。很期待和大家一起工作，有任何事都歡迎隨時找我。",
    tips: ["第一天不用講太多經歷，讓大家記住名字和你負責什麼就好。", "feel free to reach out 是友善又不卑微的結尾。"],
  },
  {
    id: "interview", title: "面試：Tell me about yourself", length: "約 30 秒",
    en: "I'm {name}, currently {role} at {company}, where I focus on {focus}. What I enjoy most is turning a messy problem into a clear plan. That's why this role caught my attention.",
    zh: "我是{name}，目前在{company}擔任{role}，專注在{focus}。我最喜歡的是把複雜的問題整理成清楚的計畫，這也是這個職位吸引我的原因。",
    tips: ["順序：現在做什麼 → 擅長什麼 → 為什麼是這個職位。", "最後一句要接回對方的職缺，而不是停在自己身上。"],
  },
];

export function loadIntro(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(INTRO_KEY) ?? "{}") ?? {}; } catch { return {}; }
}
export function saveIntro(values, storage = globalThis.localStorage) {
  try { storage?.setItem(INTRO_KEY, JSON.stringify(values)); } catch { /* optional */ }
}

// Fill a template: parts are plain text or { field, value, empty }.
export function fillParts(template, values = {}) {
  const placeholder = Object.fromEntries(INTRO_FIELDS.map(([key, , ph]) => [key, ph]));
  return template.split(/(\{\w+\})/).filter(Boolean).map((part) => {
    const m = /^\{(\w+)\}$/.exec(part);
    if (!m) return part;
    const value = String(values[m[1]] ?? "").trim();
    return { field: m[1], value: value || `[${placeholder[m[1]] ?? m[1]}]`, empty: !value };
  });
}
export const fillText = (template, values) => fillParts(template, values).map((p) => (typeof p === "string" ? p : p.value)).join("");
// The Chinese line keeps the learner's English values; empty fields read as a short Chinese hint.
export function fillZh(template, values = {}) {
  const hint = { name: "（名字）", role: "（職稱）", company: "（公司）", team: "（部門）", focus: "（負責的事）", city: "（城市）" };
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? "").trim() || hint[key] || key);
}
