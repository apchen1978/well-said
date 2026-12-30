// 5-Minute Meeting Survival Kit + My Phrasebook data.
// 6 high-frequency cross-border meeting situations, 4 executive phrases each (24 total).

export const PHRASEBOOK_KEY = "wellsaid_phrasebook_v1";

export const MEETING_GROUPS = [
  {
    id: "open",
    labelZh: "開場定調",
    labelEn: "Opening & Agenda",
    descZh: "會議前 60 秒穩住節奏、對齊今天要決定的事。",
    phrases: [
      {
        id: "mk-open-1",
        en: "Thanks everyone for joining—our goal today is to align on the Q3 timeline and lock next steps.",
        zh: "感謝大家上線——今天我們的目標是對齊 Q3 時程，並鎖定下一步行動。",
        cue: "跨國會議開場定調",
      },
      {
        id: "mk-open-2",
        en: "To be mindful of everyone's time, let's dive straight into the two decisions we need today.",
        zh: "為尊重大家的時間，我們直接切入今天需要決定的兩件事。",
        cue: "外商高管最愛的精準開場",
      },
      {
        id: "mk-open-3",
        en: "Before we start, does anyone want to add a quick item to the agenda?",
        zh: "開始前，有人想快速補充一項議程嗎？",
        cue: "展現主持包容度",
      },
      {
        id: "mk-open-4",
        en: "Quick context for folks just joining: we're reviewing the revised pricing options.",
        zh: "幫剛加入的夥伴快速同步背景：我們正在檢視新版報價方案。",
        cue: "有人晚進會議室時自然銜接",
      },
    ],
  },
  {
    id: "bridge",
    labelZh: "禮貌插話",
    labelEn: "Jumping In",
    descZh: "在語速很快的英文討論中自然切入、不打斷氣氛。",
    phrases: [
      {
        id: "mk-bridge-1",
        en: "Quick point to build on what Alex just said—I have the latest cost figure right here.",
        zh: "順著 Alex 剛說的快速補充一點——我手邊有最新的成本數字。",
        cue: "順勢接球插話",
      },
      {
        id: "mk-bridge-2",
        en: "May I jump in for ten seconds? There's one compliance detail we should factor in.",
        zh: "可以借我十秒插一句嗎？有一個合規細節我們應該先納進來。",
        cue: "先講只需要十秒，降低被打斷感",
      },
      {
        id: "mk-bridge-3",
        en: "Before we move on to the next slide, could we double-check the lead time assumption?",
        zh: "在切到下一頁之前，我們可以先複核一下交期假設嗎？",
        cue: "議題快被帶過時拉回來",
      },
      {
        id: "mk-bridge-4",
        en: "If I can add a regional perspective here—our APAC distributors handle this slightly differently.",
        zh: "如果我可以補一個區域視角——亞太經銷商對這件事的做法略微不同。",
        cue: "外商跨區會議展現價值",
      },
    ],
  },
  {
    id: "clarify",
    labelZh: "聽不懂求確認",
    labelEn: "Clarifying",
    descZh: "遇到口音或連線雜訊時，體面請對方重複並確認重點。",
    phrases: [
      {
        id: "mk-clarify-1",
        en: "Sorry, the audio clipped for a second—could you repeat that last figure?",
        zh: "抱歉剛剛音訊斷了一下——可以請你重複最後那個數字嗎？",
        cue: "把問題歸給連線而非自己英文不好",
      },
      {
        id: "mk-clarify-2",
        en: "Just to make sure I'm aligned: you're proposing we ship the pilot batch first, right?",
        zh: "確認一下我理解一致：你是建議我們先出試產批，對嗎？",
        cue: "用自己的話複述確認",
      },
      {
        id: "mk-clarify-3",
        en: "Could you walk me through what that looks like in practice for our Q4 rollout?",
        zh: "可以帶我走一遍這對我們 Q4 上線實際上會怎麼運作嗎？",
        cue: "對方講太抽象時要求具體化",
      },
      {
        id: "mk-clarify-4",
        en: "Would you mind dropping that reference link in the chat so I capture it accurately?",
        zh: "方便把那個參考連結貼在聊天室嗎？我想確保記錄完全準確。",
        cue: "專有名詞或人名聽不清時的救星",
      },
    ],
  },
  {
    id: "buytime",
    labelZh: "爭取思考時間",
    labelEn: "Buying Time",
    descZh: "被突然點名或問到沒準備的數字時，穩住氣場不慌張。",
    phrases: [
      {
        id: "mk-time-1",
        en: "That's a great question—let me pull up the exact breakdown so I don't give you a rough guess.",
        zh: "好問題——讓我調出精確明細，避免給你一個粗估數字。",
        cue: "被問到臨時數據時最穩的說法",
      },
      {
        id: "mk-time-2",
        en: "I want to give you an accurate answer on margin; can I circle back by 4 PM today?",
        zh: "我想針對毛利給你精準答案；我可以今天下午四點前回覆你嗎？",
        cue: "不現場硬猜，改約明確回覆時間",
      },
      {
        id: "mk-time-3",
        en: "Let me think about that for a moment—there are two trade-offs worth weighing here.",
        zh: "讓我思考一下——這裡有兩個取捨值得權衡。",
        cue: "給自己 3 秒整理架構",
      },
      {
        id: "mk-time-4",
        en: "Off the top of my head it's around 12 days, and I'll confirm the exact slot with Operations right after this call.",
        zh: "憑印象大約 12 天，會後我立刻和營運端確認精準檔期。",
        cue: "先給區間＋承諾會後確認",
      },
    ],
  },
  {
    id: "pushback",
    labelZh: "委婉反對",
    labelEn: "Polite Pushback",
    descZh: "對不合理時程或方案表達保留，同時提出建設性替代方案。",
    phrases: [
      {
        id: "mk-push-1",
        en: "I see the upside of moving faster; my concern is that skipping QA could trigger costly rework.",
        zh: "我理解加快的好處；但我擔心跳過品管可能引發高成本返工。",
        cue: "先肯定意圖，再談風險",
      },
      {
        id: "mk-push-2",
        en: "We can definitely hit that target, provided we trim scope on the secondary deliverables.",
        zh: "我們絕對能達成這個目標，前提是先精簡次要交付項目的範圍。",
        cue: "用「條件式同意」守住資源邊界",
      },
      {
        id: "mk-push-3",
        en: "I hear where you're coming from—could we test this on one market first before scaling regionally?",
        zh: "我理解你的出發點——我們可以先在單一市場試跑，再擴展到全區嗎？",
        cue: "把全面反對轉成小規模試點",
      },
      {
        id: "mk-push-4",
        en: "From a client-trust standpoint, I'd rather under-promise by two days than miss a launch window.",
        zh: "從客戶信任的角度來看，我寧可先多留兩天緩衝，也不要錯過上線窗口。",
        cue: "以客戶信任作為立場依據",
      },
    ],
  },
  {
    id: "close",
    labelZh: "收尾與行動項",
    labelEn: "Closing & Next Steps",
    descZh: "會議最後 2 分鐘收斂結論、明確責任人與截止時間。",
    phrases: [
      {
        id: "mk-close-1",
        en: "To recap our action items: I'll share the revised quote by Wednesday, and Sarah will confirm legal review.",
        zh: "總結一下行動項：我週三前寄出新版報價，Sarah 負責確認法務審核。",
        cue: "明確點出 Who + What + When",
      },
      {
        id: "mk-close-2",
        en: "I'll send a short bulleted summary right after this call so we have everything in writing.",
        zh: "會後我立刻發一份精簡條列摘要，確保所有共識留有文字紀錄。",
        cue: "外商最看重的會後 Recap 習慣",
      },
      {
        id: "mk-close-3",
        en: "Are there any open blockers we should flag before we wrap up?",
        zh: "在結束前，還有沒有尚未解決的卡關需要先提出來？",
        cue: "收尾前防漏網之魚",
      },
      {
        id: "mk-close-4",
        en: "Thanks everyone—really productive session. I'll follow up on Slack if anything shifts.",
        zh: "謝謝大家，非常有效率的一次會議。有任何變動我會在 Slack 上即時同步。",
        cue: "俐落有溫度的結尾",
      },
    ],
  },
];

export const ALL_MEETING_PHRASES = MEETING_GROUPS.flatMap((g) =>
  g.phrases.map((p) => ({ ...p, groupId: g.id, groupZh: g.labelZh, groupEn: g.labelEn }))
);

/** Spoken spelling for the 24 meeting phrases. Display and copy remain unchanged. */
export function meetingSpokenText(text) {
  return text.replace(/\bQ([1-4])\b/g, (_, n) => "cue " + ["one","two","three","four"][Number(n)-1])
    .replace(/\bAPAC\b/g, "AY-pack")
    .replace(/\bQA\b/g, "cue ay")
    .replace(/\b4 PM\b/g, "four P M")
    .replace(/\b12 days\b/g, "twelve days");
}
