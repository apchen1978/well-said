// 關於這個作品（Well Said · Biz English）：它是「貿易 × 英文 × AI」主軸裡的英文這一塊，給所有想學英文的人一起學。
// 內容：定位、三個主軸、學習方式、學習地圖（8 個單元，各有一堂示範課）。中英對照。
// ABOUT、CREDENTIALS、CONTACT、LINKS：Paul 於 2026-12-02 同意公開，內容只取自他在主站 One-Pager 已公開的事實；不得再加沒有依據的經歷。

export const ABOUT = {
  en: "I am Paul. I spent 15 years in international sales, including mainland China channels and team management, and I come from an accounting background. Well Said is the English part of a larger project that puts Trade, English and AI side by side. I build the practice material with AI; the direction and the taste are mine.",
  zh: "我是 Paul。我做了 15 年國際業務，包括中國大陸通路與團隊管理，背景是會計。Well Said 是一個更大計畫裡的英文這一塊，和貿易、AI 並列。練習內容由我與 AI 一起做，方向與品味由我決定。"
};
// 每一項 [英文, 中文]。取自主站 One-Pager 已公開的內容；多益金牌證書由 Paul 於 2026-12-02 指示可列。
export const CREDENTIALS = [
  ["15 years in international sales, including mainland China channels and team management", "15 年國際業務經驗（含中國大陸通路與團隊管理）"],
  ["Accounting background, NCCU", "政大會計背景"],
  ["TOEIC Gold Certificate (score 955, 2019)", "多益金牌證書（955 分，2019）"],
  ["Building with AI (AI-native)", "AI 原生建置經驗"]
];
// 工作經歷：只列 Paul 親口給的職務，不寫公司名與年份（沒有依據就不加）。2026-12-03：拿掉「銀行國外部」（Paul 之後寫履歷不會放，避免矛盾），新增國際業務總監與行銷總監。
export const EXPERIENCE = [
  ["International sales director", "國際業務總監"],
  ["Marketing director", "行銷總監"],
  ["Finance and accounting supervisor", "財務會計主管"],
  ["Executive assistant to a business owner", "企業主特助"]
];
export const CREDENTIALS_NOTE = {
  en: "TOEIC is a registered trademark of ETS. This site is not affiliated with or endorsed by ETS.",
  zh: "TOEIC 為 ETS 的註冊商標。本站與 ETS 無關，也未經其認可。"
};
export const CONTACT = { label: "Contact Paul 聯絡 Paul · paulstradecraft.com", href: "https://paulstradecraft.com/#contact" };
export const LINKS = [{ label: "Paul's Tradecraft · paulstradecraft.com", href: "https://paulstradecraft.com/" }];

export const AXES = [
  { en: "Trade", zh: "貿易", noteEn: "Real trade and business situations are the raw material for everything here.", noteZh: "真實的貿易與商務情境，是這裡所有內容的素材。" },
  { en: "English", zh: "英文", noteEn: "Well Said is the English pillar: clear, practical, and aware of different accents.", noteZh: "Well Said 是英文這一根支柱：清楚、實用，也聽得懂不同口音。" },
  { en: "AI", zh: "AI", noteEn: "AI helps draft, translate and check the material; Paul decides the direction and the taste.", noteZh: "AI 協助起草、翻譯與檢查內容；方向與品味由 Paul 決定。" }
];

export const POSITIONING = {
  titleEn: "Business English, learned together",
  titleZh: "一起學的商務英文",
  taglineEn: "A shared learning space for anyone who wants English that works in business: listen to four accents, read real business texts, then speak and write.",
  taglineZh: "給所有想學「用得上的英文」的人：聽四種口音、讀真實的商務文章，再開口說、動筆寫。",
  forWhoEn: "Anyone learning English, especially for business and trade — students, professionals and curious learners.",
  forWhoZh: "任何想學英文的人，特別是商務與貿易相關：學生、上班族，或只是好奇的學習者。",
  pillars: [
    { en: "Listen: four accents", zh: "聽：四種口音", noteEn: "American, British, Canadian and Australian speakers, so real meetings are less of a surprise.", noteZh: "美、英、加、澳四種口音，讓真實會議不再讓人措手不及。" },
    { en: "Read: business texts", zh: "讀：商務文章", noteEn: "Emails, notices, schedules and short articles, with Chinese support when needed.", noteZh: "email、公告、行程表與短文，需要時有中文輔助。" },
    { en: "Speak: record and compare", zh: "說：錄音對照", noteEn: "Timed answers, recorded and compared with a model, then refined.", noteZh: "計時作答、錄音，和範例對照後再修正。" },
    { en: "Write: messages that get replies", zh: "寫：讓人回覆的訊息", noteEn: "Short, clear, polite messages with a self-check list.", noteZh: "簡短、清楚、有禮的訊息，附自評清單。" }
  ]
};

