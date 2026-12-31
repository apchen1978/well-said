// lesson-depth-core.js: deeper teaching for hand-picked lessons in vocabulary,
// phrases, grammar and reading (at least a beginner and an intermediate one in each). Same shapes as lesson-depth.js, plus:
//   cards   { term: { cue, tip, en, zh } }  think of the word first, then see it, then how it is used
//   before  { task, steps }                 what to look for before reading (never the answers)
//   rows    a fourth value "avoid" marks a line learners should not repeat: no recording
//   extra   { title, rows }                 a second, folded comparison
//   memo    one line to remember
//   change.write / change.record            an optional box to type in / an optional recording
// Nothing typed or recorded here is stored, sent or scored.
export const CORE_DEPTH = {
  "vocab.beginner.1.1": {
    goal: "今天學會：介紹家人，說出家裡有誰。",
    recall: {
      ask: "新朋友問 “Do you have any brothers or sisters?”（你有兄弟姊妹嗎？）假設你有一個姊姊，先開口回一句。",
      hint: "從 I have 開始。",
      en: "Yes, I have an older sister.",
      zh: "有，我有一個姊姊。",
      why: "只說 sister 也對，但對方聽不出是姊姊還是妹妹。",
    },
    cards: {
      mother: { cue: "向朋友介紹：「這是我___，她叫 Grace。」", tip: "平常多說 mom（美式）或 mum（英式）。mother 比較正式。", en: "This is my mom, Grace.", zh: "這是我媽媽，Grace。" },
      father: { cue: "聊到誰煮晚餐：「我___煮。」", tip: "平常多說 dad。father 比較正式。", en: "My dad cooks on Sundays.", zh: "我爸爸星期天下廚。" },
      parent: { cue: "學校請學生的爸爸或媽媽來一趟，來一位就好。", tip: "parent 是其中一位。爸媽兩位要加 s，說 my parents。", en: "I live with my parents.", zh: "我和爸媽一起住。" },
      sister: { cue: "介紹姊姊或妹妹，英文用同一個字。", tip: "需要分清楚時，前面加 older 或 younger。", en: "My younger sister is a nurse.", zh: "我妹妹是護理師。" },
      brother: { cue: "介紹哥哥或弟弟，英文也是同一個字。", tip: "也一樣，需要時加 older 或 younger。兩個以上要加 s。", en: "I have two brothers.", zh: "我有兩個兄弟。" },
    },
    contrast: {
      title: "he 還是 she？開口時最容易說錯",
      rows: [
        ["媽媽、姊妹用 she", "This is my sister. She is a teacher.", "sister 是姊姊或妹妹，兩個都用 she。"],
        ["爸爸、兄弟用 he", "This is my brother. He is a student.", "brother 是哥哥或弟弟，兩個都用 he。"],
        ["容易說錯", "This is my sister. He is a teacher.", "中文的「他」和「她」聽起來一樣，說英文時要多想一下。", "avoid"],
      ],
      mistake: "當面介紹人時，用 This is 開頭，不用 Here is。",
      extra: {
        title: "想分清楚：姊姊、妹妹、哥哥、弟弟",
        rows: [
          ["姊姊", "This is my older sister.", "這是我姊姊。"],
          ["妹妹", "This is my younger sister.", "這是我妹妹。"],
          ["哥哥", "This is my older brother.", "這是我哥哥。"],
          ["弟弟", "This is my younger brother.", "這是我弟弟。"],
        ],
      },
    },
    change: {
      ask: "換你介紹一位家人：先說他是誰，再補一句他喜歡什麼。",
      hint: "This is my …. 再接 He likes … 或 She likes …。",
      en: "This is my brother. He likes music.",
      zh: "這是我的哥哥（或弟弟）。他喜歡音樂。",
      checks: ["用 This is my 開頭", "he、she 沒有用錯", "He 或 She 後面說 likes，有加 s"],
      write: true,
    },
    takeaway: "Yes, I have an older sister.",
    next: "下一步：把 an older sister 換成你真正的家人，再說一次。",
  },

  "vocab.intermediate.3.2": {
    goal: "今天完成：說得出一件事「還沒核准」，也分得清 approve、confirm、accept。",
    recall: {
      ask: "同事問 “Can I send this to the client now?”（我可以現在寄給客戶嗎？）但主管還沒核准。先回一句。",
      hint: "先說還不行，再說它還需要什麼。",
      en: "Not yet. It still needs approval.",
      zh: "還不行，這份還需要核准。",
      why: "approval 是名詞，動詞是 approve。這裡缺的是「核准」這件事，所以說 needs approval。",
    },
    cards: {
      permission: { cue: "想用別人拍的照片，要先徵得對方的___。", tip: "常說 ask for permission、get permission。不可數，前面不加 a。", en: "I got permission to use the photo.", zh: "我取得使用這張照片的許可了。" },
      access: { cue: "打不開公司的共用資料夾，請 IT 幫你開___。", tip: "名詞後面接 to：have access to the folder。當動詞用時直接接東西，不加 to。", en: "I still don’t have access to the folder.", zh: "我還沒有這個資料夾的權限。" },
      approval: { cue: "這筆費用要主管點頭，才能花。", tip: "跟誰拿核准，用 from：approval from the manager。", en: "We need approval from the manager first.", zh: "我們要先取得經理核准。" },
      comment: { cue: "看完同事的草稿，在旁邊留下你的意見。", tip: "常說 leave a comment。針對某份文件，用 on。", en: "I left two comments on the draft.", zh: "我在草稿上留了兩則意見。" },
      version: { cue: "檔案改了三次，請大家看最新的那一份。", tip: "最新版本說 the latest version。", en: "Please check the latest version.", zh: "請看最新的版本。" },
    },
    contrast: {
      title: "approve、confirm、accept，差在哪",
      rows: [
        ["approve · 有權決定的人核准", "The manager approved the budget.", "經理核准了預算。重點是「有權決定」。"],
        ["confirm · 告訴對方這件事確定了", "I can confirm that we received your file.", "我可以確認，我們已收到您的檔案。事情確定了才說。"],
        ["accept · 同意對方提出的", "We accept your offer.", "我們接受您的報價。這是正式答應，沒有授權先別說。"],
        ["還在審核時別說", "I confirm your discount.", "聽起來折扣已經定案。還沒核准，就不要用 confirm。", "avoid"],
      ],
      mistake: "permission 多半指「允許你做」，approval 多半指「這份東西審過了」。預算、合約和計畫通常說 approval。",
      extra: {
        title: "need approval 還是 need to confirm？",
        rows: [
          ["need 加名詞 · 缺一樣東西", "We need approval.", "我們需要核准。別人核准了，才能往下做。"],
          ["need to 加動詞 · 要做一件事", "We need to confirm the price.", "我們需要確認價格。這是我們要去做的動作。"],
        ],
      },
      more: ["還沒核准，但要先回客戶", "I’ll confirm the details once the budget is approved.", "預算核准後，我再向您確認細節。"],
    },
    change: {
      ask: "換個情況：客戶問 “Is the new price confirmed?”（新價格確定了嗎？）經理還在審。說兩件事：現在的狀況、你什麼時候更新。",
      hint: "「還在等核准」可以用 waiting for approval。",
      en: "Not yet. We’re still waiting for approval, and I’ll update you tomorrow.",
      zh: "還沒有。我們還在等核准，我明天向您更新進度。",
      checks: ["沒有說成已經 confirmed 或 approved", "說了還在等什麼", "說了何時更新，而且你做得到"],
      write: true,
    },
    takeaway: "It still needs approval.",
    next: "下一步：想一件你手上正在等核准的事，把 It 換成它，再說一次。",
  },

  "phrase.beginner.1.1": {
    goal: "今天學會：第一次見面，以及平常遇到熟人，各說什麼。",
    recall: {
      ask: "第一天上班，新同事說 “Hi, I’m Sam.” 你先開口回一句。",
      hint: "先說很高興認識對方，再說自己的名字。",
      en: "Nice to meet you, Sam. I’m Lee.",
      zh: "Sam，很高興認識你。我是 Lee。",
      why: "第一次見面才說 meet。之後再見到，改說 Nice to see you.。",
    },
    cards: {
      "Hello.": { cue: "走進店裡，跟店員打招呼。", tip: "Hello 對誰都可以說。Hi 比較輕鬆，朋友和同事常用。", en: "Hi, Mia! Come in.", zh: "嗨，Mia！請進。" },
      "Good morning.": { cue: "早上十點，在電梯遇到鄰居。", tip: "中午過後改說 Good afternoon，晚上見面說 Good evening。Good night 是道別或睡前說的。", en: "Good evening, Mr. Lee.", zh: "李先生，晚上好。" },
      "How are you?": { cue: "遇到認識的人，順口問候近況。", tip: "多半只是打招呼。簡單回一句，再問回去就好。", en: "Good, thanks. How are you?", zh: "很好，謝謝。你呢？" },
      "I'm fine.": { cue: "別人問你好不好，你想說一切都好。", tip: "只說 I'm fine. 可能有點冷淡。加上 thanks，再問回去，會親切許多。", en: "I’m fine, thanks. And you?", zh: "我很好，謝謝。你呢？" },
      "Nice to meet you.": { cue: "朋友帶了一位你沒見過的人來。", tip: "對方先說了，你就回同一句，最後加 too。", en: "Nice to meet you, too.", zh: "我也很高興認識你。" },
    },
    demo: {
      title: "聽一小段：第一天上班",
      lines: [
        ["Sam", "Hi, I’m Sam. Nice to meet you.", "嗨，我是 Sam。很高興認識你。"],
        ["你", "Nice to meet you, too. I’m Lee.", "我也很高興認識你。我是 Lee。"],
        ["Sam", "How’s your first day going?", "第一天還好嗎？"],
        ["你", "Good, thanks. Everyone is very kind.", "很好，謝謝。大家都很親切。"],
      ],
      note: "對方問候時，回一句就夠，不用說很長。",
    },
    contrast: {
      title: "同樣是打招呼，對象不同，說法也不同",
      rows: [
        ["朋友、熟同事", "Hi! How’s it going?", "嗨！最近好嗎？語氣輕鬆。"],
        ["不確定時", "Hello. How are you?", "你好，你好嗎？對誰都合適。"],
        ["第一次見客戶", "Good morning. It’s a pleasure to meet you.", "早安，很榮幸認識您。比較正式。"],
        ["直譯會誤會", "Have you eaten yet?", "中文的「吃飽沒」是問候，英文聽起來可能像要約對方吃飯。", "avoid"],
      ],
    },
    change: {
      ask: "換個情況：早上在公司遇到客戶 Ms. Lin，你們以前見過。打招呼，再說很高興見到她。",
      hint: "先用早上的招呼。見過面的人，不說 meet。",
      en: "Good morning, Ms. Lin. Nice to see you again.",
      zh: "林小姐，早安。很高興再見到您。",
      checks: ["用了早上的招呼", "說的是 see，不是 meet", "有叫出對方的稱呼"],
      record: true,
    },
    takeaway: "Nice to meet you, too.",
    next: "下一步：把名字換成你自己的，把 “Nice to meet you, too. I’m Lee.” 說順。",
  },

  "phrase.intermediate.1.2": {
    goal: "今天完成：客戶問進度時，分得清「去查、查到、回覆、追問」四種說法。",
    recall: {
      ask: "客戶問 “When will my order arrive?”（我的訂單什麼時候到？）你還不知道。先回一句。",
      hint: "先說你會查清楚，再說會回覆他。",
      en: "Let me find out and get back to you.",
      zh: "我查清楚後回覆您。",
      why: "find out 是查到答案，get back to you 是之後再回覆你。兩個一起說，對方就知道接下來會怎樣。",
    },
    cards: {
      "Have a good time.": { cue: "朋友明天出國玩，祝他玩得開心。", tip: "多用在玩樂。對方是出差時，改說 Have a good trip. 比較合適。", en: "Have a good trip next week.", zh: "祝你下週出差順利。" },
      "Keep in touch.": { cue: "課程結束了，希望大家以後還有聯絡。", tip: "也常說 stay in touch。跟誰聯絡，用 with。", en: "Let’s stay in touch by email.", zh: "我們用 Email 保持聯絡。" },
      "Get ready.": { cue: "會議十分鐘後開始，請大家先準備。", tip: "後面接事情用 for，接動作用 to。", en: "I’m getting ready to leave.", zh: "我正準備出門。" },
      "Find out.": { cue: "不知道交貨日期，要去弄清楚。", tip: "find 是找到東西，find out 是查到消息或答案。", en: "I’ll find out who is in charge.", zh: "我會查清楚是誰負責。" },
      "Fill out.": { cue: "櫃台遞來一張表格，請你把它寫完。", tip: "美式常說 fill out，英式常說 fill in。", en: "Could you fill out this form, please?", zh: "可以請您填這張表格嗎？" },
    },
    demo: {
      title: "聽一小段：客戶問訂單進度",
      lines: [
        ["客戶", "Hi, is there any news on my order?", "您好，我的訂單有消息嗎？"],
        ["你", "Not yet. I’ll look into it and get back to you by four.", "還沒有。我去查，最晚四點回覆您。"],
        ["客戶", "Great, thank you.", "太好了，謝謝。"],
        ["你", "Hi, I’m calling back about your order. It arrives on Friday.", "（四點前，已向物流確認）您好，回電跟您說訂單的事。星期五會到。"],
      ],
      note: "說了四點，四點前就要回覆。就算還沒查到，也要先說一聲。",
    },
    contrast: {
      title: "中文都像「處理一下」，英文差在哪",
      rows: [
        ["look into · 開始去查", "I’ll look into it today.", "我今天會去查。只說會查，沒有保證查得到。"],
        ["find out · 查到答案", "I’ll find out the delivery date.", "我會查出交貨日期。目標是明確的答案。"],
        ["get back to · 回覆某人", "I’ll get back to you by Thursday.", "我最晚星期四回覆您。to 後面接人。"],
        ["follow up on · 追問之前的事", "I’m following up on your request.", "我想跟進您之前的需求。on 後面接事情。"],
        ["少了 to", "I’ll reply you tomorrow.", "reply 後面要先加 to，再接人。", "avoid"],
      ],
      more: ["條件談不攏，想一起找辦法", "I’m sure we can work something out.", "我相信我們可以想出辦法。這是願意再談，還沒有答應任何條件。"],
    },
    change: {
      ask: "換你追問：你星期一寄信問交貨日期，今天星期三還沒收到回覆。寫一句給對方。",
      hint: "用 follow up on，說出是哪一封信，再問交貨日期。",
      en: "Hi, I’m following up on my email from Monday. Do you have any news on the delivery date?",
      zh: "您好，我想跟進星期一寄的那封信。交貨日期有消息了嗎？",
      checks: ["follow up on 後面接事情", "說清楚是哪一封信", "沒有責怪對方"],
      write: true,
      record: true,
    },
    takeaway: "Let me find out and get back to you.",
    next: "下一步：想一件你答應過別人要查的事，用這句再說一次。",
  },

  "grammar.beginner.1.1": {
    fold: true,
    goal: "今天學會：用 am、is、are 說你是誰、在哪裡、覺得怎麼樣。",
    recall: {
      ask: "你在咖啡店等朋友，朋友打電話問 “Where are you?”（你在哪裡？）先開口回一句。",
      hint: "從 I’m 開始，再說地點。",
      en: "I’m at the café.",
      zh: "我在咖啡店。",
      why: "中文說「我在」，沒有「是」。這句英文要有 am。",
    },
    contrast: {
      title: "中文不說「是」，這幾句英文要有 am、is、are",
      rows: [
        ["說感覺", "I’m tired.", "我很累。中文沒有「是」，這句英文要有 am。"],
        ["容易漏掉", "I tired.", "少了 am，句子不完整。", "avoid"],
        ["說地點", "She’s in the office.", "她在辦公室。說她人在哪裡，這句要有 is。"],
        ["說身分", "He’s a nurse.", "他是護理師。說一個人的職業，前面通常加 a 或 an。"],
      ],
      extra: {
        title: "不用多加字的時候",
        rows: [
          ["here 前面不加 in、at", "I’m here.", "我在這裡。"],
          ["已經有動作，不再加 is", "She works in Taipei.", "她在台北工作。works 就是動詞。"],
        ],
      },
      mistake: "平常說話多半用短的說法：I am 說成 I’m，she is 說成 she’s。",
    },
    change: {
      ask: "換你說三件事：你叫什麼名字、現在在哪裡、覺得怎麼樣。",
      hint: "三句都可以從 I’m 開始。",
      en: "I’m Lee. I’m at home. I’m a little tired.",
      zh: "我是 Lee。我在家。我有點累。",
      checks: ["三件事都說到了", "地點說得清楚，像 at home、in the office 或 here", "說感覺時沒有漏掉 am"],
      write: true,
      record: true,
    },
    takeaway: "I’m at the café.",
    memo: "中文常省略「是」。用英文介紹自己是誰、在哪裡、覺得怎麼樣時，別漏掉 am、is、are。",
    next: "下一步：把地點換成你現在的位置，再說一次。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "朋友問你在哪裡，怎麼回？",
  },

  "grammar.intermediate.1.1": {
    fold: true,
    goal: "今天完成：分得清「已經出貨、會出貨、預計出貨」，不把預計說成保證。",
    recall: {
      ask: "客戶問 “When will you ship the goods?”（什麼時候出貨？）工廠說大概星期五，但還沒確認。先回一句。",
      hint: "日期還沒確認。「預計」可以用 expect to。",
      en: "We expect to ship on Friday, but it’s not confirmed yet.",
      zh: "我們預計星期五出貨，但還沒確認。",
      why: "對客戶說 will ship，容易被理解為承諾。expect to ship 表示目前預計，再補一句還沒確認，對方就知道日期可能會變。",
    },
    contrast: {
      title: "換一個說法，承諾就不一樣",
      rows: [
        ["已經出貨 · 說明是哪一天", "We shipped the goods yesterday.", "我們昨天出貨了。有 yesterday，就用過去式。"],
        ["已經出貨 · 重點是現在的結果", "We have shipped the goods.", "貨已經出了。這句不能再加 yesterday。"],
        ["會出貨 · 容易被當成承諾", "We will ship the goods on Friday.", "我們星期五會出貨。對客戶說了日期，就要做得到。"],
        ["已經有計畫", "We’re going to ship the goods on Friday.", "我們打算星期五出貨。客戶也可能當真，日期沒確認前別單獨用。"],
        ["目前預計", "We expect to ship the goods on Friday.", "我們預計星期五出貨。日期還可能改變。"],
      ],
      extra: {
        title: "will 不一定是承諾",
        rows: [
          ["預測", "It will probably rain tomorrow.", "明天可能會下雨。"],
          ["表示願意", "I’ll help you with the boxes.", "我來幫你搬箱子。"],
          ["單純說未來的事", "The meeting will start at two.", "會議兩點開始。"],
        ],
      },
      mistake: "ship 是出貨，arrive 是到貨。客戶問什麼時候收到，別拿出貨日回答。",
      more: ["這是努力的目標，還不能保證", "We’re aiming to ship on Friday.", "我們的目標是星期五出貨。"],
    },
    change: {
      ask: "換個情況：貨昨天已經出了，但到貨日還沒確認。用兩句告訴客戶。",
      hint: "第一句說昨天做完的事，第二句說確認後會通知他。",
      en: "We shipped the goods yesterday. I’ll let you know the arrival date once it’s confirmed.",
      zh: "我們昨天已經出貨。到貨日確認後，我會通知您。",
      checks: ["昨天的事用 shipped", "沒有自己猜到貨日", "說了確認後會通知"],
      write: true,
      record: true,
    },
    takeaway: "We expect to ship on Friday, but it’s not confirmed yet.",
    memo: "shipped 表示已出貨。對客戶說 will ship，容易被理解為承諾。expect to ship 表示目前預計。",
    next: "下一步：把 ship 和 Friday 換成你手上還沒確認的事，再說一次。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "工廠還沒確認日期，客戶問何時出貨，怎麼回？",
  },

  "reading.g-not-p7-12": {
    fold: true,
    goal: "今天學會：讀一封通知信，整理出自己要準備什麼。",
    before: {
      task: "你是收到這封信的新進分析師。邊讀邊找：你要做哪些準備？",
      steps: ["先看收件人和主旨：寫給誰？談什麼事？", "再找時間和地點。", "最後看每個動作，分清楚要不要你做、什麼時候做。"],
    },
    recall: {
      ask: "不看信，用一句英文說：你星期一以前要先做什麼？",
      hint: "從 I need to 開始。",
      en: "I need to download the workbook before Monday.",
      zh: "我要在星期一以前下載工作手冊。",
      why: "下載要在星期一以前完成；帶筆電和員工證，是星期一當天的事。",
    },
    contrast: {
      title: "信裡寫了什麼，還有什麼不知道",
      rows: [
        ["信裡寫了", "Bring your laptop and employee badge.", "請帶筆電和員工證。這是明確的要求。"],
        ["合理推測", "We will probably use the workbook on our laptops.", "我們可能會在筆電上使用手冊。信裡沒有直接這樣說，所以加 probably。"],
        ["還不知道", "What time will the workshop end?", "工作坊幾點結束？信裡只寫了開始時間。"],
      ],
      mistake: "There is no need to 是「不需要做」，不是「不可以做」。",
    },
    change: {
      ask: "換你回信給主辦人：先說你星期一會到，再問一件信裡沒寫的事。",
      hint: "先寫 I’ll be there on Monday. 再問幾點結束，或信裡沒提到的其他事。",
      en: "Thank you for the details. I’ll be there on Monday. What time will the workshop end?",
      zh: "謝謝您提供的資訊。我星期一會到。請問工作坊幾點結束？",
      checks: ["有說你會到", "問的是信裡找不到的事", "語氣有禮貌"],
      write: true,
    },
    takeaway: "What time will the workshop end?",
    next: "下一步：下次收到通知信，先找「要做什麼、什麼時候、還缺什麼」。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "星期一工作坊之前，你要先做什麼？",
  },

  "reading.g-biz-d07": {
    fold: true,
    goal: "今天完成：讀完一來一回的信，分清楚哪些已確定、哪些還要問。",
    before: {
      task: "你是 Leo 的同事，等一下要幫他回信。邊讀邊找：他要什麼？對方答應了什麼？",
      steps: ["先看兩封信各是誰寫給誰。", "再找數字和時間，看它們是什麼條件。", "最後想一想：哪些已經確定，哪些只是打算？"],
    },
    recall: {
      ask: "不看信，用一句英文告訴 Leo：Hana 明天會做什麼？",
      hint: "從 Hana will 開始，說寄出什麼。",
      en: "Hana will post the samples tomorrow.",
      zh: "Hana 明天會寄出樣品。",
      why: "post 在這裡是「寄出」。寄出的日子不等於收到的日子。",
    },
    contrast: {
      title: "已確定、推得出來、還不知道",
      rows: [
        ["信裡寫了", "The samples will be posted tomorrow.", "樣品明天寄出。Hana 在信裡明確說了。"],
        ["信裡寫了，但有條件", "For orders over 1,500 meters, we offer a 5% discount.", "訂量超過 1,500 公尺，才有 95 折。"],
        ["合理推論", "An order of 2,000 meters would qualify for the discount.", "訂 2,000 公尺就符合條件。但 Leo 還沒有下單。"],
        ["還不知道", "When will the samples arrive?", "樣品什麼時候到？信裡只寫了哪天寄出。"],
      ],
      mistake: "We are planning an order 是「打算下單」，還不是訂單。回信時別把它說成已經決定。",
      more: ["下單前想先問清楚價格", "Could you confirm the price per meter after the discount?", "可以請您確認折扣後每公尺的價格嗎？"],
    },
    change: {
      ask: "樣品還沒寄出。換你幫 Leo 回信：謝謝她安排寄樣品，問一件還不知道的事，再說看過顏色才決定訂購數量。",
      hint: "可以問樣品預計哪天會到。最後一句別直接說要下單。",
      en: "Thank you for arranging to send the samples. When do you expect them to arrive? We’ll review the colors before deciding on the order quantity.",
      zh: "謝謝您安排寄送樣品。您預計樣品哪天會到？我們會先看過顏色，再決定訂購數量。",
      checks: ["問的是信裡找不到的事", "沒有說成樣品已經寄出", "沒有現在就答應下單"],
      write: true,
    },
    takeaway: "We’ll review the colors before deciding on the order quantity.",
    next: "下一步：回信前先問自己：對方要什麼？還缺什麼資訊？我現在可以答應什麼？",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "Leo 要了布料樣品，Hana 說她明天會做什麼？",
  },
  // ---------- Second batch ----------
  "vocab.intermediate.4.3": {
    goal: "今天完成：說得清楚店家收什麼，也能有禮貌地說「不能」。",
    recall: {
      ask: "客人問 “Can I pay by credit card?”（可以刷卡嗎？）店裡只收現金。禮貌地回一句。",
      hint: "先說不好意思，再說只收現金。",
      en: "Sorry, we only accept cash.",
      zh: "不好意思，我們只收現金。",
      why: "店家收哪種付款方式，用 accept。平常說話也常用 take。",
    },
    cards: {
      collect: { cue: "網路訂的東西到店了，去櫃台把它拿走。", tip: "店家的通知常寫 collect。平常說話多用 pick up。", en: "I’ll pick up my order after work.", zh: "我下班後去拿訂單。" },
      calculate: { cue: "把商品價格和運費加起來，看總共多少錢。", tip: "比較正式。平常說話也可以用 work out。", en: "Could you work out the total, please?", zh: "可以請你算一下總共多少嗎？" },
      submit: { cue: "表格填好了，正式交出去。", tip: "比 send 正式，常用在表格、申請和報告。交給誰，用 to。", en: "Please submit the form to the front desk.", zh: "請把表格交給櫃台。" },
      accept: { cue: "店家願意收信用卡。", tip: "別和 except（除了）弄混，兩個字聽起來很像。", en: "Do you accept credit cards?", zh: "可以刷卡嗎？" },
      refuse: { cue: "對方提出要求，店家明確說不行。", tip: "語氣很硬，多半用來描述事情。自己要拒絕客人時，說 we can’t 比較好。", en: "I’m sorry, we can’t accept this return.", zh: "很抱歉，這件商品我們無法接受退貨。" },
    },
    contrast: {
      title: "同樣是「不行」，語氣差很多",
      rows: [
        ["對客人說 · 客氣", "I’m afraid we can’t accept returns without a receipt.", "不好意思，沒有收據，我們無法接受退貨。"],
        ["說明規定 · 中性", "The store doesn’t accept returns after 30 days.", "超過 30 天，本店不接受退貨。"],
        ["轉述事情", "The store refused the return.", "商店拒絕了這次退貨。說給別人聽時可以用。"],
        ["當面說太硬", "We refuse your return.", "文法沒錯，但當面這樣說，聽起來像在吵架。", "avoid"],
      ],
      mistake: "說完「不行」，再補一句對方還能怎麼做，聽起來會親切許多。",
      extra: {
        title: "receive 還是 accept？",
        rows: [
          ["receive · 東西到了", "We received your return yesterday.", "我們昨天收到您的退貨。只表示東西到了。"],
          ["accept · 同意了", "We’ve accepted your return.", "我們已接受您的退貨。這表示同意。"],
        ],
      },
    },
    change: {
      ask: "換個情況：客人要退貨，但沒帶收據。假設你們可以換貨。先說不能退，再說可以怎麼做。",
      hint: "用 I’m afraid 開頭，再接 but you can …。",
      en: "I’m afraid we can’t accept this return without a receipt, but you can exchange it.",
      zh: "不好意思，沒有收據，我們無法接受退貨，但您可以換貨。",
      checks: ["沒有當面說 refuse", "說了原因", "說了對方還能怎麼做"],
      write: true,
    },
    takeaway: "Do you accept credit cards?",
    next: "下一步：下次出國結帳前，先問這一句。",
  },

  "phrase.beginner.2.1": {
    goal: "今天學會：接待別人時，用幾個短句回應，聽起來也有禮貌。",
    recall: {
      ask: "同事問 “Can you help me?”（可以幫我嗎？）你願意，但手上的事還要一下子。先開口回一句。",
      hint: "先答應，再請對方等一下。",
      en: "Sure. Just a minute, please.",
      zh: "好，請等我一下。",
      why: "Wait a minute. 語氣比較直接。請別人稍等，說 Just a minute, please. 比較客氣。",
    },
    cards: {
      "No problem.": { cue: "同事請你幫個小忙，你很樂意。", tip: "語氣輕鬆。對客人答應幫忙時，說 Of course 比較正式。", en: "Of course. I’d be happy to help.", zh: "當然，我很樂意幫忙。" },
      "I don't know.": { cue: "別人問了一件你不清楚的事。", tip: "只說這句有點冷淡。再說你會去查，感覺就不一樣。", en: "I’m not sure, but I can find out.", zh: "我不確定，但我可以去查。" },
      "Please sit down.": { cue: "請對方坐下來。", tip: "語氣比較直接。招呼客人時，常說 Please have a seat.。", en: "Please have a seat.", zh: "請坐。" },
      "Come with me.": { cue: "你要帶同事去會議室。", tip: "替客人帶路時，說 This way, please. 比較客氣。", en: "This way, please.", zh: "這邊請。" },
      "Wait a minute.": { cue: "請對方先別走，稍等一下。", tip: "對客人說 Just a moment, please. 比較客氣。", en: "Just a moment, please.", zh: "請稍等。" },
    },
    demo: {
      title: "聽一小段：接待來訪的客人",
      lines: [
        ["客人", "Hi, I’m here to see Ms. Chen.", "您好，我來找陳小姐。"],
        ["你", "Of course. Please have a seat.", "好的，請坐。"],
        ["客人", "Thank you.", "謝謝。"],
        ["你", "Ms. Chen is ready for you. This way, please.", "陳小姐準備好了，這邊請。"],
      ],
      note: "每句都很短。加上 please，語氣就客氣了。",
    },
    contrast: {
      title: "同一個意思，對朋友和對客人說法不同",
      rows: [
        ["請人等 · 對朋友", "Hang on a second.", "等我一下。語氣很輕鬆。"],
        ["請人等 · 對客人", "One moment, please.", "請稍等。"],
        ["不知道 · 願意幫忙", "Let me check for you.", "我幫您確認一下。"],
        ["聽起來像命令", "You wait here.", "少了 please，又用 You 開頭，語氣很重。改說 Please wait here. 就好。", "avoid"],
      ],
    },
    change: {
      ask: "換你接待：客人問 “Is Mr. Lee here?”（李先生在嗎？）你不確定。請對方稍等，說你去確認。",
      hint: "先說不確定，再請對方等一下，最後說 Let me check.。",
      en: "I’m not sure. One moment, please. Let me check.",
      zh: "我不確定。請稍等，我確認一下。",
      checks: ["不是只說不知道", "請對方稍等", "說了你會去確認"],
      record: true,
    },
    takeaway: "Let me check for you.",
    next: "下一步：下次有人問你不知道的事，先說這句，再去查。",
  },

  "grammar.intermediate.1.2": {
    fold: true,
    goal: "今天完成：說「做完了」時，分得清 I finished 和 I’ve finished。",
    recall: {
      ask: "主管問 “Is the report ready?”（報告好了嗎？）你剛寫完。先回一句。",
      hint: "重點是現在已經好了。從 I’ve 開始。",
      en: "Yes, I’ve just finished it.",
      zh: "好了，我剛寫完。",
      why: "I’ve 是 I have 的短說法。這裡的重點是現在的結果：報告可以看了。美式口語也常說 I just finished it.。",
    },
    contrast: {
      title: "有沒有說時間，動詞就不一樣",
      rows: [
        ["說明是哪一天", "I sent the email yesterday.", "我昨天寄了信。有 yesterday，用過去式。"],
        ["重點是現在的結果", "I’ve sent the email.", "信寄出去了，對方現在可以去看。"],
        ["兩種混在一起", "I have sent the email yesterday.", "說了 yesterday，就改用 I sent。", "avoid"],
        ["還沒做完", "I haven’t finished it yet.", "我還沒做完。yet 通常放在句尾。"],
        ["從以前到現在", "I’ve worked here for three years.", "我在這裡工作三年了，現在還在。"],
      ],
      extra: {
        title: "for 還是 since？",
        rows: [
          ["for 加多久", "We’ve known them for five years.", "我們認識他們五年了。"],
          ["since 加從什麼時候", "We’ve worked with them since 2020.", "我們從 2020 年就和他們合作。"],
        ],
      },
    },
    change: {
      ask: "換個情況：客戶問 “Did you get my order?”（收到我的訂單了嗎？）你收到了，但交貨日期還沒確認。用兩句回答。",
      hint: "第一句說已經收到，第二句說還沒做的事，句尾加 yet。",
      en: "Yes, we’ve received your order. We haven’t confirmed the delivery date yet.",
      zh: "有，我們已收到您的訂單。交貨日期還沒確認。",
      checks: ["「收到了」用 we’ve received 或 we received 都可以", "「還沒確認」用 haven’t … yet", "沒有先猜一個交貨日期"],
      write: true,
      record: true,
    },
    takeaway: "I haven’t finished it yet.",
    memo: "說了 yesterday、last week 這類過去時間，用過去式。重點是現在的結果，常用 have 或 has 加過去分詞。",
    next: "下一步：想一件你還沒做完的事，把 it 換成它，再說一次。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "主管問報告好了沒，你剛寫完，怎麼回？",
  },

  "grammar.intermediate.2.1": {
    fold: true,
    goal: "今天完成：給建議、說規定、說「不用做」，語氣拿捏得剛好。",
    recall: {
      ask: "同事明天要去拜訪客戶，還沒確認時間。給對方一個建議。",
      hint: "給建議用 You should 開頭。",
      en: "You should confirm the time first.",
      zh: "你應該先確認時間。",
      why: "should 是建議，要不要做由對方決定。must 聽起來像規定或命令。",
    },
    contrast: {
      title: "從建議到規定，語氣越來越重",
      rows: [
        ["委婉的建議", "You might want to call the client first.", "你可以考慮先打給客戶。對主管或客戶說比較合適。"],
        ["一般的建議", "You should call the client first.", "你應該先打給客戶。"],
        ["有必要做", "We have to submit the form by Friday.", "我們最晚星期五要交表格。"],
        ["寫在規定裡", "All visitors must wear a badge.", "所有訪客都必須配戴識別證。"],
        ["對客戶說太重", "You must reply today.", "聽起來像在下命令。請客戶幫忙，用 Could you 開頭。", "avoid"],
      ],
      mistake: "should 和 must 後面直接接動詞，不加 to。have to 本來就有 to。",
      extra: {
        title: "must not 和 don’t have to，意思差很多",
        rows: [
          ["must not · 不可以", "You must not share this file.", "你不可以分享這份檔案。"],
          ["don’t have to · 不用", "You don’t have to print it.", "你不用印出來。想印也可以。"],
        ],
      },
    },
    change: {
      ask: "換個情況：工廠明天要排生產計畫，你需要客戶今天確認。寫兩句：先請客戶確認，再說原因。",
      hint: "第一句用 Could you。第二句說工廠必須做什麼，用 has to。",
      en: "Could you confirm today? The factory has to plan production tomorrow.",
      zh: "可以請您今天確認嗎？工廠明天必須排生產計畫。",
      checks: ["沒有對客戶說 You must", "說了原因", "The factory 後面用 has to"],
      write: true,
      record: true,
    },
    takeaway: "You should confirm the time first.",
    memo: "should 是建議，must 和 have to 表示有必要。don’t have to 是不用做，不是不可以做。",
    next: "下一步：想一件你想提醒同事的事，用 You should 說一次。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "同事要去拜訪客戶，還沒確認時間，你怎麼建議？",
  },

  "reading.g-trade-r07": {
    fold: true,
    goal: "今天完成：讀完兩封往返信，找出事情卡在哪裡，再幫忙往前推。",
    before: {
      task: "你是 Nina 的同事，等一下要幫她回信。邊讀邊找：事情卡在哪裡？Sam 在等她決定什麼？",
      steps: ["先看每封信是誰寫給誰。", "把兩封信裡的日子排成一條時間線。", "找出信裡的問句，看對方在等什麼答案。"],
    },
    recall: {
      ask: "不看信，用一句英文說：時間上有什麼問題？",
      hint: "說兩個日子：新樣品哪天到，Nina 想在哪天以前決定。",
      en: "The new sample should arrive on Monday, but Nina wants to decide by Friday.",
      zh: "新樣品應該星期一會到，但 Nina 想在星期五以前決定。",
      why: "should arrive 是「應該會到」。這是預計，不是保證。",
    },
    contrast: {
      title: "已確定、推得出來、還不知道",
      rows: [
        ["信裡寫了", "The size and weight are right.", "尺寸和重量都對，問題只在顏色。"],
        ["信裡寫了，但只是預計", "It should arrive on Monday.", "應該星期一會到。"],
        ["合理推測", "The photo may look different from the real color.", "照片看起來可能和實際顏色不同。信裡沒有寫，所以用 may。"],
        ["還不知道", "Will Nina decide from the photo?", "Nina 願意看照片就決定嗎？她還沒回覆。"],
      ],
      mistake: "收到樣品、測試過樣品，都不等於核准。Nina 還在等修正後的樣品。",
      more: ["想請對方兩件事都做", "Could you send the photo first and the sample as planned?", "可以請您先傳照片，樣品也照原計畫寄出嗎？"],
    },
    change: {
      ask: "換你幫 Nina 回信：請 Sam 先傳照片，再說清楚要看過實際樣品，才會做最後決定。",
      hint: "先回答 Sam 的問題，再用 We’ll make our final decision after …。",
      en: "Thank you, Sam. Please send the photo first. We’ll make our final decision after we check the actual sample.",
      zh: "Sam，謝謝您。請先傳照片。我們看過實際樣品後，再做最後決定。",
      checks: ["回答了 Sam 的問題", "沒有只看照片就核准", "說了什麼時候才會決定", "讓 Sam 知道：等實際樣品，就不會在星期五決定"],
      write: true,
    },
    takeaway: "We’ll make our final decision after we check the actual sample.",
    memo: "要等實際樣品，就表示星期五做不了決定，最快要等星期一樣品到了以後。回信時讓 Sam 知道時程會往後延。",
    next: "下一步：下次收到樣品信，先分清楚「收到、看過、核准」走到哪一步。",
    promise: "從明天起，這堂課會排入「再說一次」，首頁會依序顯示，讓你每天練一點。",
    again: "Nina 想在星期五以前決定，新樣品來得及嗎？",
  },
};