export const MODULES = [
  {
    id: "m1-email", title: "Emails that get replies", titleZh: "讓人回覆的 email", skills: ["Write", "Read"],
    goalEn: "Write a clear reply in under 10 minutes: answer every point, give times and dates, close politely.", goalZh: "在 10 分鐘內寫出清楚的回覆：每個重點都回應、時間日期明確、禮貌收尾。",
    sample: {
      minutes: 60, topicEn: "Replying to a client who wants to reschedule", topicZh: "回覆想改期的客戶",
      steps: [
        [10, "Warm-up: how many emails do you answer a day? What makes one email hard to write?", "暖身：你一天回幾封 email？什麼樣的 email 最難寫？"],
        [15, "Read a client email together; underline the three requests.", "一起讀客戶來信，劃出三個要求。"],
        [20, "Write a reply (10 minutes), then compare with the model reply.", "寫回覆（10 分鐘），再和範例回覆對照。"],
        [10, "Pair feedback with the self-check list: points, tone, dates, closing.", "用自評清單互評：重點、語氣、日期、結尾。"],
        [5, "Collect 4 useful phrases for next time.", "整理 4 個下次可以用的句型。"]
      ],
      materials: [{ label: "Writing task: reschedule a meeting", labelZh: "寫作題：更改會議時間", sw: "w-reschedule" }, { label: "Writing task: invoice error", labelZh: "寫作題：發票錯誤", sw: "w-invoice-error" }],
      homeworkEn: "Write a reply to the late-shipment task and bring it next time.", homeworkZh: "完成「貨物延遲」寫作題，下次帶來。",
      assessmentEn: "All points answered; clear times; polite tone; fewer than three language errors that block meaning.", assessmentZh: "每個重點都回應；時間清楚；語氣有禮；沒有妨礙理解的語言錯誤超過三個。"
    }
  },
  {
    id: "m2-meetings", title: "Meetings: join, lead, follow up", titleZh: "會議：參加、主持、會後追蹤", skills: ["Listen", "Speak"],
    goalEn: "Follow a meeting in different accents and speak up with short, clear contributions.", goalZh: "聽懂不同口音的會議內容，並用簡短清楚的話發言。",
    sample: {
      minutes: 60, topicEn: "A meeting change and what to prepare", topicZh: "會議改期與要準備的事",
      steps: [
        [10, "Warm-up: three phrases you use to interrupt politely.", "暖身：你用來禮貌打斷別人的三個句子。"],
        [15, "Listen to a British announcement about a moved meeting; answer three questions.", "聽一段英式口音的會議改期公告，回答三個問題。"],
        [15, "Read the transcript; mark the phrases for changes and requests.", "讀逐字稿，標出表示變更與請求的句型。"],
        [15, "Speak: answer 'How do you prepare for an important meeting?' in 30 seconds, record, compare.", "口說：用 30 秒回答「你怎麼準備重要會議？」，錄音並對照範例。"],
        [5, "Plan one meeting you will join this week and one phrase you will use.", "規劃本週要參加的一場會議，和一個要用的句型。"]
      ],
      materials: [{ label: "Listening lesson: meeting change (UK)", labelZh: "聽力小課程：會議改期（英式）", lesson: true }, { label: "Speaking task: prepare for a meeting", labelZh: "口說題：準備會議", sw: "s-prepare-meeting" }],
      homeworkEn: "Record yourself giving a 30-second update about your week.", homeworkZh: "錄一段 30 秒的本週近況報告。",
      assessmentEn: "Answers first, two clear steps, smooth pace, finished in time.", assessmentZh: "先回答、兩個清楚的步驟、語速平順、時間內說完。"
    }
  },
  {
    id: "m3-phone", title: "Phone and voicemail", titleZh: "電話與語音留言", skills: ["Listen", "Speak"],
    goalEn: "Understand a message the first time and leave a reply that offers a solution.", goalZh: "第一次就聽懂留言，並留下提出解決方案的回覆。",
    sample: {
      minutes: 60, topicEn: "A late delivery and an upset customer", topicZh: "延遲送貨與不高興的客戶",
      steps: [
        [10, "Warm-up: what do you say when you cannot hear someone on the phone?", "暖身：電話聽不清楚時你會說什麼？"],
        [15, "Listen to a voicemail about a delayed order; note the problem and the deadline.", "聽一段延遲訂單的語音留言，記下問題與期限。"],
        [20, "Speak: prepare 30 seconds, then record a reply with two options.", "口說：準備 30 秒，再錄一段提出兩個選項的回覆。"],
        [10, "Compare with the model; practise the apology and the next step.", "對照範例，練習道歉與下一步的說法。"],
        [5, "Write down three phrases for calming an upset customer.", "寫下三個安撫客戶的句型。"]
      ],
      materials: [{ label: "Speaking task: propose a solution", labelZh: "口說題：提出解決方案", sw: "s-voicemail-solution" }, { label: "Listening lesson: delivery update (AU)", labelZh: "聽力小課程：訂單延遲（澳洲）", lesson: true }],
      homeworkEn: "Leave a 45-second reply to a real or imaginary customer complaint.", homeworkZh: "對一則真實或想像的客訴留一段 45 秒的回覆。",
      assessmentEn: "Shows understanding, apologizes, gives two options, ends with the next step.", assessmentZh: "表達理解、道歉、給兩個選項、以下一步收尾。"
    }
  },
  {
    id: "m4-presentations", title: "Presentations: open, structure, answer questions", titleZh: "簡報：開場、結構、回答提問", skills: ["Speak", "Listen"],
    goalEn: "Open clearly, give three points, and handle one question without panic.", goalZh: "清楚開場、講三個重點，並從容回答一個提問。",
    sample: {
      minutes: 60, topicEn: "Introducing a new product in two minutes", topicZh: "兩分鐘介紹新產品",
      steps: [
        [10, "Warm-up: the best and worst presentation opening you have heard.", "暖身：你聽過最好與最糟的簡報開場。"],
        [15, "Listen to an Australian product-launch talk; list the opening, the points and the closing.", "聽一段澳洲口音的新品發表，列出開場、重點與結尾。"],
        [15, "Build your own three-point outline with the same structure.", "用同樣的結構做出你自己的三點大綱。"],
        [15, "Deliver 60 seconds, record, and answer one follow-up question.", "講 60 秒並錄音，再回答一個追問。"],
        [5, "Pick one habit to fix next time (pace, pauses or eye contact).", "選一個下次要改的習慣（語速、停頓或眼神）。"]
      ],
      materials: [{ label: "Listening lesson: product launch (AU)", labelZh: "聽力小課程：新品發表（澳洲）", lesson: true }, { label: "Speaking task: express an opinion", labelZh: "口說題：表達意見", sw: "s-feedback-opinion" }],
      homeworkEn: "Prepare a 60-second introduction of your own product or team.", homeworkZh: "準備 60 秒介紹你自己的產品或團隊。",
      assessmentEn: "Clear opening, three points with an example, steady pace, one calm answer.", assessmentZh: "開場清楚、三個重點附例子、語速穩定、一個從容的回答。"
    }
  },
  {
    id: "m5-negotiation", title: "Negotiation and polite disagreement", titleZh: "協商與禮貌地表達不同意見", skills: ["Speak", "Write"],
    goalEn: "Disagree without sounding rude, and ask for what you need in a firm, friendly way.", goalZh: "不失禮地表達不同意見，並以堅定又友善的方式提出需求。",
    sample: {
      minutes: 60, topicEn: "Asking a supplier to make up for a delay", topicZh: "請供應商彌補延誤",
      steps: [
        [10, "Warm-up: soften these sentences: 'You are wrong.' 'We need it now.'", "暖身：把這些句子說得更委婉：「你錯了。」「我們現在就要。」"],
        [15, "Read the late-shipment email model; underline the firm-but-polite phrases.", "讀「貨物延遲」email 範例，劃出堅定但有禮的句型。"],
        [20, "Role-play: one person is the supplier, one the buyer; swap roles.", "角色扮演：一人當供應商、一人當買方，再交換。"],
        [10, "Write a three-sentence follow-up email confirming what was agreed.", "寫三句話的追蹤 email，確認協商結果。"],
        [5, "List three phrases you will actually use.", "列出三個你真的會用的句型。"]
      ],
      materials: [{ label: "Writing task: late shipment", labelZh: "寫作題：貨物延遲", sw: "w-late-shipment" }],
      homeworkEn: "Rewrite two blunt messages from your own work in a polite but firm tone.", homeworkZh: "把工作中兩則太直接的訊息，改寫成有禮但堅定的語氣。",
      assessmentEn: "Clear request, softened language, concrete deadline, no pressure words.", assessmentZh: "請求清楚、語氣委婉、期限具體、沒有施壓用語。"
    }
  },
  {
    id: "m6-crosscultural", title: "Small talk and cross-cultural communication", titleZh: "閒聊與跨文化溝通", skills: ["Listen", "Speak"],
    goalEn: "Keep a two-minute conversation going and notice how accents and styles differ.", goalZh: "把兩分鐘的閒聊聊下去，並察覺口音與溝通風格的差異。",
    sample: {
      minutes: 60, topicEn: "Welcoming a visitor at the office", topicZh: "在辦公室接待訪客",
      steps: [
        [10, "Warm-up: three safe small-talk topics and three to avoid.", "暖身：三個安全的閒聊話題與三個要避免的。"],
        [15, "Listen to a client-visit voicemail; note the schedule and the question about lunch.", "聽一段客戶來訪的語音留言，記下行程與午餐的問題。"],
        [15, "Practise welcome, offering a drink, and asking about the trip.", "練習歡迎、請喝飲料、詢問旅途。"],
        [15, "Pair talk: two minutes with a real topic; the listener asks two follow-up questions.", "兩人對談：兩分鐘真實話題，聽的人問兩個追問。"],
        [5, "Notice one accent feature you found hard and how you handled it.", "記下一個聽不習慣的口音特徵，以及你怎麼處理。"]
      ],
      materials: [{ label: "Listening lesson: client visit (AU)", labelZh: "聽力小課程：客戶來訪（澳洲）", lesson: true }],
      homeworkEn: "Start one small-talk conversation in English this week and note what worked.", homeworkZh: "本週用英文開啟一次閒聊，記下什麼有效。",
      assessmentEn: "Natural greeting, two follow-up questions, comfortable pace.", assessmentZh: "問候自然、兩個追問、節奏自在。"
    }
  },
  {
    id: "m7-reading", title: "Reading business articles fast", titleZh: "快速讀商務文章", skills: ["Read"],
    goalEn: "Skim for the main idea, scan for details, and check conditions across two documents.", goalZh: "略讀抓主旨、掃讀找細節，並跨兩份文件核對條件。",
    sample: {
      minutes: 60, topicEn: "Two documents, one decision", topicZh: "兩份文件、一個決定",
      steps: [
        [10, "Warm-up: how do you read a long email? What do you look at first?", "暖身：你怎麼讀長 email？先看什麼？"],
        [15, "Skim a two-document set in 90 seconds; state the main point in one sentence.", "用 90 秒略讀一組兩份文件，用一句話說出主旨。"],
        [20, "Answer the detail questions; circle condition words (unless, no later than) and verify with dates.", "回答細節題；圈出條件字（unless、no later than）並用日期驗證。"],
        [10, "Compare with the Chinese support only where you were unsure.", "只在不確定的地方對照中文輔助。"],
        [5, "Write a two-sentence summary for a busy manager.", "為忙碌的主管寫兩句摘要。"]
      ],
      materials: [{ label: "Daily Pick: reading section (bilingual)", labelZh: "今日精選：閱讀部分（中英對照）", ult: true }],
      homeworkEn: "Summarize one real work email in two sentences.", homeworkZh: "用兩句話摘要一封真實的工作 email。",
      assessmentEn: "Main idea correct, conditions checked, summary under 40 words.", assessmentZh: "主旨正確、條件有核對、摘要 40 字內。"
    }
  },
  {
    id: "m8-industry", title: "English for your industry", titleZh: "你的行業專用英文", skills: ["Listen", "Read", "Speak", "Write"],
    goalEn: "Build a personal word bank and three model messages for the learner's own industry.", goalZh: "為學員自己的行業，建立專屬詞庫與三則範例訊息。",
    sample: {
      minutes: 60, topicEn: "Your own industry: words, emails and calls", topicZh: "你自己的行業：詞彙、email 與電話",
      steps: [
        [10, "Interview: what do you write, say and read in English at work every week?", "訪談：你每週在工作上用英文寫、說、讀什麼？"],
        [15, "Pick 15 industry words; group them by task (ordering, shipping, payment, quality).", "挑 15 個行業用字，依任務分組（訂購、出貨、付款、品質）。"],
        [20, "Write one real message and rehearse one real phone call from the learner's work.", "寫一封學員工作中的真實訊息，並演練一通真實電話。"],
        [10, "Review and polish the messages; save them as personal templates.", "修改訊息，存成個人範本。"],
        [5, "Agree on the next unit based on what felt hardest.", "依最難的地方決定下一個單元。"]
      ],
      materials: [],
      homeworkEn: "Collect five real sentences from your work emails and bring them next time.", homeworkZh: "收集五句你工作 email 裡的真實句子，下次帶來。",
      assessmentEn: "Uses the word bank correctly in a message and a call; the templates are reusable.", assessmentZh: "能在訊息與電話中正確使用詞庫；範本可以重複使用。"
    }
  }
];
