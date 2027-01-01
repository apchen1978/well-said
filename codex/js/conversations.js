// A lesson has a dialogue, a usage note and a transfer exercise.
// Lines are [English, Traditional Chinese, optional voice role]. Nothing here is scored as a test.
export const chapters = [
  { id: "cafe", first: "coffee", title: "吃喝與購物", en: "Out & about" },
  { id: "travel", first: "train", title: "旅行與交通", en: "On the move" },
  { id: "friends", first: "weekend", title: "朋友與生活", en: "Staying in touch" },
  { id: "work", first: "introduce", title: "職場日常", en: "At work" },
];

function lesson(id, title, setting, lines, tip, cue, example) {
  return { id, title, setting, lines, tip, cue, example };
}

export const lessons = [
  lesson("coffee", "點一杯喜歡的咖啡", "你在咖啡館點餐，想換成燕麥奶，坐下來慢慢喝。", [
    ["What can I get you?", "想喝點什麼？"],
    ["Could I get a latte with oat milk, please?", "我想要一杯燕麥奶拿鐵，謝謝。"],
    ["Of course. For here or to go?", "好的，內用還是外帶？"],
    ["For here, please. Could I also get a croissant?", "內用，謝謝。可以再加一個可頌嗎？"],
  ], "Could I get…? 是點餐時很自然的請求。用 with 加上想要的配料，再用 to go 說明要外帶。", "換成外帶一杯加牛奶的紅茶。", "Could I get a black tea with milk to go, please?"),
  lesson("table", "沒訂位，還有位子嗎？", "你和朋友臨時走進餐廳，希望能坐窗邊。", [
    ["Do you have a reservation?", "有訂位嗎？"],
    ["No, we don’t. Do you have a table for two?", "沒有，請問還有兩人桌嗎？"],
    ["We have one outside, or you can wait ten minutes.", "外面有位子，或是你們可以等十分鐘。"],
    ["We can wait. Could we sit by the window?", "我們可以等。能坐窗邊嗎？"],
  ], "a table for two 指兩個人的座位。by the window 是靠窗，outside 是戶外，兩者不一定相同。", "你們有四個人，希望坐室內。", "Do you have a table for four inside?"),
  lesson("order", "餐點送錯了", "你點了沙拉，桌上卻多了一份薯條。", [
    ["Here’s your burger with fries.", "這是你的漢堡和薯條。"],
    ["Sorry, I think I ordered a salad instead of fries.", "不好意思，我記得我點的是沙拉，不是薯條。"],
    ["Let me check. You’re right. I’ll fix that.", "我確認一下。沒錯，我幫你換。"],
    ["Thanks. Could I have the dressing on the side?", "謝謝，沙拉醬可以另外放嗎？"],
  ], "I think I ordered… 讓對方有機會核對。instead of 後面接你不想要的那一項。", "你點的是冰茶，送來的卻是熱茶。", "Sorry, I think I ordered iced tea instead of hot tea."),
  lesson("size", "試穿後換尺寸", "這件外套肩膀太緊，想試大一號。", [
    ["How does it fit?", "穿起來合身嗎？"],
    ["It’s a little tight across the shoulders.", "肩膀這裡有點緊。"],
    ["Would you like to try a different size?", "想試別的尺寸嗎？"],
    ["Yes, please. Do you have this in a larger size?", "好，請問這件有大一號的嗎？"],
  ], "fit 說的是尺寸是否合身。問其他尺寸或顏色，可以用 Do you have this in…?，手指著商品就能問。", "想問同款有沒有深藍色。", "Do you have this in navy blue?"),
  lesson("return", "退換有問題的商品", "昨天買的耳機只有一邊有聲音。你想換一副。", [
    ["How can I help?", "需要什麼協助？"],
    ["Only one side works. Could I exchange these?", "只有一邊有聲音，可以換貨嗎？"],
    ["Do you have the receipt?", "有收據嗎？"],
    ["Yes, here it is. I bought them yesterday.", "有，在這裡。我昨天買的。"],
  ], "exchange 是換貨，refund 是退款。先說明問題，再講希望怎麼處理，店員比較容易接話。", "店裡沒貨了，改問能否退款。", "Could I get a refund instead?"),

  lesson("taipei", "台北早餐店，怎麼介紹蛋餅？", "台北巷口的早餐店裡，一位旅客指著煎台上的蛋餅，好奇你點了什麼。", [
    ["That looks good. What’s it called?", "那個看起來很好吃。它叫什麼？"],
    ["It’s called dan bing. It’s a thin pancake rolled up with egg.", "這叫蛋餅，是把薄餅和蛋一起捲起來。"],
    ["What would you recommend with it?", "你建議搭配什麼？"],
    ["I usually have it with a cup of warm soy milk.", "我通常配一杯溫豆漿。"],
  ], "介紹在地食物，可以先用 It’s called… 說原名，再用對方熟悉的食物形容口感或做法。have it with… 就是「搭配……一起吃」。", "旅客想喝冰的，也不想加糖。建議他用無糖冰豆漿配蛋餅。", "You could have it with a glass of cold, unsweetened soy milk."),

  lesson("train", "確認月台和班次", "開往牛津的列車換了月台，你想再確認一次。", [
    ["Where are you headed?", "要去哪裡？"],
    ["Oxford. Is this the right platform for the ten fifteen?", "牛津。十點十五分那班是在這個月台嗎？"],
    ["That train now leaves from platform six.", "那班車現在改從第六月台開。"],
    ["Platform six, right? How do I get there?", "第六月台，對嗎？要怎麼走？"],
  ], "時間前加 the，可以指那個時間的班次。把聽到的數字重複一遍，比只說 OK 更能避免聽錯。", "確認十一點半的車是不是從第三月台開。", "Does the eleven thirty leave from platform three?"),
  lesson("directions", "問路，確認轉彎處", "你在車站外找美術館，對方正在指路。", [
    ["Are you looking for something?", "你在找什麼地方嗎？"],
    ["Yes. Could you tell me how to get to the gallery?", "對，可以告訴我美術館怎麼走嗎？"],
    ["Go straight for two blocks and turn left at the bank.", "直走兩個街口，在銀行左轉。"],
    ["So I turn left at the bank, right?", "所以是在銀行左轉，對嗎？"],
  ], "Could you tell me how to get to…? 可以禮貌問路。用 So I… right? 把關鍵一步說回去確認。", "確認是不是要在郵局右轉。", "So I turn right at the post office, right?"),
  lesson("luggage", "提早到飯店寄放行李", "你早上就到了，房間還沒準備好。", [
    ["Your room won’t be ready until three.", "你的房間要到三點才會準備好。"],
    ["Could I leave my luggage here until then?", "在那之前可以把行李寄放在這裡嗎？"],
    ["Certainly. Here’s your claim ticket.", "當然。這是你的領取憑證。"],
    ["Thanks. Where do I pick it up?", "謝謝，我要去哪裡領呢？"],
  ], "until then 承接前面提到的時間。luggage 在這裡是不可數名詞，用 it 指代，不加 s。", "退房後想把兩個行李箱寄放到下午五點。", "Could I leave these two suitcases here until five?"),
  lesson("ride", "和司機約碰面地點", "你在機場等接送，出口人很多。", [
    ["I’m outside. Can you see my car?", "我在外面了。你看得到我的車嗎？"],
    ["Not yet. I’m standing by exit three.", "還沒。我站在三號出口旁。"],
    ["I’m at exit five, next to the taxi stand.", "我在五號出口，計程車招呼站旁。"],
    ["I’ll walk over. Could you wait there for two minutes?", "我走過去。可以在那裡等我兩分鐘嗎？"],
  ], "by 和 next to 都能指出附近的地標。walk over 表示走到對方所在的位置。", "你在旅客服務台旁，請對方過來。", "I’m by the information desk. Could you meet me here?"),
  lesson("connection", "航班延誤，擔心轉機", "第一段航班延誤，你需要確認下一步。", [
    ["Your flight has been delayed by two hours.", "你的航班延誤了兩小時。"],
    ["I’m worried I might miss my connection.", "我擔心可能趕不上轉機。"],
    ["Let me check the next available flight.", "我查一下下一班還有位子的航班。"],
    ["Thank you. Would I need to collect my bags first?", "謝謝。那我需要先領行李嗎？"],
  ], "might 表示還不確定，適合描述可能發生的問題。miss my connection 是趕不上銜接的班次。", "你可能趕不上末班車，想問還有什麼選擇。", "I might miss the last train. What are my options?"),

  lesson("weekend", "把寒暄聊下去", "週一巧遇鄰居，試著多說一點，再把話題交回去。", [
    ["How was your weekend?", "週末過得如何？"],
    ["Pretty good. I tried a new bakery near the park.", "很不錯。我去試了公園附近新開的麵包店。"],
    ["Oh, what did you get?", "喔，你買了什麼？"],
    ["A cinnamon roll. How about you? Did you do anything fun?", "肉桂捲。你呢？有做什麼好玩的事嗎？"],
  ], "Pretty good 後補一個小細節，對方就有東西可以追問。How about you? 能把話題自然交還給對方。", "你過了一個安靜的週末，讀完一本書，再問問對方。", "It was quiet. I finished a book. How about you?"),
  lesson("invite", "婉拒邀約，留下下次", "朋友約你週五晚餐，但你已經有安排。", [
    ["Are you free for dinner on Friday?", "週五有空吃晚餐嗎？"],
    ["I’d love to, but I already have plans.", "很想去，但我已經有安排了。"],
    ["No worries. Maybe another time?", "沒關係，改天嗎？"],
    ["How about brunch on Sunday instead?", "不然週日吃早午餐如何？"],
  ], "I’d love to, but… 先回應對方的好意。提出另一個具體時間，對方就知道你仍想見面。", "今天無法喝咖啡，改約明天下午。", "I’d love to, but I can’t today. How about tomorrow afternoon?"),
  lesson("late", "快遲到了，先通知", "朋友已到餐廳，你還在路上。", [
    ["I’m here. Are you close?", "我到了。你快到了嗎？"],
    ["Sorry, I’m running about ten minutes late.", "抱歉，我大概會晚十分鐘。"],
    ["Should I wait outside?", "要在外面等你嗎？"],
    ["Go ahead and grab a table. I’ll meet you inside.", "你先進去找位子吧。我進去找你。"],
  ], "I’m running late 適合在途中預告遲到。加上 about 和分鐘數，讓對方好安排。", "你會晚十五分鐘，請朋友先點餐。", "I’m running about fifteen minutes late. Go ahead and order."),
  lesson("repeat", "沒聽清楚，請對方重說", "通話中斷了一下，你只漏聽了地址。", [
    ["Let’s meet at the entrance on King Street.", "我們在國王街那邊的入口見。"],
    ["Sorry, I didn’t catch the street name.", "不好意思，我沒聽清楚街名。"],
    ["King Street. That’s K, I, N, G.", "國王街。拼法是 K、I、N、G。"],
    ["Got it. Thanks for spelling that out.", "聽懂了，謝謝你拼給我聽。"],
  ], "I didn’t catch… 點出漏聽的部分，對方就不用把整段重講。catch 在這裡是聽清楚。", "你只漏聽了最後一個數字。", "Sorry, I didn’t catch the last number. Could you repeat it?"),
  lesson("thanks", "讓道謝更具體", "朋友在你搬家時特地開車來幫忙。", [
    ["Did you get everything unpacked?", "東西都拆箱了嗎？"],
    ["Almost. Thanks for helping me move.", "快了。謝謝你幫我搬家。"],
    ["Of course. It was no trouble.", "當然，小事一樁。"],
    ["You saved me a lot of time. Let me buy you lunch.", "你幫我省了好多時間。讓我請你吃午餐。"],
  ], "Thanks for 後面接動名詞。再補上一句具體的幫助，聽起來比只說 Thank you 更有心。", "感謝朋友替你照顧貓，讓你能放心出門。", "Thanks for looking after my cat. I could relax while I was away."),

  lesson("introduce", "第一天認識新同事", "你剛加入團隊，和隔壁座位的同事打招呼。", [
    ["Hi, I’m Sam. Are you new here?", "嗨，我是 Sam。你剛來嗎？"],
    ["Yes, it’s my first day. I’m Alex from the sales team.", "對，今天是第一天。我是業務團隊的 Alex。"],
    ["Welcome! What will you be working on?", "歡迎！你會負責什麼？"],
    ["I’ll be working with our customers in Japan. How about you?", "我會和日本的客戶合作。你呢？"],
  ], "I’m from… 可以介紹部門。I’ll be working with… 強調合作對象，不必先背很長的職稱。", "你叫 Kai，在設計團隊，接下來會和行銷團隊合作。", "I’m Kai from the design team. I’ll be working with marketing."),
  lesson("meeting", "協調開會時間", "對方提議的時間你已有會議，需要改約。", [
    ["Can we meet at two tomorrow?", "明天兩點能開會嗎？"],
    ["I have a conflict at two. Would three work for you?", "我兩點有別的安排。三點方便嗎？"],
    ["Three works. Shall we meet online?", "三點可以。線上開嗎？"],
    ["Sounds good. I’ll send you a link.", "好，我會把連結傳給你。"],
  ], "a conflict 在行程裡表示時間撞期。Would … work for you? 可以確認某個時間對對方是否方便。", "你週一沒空，試著改約週二早上。", "I can’t make it on Monday. Would Tuesday morning work for you?"),
  lesson("priority", "同時被交辦兩件事", "手上有一份今天要交的報告，主管又請你更新簡報。", [
    ["Could you update the slides this morning?", "今天早上可以更新簡報嗎？"],
    ["I’m finishing the report. Which should I prioritize?", "我正在完成報告。哪一件要優先？"],
    ["The slides, please. The report can wait.", "先做簡報，報告可以晚點交。"],
    ["Got it. I’ll send the slides first, then finish the report.", "了解。我先寄簡報，再完成報告。"],
  ], "先交代正在做的事，再用 Which should I prioritize? 讓對方決定順序。最後把順序說回去，避免各自理解不同。", "主管要你先做報價單，之後再回覆郵件。請確認順序。", "I’ll prepare the quote first, then reply to the emails."),
  lesson("clarify", "把模糊的期限問清楚", "同事提到週五前需要資料，兩人卻在不同時區。", [
    ["Can you get this to me by Friday?", "最晚星期五可以把這份資料給我嗎？"],
    ["Just to clarify, what time on Friday do you need it?", "想確認一下，週五幾點需要呢？"],
    ["By noon, London time.", "倫敦時間中午以前。"],
    ["Thanks. I’ll check with the team and get back to you today.", "謝謝。我跟團隊確認後今天回覆你。"],
  ], "by noon 指最晚中午。get back to you 是回覆對方，並沒有承諾資料一定能在期限前交付。", "想確認對方說的下午三點是否指台北時間。", "Just to clarify, do you mean three p.m. Taipei time?"),
  lesson("shanghai", "在外灘和客戶會合", "你和同事在外灘等客戶。對方來電問路，請用鐘樓和路燈說明你們在哪裡。", [
    ["I’m on the Bund, but I can’t see you. Where are you?", "我到外灘了，但沒看到你們。你們在哪裡？"],
    ["We’re on the riverside promenade, across from the clock tower.", "我們在江邊步道上，就在鐘樓對面。"],
    ["I can see the clock tower. Should I cross the street?", "我看得到鐘樓。我需要過馬路嗎？"],
    ["If you’re already by the river, stay there. We’ll meet you by the nearest lamppost.", "如果你已經在江邊，就留在那裡。我們到離你最近的路燈旁找你。"],
  ], "on the Bund 指在外灘一帶，across from 是「在……對面」，by 則是「在……旁邊」。先說自己在路的哪一側，再補一個近處地標，對方更容易找到你。", "客戶在江邊等你。請他留在長椅旁，你會在五分鐘內走到那裡。", "Could you wait by the bench? I’ll be there in five minutes."),
  lesson("pushback", "有不同意見，怎麼接話", "同事希望今天就把提案寄出去，但最新的成本還沒確認。", [
    ["I think we should send the proposal today.", "我認為今天就該寄出提案。"],
    ["I see your point. My concern is that the costs may have changed.", "我懂你的考量。我擔心的是成本可能已經變動了。"],
    ["What do you suggest?", "你建議怎麼做？"],
    ["Could we check the figures before we send it?", "可以在寄出前先核對數字嗎？"],
  ], "I see your point 表示理解對方的理由，不等於同意。My concern is that… 能把討論帶回具體風險。", "你認同要趕進度，但想先跟工廠確認交期。", "I see your point. Could we check the delivery date with the factory first?"),
];

export const cities = [
  { lesson: "coffee", locale: "en-GB", preview: "從咖啡館聊到泰特現代藝術館，逛逛波羅市場，再沿泰晤士河散步。", topics: ["tate","borough","thames"], name: "倫敦", en: "London", art: "life-london-cafe", alt: "倫敦街頭，一位女子托腮說話，對面的男子端著咖啡聆聽", intro: "在倫敦點一杯燕麥奶拿鐵。內用還是外帶，你會怎麼回答？" },
  { lesson: "taipei", locale: "en-US", preview: "介紹蛋餅、問路去台北 101，或是聊聊饒河夜市的胡椒餅和迪化街的年貨。", topics: ["taipei101","raohe","dihua"], name: "台北", en: "Taipei", art: "life-taipei", alt: "遠處是台北 101，旅客在巷口早餐店買蛋餅和豆漿", intro: "台北巷口，旅客好奇你點了什麼。試著用英文介紹蛋餅和豆漿。" },
  { lesson: "shanghai", locale: "en-US", preview: "在外灘碰面，到新天地看石庫門。吃完生煎，再沿著蘇州河散步。", topics: ["xintiandi","shengjian","creek"], name: "上海", en: "Shanghai", landmark: "The Bund", art: "life-shanghai-bund", alt: "兩位上海同事在外灘江邊交談，身後是黃浦江和浦東天際線", intro: "客戶到了外灘，卻找不到你。試著用鐘樓和路燈說清楚碰面地點。" },
  { lesson: "singapore", locale: "en-US", preview: "沿濱海灣散步，到小販中心找位子，點一杯咖啡，再逛如切的彩色店屋。", topics: ["chope","kopi","joochiat"], name: "新加坡", en: "Singapore", art: "life-singapore-walk", alt: "新加坡濱海灣，兩位同事並肩散步，一同望向夕陽", intro: "會議剛結束，邀同事沿濱海灣散步，聊聊拍夕陽的好地方。" },
  { lesson: "seoul", locale: "en-US", preview: "在益善洞躲雨，到廣藏市場分一張煎餅。再去聖水洞看手工鞋，傍晚到漢江邊野餐。", topics: ["gwangjang","seongsu","hangang"], name: "首爾", en: "Seoul", art: "life-seoul-rain", alt: "兩位朋友共撐透明傘，走在首爾益善洞雨中的韓屋巷弄裡", intro: "在益善洞遇上大雨，邀朋友進韓屋喝杯茶，聊聊雨聲勾起的回憶。" },
  { lesson: "sf", locale: "en-US", preview: "搭纜車去漁人碼頭，看霧中的金門大橋。在市集挑麵包，再到咖啡館聊新產品。", topics: ["crissy","ferrybread","soma"], name: "舊金山", en: "SF", art: "life-sf-cable", alt: "舊金山海德街坡道上，旅客和在地人一起看地圖，身旁有紅色纜車，遠處是海灣和惡魔島", intro: "你想搭纜車去漁人碼頭，試著指著地圖說清楚想在哪裡下車。" },
  { lesson: "dubai", locale: "en-US", preview: "搭木船過杜拜河，逛老市集挑布。噴泉旁見客戶，再和飯店談報價。", topics: ["souk","downtown","mockroom"], name: "杜拜", en: "Dubai", art: "life-dubai-creek", alt: "杜拜河畔，穿孔雀藍長袍的女子為旅客指引渡船，對岸可見沙色風塔", intro: "你想搭傳統木船過杜拜河。先問這艘船到哪裡，再確認下船後怎麼去布料市集。" },
  { lesson: "tokyo", locale: "en-US", preview: "新宿站找朋友，去築地點握壽司。代官山聊設計，銀座會客談預算。", topics: ["tsukiji","daikanyama","ginza"], name: "東京", en: "Tokyo", art: "life-tokyo-shinjuku", alt: "春日傍晚，櫻花下的朋友正向講電話的男子揮手，綠色電車駛過新宿街頭", intro: "你們都說到了新宿站，卻各自在不同的出口等。先確認方向，再說一個能認出你的特徵。" },
  { lesson: "hk", locale: "en-US", preview: "搭天星小輪，和朋友喝茶吃點心。坐叮叮車看街景，再到九龍談急單。", topics: ["dimsum","dingding","kowloon"], name: "香港", en: "HK", art: "life-hk-harbour", alt: "晴朗的維港邊，兩位朋友靠著欄杆談笑，綠白色天星小輪駛過中環天際線", intro: "你在尖沙咀想搭船到中環。和朋友確認航線，再挑一個看得到海港的座位。" },
  { lesson: "frankfurt", locale: "en-US", preview: "沿美茵河散步，嚐一口法蘭克福綠醬。在老城碰面，再到家紡展接待買家。", topics: ["greensauce","romerberg","heimtextil"], name: "法蘭克福", en: "Frankfurt", art: "life-frankfurt-main", alt: "秋日的美茵河畔，旅客與牽單車的女子沿岸交談，遠處是鐵橋和法蘭克福天際線", intro: "美茵河兩岸，哪一邊比較適合拍天際線？問問牽著單車的在地人。" },
  { lesson:"milan", locale:"en-US", preview:"大教堂旁喝咖啡，逛布雷拉和家具展。最後，為米蘭住家提一個設計點子。", topics:["brera","salone","studio"], name:"米蘭", en:"Milan", art:"life-milan-duomo", alt:"米蘭大教堂旁，兩位朋友在陽光下喝咖啡，討論看展計畫", intro:"米蘭設計週，你在大教堂旁碰到一位設計師朋友。問問她今天要看什麼展。" },
  { lesson:"shenzhen", locale:"en-US", preview:"在深圳灣看無人機，喝機器手臂做的咖啡。逛完華強北，到智慧客房試三種模式。", topics:["robocafe","huaqiang","smartsuite"], name:"深圳", en:"Shenzhen", art:"life-shenzhen-bay", alt:"深圳灣暮色中，兩位朋友抬頭看無人機在春筍大樓旁排成海豚", intro:"海邊的人群突然抬起頭。和朋友猜一猜，空中的光點會變成什麼？" },
  { lesson:"sydney", locale:"en-US", preview:"搭渡輪去曼利，點杯馥列白。從邦迪海岸聊到岩石區的露台聚會。", topics:["flatwhite","bondi","rocks"], name:"雪梨", en:"Sydney", art:"life-sydney-ferry", alt:"開往曼利的渡輪上，兩位乘客坐在木椅上聊天，船外是雪梨歌劇院的白色帆頂", intro:"在環形碼頭搭上往曼利的渡輪。你想拍歌劇院，怎麼跟旁邊的人開口？" },
  { lesson:"saopaulo", slug:"saopaulo", locale:"en-US", preview:"沿保利斯塔大道找美術館，分一個市場三明治。湖邊散步後，和家飾店主談試賣。", topics:["mercadao","ibirapuera","vila"], name:"聖保羅", en:"São Paulo", art:"life-saopaulo-paulista", alt:"保利斯塔大道上，兩位朋友走過聖保羅藝術博物館的紅色支柱，廣場上有人彈吉他", intro:"保利斯塔大道上，你和朋友都到了美術館。一個人在入口，一個人在樓下的露天廣場。" },
  { lesson:"capetown", slug:"capetown", locale:"en-US", preview:"桌山起風，先去港邊吃烤魚。逛完美術館，再為海景客房挑織品。", topics:["waterfront","zeitz","watershed"], name:"開普敦", en:"Cape Town", art:"life-capetown-harbour", alt:"桌山頂上浮著一層白雲，兩位朋友在開普敦港邊迎風交談", intro:"在港邊望向桌山，山頂已經罩上一層雲。你和朋友想搭纜車，先確認今天的安排。" },
  { lesson:"paris", locale:"en-US", preview:"左岸喝咖啡，去奧賽看光影。逛完瑪黑區，再到展場介紹一條羊毛毯。", topics:["orsay","marais","maison"], name:"巴黎", en:"Paris", art:"life-paris-leftbank", alt:"左岸咖啡座的紅色遮棚下，兩位朋友翻看展覽摺頁，街道盡頭露出艾菲爾鐵塔", intro:"聖日耳曼的咖啡座裡，朋友攤開一張展覽摺頁。你們只有一個下午，想一起挑個展。" },
  { lesson:"nyc", slug:"new-york", locale:"en-US", preview:"走過布魯克林大橋，在熟食店點早餐。逛完蘇活區，練習一段電梯簡報。", topics:["deli","soho","hudson"], name:"紐約", en:"New York", art:"life-nyc-bridge", alt:"晨光穿過布魯克林大橋的鋼纜，兩位朋友迎著曼哈頓天際線邊走邊聊", intro:"一早從布魯克林出發，你想慢慢走過大橋，又怕朋友趕時間。試著問一句。" },
  { lesson:"rovaniemi", slug:"rovaniemi", locale:"en-US", preview:"從河畔的橋燈到北極圈郵戳，和嘉雯一起等極光，再為小木屋挑選窗簾。", topics:["arcticpost","aurora","cabin"], name:"羅瓦涅米", en:"Rovaniemi", art:"life-rovaniemi", alt:"羅瓦涅米的雪岸暮色裡，台灣設計師和嘉雯一起看著手繪明信片，遠處是點亮的伐木工蠟燭橋", intro:"寄一點北方的光。你是從台灣來芬蘭出差的織品設計師，想把今晚的藍色暮光畫給家人看。" },
  { lesson:"kl", slug:"kuala-lumpur", locale:"en-US", preview:"從椰漿飯、山竹、沙嗲，聊到雙子星塔旁的旅館生意。", topics:["manggis","alor","klcc"], name:"吉隆坡", en:"Kuala Lumpur", art:"life-kl", alt:"嘉雯和台灣朋友在甘榜峇魯吃椰漿飯，遠處是雙子星塔", intro:"在吉隆坡的早餐桌上，朋友指著參巴醬提醒你，先試一小口。"},
  { lesson:"baires", slug:"buenos-aires", locale:"en-US", name:"布宜諾斯艾利斯", en:"Buenos Aires", art:"life-baires", topics:["dorrego","milonga","hemline"], preview:"從一張沒有日期的照片，追到聖特爾莫的老劇院。", alt:"聖特爾莫的咖啡館裡，攝影師林凱把舊照片遞給裁縫 Mateo", intro:"咖啡還冒著熱氣，對桌的裁縫卻盯著你的照片，一句話也沒說。" },
  { lesson:"lisbon", slug:"lisbon", locale:"en-US", name:"里斯本", en:"Lisbon", art:"life-lisbon", topics:["nata","azulejo","forno"], preview:"搭上黃色電車，到阿爾法瑪的老餅店試吃蛋塔，找出那隻朝家飛的燕子。", alt:"黃色電車停在里斯本的坡道上，阿澤向銀髮畫師 Teresa 問路。她捧著一塊畫了燕子的藍白彩磚。", intro:"黃色電車靠站了。旁邊的老太太手上，捧著一隻用鈷藍畫成的燕子。" },
  { lesson:"istanbul",slug:"istanbul",locale:"en-US",name:"伊斯坦堡",en:"Istanbul",art:"life-istanbul",topics:["lokum","mosaic","lanterns"],preview:"一杯認錯人的紅茶，帶你走進香料市場、彩燈工坊與旅館。",alt:"伊斯坦堡渡輪上，戴著耳機的若晴望向 Emir。兩杯紅茶映著晨光，海鷗飛過遠處的圓頂。",intro:"靠窗的位置空著。桌上的兩杯茶，卻有一杯還沒有人碰。" },
  { lesson:"nola", slug:"new-orleans", locale:"en-US", name:"紐奧良", en:"New Orleans", art:"life-nola", topics:["beignets","linocut","rainplan"], preview:"從聖查爾斯大道的電車站到法國區的版畫攤，一把黃傘把兩個陌生人帶到同一張桌子前。", alt:"紐奧良的綠色電車進站，阿元護著畫筒，在 Del 的黃傘下躲雨。", intro:"電車鈴響了。有人把傘往你這邊挪了一半。" },
  { lesson:"cdmx", slug:"mexico-city", locale:"en-US", name:"墨西哥城", en:"Mexico City", art:"life-cdmx", topics:["fresco","dahlia","pilotorder"], preview:"早餐攤上的一朵紅花，把台灣選品人阿維帶到美術宮和手工藝市集。到了傍晚，他得替店裡談一筆小量試單。", alt:"墨西哥城美術宮的橘色圓頂前，阿維和設計師 Luz 在紫色花枝下吃早餐。", intro:"綠醬才剛上桌，Luz 就說，今天要找的其實是紅色。" },
  { lesson:"venice", slug:"venice", locale:"en-US", name:"威尼斯", en:"Venice", art:"life-venice", topics:["cicchetti","squero","soundrights"], preview:"跟著林映秋的錄音機，聽一座城市從清晨醒來。", alt:"晨霧裡，戴著耳機的林映秋轉過頭，Matteo 看著她手裡的錄音機。遠處是大運河與安康聖母教堂。", intro:"清晨五點四十七分。你按下錄音鍵，想收下威尼斯最安靜的一分鐘。" },
  { lesson:"marrakech", slug:"marrakech", locale:"en-US", name:"馬拉喀什", en:"Marrakech", art:"life-marrakech", topics:["madder","woollight","rugorder"], preview:"母女把地圖留在茶壺底下，走進巷子裡找一種只在記憶裡見過的紅。", alt:"馬拉喀什的橙樹庭院裡，穿米白亞麻的雅雯與短髮的以晴在薄荷茶旁相視而笑。", intro:"母女來替旅館選織毯。早餐還沒吃完，女兒已經把行程表收了起來。" },
  { lesson:"prague", slug:"prague", locale:"en-US", name:"布拉格", en:"Prague", art:"life-prague", topics:["twocoffees","stonebird","lastframe"], preview:"搭錯一班電車，遇見二十八年前的同學。底片只剩最後一格，你想拍什麼？",alt:"布拉格的紅白電車旁，Daniel 認出了朝他揮手的 Elena。",intro:"從一張舊照片找回一條街。拖動街景，比較兩個年代，再決定最後一格底片留給誰。" },
  { lesson:"vancouver", slug:"vancouver", locale:"en-US", name:"溫哥華", en:"Vancouver", art:"life-vancouver", topics:["granvillemarket","seawallwalk","gastowntrial"], preview:"從加拿大廣場的雨，到格蘭維爾島市集、史丹利公園海堤，再走進煤氣鎮選物店，學會在期待與承諾之間留一步。",alt:"溫哥華加拿大廣場的白帆前，Claire 撐傘和 Alex 一起避雨，Alex 把樣品袋抱在胸前。",intro:"雨愈下愈大，包裡還有兩塊布樣。先找到 Claire，再把今天的行程慢慢走完。" },
  {lesson:"beijing",slug:"beijing",locale:"en-US",name:"北京",en:"Beijing",art:"life-beijing",topics:["paperlight","paperbird","inkedition"],preview:"從秋日胡同的紅門，到琉璃廠的紙店。一幅舊畫，藏著一隻小鳥。",alt:"北京秋日胡同，林禾拿著舊畫，與沈師傅站在銀杏樹下望向紅門。",intro:"媽媽在畫背寫了五個字：銀杏下，紅門。沈師傅說，這條胡同有三扇紅門。"},
  {lesson:"naha",slug:"naha",locale:"en-US",name:"那霸",en:"Naha",art:"life-naha",topics:["tsuboya","naminoue","ninthbowl"],preview:"牧志市場的鸚哥魚、壺屋的陶碗和波之上的海風。開店只需要八只碗，侑娜為什麼數到了九？",alt:"沖繩那霸牧志市場，阿凱與妹妹侑娜看著冰上的青藍色鸚哥魚笑了起來。",intro:"八個位子，九只碗。妹妹說，多的那只，她自己帶回去。"},
  {lesson:"newtaipei",slug:"new-taipei",locale:"en-US",name:"新北市",en:"New Taipei City",art:"life-newtaipei",topics:["linwindow","sanchong","jiufentape"],preview:"從板橋到三重，再到九份。父子用兩天時間，聽一座城市，也聽彼此。",alt:"板橋車站外，戴著耳機的錄音師阿澤和穿紅外套的爸爸笑著碰面。",intro:"明叔昨天退休。今天，換兒子帶他走一趟沒有時刻表的路。"},
  {lesson:"barcelona",slug:"barcelona",locale:"en-US",name:"巴塞隆納",en:"Barcelona",art:"life-barcelona",topics:["gothiclane","mosaicseat","rosebooks"],preview:"聖喬治節的一本繪本，牽起編輯 Ethan 與花藝師 Laia 的一天。最後一句，由你決定。",alt:"格拉西亞大道的書攤上，Laia 讀著帆船封面的繪本，Ethan 在紅玫瑰旁微笑。",intro:"四月二十三日，書和玫瑰的日子。書攤前有個人，讀完最後一頁，又翻回了第一頁。"},
  {lesson:"makati",slug:"makati",locale:"en-US",name:"馬卡蒂",en:"Makati · Metro Manila",art:"life-makati",topics:["greenbelt","makatimeeting","poblacion"],preview:"從 Ayala Avenue 的清晨，到 Poblacion 的雨後街燈。採購總監在意的，究竟是價格，還是另一件事？",alt:"大馬尼拉的馬卡蒂市，Daniel 與 Isabel 在林蔭與玻璃高樓間並肩走向會議室。",intro:"明明約好八點半，兩個人卻都提早到了。她先問起的，是一通還沒發生的電話。"},
  {lesson:"cusco",slug:"cusco",locale:"en-US",name:"庫斯科與馬丘比丘",en:"Cusco & Machu Picchu",art:"life-cusco",topics:["sanpedroweave","valleytrain","cloudridge"],preview:"從庫斯科的晨鐘到聖谷火車，陪 Grace 走完一趟等了三十年的旅行。",alt:"庫斯科武器廣場的晨光中，Grace 帶著一張摺好的剪頁，和導覽員 Mateo 初次碰面。",intro:"二十二歲那年剪下的一頁風景，五十二歲這年，終於來到眼前。"},
  {lesson:"bali",slug:"bali",locale:"en-US",name:"峇里島",en:"Bali",art:"life-bali",topics:["paddybridge","boatphoto","oldprint"],preview:"烏布的水果攤、稻田邊的小橋、沙努爾的一艘船。幫 Jun 把一封退件送到。",alt:"Jun 拿著老照片，水果攤後的 Ayu 認出了照片裡的人。",intro:"這封信沒有門牌，只有一個女孩的名字。"},
  {lesson:"kyoto",slug:"kyoto",locale:"en-US",name:"京都",en:"Kyoto",art:"life-kyoto",topics:["nishikiegg","plumrib","kamoreturn"],preview:"祇園薄雪、錦市場的玉子燒、一把送錯地方的白梅和傘。沿著鴨川，聽森師傅說最後一次修傘的故事。",alt:"祇園的雪晨，Mei 帶著包裹向旅宿主人問路。",intro:"師傅快退休了。最後一把送來修的傘，他一眼就認得。"},
  {lesson:"rio",slug:"rio",locale:"en-US",name:"里約熱內盧",en:"Rio de Janeiro",art:"life-rio",topics:["bondinho","ipanemalive","sugarloaf"],preview:"在伊帕內瑪海灘接過麥克風，用英文轉播一球。日落以後，換你決定怎麼陪 Lucas 走下一步。",alt:"清晨的科帕卡巴納海濱，Sofia 拿著麥克風與 Ethan、Lucas 聊天。",intro:"退役以後，Lucas 第一次回到場邊。Sofia 替他留了一支麥克風。"},
];

export const cityHash = city => "#city-" + (city.slug ?? city.en.toLowerCase());

export function cityImage(city) {
  return `images/${city.art}-480.webp 480w, images/${city.art}.webp 960w`;
}

// City walks preserve the original lesson numbers. By default the learner opens the conversation.
function localLesson(id, area, place, title, setting, lines, tip, cue, example) {
  return { ...lesson(id, title, setting, lines, tip, cue, example), area, place, speakFirst:true };
}
lessons.push(
  localLesson("tate", "travel", "Tate Modern", "在倫敦，問最近有什麼展", "在泰晤士河邊，你和一位常去泰特現代藝術館的倫敦人聊了起來。你只有一個小時，想聽聽他的私房建議。", [
    ["Have you seen anything good at Tate Modern lately?", "你最近在泰特現代藝術館有看到什麼好看的嗎？"],
    ["I spent ages in the Turbine Hall last time. I love the scale of it.", "我上次在渦輪大廳待了好久。我特別喜歡那裡的空間感。"],
    ["I’ve only got an hour. What would you make time for?", "我只有一個小時。換成你，會特地留時間看什麼？"],
    ["I’d start in the hall, then pick just one gallery upstairs.", "我會先逛大廳，再上樓挑一個展間慢慢看。"],
  ], "What’s on? 是問現在有什麼活動或展覽。Have you seen anything good lately? 則是邀請對方聊自己的觀展經驗。對方說 spent ages，意思是待了很久。", "你喜歡攝影，想問對方最近有沒有看過值得推薦的攝影展。", "Have you seen any good photography exhibitions in London lately?"),
  localLesson("borough", "cafe", "Borough Market", "在波羅市場請攤主挑起司", "在 Borough Market，你想買一小塊英國起司，和朋友到河邊野餐。", [
    ["I’m after a British cheese for a picnic. What would you go for?", "我想找款適合野餐的英國起司。你自己會挑哪一款？"],
    ["I’d go for this Cheddar. Do you like a strong flavour?", "我會挑這款切達。你喜歡味道濃一點的嗎？"],
    ["Something a bit milder, actually. Could I try a little of that one?", "其實我喜歡溫和一點的。可以試一小口那款嗎？"],
    ["Of course. Try it with a slice of apple.", "當然。搭一片蘋果吃吃看。"],
  ], "在英國逛市集，I’m after… 就是「我想找……」。說出用途，再問 What would you go for?，對方比較容易按你的需求推薦。", "改成找一款搭麵包的溫和起司，請攤主推薦。", "I’m after a mild cheese to go with some bread. What would you recommend?"),
  localLesson("thames", "friends", "Tower Bridge", "沿泰晤士河散步，聊私房風景", "朋友住在倫敦。傍晚走到塔橋附近，你想知道他下班後最愛去哪裡放鬆。", [
    ["Do you ever get tired of this view?", "這個景色你會看膩嗎？"],
    ["Never. Tower Bridge looks different every time the light changes.", "不會。光線一變，塔橋看起來就不一樣了。"],
    ["Where do you go when you want a bit of peace and quiet?", "你想找個清靜的地方時，通常會去哪裡？"],
    ["There’s a bench further along the river. Shall I show you?", "沿河再走一段有張長椅。要不要帶你去看看？"],
  ], "用眼前的風景開場，再問對方平常的習慣。a bit of peace and quiet 是一點清靜，英式口語裡也常聽到 Shall I…? 來主動提議。", "你想沿河拍夕陽，問朋友平常都在哪裡拍照。", "Where do you usually go to take photos of the sunset along the Thames?"),

  localLesson("taipei101", "travel", "Taipei 101", "從台北車站去台北 101", "你在台北車站的捷運月台，想去台北 101 逛街。先問方向，再確認哪個出口方便。", [
    ["Excuse me, how do I get to Taipei 101 from here?", "不好意思，從這裡要怎麼去台北 101？"],
    ["Take the Red Line towards Xiangshan. Get off at Taipei 101 World Trade Center.", "搭紅線往象山方向，在台北 101／世貿站下車。"],
    ["Thanks! Which exit should I take for the mall?", "謝謝！去購物中心應該走哪個出口？"],
    ["Take Exit Four. It takes you straight to the mall.", "走四號出口，可以直接到購物中心。"],
  ], "台北捷運的路線顏色和行車方向要一起聽。take the Red Line 是搭紅線，get off at 後接下車站名，take Exit Four 才是走四號出口。", "你聽到要往象山方向，想確認這班車是不是往那裡開。", "Just to check, is this train going towards Xiangshan?"),
  localLesson("raohe", "cafe", "Raohe Night Market", "饒河夜市，排隊買的是什麼？", "走進饒河街夜市，你聞到烤餅香。前面的人似乎很熟這一攤，你想問問餡料和辣度。", [
    ["What’s everyone lining up for?", "大家在排什麼呀？"],
    ["Pepper buns. They bake them against the inside wall of a hot oven.", "胡椒餅。餅是貼在熱爐內壁烤的。"],
    ["What’s in them? Are they very spicy?", "裡面包什麼？會很辣嗎？"],
    ["These have pork and spring onions. You can really taste the black pepper.", "這家的內餡是豬肉和青蔥，黑胡椒味很明顯。"],
  ], "先問 What’s everyone lining up for? 就能從排隊聊起。spicy 可能指辣椒的辣，peppery 則能更精確地形容胡椒的辛香。各攤餡料不同，直接問攤主最清楚。", "換成你帶朋友逛夜市。用英文介紹胡椒餅的酥脆外皮和多汁內餡。", "It’s a pepper bun. It’s crispy on the outside and juicy on the inside."),
  localLesson("dihua", "friends", "Dihua Street", "迪化街，聊過年採買的回憶", "和台北朋友走過迪化街的紅磚拱廊，看到店家擺出一袋袋乾貨。你想知道這條街對他有什麼意義。", [
    ["Did you come here much when you were little?", "你小時候常來這裡嗎？"],
    ["Every year before Lunar New Year. My grandma used to bring me here.", "每年過年前都來。我阿嬤以前都會帶我來。"],
    ["What did you two usually buy?", "你們兩個通常會買些什麼？"],
    ["Dried mushrooms for her soup, and she’d always let me pick a sweet.", "買乾香菇讓她煮湯，然後她總會讓我挑一顆糖。"],
  ], "迪化街的年貨和乾貨是很好的聊天線索。used to 後接原形動詞，能帶出以前的習慣。再用 you two 接住對方剛提到的家人。", "朋友提到以前會和爸爸來買茶，問他們以前都買哪種茶。", "What kind of tea did you and your dad use to buy here?"),

  localLesson("xintiandi", "travel", "Xintiandi", "新天地，石庫門的故事", "你在新天地的露天座位喝咖啡，注意到巷子裡一道道石頭門框。同行的上海朋友也停下來看。", [
    ["What do you call these houses with the stone doorframes?", "這些有石頭門框的房子叫什麼？"],
    ["They’re called shikumen. These lanes used to be full of families.", "叫石庫門。這些弄堂以前住了很多人家。"],
    ["If I wanted to see a quieter side of Xintiandi, where would you take me?", "如果想看看新天地比較安靜的一面，你會帶我去哪裡？"],
    ["I’d start with the little lane behind this café. Look up at the brickwork.", "我會從這間咖啡館後面的小巷開始。抬頭看看那些磚砌的細節。"],
  ], "新天地把石庫門建築和現代商店放在同一片街區。先用 What do you call…? 問在地名稱，再加 quieter 或 livelier，說出自己喜歡的氣氛。", "你想拍老建築，請朋友推薦一條適合拍照的弄堂。", "Which lane would you recommend for photos of the old buildings?"),
  localLesson("shengjian", "cafe", "Shengjian", "生煎怎麼吃才不狼狽？", "一盤生煎剛端上桌，朋友提醒你別急著一口咬下。", [
    ["Are these the same as soup dumplings?", "這跟小籠包一樣嗎？"],
    ["Not quite. These are shengjian. They’re pan-fried, so the bottoms get crispy.", "不太一樣。這是生煎，用鍋煎的，所以底部會變脆。"],
    ["How do you eat one without getting soup everywhere?", "怎麼吃才不會讓湯汁噴得到處都是？"],
    ["I let it cool a little, then take a tiny bite on the side.", "我會先放涼一點，再從側面咬一小口。"],
  ], "用 pan-fried 描述煎法，crispy 描述口感。How do you… without 加動名詞，可以輕鬆請教對方的小訣竅。", "換你向第一次吃生煎的朋友解釋，底部是脆的，裡面有熱湯。", "The bottom is crispy, and there’s hot broth inside. Let it cool a bit first."),
  localLesson("creek", "friends", "Suzhou Creek", "逛過外灘，接著去哪裡？", "傍晚和上海同事喝完咖啡，你想找一段能慢慢走、邊走邊聊的路。", [
    ["I’ve already been to the Bund. Where else would you go for an evening walk?", "我已經去過外灘了。想傍晚散步，你還會去哪裡？"],
    ["I like walking along Suzhou Creek, especially around sunset.", "我喜歡沿著蘇州河走，尤其是日落前後。"],
    ["What do you like most about it?", "你最喜歡那裡的哪一點？"],
    ["The old bridges and the lights on the water. I always slow down there.", "老橋和水面上的燈影。我每次到那裡都會不自覺放慢腳步。"],
  ], "英文裡上海的蘇州河常叫 Suzhou Creek。先交代去過哪裡，再問 Where else…?，最後用 What do you like most about it? 從景點聊到個人感受。", "你只有半小時，問同事最推薦沿蘇州河走哪一段。", "If I only have half an hour, which part of Suzhou Creek would you recommend?"),
  localLesson("singapore", "work", "Marina Bay", "濱海灣，散步還是直接回飯店？", "會議結束了，離晚餐還有半小時。你想邀新加坡同事沿著濱海灣走一小段，也給對方先回飯店休息的選擇。", [
    ["We’ve got half an hour before dinner. Fancy a walk along the waterfront?", "晚餐前還有半小時。想沿著水邊走走嗎？"],
    ["Sure. We could head towards the Helix Bridge.", "好啊，我們可以往螺旋橋那邊走。"],
    ["Sounds good. Is there a spot you like for sunset photos?", "好啊。你有沒有喜歡拍夕陽的地方？"],
    ["I like the view from the bridge. You get the whole skyline in the shot.", "我喜歡橋上的景色。整片天際線都能拍進去。"],
  ], "從濱海灣的散步路線聊到對方喜歡的風景。Fancy a walk? 適合熟悉的同事。第一次見面的客戶可以改用 Would you like to…?，再讓對方選擇。", "你第一次接待這位客戶。問他想沿著濱海灣走走，還是直接回飯店。", "Would you like to take a walk around Marina Bay, or would you prefer to head straight back to the hotel?"),
  localLesson("chope", "friends", "Hawker Centre", "小販中心，這包面紙是誰的？", "午餐時間，你和朋友端著餐盤找位子。桌邊沒有人，桌上卻放著一包面紙。你先問問隔壁桌的人。", [
    ["Excuse me, is anyone sitting here?", "不好意思，這裡有人坐嗎？"],
    ["See that packet of tissues? I think someone’s saving this table.", "有看到那包面紙嗎？我想這桌有人留位了。"],
    ["Oh, is that what people mean when they say “chope a table”?", "喔，這就是大家說的「chope a table」嗎？"],
    ["That’s right. You can join us if you like. We’ve got two seats here.", "對呀。你們願意的話可以跟我們併桌，這裡有兩個位子。"],
  ], "在新加坡，chope 是口語的「佔位」。看到面紙包，可能有人先留了位置。拿不準時，用 Is this seat taken? 問一句，比直接挪開東西更有禮貌。", "你和朋友找到兩張空椅子。先確認位子有沒有人，再問能不能併桌。", "Are these two seats taken? Would you mind if we joined you?"),
  localLesson("kopi", "cafe", "Kopitiam", "咖椰吐司配什麼咖啡？", "在新加坡的傳統咖啡店，你點好咖椰吐司，想喝一杯不加奶、也不另外加糖的黑咖啡。", [
    ["How do I order black coffee without sugar here?", "在這裡，無糖黑咖啡怎麼點？"],
    ["Ask for kopi O kosong.", "點 kopi O kosong 就可以了。"],
    ["So if I just say kopi O, does it come with sugar?", "所以如果我只說 kopi O，會加糖嗎？"],
    ["Yes, usually. Just add “kosong” if you don’t want any sugar.", "對，通常會。不想加糖就再說一聲 kosong。"],
  ], "kopi O 通常是加糖的黑咖啡，kopi O kosong 則不另外加糖。聽到陌生的點餐用語，可以用 Does it come with…? 確認店家通常會加什麼。", "改點外帶。先用在地說法點一杯咖啡，再用英文確認不加奶、不加糖。", "One kopi O kosong to go, please. That’s black coffee with no added sugar, right?"),
  localLesson("joochiat", "travel", "Joo Chiat", "如切街區，看懂彩色店屋", "你和朋友走在加東、如切一帶。粉彩外牆和花磚很吸睛，你想多了解店屋，也想拍張照片。", [
    ["What do you call these colourful buildings?", "這些色彩繽紛的建築叫什麼？"],
    ["They’re shophouses. Look at the floral tiles below the windows.", "這些是店屋。你看窗戶下方那些花磚。"],
    ["Do people still live here, or are they all shops now?", "這裡現在還有人住嗎？還是都改成店面了？"],
    ["Some are still homes. Let’s take a photo from across the street.", "有些還是住家。我們到街對面拍張照吧。"],
  ], "shophouse 是「店屋」。加東、如切一帶可以看到土生華人風格的裝飾，也有居民在這裡生活。拍照時留在公共空間，別擋住出入口。", "你想拍整排店屋，又不想擋到門口，邀朋友到對街拍。", "Shall we take a photo of the whole row from across the street? I don’t want to block the doorway."),
  localLesson("seoul", "friends", "Ikseon-dong", "益善洞，躲雨喝杯茶", "和朋友走進益善洞的韓屋巷弄，雨忽然下大了。你們共撐一把傘，旁邊正好有間亮著暖燈的茶館。", [
    ["Want to duck in here for some tea until the rain lets up?", "要不要進去喝杯茶，等雨小一點？"],
    ["Good idea. I love the sound of rain on a tiled roof.", "好啊。我很喜歡聽雨滴打在瓦屋頂上的聲音。"],
    ["Is that why you like coming to this neighborhood?", "所以你才喜歡來這一帶嗎？"],
    ["Partly. My grandparents lived in a house like this. It reminds me of them.", "有一部分是。我祖父母以前住的房子就像這樣，讓我想起他們。"],
  ], "益善洞的韓屋小巷裡有不少咖啡館。duck in 是先進去避一避，the rain lets up 指雨勢變小。朋友提到雨聲時，用 Is that why…? 順著他的話聊下去。", "換成一位剛認識的同事。客氣地邀他進咖啡館，等雨小一點再走。", "Would you like to grab a coffee here until the rain lets up?"),
  localLesson("gwangjang", "cafe", "Gwangjang Market", "廣藏市場，分一張綠豆煎餅", "市場裡的煎餅正滋滋作響。你還想留點胃口吃別的小吃，打算和朋友分著吃。", [
    ["What’s that sizzling on the griddle?", "鐵板上煎得滋滋作響的是什麼？"],
    ["It’s a mung bean pancake. My favorite part is the crispy edge.", "是綠豆煎餅。我最喜歡邊緣酥脆的地方。"],
    ["That looks pretty big. Want to split one?", "看起來滿大一張的，要不要分一張？"],
    ["Sure. That way we’ll still have room for something else.", "好啊，這樣我們還吃得下別的東西。"],
  ], "廣藏市場的綠豆煎餅叫 bindaetteok。用英文形容做法和口感，比只說菜名更容易接話。split one 是兩人分一份，split the bill 則是分攤帳單。", "換你向攤主點一張綠豆煎餅，請他幫忙切成兩半。", "Could we get one mung bean pancake, cut in half, please?"),
  localLesson("seongsu", "work", "Seongsu", "聖水洞，跟製鞋師傅聊手藝", "你在聖水洞的手工鞋工坊看見師傅正在縫鞋。你對工序很好奇，也想禮貌地詢問能不能拍照。", [
    ["Which part of making a pair of shoes takes the longest?", "做一雙鞋，哪個步驟最花時間？"],
    ["For me, it’s getting the fit right. No two feet are exactly alike.", "對我來說，是調整到合腳。沒有兩隻腳完全一樣。"],
    ["Would you mind if I took a photo of the stitching?", "我可以拍一下這些縫線嗎？"],
    ["Go right ahead. Just keep the customer’s name out of the picture, please.", "請拍吧，只要別把客戶的名字拍進去就好。"],
  ], "聖水洞有手工鞋街。想了解師傅的專業，可以先問哪個步驟最費工。Would you mind if I took…? 裡的 took 讓請求更委婉。Go right ahead 表示對方同意了。", "你想拍桌上的皮革樣本給設計團隊看。先說明用途，再徵求同意。", "I’d like to show my design team the different finishes. Would you mind if I took a photo of these leather samples?"),
  localLesson("hangang", "travel", "Yeouido", "汝矣島，漢江邊的傍晚", "和首爾朋友約在汝矣島漢江公園看夕陽。河岸很長，你想先約好碰面地點，再分工準備野餐。", [
    ["Where do you usually go for a picnic by the Han River?", "你平常喜歡在漢江哪一段野餐？"],
    ["There’s a grassy spot near the bridge. You can see the sunset from there.", "橋邊有塊草地，從那裡看得到夕陽。"],
    ["Could you send me a pin? I’ll pick up some fried chicken on the way.", "可以傳個定位給我嗎？我會順路買炸雞。"],
    ["Sure. I’ll bring a picnic mat and some cold drinks.", "好，我帶野餐墊和冷飲。"],
  ], "在漢江邊野餐，光說「橋邊」可能還是找不到人。send me a pin 是傳地圖定位，pick up 是順路去買或取東西。", "你已經到河邊，卻沒看到朋友。請他傳目前的位置，告訴他你在橋下等。", "I’m by the river, but I can’t see you. Could you send me your location? I’ll wait under the bridge."),
  localLesson("sf", "travel", "Powell–Hyde", "搭纜車去漁人碼頭", "你在鮑威爾街和市場街交叉口攤開地圖。想搭纜車去漁人碼頭，還想在海德街靠海的那一頭下車。", [
    ["Excuse me, which cable car should I take to Fisherman’s Wharf?", "不好意思，去漁人碼頭應該搭哪一條纜車線？"],
    ["That depends. Which part of the wharf are you heading to?", "要看你想去碼頭的哪一帶。"],
    ["Right here on the map, where Hyde Street meets Beach Street.", "地圖上這裡，海德街和海灘街的交叉口。"],
    ["Then take the Powell-Hyde line and ride it all the way to the end.", "那就搭鮑威爾海德線，一路坐到終點。"],
  ], "在舊金山，沿著街道爬坡的纜車叫 cable car。只說漁人碼頭，對方還得猜你要去哪一頭。用 where A meets B 說出兩條街的交叉口，能把目的地講得更準。", "換你向路人確認，這班車會不會到海德街和海灘街的交叉口。", "Does this cable car go to the corner of Hyde and Beach?"),
  localLesson("crissy", "friends", "Crissy Field", "金門大橋藏進霧裡了", "你和住在舊金山的朋友走到克里西菲爾德海濱步道。橋塔只露出一小截，你想等等看，又怕耽誤朋友的時間。", [
    ["Do you think the fog will lift if we wait a little?", "你覺得我們等一下，霧會散嗎？"],
    ["Hard to say. Yesterday I could see the whole bridge from this very spot.", "很難說。昨天我站在同一個地方，整座橋都看得見。"],
    ["Would you mind sticking around for ten more minutes?", "你介意再留十分鐘嗎？"],
    ["Not at all. I actually like the way the towers peek through the fog.", "不介意。其實我很喜歡橋塔從霧裡若隱若現的樣子。"],
  ], "舊金山灣邊的霧剛好能當開場白。the fog lifts 是「霧散了」，stick around 是口語的「再待一會兒」。聽到 Not at all，在這裡是說完全不介意。", "朋友覺得冷了。提議先走一走，等霧散了再回來。", "How about we keep walking and come back if the fog lifts?"),
  localLesson("ferrybread", "cafe", "Ferry Plaza", "渡輪大廈市集，挑一條酸種麵包", "在渡輪大廈旁的農夫市集，你想挑一條麵包，晚上帶去朋友家配湯。攤位上有好幾種酸種麵包。", [
    ["Which of these would go well with clam chowder?", "這幾種裡，哪一種適合搭蛤蜊濃湯？"],
    ["I’d go with the round sourdough. It’s got a nice tang to it.", "我會選圓形酸種麵包。它帶點很舒服的酸味。"],
    ["Is the crust thick enough to make a bread bowl?", "外皮夠厚，可以做成麵包碗嗎？"],
    ["It is. Just leave enough bread at the bottom so the soup doesn’t leak out.", "可以。記得底部留厚一點，湯才不會漏出來。"],
  ], "在舊金山聊酸種麵包，可以用 tang 形容那股鮮明的微酸味。go well with 是「搭配起來很合」，I’d go with… 則是「我會選……」。", "朋友不太喜歡酸味。請攤主推薦一款味道溫和、適合配湯的麵包。", "Could you recommend a milder loaf that would go well with soup?"),
  { ...localLesson("soma", "work", "SoMa", "三人聊產品，接住採購的追問", "舊金山 SoMa 的咖啡館裡，你拿出平板，向飯店設計師 Maya 和採購主管 Jo 介紹一款選窗簾的工具。", [
    ["Can I run something by you both?", "可以跟你們倆聊個想法嗎？", "M"],
    ["Sure. Who’s it for?", "當然。這是給誰用的？", "W"],
    ["It lets hotel designers see how different curtains would look in the same room.", "飯店設計師可以看到同一間房換上不同窗簾的效果。", "M"],
    ["Oh, so we can skip ordering samples?", "喔，那我們就不用訂布樣了？", "W2"],
    ["Hang on. I’d still want to feel the fabric.", "等一下，我還是想摸摸布料的手感。", "W"],
    ["Me too. It just helps you narrow down your choices before you order.", "我也是。它只是幫你在訂布樣前先縮小選擇範圍。", "M"],
    ["So, three samples instead of twenty? I can work with that.", "所以，原本要訂二十款，現在挑三款就好？這樣我可以接受。", "W2"],
  ], "Jo 以為可以省掉布樣，Maya 卻在意手感。先用 Me too 接住 Maya 的顧慮，再用 narrow down your choices 說明工具能幫到哪一步。最後的數字是 Jo 舉的例子。", "Jo 問，用 Well Said 練過談價，就不用和同事演練了嗎？先說你還是會找同事練，再解釋這個工具能先幫上什麼忙。", "I’d still practice with a colleague. Well Said just helps me try out a few ways to talk about price first."),
    cast: {M:"你", W:"Maya · 設計師", W2:"Jo · 採購主管"},
  },
  localLesson("dubai", "travel", "Dubai Creek", "搭木船過杜拜河", "你在德拉老市集碼頭，想搭傳統木船 abra 去對岸逛布料市集。眼前停了好幾艘船。", [
    ["Excuse me, does this boat go to Bur Dubai?", "不好意思，這艘船到布爾杜拜嗎？"],
    ["Yes, this is the one. Are you heading to the textile market?", "對，就是這艘。你要去布料市集嗎？"],
    ["I am. Is it far from where we get off?", "對。從下船的地方走過去遠嗎？"],
    ["It’s a short walk. I’m going that way, too. We can walk over together.", "走一下就到了。我也往那邊去，可以一起走。"],
  ], "杜拜河上的傳統木船叫 abra。就算不知道船名，指著船說 this boat 也行。問路時用 where we get off，就能說清楚你想從哪裡開始走。", "逛完市集，你想搭船回德拉。問船夫這艘船會不會停在香料市集附近。", "Does this boat stop near the spice market on the other side?"),
  localLesson("souk", "cafe", "Textile Souk", "挑一塊布，談每公尺的價格", "在布爾杜拜的布料市集，你看中一卷藍綠色的布，想買六公尺做抱枕套。", [
    ["Is this pure cotton or a blend?", "這是純棉，還是混紡？"],
    ["It’s a cotton blend. It’s forty dirhams a meter.", "是棉混紡。每公尺四十迪拉姆。"],
    ["If I take six meters, could you do thirty-five a meter?", "如果我買六公尺，每公尺可以算三十五嗎？"],
    ["I can do thirty-eight. Would you like to see it in daylight before I cut it?", "我可以算三十八。剪之前，你要不要先在自然光下看看？"],
  ], "在攤位上，Could you do…? 是詢問對方能否接受這個價格。加上 a meter，把單價說清楚。攤主回的是三十八，還要等你點頭才算談好。", "攤主拿來另一塊布。問他買四公尺能不能算一百四十迪拉姆，說清楚你指的是總價。", "Could you do a hundred and forty dirhams for all four meters?"),
  localLesson("downtown", "friends", "Downtown Dubai", "噴泉旁碰面，能晚一點嗎？", "你和客戶約好六點在哈里發塔下的杜拜噴泉旁碰面。你還在路上，得改時間，也想確認在哪一邊等。", [
    ["I’m running a little late. Could we meet at six fifteen instead?", "我會晚一點到。可以改成六點十五分見嗎？"],
    ["Sure. I’m already by the fountain, but it’s getting crowded.", "可以。我已經在噴泉旁了，不過人愈來愈多。"],
    ["Are you on the mall side or across the bridge?", "你在購物中心這一側，還是在橋的另一頭？"],
    ["On the mall side, right by the bridge. I’ll send you a pin.", "在購物中心這一側，就在橋邊。我傳定位給你。"],
  ], "I’m running late 表示你預計會遲到。接著提出新的時間，讓對方決定是否方便。約在噴泉旁還是可能找不到人，用 on the mall side 指出是哪一側。", "換成客戶說會晚到。告訴他不用急，你會到購物中心裡面等，再傳定位給他。", "No rush. I’ll wait inside the mall and send you a pin."),
  { ...localLesson("mockroom", "work", "Hotel Project", "先做一間，還是八十間？", "杜拜一間飯店要翻新八十間客房。你負責供應窗簾。採購想壓低預算，設計師拿著布樣，兩人對「下一步」的想法相同嗎？", [
    ["If you can come down five percent, I think we can move forward.", "如果你們能降百分之五，我想我們就能往下談。", "M2"],
    ["Just to be clear, I’ve only approved the color so far.", "先說清楚，目前我只確認了顏色。", "W"],
    ["When you say move forward, do you mean the sample room or all eighty rooms?", "你說往下談，是指先做一間樣品房，還是全部八十間？", "M"],
    ["Just the sample room for now. Can you have the curtains up by Friday?", "目前先做樣品房。窗簾最晚星期五能裝好嗎？", "M2"],
    ["I need to see how much light gets through before I sign off.", "我得先看看會透進多少光，才能核准。", "W"],
    ["I’ll send a separate quote for that room today. Let me check with our installer about Friday.", "今天我會把那一間的報價單獨寄給你。週五能不能裝好，我先問一下安裝師傅。", "M"],
    ["And the five percent?", "那降百分之五呢？", "M2"],
    ["I can ask about a volume discount, but I can’t promise five percent.", "我可以問問大量訂購的折扣，但還不能答應降百分之五。", "M"],
    ["Fair enough. Let’s see the quote for one room first.", "好，那就先看看一間的報價。", "M2"],
  ], "move forward 沒說要做多少。用 When you say…, do you mean…? 問清楚範圍。採購只要先看一間的報價，設計師還要看遮光效果才會 sign off（正式核准）。你答應的是今天寄報價，折扣和安裝日都還要確認。", "採購改口問，能不能把八十間的價格鎖到月底？先問他要的是預估價還是正式報價，再說明你要先確認布料成本。", "Do you need an estimate or a firm quote? I’ll need to check fabric costs before I can hold that price through the end of the month."),
    speakFirst:false, cast: {M:"你", M2:"Omar · 採購", W:"Leila · 設計師"},
  },
  localLesson("tokyo", "travel", "Shinjuku", "都到新宿了，怎麼沒看到你？", "你和朋友約在新宿站。你站在西口打電話，才發現她說的出口和你想的不一樣。", [
    ["I’m at the west exit. Can you see me?", "我在西口。你看得到我嗎？"],
    ["Oh, I meant the east exit. Sorry, I should’ve been clearer.", "啊，我說的是東口。抱歉，我應該講清楚一點。"],
    ["No worries. I’ll come over to your side. What are you wearing?", "沒關係，我過去找你。你穿什麼？"],
    ["A tan trench coat. I’ll wave when I see you.", "一件淺棕色風衣。看到你我會揮手。"],
  ], "I meant… 可以修正剛才沒講清楚的地方。約在大車站，說完出口，再問 What are you wearing?，就多一個認人的線索。", "換成你說錯了。告訴朋友你指的是南口，請她留在原地，你過去找她。", "Sorry, I meant the south exit. Stay where you are. I’ll come find you."),
  { ...localLesson("tsukiji", "cafe", "Tsukiji", "在築地問今天吃什麼魚", "春天的築地場外市場，師傅正在做握壽司。你想試試當季的魚，偏好清淡的口味。", [
    ["What’s in season right now?", "現在什麼魚正當季？", "M"],
    ["I’d go with the sea bream. It’s got a delicate flavor.", "我會選鯛魚，味道很細緻。", "M2"],
    ["That sounds good. Could I start with two pieces?", "聽起來不錯。我可以先來兩貫嗎？", "M"],
    ["Of course. Try the first one with just a pinch of salt.", "當然。第一貫試試只加一點點鹽。", "M2"],
  ], "in season 用來問當季食材。點握壽司說 two pieces 就是兩貫。start with 留了吃完再加點的空間。", "朋友想試試口感更緊實的魚。請師傅推薦一種，再點一貫分給朋友。", "Could you recommend something a little firmer? I’d like one piece for my friend."),
    cast: {M:"你", M2:"壽司師傅"},
  },
  localLesson("daikanyama", "friends", "Daikanyama", "聊聊咖啡館裡的光", "在代官山喝咖啡，設計師朋友注意到你一直望著窗邊。你想知道這麼亮的房間，為什麼一點都不刺眼。", [
    ["What makes this place feel so calm?", "這裡為什麼讓人這麼放鬆？"],
    ["See those sheer curtains? They soften the light without blocking the view.", "看到那層薄紗簾嗎？它讓光線變柔和，又看得見外面。"],
    ["I love the way the shadows move across the wall. Would this work in a small apartment?", "我喜歡樹影在牆上移動的樣子。小公寓也適合這樣做嗎？"],
    ["Definitely. I’d keep the curtains light and let the wood add some warmth.", "當然。窗簾我會選淺色，再用木頭添點暖意。"],
  ], "把 I like it 換成 I love the way…，說出你注意到的細節。Would this work in…? 可以接著聊這個做法能不能用在別處。", "朋友想把咖啡館的做法用在臥室。先說你喜歡早上的光，再問晚上怎麼保有隱私。", "I love the morning light, but how would you keep the room private at night?"),
  discussion("ginza", "Ginza", "客戶說要再想想，怎麼接？", "銀座的飯店改裝案。設計師喜歡這套窗簾，採購卻把報價單放回桌上。聽完兩人怎麼說，再選一句回應。",
    {W:"Yui · 設計師", M2:"Ken · 採購"}, [
      ["We love the collection. We just need a little more time to discuss it internally.", "我們很喜歡這個系列，只是還需要一點時間內部討論。", "W"],
      ["The price might be a little challenging for us.", "這個價格對我們來說可能有點吃力。", "M2"],
    ], [
      reply("ginza-budget", "先問預算", [
        ["What price range would work for you?", "什麼樣的價格範圍比較合適？", "M"],
        ["We need to stay under a hundred dollars per window, including installation.", "每扇窗含安裝得低於一百美元。", "M2"],
        ["Could we see two options in that range, both in the same soft green?", "可以給我們看兩款符合預算、同樣是柔和綠色的選擇嗎？", "W"],
      ], "你問出了含安裝的上限。先確認窗戶尺寸，才知道哪兩款有機會符合預算。", "請對方提供尺寸，說明你會先查安裝費。", "Could you send me the window measurements? I’ll check the installation cost first."),
      reply("ginza-keep", "先問哪些不能改", [
        ["If we change the fabric, what would you want to keep?", "如果換布料，哪些特點是你們希望保留的？", "M"],
        ["The texture. We could change the color, but the fabric has to feel like linen.", "手感。顏色可以改，但摸起來得像亞麻。", "W"],
        ["Before we talk numbers again, could you send a swatch to our designer?", "再談價格之前，可以先寄一塊布樣給設計師嗎？", "M2"],
      ], "你問出了手感比顏色重要。對方想先摸到布樣，還沒決定採用哪一款。", "確認收件地址，再約好看完布樣後談價格。", "Where should I send the swatch? Let’s talk pricing after you’ve felt the fabric."),
    ], "might be a little challenging 是在提出顧慮。別急著猜對方要多少折扣，先問清楚他們希望調整什麼。", "另一位買家覺得原方案有點難。請他說明是總價，還是付款時間讓他為難。", "Is it the total price or the timing of the payments that’s giving you trouble?"),
  localLesson("hk", "travel", "Victoria Harbour", "這班天星小輪到中環嗎？", "尖沙咀碼頭，朋友提議搭船過海。你看到往灣仔和中環的指示，想先確認要往哪裡走。", [
    ["Is this the line for the ferry to Central?", "這是排隊搭船去中環的隊伍嗎？"],
    ["This one’s for Wan Chai. We want the other line.", "這隊是去灣仔的。我們要排另一隊。"],
    ["Good catch. Can we sit by the window? I brought my camera.", "還好你發現了。我們可以坐窗邊嗎？我帶了相機。"],
    ["Sure. You’ll get a great shot of the skyline as we pull away.", "好啊。船離岸的時候，你會拍到很漂亮的天際線。"],
  ], "在碼頭排隊，Is this the line for…? 可以確認目的地。朋友幫你發現排錯隊，說句 Good catch 就很自然。回程說的 TST 是尖沙咀（Tsim Sha Tsui）的簡稱。", "回程想去尖沙咀。向工作人員確認這艘船的目的地，再問上層還有沒有座位。", "Does this ferry go to TST? Are there any seats left upstairs?"),
  localLesson("dimsum", "cafe", "Yum Cha", "一籠蝦餃夠分嗎？", "四個人到茶樓飲茶，點心車正好經過。你想每人都能吃到一顆蝦餃，也想留點胃口給燒賣。", [
    ["How many shrimp dumplings come in a basket?", "一籠蝦餃有幾顆？"],
    ["Four. That’s one each if we share.", "四顆。一起分的話，剛好一人一顆。"],
    ["Shall we get one basket of those and some pork dumplings, too?", "那我們點一籠蝦餃，再來點燒賣好嗎？"],
    ["Sounds good. Let’s save some room for egg tarts.", "好啊。留點肚子吃蛋撻吧。"],
  ], "想知道一份有幾個，用 How many… come in…?。在茶樓大家分著吃，one each 就是一人一個。", "桌上有三個蛋撻，你們有六個人。請服務員幫忙把每個切成兩半。", "There are six of us. Could you cut each egg tart in half?"),
  localLesson("dingding", "friends", "Hong Kong Island", "叮叮車上，誰要坐前排？", "朋友帶你搭香港島的雙層電車。你們不趕時間，想從上層看沿途的街景。", [
    ["Why do you call it the ding ding?", "為什麼你們叫它叮叮車？"],
    ["Listen to the bell. There it is!", "聽那個鈴聲。你聽，就是這個！"],
    ["Can we head upstairs? I’d love to sit right at the front.", "我們上樓好嗎？我很想坐最前面。"],
    ["Go ahead. I’ll sit behind you. Tell me if you spot that old bakery.", "你坐前面吧。我坐你後面。看到那間老餅店就叫我。"],
  ], "right at the front 指最前面。spot 當動詞有「從一堆東西中看見」的意思，用來找街邊小店很貼切。", "前排只剩一個位子。請朋友先坐，你想在下一站跟他換位子。", "You take the front seat. Can we switch at the next stop?"),
  discussion("kowloon", "Kowloon", "週五開店，怎麼趕上急單？", "九龍的展示間裡，客戶想在週五開店前收到兩百個抱枕套。你得先問清楚需求，才能安排出貨。",
    {W:"May · 採購", M2:"Ben · 物流"}, [
      ["Our new store opens on Friday. Can we get all two hundred cushion covers by then?", "新店週五開幕。兩百個抱枕套能在那之前送到嗎？", "W"],
      ["Our regular truck won’t get there until Monday.", "照平常的貨車班次，要到週一才會送到。", "M2"],
    ], [
      reply("kowloon-split", "先問開幕需要幾個", [
        ["How many do you actually need for opening day?", "開幕當天實際需要幾個？", "M"],
        ["Forty would cover the display. The rest can wait until Monday.", "四十個就能擺滿展示區。剩下的可以等到週一。", "W"],
        ["I can check whether a courier could take those forty on Thursday.", "我可以查一下快遞週四能不能送那四十個。", "M2"],
      ], "先問數量，才發現只有四十個要趕。週四的快遞仍待確認。", "請物流查運費和到貨時間，再回覆買家。", "Could you check the courier fee and arrival time before I get back to May?"),
      reply("kowloon-pickup", "改問能否自取", [
        ["Could your team pick up the order from our warehouse?", "你們團隊能到我們倉庫自取嗎？", "M"],
        ["Our driver could stop by on Thursday. Would it all fit in a van?", "我們的司機週四可以過去。一台廂型車裝得下嗎？", "W"],
        ["That depends on the carton size. I’ll measure one now.", "要看紙箱尺寸。我現在量一箱。", "M2"],
      ], "客戶有車，但載不載得下還要看尺寸和箱數。先把資料交給司機判斷。", "告訴買家你會傳箱數和尺寸，請司機確認。", "I’ll send the carton count and dimensions. Could your driver check if everything will fit?"),
    ], "by Friday 問的是到貨期限。先分清楚客戶真正需要的數量和送貨方式，才知道哪件事需要趕。", "客戶說週三要用。問清楚是希望週三寄出，還是週三就要收到。", "Do you need us to ship it on Wednesday, or do you need it delivered by Wednesday?"),
  localLesson("frankfurt", "travel", "Main River", "哪一岸拍得到天際線？", "秋天的美茵河畔，你站在鐵橋南端，想把河面和高樓一起拍進去。旁邊一位牽著單車的女士停了下來。", [
    ["Would I get a better view of the skyline across the river?", "到對岸看天際線，視野會更好嗎？"],
    ["Actually, I’d stay on this side. You can get the bridge in the picture, too.", "換成我會留在這一岸。還能把橋一起拍進去。"],
    ["Where would you stand to get the whole bridge in?", "你會站在哪裡把整座橋拍進去？"],
    ["A little farther down the path, just past those trees.", "順著步道再走一小段，過了那幾棵樹就到了。"],
  ], "get something in the picture 可以說把什麼拍進畫面。知道在聊拍照後，直接問 How do I get the whole bridge in? 就夠了。", "朋友想把你和高樓一起拍進去。請他往後退一點，看看這樣能不能拍到塔頂。", "Could you take a step back and see if you can get the top of the tower in?"),
  localLesson("greensauce", "cafe", "Kleinmarkthalle", "馬鈴薯旁的綠醬是什麼？", "你在法蘭克福的室內市場看到一盤水煮蛋和馬鈴薯，旁邊淋了一大匙綠醬。", [
    ["What gives this sauce its color?", "這個醬的顏色是怎麼來的？"],
    ["Seven different herbs. It’s Frankfurt green sauce.", "七種不同的香草。這是法蘭克福綠醬。"],
    ["Do you serve it warm or cold?", "這個醬是熱的還是冷的？"],
    ["Cold, with warm potatoes and hard-boiled eggs. Want to try some?", "醬是冷的，配溫熱的馬鈴薯和水煮蛋。想試試看嗎？"],
  ], "比起只問 What’s this?，從顏色問起更容易聊到食材。What gives it that flavor? 也可以用來問某種味道從哪裡來。", "你想先試試綠醬的味道。點一份馬鈴薯，請店家把醬另外放。", "Could I have the potatoes with the green sauce on the side?"),
  localLesson("romerberg", "friends", "Römerberg", "老城廣場，認出導覽團", "你和同事約在羅馬廣場參加導覽。階梯狀屋頂和木骨架房屋都很醒目，但噴泉旁有好幾團人。", [
    ["Which group are we with?", "我們跟的是哪一團？"],
    ["Our guide said she’d be holding a red folder.", "我們的導遊說她會拿著一個紅色資料夾。"],
    ["Is that her by the fountain, facing the old town hall?", "是噴泉旁面向舊市政廳的那位嗎？"],
    ["That’s her. Let’s join them before they head off.", "就是她。趁他們還沒出發，趕快過去吧。"],
  ], "by the fountain 說位置，facing the old town hall 補上面向哪裡。兩個線索一起用，在人群裡找人更容易。", "同事找不到你。告訴他你站在木骨架房屋前，背對噴泉。", "I’m in front of the half-timbered houses with my back to the fountain."),
  discussion("heimtextil", "Heimtextil", "拿到名片，展後寄什麼？", "法蘭克福家紡展快閉館了。買家摸了摸攤位上的織毯，同事遞來一張名片。你還有時間多問一句。",
    {W:"Anna · 買家", M2:"Felix · 採購"}, [
      ["I like the feel of this throw. Could you send us some information?", "我喜歡這條蓋毯的手感。可以寄點資料給我們嗎？", "W"],
      ["Here’s my card. We’ve got another meeting in five minutes.", "這是我的名片。我們五分鐘後還有一場會。", "M2"],
    ], [
      reply("heimtextil-sample", "確認要寄哪款樣品", [
        ["Which color would you like to see a sample of?", "你們想看哪個顏色的樣品？", "M"],
        ["The blue one. A small swatch is fine if it shows the weave.", "藍色那款。只要看得出織紋，小布樣就可以。", "W"],
        ["Please send it to our design studio, not the address on my card.", "請寄到我們的設計工作室，地址和名片上的不同。", "M2"],
      ], "買家只要一塊看得出織紋的藍色布樣。名片上的地址不能直接拿來寄件。", "請對方把工作室地址和收件人寄給你。", "Could you email me the studio address and the name of the person I should send it to?"),
      reply("heimtextil-spec", "確認採購規格", [
        ["What size are you looking for, and roughly how many?", "你們在找什麼尺寸？數量大概多少？", "M"],
        ["About three hundred to start, a hundred and thirty by a hundred and seventy centimeters.", "先從三百條左右開始，尺寸是一百三十乘一百七十公分。", "M2"],
        ["Could you email us the care instructions before our review on Tuesday?", "能在我們週二開會前把洗護說明寄來嗎？", "W"],
      ], "這是初估數量。先記下尺寸和週二的會議時間，別把三百條當成已下單。", "確認會在週一寄洗護說明，並問是否也需要初步報價。", "I’ll email the care instructions on Monday. Would you like a price estimate as well?"),
    ], "send us some information 範圍很大。多問一句，就能確認買家要看實物還是先審規格。", "另一位買家趕著離開。問他希望你先寄哪些資料，哪一天方便再談。", "What would you like me to send first, and when would be a good time to follow up?"),
  localLesson("milan", "cafe", "Piazza del Duomo", "喝杯咖啡，一起去看展？", "米蘭設計週的早晨，你在大教堂旁喝濃縮咖啡。朋友只有一個早上有空，看看能不能一起逛。", [
    ["What’s on your list for Design Week?", "設計週你想看些什麼？"],
    ["There’s a lighting exhibition in an old courtyard in Brera.", "布雷拉有個老庭院在辦燈具展。"],
    ["Mind if I tag along after coffee?", "喝完咖啡，我可以跟你一起去嗎？"],
    ["I’d love that. Let’s go now, before it gets too busy.", "好啊。趁人還不多，現在就走吧。"],
  ], "What’s on your list? 很適合拿來聊看展計畫。朋友已經有行程，想跟著去可以問 Mind if I tag along?", "朋友下午要看沙發展。問能不能同行，再提議先吃點東西。", "Mind if I tag along this afternoon? We could grab a bite first."),
  { ...localLesson("brera", "friends", "Brera", "這盞燈和沙發搭嗎？", "走進布雷拉的家具展示間，你注意到一盞弧形落地燈。朋友喜歡它的線條，你卻擔心搬回家會太大。", [
    ["What do you think of that lamp over the sofa?", "你覺得沙發上方那盞燈怎麼樣？"],
    ["I like how the curve echoes the shape of the sofa.", "我喜歡燈的弧線和沙發的造型互相呼應。"],
    ["Would it overwhelm a smaller room?", "放在小一點的房間，會不會太搶眼？"],
    ["It might. I’d look for the same shape with a shorter arm.", "有可能。我會找造型一樣、燈臂短一點的款式。"],
  ], "echo 在這裡是形狀互相呼應。想討論家具和空間的比例，問 Would it overwhelm the room? 比單問尺寸更能引出對方的想法。", "朋友挑了一張圓桌。說說它和弧形沙發哪裡搭，再問有沒有小一號的。", "I like how the round table echoes the curve of the sofa. Does it come in a smaller size?"), wide:true },
  { ...localLesson("salone", "work", "Salone del Mobile", "用指尖介紹胡桃木邊桌", "米蘭家具展上，一位買家俯身看你們的新系列。請他摸摸桌緣，再解釋這道弧線怎麼做出來。", [
    ["Can you feel how the edge curves underneath?", "摸得到桌緣往內收的弧度嗎？", "M"],
    ["Yes, it’s incredibly smooth. How do you get that finish?", "摸起來非常滑順。你們怎麼做到的？", "M2"],
    ["We sand each edge by hand, then apply a matte oil to bring out the grain.", "我們手工打磨每一道桌緣，再塗上霧面木器油，讓木紋更鮮明。", "M"],
    ["Could I see the same finish on a lighter wood?", "能讓我看看同樣的表面處理用在淺色木材上的效果嗎？", "M2"],
  ], "先請買家摸桌緣，再說明工藝。finish 指表面處理，grain 指木紋，bring out 是讓某個特點更明顯。", "你手邊有橡木和胡桃木兩塊樣板。邀買家到自然光下比較木紋。", "Shall we take these oak and walnut samples over to the window and compare the grain in daylight?"),
    cast:{M:"你",M2:"Marco · 買家"},
  },
  { ...discussion("studio", "Interior Design Studio", "很漂亮，為什麼不像家？", "米蘭一間公寓剛擺好家具。業主和設計師都覺得少了點什麼。看看客廳，聽聽兩人的想法，再提案。",
    {M2:"Luca · 業主", W:"Elena · 設計師"}, [
      ["It’s beautiful, but it feels a little too much like a showroom.", "很漂亮，但有點太像展示間了。", "M2"],
      ["I think it needs something softer, something more personal.", "我覺得還需要一點柔和的感覺，一點屋主自己的味道。", "W"],
    ], [
      reply("studio-linen", "從材質著手", [
        ["What if we added linen curtains and a handwoven rug?", "加上亞麻窗簾和手織地毯，怎麼樣？", "M"],
        ["I like the texture, but our dog sheds a lot. How easy is that rug to clean?", "我喜歡這個質感，但家裡的狗很會掉毛。這地毯好清理嗎？", "M2"],
        ["Let’s look at a flat weave. We can check the care instructions together.", "看看平織款吧。我們可以一起確認清潔方式。", "W"],
      ], "What if we…? 讓業主想像改動後的樣子。現在你知道他在意清潔，推薦前要先查保養說明。", "問他願不願意先試一塊平織樣品。", "Would you like to try a flat-woven sample at home first?"),
      reply("studio-color", "用暖色點綴", [
        ["How about a few warmer accents to balance the room?", "用幾處暖色點綴來平衡空間，如何？", "M"],
        ["A couple of terracotta cushions and an amber glass lamp could do it.", "幾個陶土色抱枕，加一盞琥珀色玻璃燈就夠了。", "W"],
        ["I love the glow. Could we keep the sofa a bit more understated?", "我喜歡這種暖光。沙發能不能再低調一點？", "M2"],
      ], "accents 指局部點綴。Luca 喜歡燈光，但希望沙發更低調。understated 可以用來形容這種含蓄的美感。", "提議留下燈，只保留一個陶土色抱枕。", "Let’s keep the lamp and try just one terracotta cushion."),
      reply("studio-life", "先問生活習慣", [
        ["Before we change anything, how do you usually spend your evenings here?", "先不急著改。你晚上通常怎麼用這個空間？", "M"],
        ["I read with a glass of wine. When friends come over, we sit and talk for hours.", "我會喝杯酒看書。朋友來時，大家常常一聊就好幾個小時。", "M2"],
        ["What about a reading chair that faces the sofa, with a little table for your glass?", "放張朝向沙發的閱讀椅，旁邊再擺個小桌子放酒杯，如何？", "W"],
      ], "先問屋主怎麼過日子，才發現單椅要兼顧閱讀和聊天。face the sofa 就是讓椅子朝向沙發。", "用英文解釋為什麼想在椅子旁加盞閱讀燈。", "With a reading lamp by the chair, you could read without lighting up the whole room."),
    ], "too much like a showroom 表達了感受，還沒說明原因。你可以先提一個小改動，也可以先了解屋主平常怎麼用客廳。", "換成一位客戶說餐廳太正式。先問平日誰會在這裡吃飯，再提議改變燈光。", "Who usually eats here on weeknights? What if we tried softer lighting over the table?"),
    room:{
      studio:["The living room","象牙白沙發、胡桃木茶几與木地板，右側牆邊留白"],
      "studio-linen":["Linen curtains & a handwoven rug","亞麻窗簾柔化光線，手織地毯和針織毯增加層次"],
      "studio-color":["Terracotta cushions & an amber lamp","陶土色抱枕呼應琥珀色燈光，保留淺色沙發"],
      "studio-life":["A reading nook","單椅朝向沙發，燈下的邊几剛好放杯酒"],
    },
  },
  localLesson("shenzhen","friends","Shenzhen Bay","天空裡那隻海豚","你和朋友在深圳灣散步。天色剛暗，空中一群光點開始移動。",[
    ["Can you tell what those drones are forming?", "你看得出那些無人機在排什麼圖案嗎？"],
    ["At first I thought it was a wave. Wait, is that a tail?", "一開始我以為是海浪。等等，那是尾巴嗎？"],
    ["It’s a dolphin! Did you get that on camera?", "是海豚！你有拍到嗎？"],
    ["No, I put my phone down. I wanted to see it with my own eyes.", "沒有，我把手機放下了。我想用自己的眼睛看。"],
  ],"Can you tell…? 問的是對方能不能辨認出來。拍到某個瞬間可以說 get it on camera。","朋友拍到最後幾秒。請她把影片傳給你，說你想再看一次海豚成形的瞬間。","Could you send me the video? I’d love to see that dolphin take shape again."),
  localLesson("robocafe","cafe","Nanshan","機器手臂把咖啡送到哪裡？","南山科技園的自助咖啡吧，玻璃後的機器手臂做好了拿鐵。旁邊也有人在等。",[
    ["How do I know which coffee is mine?", "怎麼知道哪杯是我的？"],
    ["Check the number on your phone. It should match the one above the pickup window.", "看看手機上的號碼，應該要和取餐口上方的一樣。"],
    ["Mine says twelve, but the screen still says eleven. Should I scan again?", "我的是十二號，螢幕還是十一號。要再掃一次嗎？"],
    ["No, that one’s mine. Yours is up next.", "不用，那杯是我的。下一杯就輪到你了。"],
  ],"match 是兩個號碼相符。You’re up next 是下一個輪到你，換成 Yours is up next 就是你的那一份快好了。","兩杯都做完了。你點的是燕麥奶，想確認對方拿的是不是一般牛奶那杯。","I ordered mine with oat milk. Is yours the one with regular milk?"),
  { ...localLesson("huaqiang","travel","Huaqiangbei","逛華強北，找對感測器","在華強北的電子市場，你想為窗簾展示模型找一個能感應光線的零件。攤主拿出兩塊外觀相近的小板子。",[
    ["Which of these can tell how bright the room is?", "哪一個能感應房間有多亮？","M"],
    ["This one measures light. The other one detects motion.", "這個測光，另一個偵測動作。","M2"],
    ["Could you show me what happens if I cover it with my hand?", "能示範一下用手遮住它會怎樣嗎？","M"],
    ["Watch the reading. See how it drops when you block the light?", "看這個讀數。擋住光線時，看到數字往下掉了嗎？","M2"],
  ],"不知道零件名稱時，先用 Which of these can…? 說出想要的功能。reading 在這裡指儀表讀數。","你想先試一個，再決定要不要多買。請攤主確認能否單買一個樣品。","Could I buy just one sample to test before I order more?"),cast:{M:"你",M2:"攤主"}},
  { ...discussion("smartsuite","Smart Suite","一鍵切換，房客需要哪種模式？","深圳灣畔的飯店正在測試智慧客房。你手上有一支遙控器，先問房客要做什麼，再試給產品經理和工程師看。",
    {W:"Ivy · 產品經理", M2:"Leo · 工程師"},[
      ["Guests love the view, but they keep calling the front desk about the controls.", "房客喜歡窗景，卻常打電話到櫃台問怎麼操作。","W"],
      ["We can link the lights and shades to one button. What should it do?", "我們能用一顆按鍵連動燈光和窗簾。按下去要有什麼效果？","M2"],
    ],[
      reply("smartsuite-call","視訊會議",[
        ["Could we cut the glare without losing the view?", "能減少眩光，又保留窗景嗎？","M"],
        ["Let’s lower the shade halfway and turn on the desk light.", "先把捲簾降到一半，打開桌燈。","M2"],
        ["I can still see the bay. How does my face look on camera?", "我還看得到海灣。鏡頭裡我的臉看起來怎麼樣？","W"],
      ],"cut the glare 指減少刺眼的光。捲簾降到一半只是起點，還要看視訊畫面。","請對方坐到桌前，提議試一通視訊電話。","Could you sit at the desk? Let’s try a video call."),
      reply("smartsuite-sleep","就寢模式",[
        ["What if one tap closed the curtains and dimmed the lights?", "按一下就關窗簾、調暗燈光，如何？","M"],
        ["I’d still like a little light near the floor at night.", "晚上我還是希望地板附近有一點光。","W"],
        ["We can leave the night light on. Should it switch off after ten minutes?", "可以保留夜燈。十分鐘後要自動關掉嗎？","M2"],
      ],"dim 是調暗，和 switch off 關掉有差別。問清楚夜燈要留多久。","提議讓房客自己決定夜燈要不要亮整晚。","Could we let guests choose whether to leave it on all night?"),
      reply("smartsuite-arrival","迎賓模式",[
        ["How about opening the curtains when guests first walk in?", "房客第一次走進來時，把窗簾打開如何？","M"],
        ["With warm lighting, that would really show off the skyline.", "配上暖光，就能把天際線襯托出來。","W"],
        ["What if someone comes back late and the other guest is asleep?", "要是有人晚歸，另一位房客已經睡了呢？","M2"],
      ],"first walk in 是初次進房。工程師想確認這個動作會不會每次開門都重複。","說明只在入住後第一次進房啟動，之後由房客手動控制。","Only on the first entry after check-in. After that, guests can use the remote."),
    ],"說明智慧設備時，用一個動作加上一個看得見的效果，再問使用者是否符合需求。","飯店擔心斷網後房客不能操作。請工程師在沒有網路的情況下示範手動控制。","Could you show us how to adjust the lights and curtains without an internet connection?"),
    room:{
      smartsuite:["Standby","窗簾全開，室內燈關閉，窗外是深圳灣暮色"],
      "smartsuite-call":["Video call","捲簾半降，桌燈亮起，保留海灣視野"],
      "smartsuite-sleep":["Sleep","遮光簾關閉，保留低位夜燈"],
      "smartsuite-arrival":["Welcome","窗簾全開，暖色燈帶和落地燈亮起"],
    },
  },
  localLesson("sydney","travel","Sydney Harbour","渡輪上，借個拍照的位置","你從環形碼頭搭船去曼利。有人坐在甲板外側，正好能看見雪梨歌劇院。",[
    ["Is anyone sitting here?", "這裡有人坐嗎？"],
    ["It’s all yours. First time on the ferry?", "你坐吧。第一次搭這班船嗎？"],
    ["It is. Would you mind if I leaned over for a quick photo?", "對。你介意我稍微探過身去拍張照嗎？"],
    ["Not at all. Let’s swap seats so you can see the Opera House.", "不介意。我們換個位子吧，這樣你就看得見歌劇院了。"],
  ],"It’s all yours 在這裡是請你坐下。問 Would you mind if I…? 時，用 leaned 讓請求更委婉。對方說 Not at all 就是完全不介意。","回程你坐在外側。有人想拍港灣大橋，主動問他要不要換位子。","Would you like to swap seats for a better view of the Harbour Bridge?"),
  localLesson("flatwhite","cafe","Manly","一杯馥列白，留在海邊喝","曼利海灘旁的咖啡館剛空出一張桌子。你想點杯燕麥奶馥列白，順便問問能不能坐窗邊。",[
    ["Could I get a flat white with oat milk, please?", "請給我一杯燕麥奶馥列白，好嗎？"],
    ["Sure. Having it here or taking it away?", "好，內用還是外帶？"],
    ["Here, please. Is it all right if I grab that table by the window?", "內用。可以坐窗邊那桌嗎？"],
    ["Go for it. I’ll bring your coffee over.", "可以啊。咖啡好了我會送過去。"],
  ],"flat white 是馥列白。grab a table 是找張桌子坐下。這裡的 Go for it 是說「去坐吧」，不用再等帶位。","朋友臨時約你去海邊。趁咖啡還沒做好，客氣地改成外帶。","Sorry, could I get that to go instead?"),
  localLesson("bondi","friends","Bondi","想走海岸步道，只有一小時","朋友邀你從邦迪走到庫吉。你只有一小時，又不想錯過海邊的風景。",[
    ["Are you up for a walk along the coast?", "想不想沿海走一走？"],
    ["Definitely. I was thinking we could go all the way to Coogee.", "好啊。我在想也許可以一路走到庫吉。"],
    ["I’ve only got an hour. How about we walk for twenty minutes and then turn back?", "我只有一小時。我們走二十分鐘就往回走，怎麼樣？"],
    ["That works. We’ll have time to stop for photos, too.", "可以啊。這樣還有時間停下來拍照。"],
  ],"Are you up for…? 是輕鬆的邀約。all the way 指走完全程。說清楚你有多少時間，再提出折返的安排，就能一起出發。","朋友還想繼續走，但你得去赴約。請他先走，說你要在這裡折返。","You go ahead. I’ve got to meet someone, so I’ll turn back here."),
  discussion("rocks","The Rocks","朋友介紹了設計師，下一句呢？","岩石區的露台聚會上，Mia 介紹一位剛接下海邊旅館案的設計師。你做家飾布料，想讓對話自然地繼續。",
    {W:"Mia · 朋友",M2:"Dan · 設計師"},[
      ["Dan, this is the friend I told you about. You two both love the coast.", "Dan，這就是我跟你提過的朋友。你們兩個都很喜歡海邊。","W"],
      ["Nice to meet you. I’ve been spending a lot of time in Manly lately, working on a little hotel.", "很高興認識你。我最近常待在曼利，忙一間小旅館的案子。","M2"],
    ],[
      reply("rocks-walk","先聊海岸散步",[
        ["Do you have a favorite walk around Manly?", "你在曼利最喜歡走哪條路？","M"],
        ["I love the path to Shelly Beach. The colors along there inspired the rooms.", "我喜歡通往雪莉海灘的步道。客房的配色靈感就來自那一帶。","M2"],
        ["You should show us that photo of the sandstone and the water.", "給我們看看你拍的那張砂岩和海水的照片吧。","W"],
      ],"從共同興趣聊起，Dan 主動提到客房配色。先順著照片問下去，就能多了解他的設計。","問 Dan 打算怎麼把砂岩的暖色帶進房間。","How are you bringing those warm sandstone tones into the rooms?"),
      reply("rocks-project","問案子裡的難題",[
        ["What’s been the trickiest part of the project so far?", "這個案子到目前最棘手的是什麼？","M"],
        ["The afternoon sun. I want to cut the glare without blocking the view.", "下午的陽光。我想減少眩光，又不想擋住風景。","M2"],
        ["Didn’t you work on something similar with sheer curtains?", "你之前是不是用紗簾處理過類似的問題？","W"],
      ],"the trickiest part 讓對方挑一件真正困擾他的事來說。分享經驗前，先問清楚是哪個空間。","問他主要是大廳還是客房有這個問題。","Is that mainly in the lobby or in the guest rooms?"),
      reply("rocks-coffee","約杯咖啡再談",[
        ["I work with furnishing fabrics. Would you be up for coffee next week?", "我做家飾布料。下週有空喝杯咖啡嗎？","M"],
        ["There’s a quiet place near the ferry wharf if you need a spot.", "如果你們在找地方，渡輪碼頭附近有間安靜的店。","W"],
        ["That sounds good. I’m on site most days, though. Could you send me a couple of times?", "聽起來不錯。不過我大多在工地，能傳幾個時段給我嗎？","M2"],
      ],"Would you be up for…? 給對方選擇的餘地。Dan 有興趣喝咖啡，時間還沒敲定。","給他兩個明確時段，再問哪個方便。","Would Tuesday at ten or Thursday at three work better for you?"),
    ],"Mia 提到你們共同的興趣，Dan 提到正在做的案子。聽聽你想接哪個話題，再留一個問題給他。","另一位設計師說快趕不上船了。簡短道別，問他是否願意下週再聊。","I’ll let you catch your ferry. Would you be up for a chat next week?"),
  localLesson("saopaulo","travel","Avenida Paulista","在美術館的紅柱下碰面","你和朋友約在聖保羅藝術博物館（MASP）。她說人在美術館下面，你卻站在入口等。",[
    ["I’m by the entrance. Where exactly are you?", "我在入口旁。你確切在哪裡？"],
    ["Right under the museum, by one of those big red pillars.", "就在美術館下方，其中一根大紅柱旁。"],
    ["Do you mean the one near the guy playing guitar?", "你是說彈吉他那個人旁邊的紅柱嗎？"],
    ["That’s the one. I can see you now!", "就是那一根。現在我看到你了！"],
  ],"by 是在旁邊，under 是在下方。沿著保利斯塔大道找人時，還可以用 the one near… 加上第二個線索，確認是哪一根柱子。","朋友站在錯的那一側。請他走到街頭藝人旁邊那根柱子，你會在那裡等。","Could you come over to the pillar by the street musician? I’ll wait there."),
  localLesson("mercadao","cafe","Mercadão","這個三明治，兩人分吧？","走進聖保羅市立市場，你看見一個夾了好多層莫塔德拉香腸的麵包。朋友還想留點胃口吃水果。",[
    ["Is that really just one sandwich?", "那真的只是一個三明治嗎？"],
    ["It is! They pile the mortadella pretty high here.", "對啊！這裡的莫塔德拉香腸片疊得可高了。"],
    ["Want to split one and save some room for fruit?", "要不要分一個，留點胃口吃水果？"],
    ["Good idea. I’ll ask them to cut it in half.", "好主意。我請他們切成兩半。"],
  ],"這裡的 split one 是兩人分一份餐點。要是你想分攤餐費，說 split the bill。save some room for… 可以接你還想吃的東西。","你和兩位朋友想分一份。請店家切成三塊，另外給幾張餐巾紙。","Could you cut it into three pieces and give us a few extra napkins?"),
  localLesson("ibirapuera","friends","Ibirapuera","湖邊慢跑，還是散步？","在伊比拉普埃拉公園，朋友穿著跑鞋來赴約。你想放慢腳步，邊走邊聊近況。",[
    ["Do you usually run around the lake?", "你平常都繞著湖跑嗎？"],
    ["Most weekends. Want to join me for a lap?", "大部分週末都會。要不要一起跑一圈？"],
    ["Could we take it easy today? I’d love to catch up.", "今天可以輕鬆一點嗎？我很想跟你聊聊近況。"],
    ["Of course. Let’s walk in the shade. How’s the new job going?", "當然。我們走樹蔭下吧。新工作還順利嗎？"],
  ],"take it easy 可以把步調放慢。這裡 catch up 是敘舊，跟跑步時說的 catch up with someone（追上某人）意思不同。","朋友想再跑一圈。請她先跑，說你會在湖邊等她一起喝咖啡。","Go ahead and do another lap. I’ll wait by the lake so we can grab a coffee together."),
  discussion("vila","Vila Madalena","喜歡這款抱枕，要先進多少？","在馬達萊納村的家飾店，你拿出兩款葉紋抱枕。店主喜歡圖案，卻不想讓一筆新貨佔掉太多空間。",
    {W:"Ana · 店主", M2:"Rafael · 採購"},[
      ["I love the leaf print, but I don’t want to end up with a shelf full of slow sellers.", "我喜歡這個葉紋，但不想最後整架都是賣不動的貨。","W"],
      ["We’ve only got room for one new display. What would you suggest?", "我們只剩一個陳列位置。你會怎麼建議？","M2"],
    ],[
      reply("vila-taste","問顧客的偏好",[
        ["Which colors have your customers been asking for lately?", "最近顧客常問哪些顏色？","M"],
        ["Mostly greens. People want something that goes with a neutral sofa.", "大多是綠色。大家想找能搭配中性色沙發的東西。","W"],
        ["Could you show us the green print next to a plain cushion?", "可以把綠色印花款和素色抱枕放在一起給我們看嗎？","M2"],
      ],"asking for 指顧客主動詢問的款式。知道他們想搭什麼沙發，就能提議一組實際的陳列。","建議把綠色印花款和米白色素面款搭在一起，問店主覺得如何。","How about pairing the green print with a plain cream cushion? Would that work for your display?"),
      reply("vila-trial","提議小量試賣",[
        ["Would you be open to a trial run of twelve cushions?", "你們願意先試賣十二個抱枕嗎？","M"],
        ["Could we mix the two colors in that first order?", "首批能把兩種顏色混在一起訂嗎？","M2"],
        ["I’d try eight green and four yellow, if that’s possible.", "可以的話，我想試八個綠色、四個黃色。","W"],
      ],"a trial run 是先試一批。if that’s possible 表示對方還在詢問能不能這樣配，數量尚未敲定。","先重述配色和數量，再說你要確認能否混裝一箱。","So that’s eight green and four yellow. Let me check if we can pack them in one carton."),
      reply("vila-restock","先談補貨時間",[
        ["If the green ones sell out, how soon would you need more?", "如果綠色款賣完，你們希望多久能補到貨？","M"],
        ["Within two weeks. Otherwise we’d have to change the whole display.", "兩週內。不然整個陳列都得換掉。","W"],
        ["Would those two weeks include delivery to our store?", "那兩週會包含送到我們店裡的時間嗎？","M2"],
      ],"within two weeks 是店主希望的時程。先查庫存與運送時間，再回答能否準時補到店。","向採購說明你要先查庫存和運送時間，才能確認到店日。","I’ll need to check stock and transit time before I can confirm a delivery date."),
    ],"slow sellers 是賣得慢的商品。聽到這個顧慮，可以問顧客喜歡什麼、先試多少，或賣完多久需要補貨。","另一間店想先試賣一個月。問店主打算用什麼標準決定是否再訂。","At the end of the month, how will you decide whether to place another order?"),
  localLesson("capetown","travel","Table Mountain","桌山起風了，還搭得到纜車嗎？","你和朋友在開普敦港邊看見白雲漫過桌山。風愈來愈大，你們正打算出發。",[
    ["Is the cable car still running in this wind?", "風這麼大，纜車還有開嗎？"],
    ["Let me check. See that cloud spilling over the top? We call it the tablecloth.", "我查一下。看到那片從山頂垂下來的雲嗎？我們叫它桌布。"],
    ["I can see why! If the wind picks up, shall we stay down here for lunch?", "真的很像！要是風再大一點，我們就留在港邊吃午餐好嗎？"],
    ["Sounds good. We can check again after lunch.", "好啊。吃完午餐再查一次。"],
  ],"桌山上的雲像一塊垂下來的桌布。朋友說 tablecloth，你可以用 I can see why! 接話。問交通工具是否仍在運行，可以說 Is it still running?", "朋友準備叫車上山。請她先等一下，讓你確認纜車是否已經恢復運行。", "Could you hold off on booking the ride? Let me check if the cable car is running again."),
  localLesson("waterfront","cafe","V&A Waterfront","港邊的魚，烤的還是炸的？","維多利亞與阿爾弗雷德碼頭旁，隔壁桌剛送來一盤魚和薯條。你想吃魚本身的味道，打算問問服務生。",[
    ["What’s the catch of the day?", "今天的當日鮮魚是什麼？"],
    ["It’s hake. Would you like it grilled or fried?", "是無鬚鱈。你想吃烤的還是炸的？"],
    ["Grilled, please. Could I have the sauce on the side?", "烤的，謝謝。醬可以另外放嗎？"],
    ["Of course. I’ll bring you some extra lemon, too.", "當然。我也會多拿幾片檸檬給你。"],
  ],"the catch of the day 是餐廳今天供應的鮮魚。on the side 可以請店家把醬分開放，留著自己調味。","服務生說烤魚要多等十分鐘。告訴他你可以等，請他先上薯條。","I don’t mind waiting. Could you bring the chips out first?"),
  localLesson("zeitz","friends","Zeitz MOCAA","以前裝穀物，現在裝什麼？","走進蔡茨非洲當代藝術博物館，朋友停下來仰望挑高的中庭。你第一次知道這裡曾經是穀倉。",[
    ["What do those openings remind you of?", "那些開口讓你想到什麼？"],
    ["A cathedral, almost. It’s hard to believe they used to store grain here.", "有點像大教堂。很難相信這裡以前是放穀物的。"],
    ["I keep looking up. I love how the light moves across the concrete.", "我一直抬頭看。我很喜歡光線在混凝土上移動的樣子。"],
    ["Me too. Shall we go upstairs and see it from another angle?", "我也是。要不要上樓換個角度看？"],
  ],"What does it remind you of? 邀對方談自己的聯想。接著用 I love how… 說出你看到的光影，兩個人就有了不同的觀察。","朋友想知道你喜歡這裡哪一點。說說從樓上往下看，這個空間讓你想到什麼。","From up here, it reminds me of a canyon. I love how narrow it looks from this angle."),
  { ...discussion("watershed","Watershed","海景客房，床尾鋪什麼？","在開普敦的 Watershed 市集，你和織品設計師、精品旅館採購一起看樣品。桌上有一條綠色手織毯，窗外的海景也得留在視線裡。",
    {W:"Zola · 織品設計師", W2:"Nina · 旅館採購"},[
      ["I wove this throw in small batches here in Cape Town.", "這款蓋毯是我在開普敦小批量手織的。","W"],
      ["I love it. We’re fitting out twenty rooms, and we need something we can reorder.", "我很喜歡。我們要布置二十間客房，得選一款以後能補貨的。","W2"],
    ],[
      reply("watershed-weave","在地手織",[
        ["Could we start with your handwoven throws in just two suites?", "可不可以先在兩間套房用你的手織毯？","M"],
        ["Yes. The green may vary a little from one batch to the next.", "可以。不同批次的綠色可能會有一點差異。","W"],
        ["Could we see the lightest and darkest shades before we decide?", "決定之前，可以先看看最淺和最深的色樣嗎？","W2"],
      ],"small batches 是小批量。把範圍縮到兩間，設計師才有機會說明每批的色差。採購還在等色樣。","請設計師把兩塊色樣放到窗邊，讓採購在自然光下比較。","Could we put both swatches by the window and compare them in daylight?"),
      reply("watershed-pattern","幾何配色",[
        ["What if we picked up the blue of the bay in a geometric pattern?", "把海灣的藍色帶進幾何圖案裡，怎麼樣？","M"],
        ["I could pair indigo with ochre and leave some of the fabric unprinted.", "我可以把靛藍配上赭黃，留一部分布面不印花。","W"],
        ["It’s striking. Would the pattern compete with the view?", "很搶眼。圖案會不會搶走窗外海景的風采？","W2"],
      ],"pick up a color 指呼應空間裡已有的顏色。採購說 striking，接著卻擔心搶走焦點。可以提議縮小圖案面積。","提議只在靠墊上保留那個圖案，讓床面保持素色。","How about keeping the pattern on the cushions and leaving the bedspread plain?"),
      reply("watershed-runner","換洗與成本",[
        ["Could we compare the cost of a narrow bed runner with a full throw?", "能不能比較窄版床尾巾和整條蓋毯的成本？","M"],
        ["Please include a spare for each room. We change them between guests.", "每間請多算一條備品。房客退房後我們會換洗。","W2"],
        ["I’ll quote for forty runners. Can we test one in your laundry first?", "我會報四十條床尾巾的價格。能先在你們的洗衣房試洗一條嗎？","W"],
      ],"a spare 是備品。二十間客房各一條，再各備一條，詢價量就成了四十條。還要試洗，不能先答應耐洗程度。","請對方把運費分開列，試洗後再確認尺寸有沒有變。","Could you list shipping separately? Let’s check the measurements again after the wash test."),
    ],"旅館採購提到 reorder，重點在於後續補貨。先問清楚色差、樣品和備品的需求，才能把提案變成可比較的報價。","另一間旅館想採用同款織品。先問房間數，再確認每間是否要多備一條。","How many rooms are you furnishing, and would you like a spare for each one?"),
    room:{
      watershed:["The ocean suite","白色床面襯著木質床頭，落地窗外是大西洋"],
      "watershed-weave":["Handwoven in Cape Town","鼠尾草綠條紋蓋毯，手織流蘇垂在床尾"],
      "watershed-pattern":["Indigo & ochre","靛藍與赭黃的幾何圖案呼應海岸線"],
      "watershed-runner":["A tailored bed runner","窄幅陶土色床尾巾，保留白色枕套與床面"],
    },
  },
  localLesson("paris","travel","Saint-Germain","咖啡喝完，去哪裡看展？","左岸的咖啡座裡，朋友拿出一張摺頁。你下午只有兩小時，想聽聽她會怎麼安排。",[
    ["Have you seen any good exhibitions lately?", "最近有看到什麼好展覽嗎？"],
    ["I saw a lovely one on gardens. I’d go back just for the watercolors.", "我看了一個很棒的花園展。光是為了那些水彩，我就願意再去一次。"],
    ["I’ve got two hours before my train. Is that enough time?", "離我的火車發車還有兩小時。這樣來得及嗎？"],
    ["That might be cutting it close. How about the little gallery across the street?", "可能會有點趕。街對面那間小畫廊怎麼樣？"],
  ],"I’d go back just for… 能說出最吸引你的地方。cutting it close 表示時間抓得太緊，可能來不及。","朋友想再多逛一間畫廊。告訴她你怕趕不上火車，提議明早再來。","That might be cutting it close. Could we come back tomorrow morning?"),
  localLesson("orsay","friends","Musée d’Orsay","站在大鐘下，你先看見什麼？","在奧賽美術館，你和朋友透過巨大的鐘面看巴黎。你注意到的是光，她卻一直在看人。",[
    ["What caught your eye first?", "你第一眼注意到什麼？"],
    ["Those two people by the clock. They look like they’re waiting for a train.", "鐘旁邊那兩個人。看起來好像在等火車。"],
    ["Funny you should say that. This used to be a station.", "你這麼一說真巧。這裡以前就是車站。"],
    ["Really? Now I can almost hear the trains coming in.", "真的嗎？我現在彷彿都聽得到火車進站的聲音了。"],
  ],"catch your eye 是吸引目光。Funny you should say that 常用來接一個巧合，這裡的 funny 是「真巧」。","朋友說最喜歡窗外的屋頂。告訴她你先注意到的是逆光下的人影。","What caught my eye first was the way those people stood out against the light."),
  localLesson("marais","cafe","Le Marais","幫朋友挑一個家的味道","在瑪黑區的家飾店，你想買一款香氛蠟燭當入厝禮。朋友喜歡木質氣味，卻怕香味太濃。",[
    ["Do you have anything woody but not too strong?", "有沒有木質調、但不會太濃的？"],
    ["Try this one. It starts out fresh, then you get a hint of cedar.", "試試這款。一開始很清新，接著會聞到一點雪松香。"],
    ["I like how subtle it is. Does it come in a smaller size?", "我喜歡它淡淡的味道。有小一點的尺寸嗎？"],
    ["Yes, and the small one comes in a gift box.", "有，小顆的還附禮盒。"],
  ],"想描述若有似無的味道，可以用 a hint of 加上氣味。It comes in… 能介紹尺寸、顏色或包裝。","你看上一個刺繡靠墊。問店員有沒有酒紅色的，能不能只買靠墊套。","Does this come in burgundy? And could I buy just the cover?"),
  { ...discussion("maison","Maison&Objet","同一條蓋毯，怎麼讓人記住？","巴黎家飾展上，你向選品店買家介紹一條酒紅色羊毛蓋毯。聽聽買家和零售主管的顧慮，再選一個切入點。",
    {W:"Claire · 買家", M2:"Marc · 零售主管"},[
      ["I like the color, but we already carry two wool throws in burgundy.", "我喜歡這個顏色，但店裡已經有兩款酒紅色羊毛蓋毯了。","W"],
      ["What would make someone pick this one up?", "什麼會讓客人想拿起這一條？","M2"],
    ],[
      reply("maison-craft","織紋與手感",[
        ["Can you feel the little ridges in the herringbone weave?", "你摸得到人字紋微微凸起的地方嗎？","M"],
        ["I can. I barely noticed the pattern until I ran my hand over it.", "摸得到。用手摸過之前，我幾乎沒注意到這個紋路。","W"],
        ["Could we get a swatch for each store so customers can feel it too?", "能不能每間店都給一塊布樣，讓客人也摸得到？","M2"],
      ],"run your hand over 是用手輕輕摸過。買家現在要的是展示用布樣，先確認門市數量。","問有幾間門市，並提議附一張說明織法的小卡。","How many stores do you have? We could include a little card explaining the weave."),
      reply("maison-home","居家情境",[
        ["What if we draped it over a reading chair instead of folding it on a shelf?", "與其摺在架上，試著把它搭在閱讀椅上好嗎？","M"],
        ["I can picture that in our window, with a lamp and a book.", "我能想像它放在我們櫥窗裡，旁邊有盞燈和一本書。","M2"],
        ["Our window is quite narrow. Could you show us how it looks on a smaller chair?", "我們的櫥窗滿窄的。能讓我們看看搭在小一點的椅子上是什麼樣子嗎？","W"],
      ],"drape it over 是順著家具自然垂放。買家開始想像自家櫥窗，下一步要確認的是陳列尺寸。","先問櫥窗有多寬，再提議用窄扶手椅試擺。","How wide is your window? We could try a chair with slimmer arms."),
      reply("maison-retail","禮盒與毛利",[
        ["Would a gift box help this stand out during the holidays?", "節慶期間加個禮盒，會不會讓這款更醒目？","M"],
        ["It would. We could put it on the gift table by the entrance.", "會。我們可以把它放在入口旁的禮品桌上。","W"],
        ["Could you quote it both ways? We need to see what the box does to our margin.", "有盒和沒盒都報個價好嗎？我們得看看包裝對毛利的影響。","M2"],
      ],"quote it both ways 是同一件商品分兩個方案報價。要比較禮盒對毛利的影響，先確認兩款的預計售價。","確認兩種報價會用相同數量，再問禮盒版的預計零售價。","I’ll use the same quantity for both quotes. What retail price do you have in mind for the boxed version?"),
    ],"carry 在選品店是「有販售」。兩位買家已經有相近商品，試著讓他們摸到差別、想像陳列，或比較兩種包裝。","換一位買家問這條蓋毯適不適合送禮。先問他是要放在禮品區，還是搭配家具陳列。","Would you display it in the gift section or pair it with furniture?"),
    displayLabels:{before:"單品",after:"陳列提案",prompt:"選一句介紹蓋毯，看看買家接著想知道什麼。"},
    room:{
      maison:["The burgundy throw","酒紅羊毛、象牙白細條紋與短流蘇"],
      "maison-craft":["The herringbone weave","近看人字織紋、梭子和紗線"],
      "maison-home":["A reading corner in Paris","蓋毯搭在窗邊單椅上，燈下放著書和咖啡"],
      "maison-retail":["Ready to give","深藍禮盒裡露出象牙白細條紋，緞帶呼應毯色"],
    },
  },
  localLesson("nyc","travel","Brooklyn Bridge","走過大橋，來得及嗎？","你和紐約朋友站在布魯克林大橋的步道上。你想拍下曼哈頓的晨光，朋友九點要到公司。",[
    ["Do we have time to walk all the way across?", "我們有時間走到橋的另一頭嗎？"],
    ["Sure. I walk to work this way whenever I can.", "有啊。只要時間允許，我都走這條路去上班。"],
    ["Does the view ever get old?", "這風景，你也會有看膩的一天嗎？"],
    ["Never. Look at the way the sun hits those windows.", "不會。你看陽光照在那些窗戶上的樣子。"],
  ],"先問時間，再聊風景。Does the view ever get old? 是問每天看還會不會覺得新鮮。回答 It never gets old 就是百看不厭。","朋友要趕去上班。請她先走，告訴她你想留下來拍幾張照片。","Go ahead without me. I’d like to stay and take a few photos."),
  localLesson("deli","cafe","Manhattan Deli","輪到你了，早餐怎麼點？","曼哈頓的熟食店裡，後面還排了好幾個人。你要一份培根蛋起司三明治，還得幫同事帶咖啡。",[
    ["Can I get a bacon, egg and cheese on a roll?", "我要一份培根蛋起司圓麵包，好嗎？"],
    ["Salt, pepper, ketchup?", "鹽、胡椒、番茄醬都要嗎？"],
    ["Just salt and pepper, thanks. And a small black coffee to go.", "鹽和胡椒就好，謝謝。再一杯小杯黑咖啡，外帶。"],
    ["You got it. Anything else?", "好，還要什麼嗎？"],
  ],"on a roll 是指定用圓麵包。店員連著問三種調味料，你只要用 Just 加上想要的那幾樣。","同事想換成貝果，不要培根。幫他點一份蛋和起司，番茄醬另外放。","Could I get egg and cheese on a bagel, no bacon, with ketchup on the side?"),
  { ...localLesson("soho","friends","SoHo","哪一張椅子讓你停下來？","蘇活區的鑄鐵建築下，朋友停在家飾店的櫥窗前。玻璃裡只有一張藍色單椅，前面特意留了一段空間。",[
    ["What made you stop at this window?", "這個櫥窗裡，什麼讓你停下來？"],
    ["That blue chair. They’ve given it so much room to breathe.", "那張藍色單椅。四周留了好多空間。"],
    ["Do you think it would stand out as much right up against the glass?", "要是緊貼著玻璃擺，你覺得它還會這麼醒目嗎？"],
    ["Probably not. From here, I can see the whole chair and the light above it.", "應該不會。從這裡能看見整張椅子，還有上面的燈。"],
  ],"room to breathe 可以形容陳列留白。right up against the glass 是緊貼玻璃，和 a little farther back（再往後一點）正好相反。","店員想聽你的建議。提議把椅子往後移一點，讓顧客從街上看見整張椅子。","Could we move the chair back a little so people can see the whole thing from the street?"), wide:true },
  { ...discussion("hudson","Hudson Yards","電梯裡的 30 秒","哈德遜廣場的電梯裡，同行的 Ben 介紹你認識買家 Grace。她看了一眼手錶。你手上有三塊布樣，只有一句話的時間。",
    {W:"Grace · 買家", M2:"Ben · 同事"},[
      ["Grace, this is the supplier I mentioned. We were just talking about your new stores.", "Grace，這位就是我提過的供應商。我們剛聊到你們的新店。","M2"],
      ["I’ve got thirty seconds. What makes your products different?", "我有三十秒。你們的產品特別在哪裡？","W"],
    ],[
      reply("hudson-touch","讓她摸布樣",[
        ["Can you feel the difference between the two sides of this fabric?", "摸摸看，這塊布的正反兩面有什麼不同？","M"],
        ["One side’s smooth and the other has some texture. Can I keep a sample?", "一面滑順，另一面有些紋理。我能留一塊樣品嗎？","W"],
        ["We have all three colors here. Which would you like to take?", "三個顏色都在這裡。妳想帶走哪個？","M2"],
      ],"Grace 願意停下來摸布，接著主動要樣品。現在要確認她想帶哪一色，以及誰會看樣。","問她要不要多拿一塊深藍色給設計師。","Would you like an extra navy swatch for your designer?"),
      reply("hudson-stock","談庫存風險",[
        ["What if your stores could test three colors in one small order?", "如果門市能用一張小訂單試賣三種顏色呢？","M"],
        ["We can split the first carton by color.", "第一箱可以混色裝。","M2"],
        ["That could work. Here’s my card. Send me the minimums and the reorder lead time.", "這倒可以考慮。這是我的名片。請寄最低訂購量和補貨交期給我。","W"],
      ],"買家遞名片是邀請你寄資料。她同意先看條件，還沒答應下單。回覆時別把試單數量和補貨交期混在一起。","確認會分別列出每色的最低訂量與補貨時間。","I’ll list the minimum for each color and how long it takes to restock."),
      reply("hudson-needs","先問她的需求",[
        ["What’s the biggest challenge you’re facing with the new stores?", "新店目前最大的挑戰是什麼？","M"],
        ["That’s a longer conversation. This is my floor. Good to meet you.", "這得花點時間談。我到了，很高興認識你。","W"],
        ["Next time, try asking about just one thing, like shelf space.", "下次可以只問一件事，例如貨架空間。","M2"],
      ],"Grace 正要出電梯。大問題需要時間回答，這次她選擇先告別。下一次可以把問題縮到她能立刻回答的範圍。","把問題改成二選一，問她比較在意貨架空間還是補貨速度。","Is shelf space or restocking speed the bigger concern right now?"),
    ],"先挑一個讓對方能接話的細節。倒數只用來練節奏，時間到了仍然可以繼續。","換一位買家問新店如何少囤貨。用一句話說明可以先混色試賣，再問她想看哪三色。","You can test three colors in one carton before you commit to a larger order. Which three would you try?"),
    pitchSeconds:30,
    displayLabels:{before:"開場",after:"買家反應",prompt:"先說出你的版本，再選最接近的一句，聽 Grace 怎麼回。"},
    room:{
      hudson:["Thirty seconds","Grace 看了一眼手錶，等你開口"],
      "hudson-touch":["A closer look","她仔細摸過布樣，想留一塊帶走"],
      "hudson-stock":["A business card","她遞出名片，等你補上訂量與交期"],
      "hudson-needs":["This is my floor","電梯門開了，她回頭道別"],
    },
  },
);

// Rovaniemi · 寄一點北方的光
lessons.push(
  { ...localLesson("rovaniemi","travel","Lumberjack’s Candle Bridge","橋燈像不像兩支蠟燭？","林嘉雯（Jia Wen）是從馬來西亞檳城移居芬蘭的華人。她帶你到凱米河畔，陪你把伐木工蠟燭橋（Jätkänkynttilä）畫在明信片上。",[
    ["If you were sketching this bridge, where would you start?", "換成你畫這座橋，你會從哪裡畫起？"],
    ["Those two lights at the top. Don’t they look like candles?", "頂上那兩盞燈。像不像兩支蠟燭？"],
    ["They do. I’d paint those amber reflections on the river, too.", "很像。我還想把河上琥珀色的倒影也畫進去。"],
    ["Leave a little room for a message. Your mom will want to hear from you.", "留點地方寫幾句話。你媽媽一定很想知道你的近況。"],
  ],"If you were… 邀朋友換個角度想。對方用 Don’t they…? 問你像不像，回答 They do 就是認同。amber 是帶橘調的暖金色。","朋友問你畫裡最想保留哪個細節。說你想畫暖色的橋燈和背後的藍天。","I’d keep the warm lights against that deep blue sky."), cast:{M:"你",W:"Jia Wen · 朋友"} },
  { ...localLesson("arcticpost","cafe","Santa Claus’ Main Post Office","寄一張有北極圈郵戳的明信片","你帶著畫了橋燈的明信片來到聖誕老人總郵局。嘉雯每年都寄一張回檳城。今年，你也想給在台灣收集郵戳的媽媽一個驚喜。",[
    ["Could you help me mail a postcard to my mom in Taiwan?", "能幫我寄一張明信片給在台灣的媽媽嗎？"],
    ["Of course. Do you have the card with you?", "當然。明信片帶來了嗎？"],
    ["Right here. How do I get the special Arctic Circle postmark?", "在這裡。要怎樣才能蓋上特別的北極圈郵戳？"],
    ["Just mail it from here. Every card we send gets that postmark.", "從這裡寄出去就可以了。我們寄出的每張明信片都會蓋上那個郵戳。"],
  ],"stamp 是郵票，postmark 是郵局蓋的郵戳。用 How do I get…? 問清楚做法，能避免把買紀念郵票和寄出蓋戳的卡片混在一起。","你想另外買一張郵票留作紀念，請店員挑一張有冬天風景的。","Could I buy an extra stamp with a winter scene on it?"), cast:{M:"你",W:"郵局人員"} },
  { ...localLesson("aurora","friends","Forest Trail","今晚看得到極光嗎？","你和嘉雯坐在木屋門廊下，等雲散開。雪落得好安靜，她忽然提起檳城的雨。",[
    ["The forecast looks promising. Does that mean we’ll definitely see the northern lights?", "預報看起來很有機會。那我們今晚一定看得到極光嗎？"],
    ["I wish! The clouds are still pretty thick. What if they don’t clear?", "我也希望啊！雲還滿厚的。要是雲不散呢？"],
    ["Let’s make some hot chocolate and watch the sky from the cabin window.", "我們煮點熱可可，坐在木屋窗邊看天空吧。"],
    ["Deal. Even if we miss the lights, we’ll have the whole evening to catch up.", "好啊。就算沒看到極光，也有一整晚可以聊聊彼此的近況。"],
  ],"promising 只表示有希望。What if…? 可以問備案，Even if… 則能說出即使計畫落空也值得期待的事。","換你邀請朋友明天再試一次，今晚先待在暖和的屋裡。","How about we stay warm tonight and try again tomorrow?"), cast:{M:"你",W:"Jia Wen · 朋友"} },
  discussion("cabin","Lakeside Cabin","留住星空，睡時怎麼遮光？","木屋的大窗正對雪林。你是織品設計師，帶著布樣和嘉雯來見旅宿經理。怎麼保留看天空的視野，又讓想早睡的客人遮光？",
    {W:"Jia Wen · 朋友",M2:"Mikko · 旅宿經理"},[
      ["We spent half the evening watching the sky through a window just like this one.", "昨晚我們有半個晚上都在一扇這樣的窗前看天空。","W"],
      ["Guests love the view, but they also want a dark room. Where would you start?", "客人喜歡窗外的景色，睡覺又希望房裡夠暗。你會先從哪裡著手？","M2"],
    ],[
      reply("cabin-view","找出看天空的位置",[
        ["Where do guests usually sit to watch the sky?", "客人通常坐在哪裡看天空？","M"],
        ["Right here on the bed. The curtains block the corners, even when they’re open.", "就在這張床上。窗簾就算拉開了，還是會擋住窗戶兩角。","M2"],
        ["There’s some wall space on either side. Would a longer track help?", "窗戶兩側還有些牆面。把軌道加長會有幫助嗎？","W"],
      ],"從客人的視線找出問題。either side 指左右兩側，還得量過收起的窗簾各占多寬。","提議先量這一間，確認窗簾能不能完全收到玻璃外側。","Let’s measure this room first and see if the curtains can clear the glass."),
      reply("cabin-light","循著漏光找原因",[
        ["When you close the curtains, where does the light get in?", "拉上窗簾後，光從哪裡透進來？","M"],
        ["I can see a thin line of light where the two panels meet.", "我看見兩片窗簾交接的地方透進一線光。","W"],
        ["Would a heavier fabric fix that, or do we need more overlap?", "換厚一點的布就能解決，還是要讓兩片窗簾多重疊一點？","M2"],
      ],"get in 在這裡指光透進來。布料透光和接縫漏光是兩件事，先試接縫，才知道要不要換布。","請他先在一間房裡試著增加重疊寬度，再決定是否換布。","Could we test a wider overlap in one room before we change the fabric?"),
      reply("cabin-trial","先試一間再決定",[
        ["Could we try these curtains in one cabin before we discuss the others?", "能不能先在一間木屋試掛，再談其他房間？","M"],
        ["Sure, but can you give me an installation date for all the cabins now?", "可以，不過你現在能給我全部木屋的安裝日期嗎？","M2"],
        ["The windows aren’t all the same size. Some go right up to the ceiling.", "每間的窗戶大小不一，有些還一路開到天花板。","W"],
      ],"試掛一間和全館施工是兩個決定。先把要確認的事項說清楚，再回覆工期。","說明要先看試掛結果並確認各間尺寸，才能確認全館工期。","I’ll need the trial results and the window measurements before I can confirm a schedule."),
    ],"選一句開場，聽兩人怎麼接。把視野和遮光分開測試，試掛前先約定從哪裡看、什麼時候看。","旅宿經理希望今晚就決定。提議先試一間，從床上看視野，再把窗簾拉上檢查漏光。","Could we try one room first? We can check the view from the bed, then close the curtains and look for light leaks."),
);

// Kuala Lumpur · the light and flavors Jia Wen missed in the snow.
lessons.push(
  { ...localLesson("kl","cafe","Kampung Baru","第一口就這麼辣？","在芬蘭等極光時，嘉雯說過最想念檳城老家的雨。這回你們在吉隆坡碰面，雙子星塔就在身後。她才說辣醬要慢慢加，你已經拌了一大匙。",[
    ["Is it too late to ask how spicy this is?", "現在才問這個有多辣，會不會太遲了？"],
    ["You just mixed in all the sambal! Want a sip of my iced tea?", "你把參巴醬全拌進去了！要不要喝一口我的冰茶？"],
    ["Please! Next time, could I get the sambal on the side?", "拜託了！下次可以請店家把參巴醬另外放嗎？"],
    ["Sure. Try the rice on its own, too. Can you taste the coconut?", "當然。你也單吃一口飯看看，吃得出椰香嗎？"],
  ],"on the side 請店家把醬另外放。on its own 則是單吃一樣東西，試試它本來的味道。","你想再點一份椰漿飯，請店家把辣醬另外放。","Could I have another order of nasi lemak with the sambal on the side?"),cast:{M:"你",W:"Jia Wen · 嘉雯"} },
  { ...localLesson("manggis","friends","Chow Kit Market","這顆山竹，我們分一半","走進秋傑市場，紅毛丹和山竹堆成一座座小山。嘉雯剝開一顆山竹，分給你一瓣。她要你閉上眼睛，形容第一口。",[
    ["How do you pick a good mangosteen?", "你怎麼挑好吃的山竹？"],
    ["I look for one that gives a little when you press it. Here, try this one.", "我會挑輕輕按下去有點彈性的。來，試試這顆。"],
    ["It’s sweet at first, and then there’s this little tang at the end.", "一開始很甜，最後又帶一點微酸。"],
    ["Exactly! Save me a piece. You nearly finished the last one yourself.", "對吧！留一瓣給我。上一顆差點被你一個人吃光。"],
  ],"give 在這裡指輕壓時稍微往內陷。a little tang 是讓人眼睛一亮的那點酸。","朋友還沒吃過山竹。用你熟悉的水果比喻它，再分他一瓣。","It reminds me of a peach, but it’s a little tangier. Want a piece?"),cast:{M:"你",W:"Jia Wen · 嘉雯"} },
  { ...localLesson("alor","travel","Jalan Alor","先點幾串？","阿羅街的炭火冒著煙，隔壁桌的雞肉沙嗲剛端上來。你和嘉雯還想留點胃口吃榴槤，先商量怎麼點。",[
    ["Should we get ten skewers to share?", "要不要點十串一起吃？"],
    ["Remember the durian stall we passed? I’m saving room for that.", "還記得剛才經過的榴槤攤嗎？我想留點胃口。"],
    ["Let’s start with five, then. We can always order more.", "那就先來五串吧。不夠再點就好。"],
    ["Deal. And this time, taste the sauce before you pour it all over everything.", "好。這次把醬全淋下去之前，記得先試一口。"],
  ],"save room for 是留胃口。We can always… 表示之後還有選擇，很適合和旅伴一起做決定。","想試兩種口味，問攤主能不能雞肉和牛肉各半。","Could we get half chicken and half beef?"),cast:{M:"你",W:"Jia Wen · 嘉雯"} },
  discussion("klcc","KLCC","把夜市的顏色帶進旅館","昨晚在雙子星塔前，嘉雯指著你拍的照片說：「你拍的都是顏色。」今天你把兩塊布樣放上旅館的藤椅。採購想在開幕前換一批抱枕。",
    {W:"Jia Wen · 嘉雯",W2:"Nadia · 旅館採購"},[
      ["That gold reminds me of the lights over the satay grill last night.", "那個金色讓我想起昨晚沙嗲烤爐上方的燈。","W"],
      ["I love it here, but our lobby looks very different after dark. What would you suggest?", "在這裡看很漂亮，但大廳天黑後看起來很不一樣。你會怎麼建議？","W2"],
    ],[
      reply("klcc-light","等入夜再看",[
        ["Could we put both samples on this chair and check them again after dark?", "可以把兩塊布樣都放在這張椅子上，等天黑再看一次嗎？","M"],
        ["Yes, the lamps make some yellows look orange.", "可以，燈光會讓有些黃色看起來偏橘。","W2"],
        ["Shall I take a photo from the same spot tonight?", "我今晚要不要站在同一個位置再拍一張？","W"],
      ],"after dark 是入夜後。比較前先固定椅子和位置，只換光線。","請對方用大廳平常的燈光比較。","Let’s compare them under the lights you normally use at night."),
      reply("klcc-care","先看怎麼清洗",[
        ["Before we pick a color, how often do you wash the covers?", "選顏色之前，想請問你們多久清洗一次抱枕套？","M"],
        ["We spilled coffee on one this morning. Could we test a spare cover?", "早上才有一個沾到咖啡。可以拿備用套測試嗎？","W2"],
        ["I can ask housekeeping which detergent they use.", "我可以問房務用哪種洗劑。","W"],
      ],"spare 指備用的。先核對洗程和洗劑，別直接保證不褪色。","請房務先洗一個樣品確認顏色。","Could we wash one sample first and check the color?"),
      reply("klcc-trial","先試大廳一角",[
        ["Could we try one seating area before you place the full order?", "整批下單前，能不能先試一個座位區？","M"],
        ["That sounds good. How many chairs are in that corner?", "聽起來不錯。那個角落有幾張椅子？","W"],
        ["Six. If I approve those, can you deliver all sixty by opening night?", "六張。如果這六個我同意了，你能在開幕當晚前交齊六十個嗎？","W2"],
      ],"同意試做六個，仍需另查整批布量、產能與運送時間。","先說明要查哪些資料，別先答應到貨。","I’ll check fabric availability and transit time before I confirm a delivery date."),
    ],"先問清楚大廳怎麼使用，再決定要測什麼。","買家想要你當場答應整批到貨。先提出試做，再說明交期仍要確認。","Let’s start with a trial. I’ll check the production schedule before confirming delivery."),
);

// Buenos Aires · The Photograph Without a Date
const atelierCast={M:"你 · Kai",M2:"Mateo · 裁縫"};
lessons.push(
  { ...localLesson("baires","cafe","San Telmo","你認得這條街嗎？","你是台灣攝影師林凱（Kai）。剛買的舊相機包裡，夾著一張女子走過街角的背影照。咖啡館裡，你把照片遞給對桌的男人。",[
    ["Excuse me. Does this street look familiar to you?","不好意思，你覺得這條街眼熟嗎？","M"],
    ["Familiar? I used to live right above that café.","眼熟？我以前就住在那間咖啡館樓上。","M2"],
    ["There’s no date on the back. Do you recognize the dancer?","背面沒寫日期。你認得這位舞者嗎？","M"],
    ["I can’t see her face. But that little moon on her shoulder... I stitched it by hand.","看不清她的臉。可她肩上那彎小月亮……是我一針一線繡的。","M2"],
  ],"look familiar 是「看起來眼熟」，recognize 才是「認出來」。先問熟不熟悉，對方不必立刻給你肯定的答案。","你在舊書裡找到一張照片，想問店主能不能認出背景裡的建築。","Does the building in the background look familiar to you?"),cast:atelierCast },
  { ...localLesson("dorrego","travel","Plaza Dorrego","海報上的金月亮","週日午後，裁縫 Mateo 帶你穿過多雷戈廣場的古董市集。在一疊舊節目單旁，你看見一張探戈海報。",[
    ["Wait. Isn’t that the same dress?","等一下，那不是同一件舞衣嗎？","M"],
    ["It is. That’s my sister, Rosa. This was her very first show.","沒錯。那是我妹妹 Rosa。這是她第一次登台。","M2"],
    ["Could we ask the vendor if we can take a picture of the poster?","我們可以先問攤主能不能拍這張海報嗎？","M"],
    ["Good idea. My niece is dancing tonight. She’s never seen this picture of her mother.","好主意。我外甥女今晚演出，她沒見過媽媽這張照片。","M2"],
  ],"Isn’t that…? 帶著一點驚喜，邀對方一起確認。回覆 It is. 就是「對，是那一件」。","你發現攤位裡有張老海報。直接向攤主徵求拍照許可。","Would it be all right if I took a photo of this poster?"),cast:atelierCast },
  { ...localLesson("milonga","friends","La Milonga","相機先放一邊","傍晚，Mateo 的外甥女 Lucía 在舞會上看完照片，把手機還給你。樂隊拉起下一首曲子，她朝舞池點了點頭。",[
    ["Are you asking me to dance?","你是在邀我跳舞嗎？"],
    ["Unless you’d rather dance with that camera.","除非你比較想跟那台相機跳。"],
    ["I’d love to. Just so you know, I’ve never done this before.","好啊。先說一聲，我以前沒跳過。"],
    ["Then let’s just walk to the music. That’s how my mom taught me.","那我們先跟著音樂走就好。我媽媽就是這樣教我的。"],
  ],"Just so you know… 很適合接在答應邀請之後，輕鬆說出自己的顧慮。也可以用 sit this one out 婉拒這一曲。","你還有點緊張，想先看一首，下一首再加入。","Could I sit this one out and join you for the next one?"),cast:{M:"你 · Kai",W:"Lucía · 舞者"} },
  discussion("hemline","Backstage","開演前的四十分鐘","Lucía 今晚要穿媽媽當年的舞衣。裙襬卻裂開了。你原本要替她拍登台照，現在得幫兩人排出修補、試跳和拍攝的先後。",
    {...atelierCast,W:"Lucía · 舞者"},[
      ["The hem just tore. Can we still get the photos before the show?","裙襬剛剛裂了。開演前還能拍照嗎？","W"],
      ["We’ve got forty minutes. I need to see how far the tear goes.","還有四十分鐘。我得先看看裂了多長。","M2"],
    ],[
      reply("hemline-first","把試跳排在拍照前",[
        ["Can we check the hem first and save the photos for later?","我們能先檢查裙襬，照片晚點拍嗎？","M"],
        ["Yes. I’ll pin it now, but I need to stitch it before she moves.","好。我先用別針固定，她開始動之前得縫好。","M2"],
        ["Let me try a turn once the pins are out and the seam is secure.","別針都取下、縫線確認牢靠後，讓我試轉一圈。","W"],
      ],"save something for later 是先把一件事留到稍後。攝影師能調整拍攝順序，修好與否交由裁縫確認。","告訴兩人，你可以等試跳完再拍照。","I can wait until after the movement check to take the photos."),
      reply("hemline-cost","問清楚急件費用",[
        ["Would there be an extra charge for a rush repair?","趕著修好會另外收費嗎？","M"],
        ["Only if I need help. I’ll check the seam and give you an estimate first.","只有需要請人幫忙才會。我先檢查縫線，再估個價。","M2"],
        ["Please check with me before you bring anyone else in.","要再找人之前，請先問過我。","W"],
      ],"an estimate 是估價。問出可能的加價條件後，要把決定留給付款的人。","請裁縫先向舞者確認額外費用，再開始加項。","Could you clear any extra charges with her before you go ahead?"),
      reply("hemline-backup","改拍一張特寫",[
        ["What if we take a close-up of the gold moon while you check the hem?","你檢查裙襬時，我先拍一張金月亮的特寫，如何？","M"],
        ["I’d love that. My mother used to touch it before every show.","好啊。媽媽以前每次登台前都會摸一下它。","W"],
        ["I can check the hem on the table. Just leave me room to work.","我可以在桌上檢查裙襬。留點空間給我就好。","M2"],
      ],"What if we…? 提出一個不影響修補的替代方案。close-up 是局部特寫。","說明你現在能拍細節，全身照等舞衣準備好再拍。","I can get the detail shots now. We’ll wait until the dress is ready for the full-length ones."),
    ],"把自己能安排的拍攝和還要確認的修補進度分開說。","舞者希望你保證開演前能拍好。告訴她你能調整的部分和要等誰確認。","I can move the photo session, but I need Mateo to confirm when the dress will be ready."),
);

// Lisbon · The Last Swallow
const tilePainter={M:"你 · Ze",W:"Teresa · 彩磚畫師"};
lessons.push(
  { ...localLesson("lisbon","travel","Elétrico 28","可以跟你一起下車嗎？","你是台灣烘焙師阿澤。老同學 Inês 邀你來里斯本幫忙重開家裡的餅店。電車進站了，一位銀髮女士抱著一小包東西，紙角露出一截藍尾巴。",[
    ["Excuse me. Is this the right tram for the lookout in Alfama?","不好意思，去阿爾法瑪的觀景台是搭這班電車嗎？"],
    ["It is. I’m getting off there, just past the bend.","對。我也在那裡下車，就在轉彎過去一點。"],
    ["Mind if I follow you when you get off? I’m looking for a bakery with blue birds on the wall.","我可以跟你一起下車嗎？我在找一家牆上有藍色小鳥的餅店。"],
    ["Swallows. I painted every single one of them.","是燕子。每一隻都是我畫的。"],
  ],"Mind if I…? 是口語裡徵求同意的問法。加上 when you get off，讓對方知道你只想跟著下車認站。","你怕下錯站，請同車乘客在快到時提醒你。","Could you let me know when we’re getting close?"),cast:tilePainter },
  { ...localLesson("nata","cafe","Pastel de Nata","第一爐，先留兩個","餅店裡，Inês 把剛出爐的葡式蛋塔推到你面前。你正想拿一個，卻發現瓷磚牆上空了一格。剛才那位女士是她的外婆。",[
    ["Can I try one while it’s still warm?","我能趁熱嚐一個嗎？","M"],
    ["Go ahead. Just leave two for my grandmother. She likes hers with cinnamon.","吃吧。記得給外婆留兩個。她喜歡撒肉桂。","W2"],
    ["Two? Is she expecting someone?","兩個？她在等誰嗎？","M"],
    ["She won’t tell me. She just keeps asking if the little table by the door is still there.","她不肯說，只一直問我門邊那張小桌子還在不在。","W2"]
  ],"She likes hers with cinnamon. 裡的 hers 指她那份蛋塔。換成自己的口味，可以說 I like mine plain. 數量聽來有點意外，重複 Two? 就能自然接著問。","替朋友留兩個蛋塔，一個撒肉桂，一個原味。","Could you set two aside, one with cinnamon and one plain?"),cast:{M:"你 · Ze",W2:"Inês · 店主"} },
  { ...localLesson("azulejo","friends","Atelier de Teresa","這隻燕子飛反了嗎？","午後，Teresa 帶你到樓上的工作室。從窗邊看出去，紅瓦一路鋪到塔霍河。她拆開早上的紙包，燕子的頭卻朝著另一邊。",[
    ["Did you mean to paint this one facing the other way?","你是刻意把這一隻畫成朝另一邊的嗎？"],
    ["Of course. All the others are flying out to the river.","當然。其他的都往河邊飛。"],
    ["So where’s this one going?","那這一隻要去哪裡？"],
    ["Home. My granddaughter finally came back to open the bakery. This one’s hers.","回家啊。我的外孫女終於回來開餅店了。這隻是畫給她的。"],
  ],"Did you mean to…? 是先問用意。看到作品有個地方和其他地方不同，別急著說 You got it wrong. 聽完再追問，故事才有機會出來。","你發現店裡的一張椅子特別矮，想知道是不是刻意挑的。","Did you mean to pick a lower chair for this table?"),cast:tilePainter },
  discussion("forno","A Padaria","開幕那天，還剩幾個蛋塔？","旅館想在開幕當天早上八點前收到 120 個蛋塔。你負責排烤爐，Inês 負責接單。第一爐最多 72 個，第二爐時間和送貨車都還沒確認。",
    {...tilePainter,W2:"Inês · 店主"},[
      ["The hotel wants a hundred and twenty tarts by eight. Can I say yes?","旅館八點前要一百二十個蛋塔。我能答應嗎？","W2"],
      ["And what will we serve the people waiting outside our own door?","那排在我們店門口的人要吃什麼呢？","W"],
    ],[
      reply("forno-time","先問八點的意思",[
        ["Do they need all the boxes at the hotel by eight, or can they pick them up here?","是八點前所有盒子都要送到旅館，還是他們可以來店裡取？","M"],
        ["They said delivery. I’ll ask when the first guests sit down.","他們說要送到。我來問第一批客人幾點入座。","W2"],
        ["Allow time for packing, too. Those boxes don’t fold themselves.","也要留時間裝盒。盒子可不會自己摺好。","W"],
      ],"by eight 只說明截止時間。加上 at the hotel 或 ready for pickup，才分得出送達和備妥。","先核對裝盒和車程，再回覆送達時間。","I’ll check packing and travel time before I confirm when we can deliver."),
      reply("forno-split","試談分兩批送",[
        ["Would the hotel consider taking sixty first and the rest later?","旅館願不願意先收六十個，剩下的晚點送？","M"],
        ["That would leave twelve from the first batch for the shop.","那樣第一爐就剩十二個給店裡。","W"],
        ["I can ask. What time could the second batch actually get there?","我可以問問。第二爐實際幾點送得到？","W2"],
      ],"第一爐做滿 72 個才會剩 12 個。Would they consider…? 只是在提方案，還要等旅館同意，也得確認第二爐與第二趟車。","請店主先問能否分批，你去查第二爐的時間。","Could you ask about a split delivery while I check the second batch?"),
      reply("forno-reserve","先替街坊留一盤",[
        ["What if we set aside twenty-four for the shop before we reply?","回覆前，我們先替店裡留二十四個，怎麼樣？","M"],
        ["Then the hotel could get forty-eight at most from the first batch.","這樣第一爐最多只能給旅館四十八個。","W2"],
        ["That’s if every tart comes out right. Shall we do a test run?","那還得每一個都烤得好。要不要先試烤一次？","W"],
      ],"at most 是上限。試烤前只有理論數量，不能把 48 個當成已確認交貨量。","告訴店主先試烤，再回覆第一批能交多少。","Let’s do a test run before we promise a quantity for the first delivery."),
    ],"先拆開數量、時間和取貨方式。你能查排程，能不能接單還要由店主確認。","旅館等著答覆。告訴店主你要先核對烤爐和送貨時間。","Let me check the oven schedule and delivery time before we say yes."),
);

// Istanbul · The Second Glass of Tea. M remains the learner slot.
const claire={M:"你 · Claire",M2:"Emir · 燈具設計師",W2:"Leyla · 玻璃工藝師"};
lessons.push(
  { ...localLesson("istanbul","travel","Bosphorus Ferry","這個位子有人坐嗎？","你是台灣錄音師許若晴，正在收集伊斯坦堡的聲音。渡輪上，一個男人把第二杯茶推向你。看見你的耳機，他又把手縮了回去。",[
    ["Is this seat taken?","這個位子有人坐嗎？","M"],
    ["I was saving it for someone. I thought that was you.","我在替人留位子。我還以為你就是她。","M2"],
    ["Well, I hope I haven’t disappointed you.","那我希望沒讓你太失望。","M"],
    ["That depends. Do you like tea?","那得看你喜不喜歡喝茶了。","M2"],
  ],"Is this seat taken? 是自然的問座位方式。I hope I haven’t disappointed you. 帶點自嘲，適合對方已經露出笑意時。","你想坐靠窗的位置，但不確定對方是不是在等人。","Are you saving the window seat for someone?"),cast:{M:claire.M,M2:claire.M2} },
  { ...localLesson("lokum","cafe","Mısır Çarşısı","哪一塊甜得剛剛好？","原來 Emir 等的是旅館採購。她錯過了船，把會面改到傍晚。下船後，他帶你穿過香料市場，替工坊的 Leyla 挑一盒土耳其軟糖。",[
    ["Which one would you pick for someone who doesn’t like things too sweet?","如果對方不喜歡太甜的東西，你會選哪種？","M"],
    ["The pistachio one. Try a piece before you decide.","開心果的。決定之前先嚐一塊。","M2"],
    ["I like the crunch. What’s the pink one next to it?","我喜歡咬下去脆脆的口感。旁邊粉紅色的是什麼？","M"],
    ["Rose. That’s her favorite, actually. Let’s get half of each.","玫瑰。其實那才是她最喜歡的。我們各買一半吧。","M2"],
  ],"the crunch 指咬下去的脆感。問旁邊那款用 the pink one 就好，不必一直重複 Turkish delight。","你想買小盒的，兩種口味各半。","Could I get a small box, half rose and half pistachio?"),cast:{M:claire.M,M2:claire.M2} },
  { ...localLesson("mosaic","friends","Karaköy","可以只錄玻璃的聲音嗎？","夕陽照進 Leyla 的工坊。她把一小片玻璃放回盤子，清脆的一響，像早上茶匙碰到杯沿。你還沒按下錄音鍵。",[
    ["Would you mind if I recorded that sound?","我想錄下剛剛那個聲音，你介意嗎？","M"],
    ["Just the glass, or my voice, too?","只錄玻璃，還是連我的聲音也錄？","W2"],
    ["Just the glass. I’ll play it back for you before I use it.","只錄玻璃。我會先放給你聽，再決定怎麼用。","M"],
    ["All right. Come a little closer. Listen to the blue pieces.","好啊。再靠近一點。聽聽那些藍色碎片。","W2"],
  ],"Would you mind if I…? 先徵求同意。對方限定只錄玻璃，就別把談話一起錄進去。公開使用前還要另問。","你想在展覽裡使用這段聲音，請對方聽完後再決定。","Could you listen to this and let me know if I can use it in the exhibition?"),cast:{M:claire.M,W2:claire.W2} },
  discussion("lanterns","Hotel Lobby","開幕前，能先亮幾盞燈？","你替旅館開幕展做聲音設計，也幫兩人整理英文回覆。採購希望週五收到 24 盞燈。只有 6 盞已通過工坊檢查，色差與送貨時間仍待確認。",
    claire,[
      ["The hotel wants all twenty-four lamps here by Friday. What should we tell them?","旅館希望二十四盞燈最晚星期五全部送到。我們該怎麼回？","M2"],
      ["Only six have passed inspection. And look at these two shades of blue.","只有六盞通過檢查。再看看這兩種藍。","W2"],
    ],[
      reply("lanterns-color","先確認兩種藍",[
        ["Could we show the buyer both shades under these lights?","我們可以在這裡的燈光下讓買家看兩種藍嗎？","M"],
        ["Good. They look closer in daylight than they do here.","好。這兩種藍在日光下看起來比這裡接近。","W2"],
        ["I’ll ask her to mark the range she can accept.","我會請她標出能接受的範圍。","M2"],
      ],"both shades 是兩種色調。買家還在比較時，別把其中一片當成整批認可的標準。","請對方書面確認可接受的色差範圍。","Could you confirm the acceptable color range in writing?"),
      reply("lanterns-six","先談大廳的六盞",[
        ["Would six be enough for the lobby on opening night?","開幕當晚，大廳先放六盞夠嗎？","M"],
        ["Maybe. I’ll check where they want the first six.","有可能。我會問他們第一批六盞想放在哪裡。","M2"],
        ["I still need to pack them. Has anyone booked a van?","我還得裝箱。有人訂好車了嗎？","W2"],
      ],"通過檢查和能夠送達是兩件事。先確認分批是否可行，再核對包裝與車程。","請先確認第一批送貨時間，另外十八盞還在檢查。","Let’s check delivery for the first six. The other eighteen are still under review."),
      reply("lanterns-time","只約回覆時間",[
        ["Can we send an update by noon tomorrow instead of promising delivery?","我們能不能約好明天中午前回報進度，先不承諾送達？","M"],
        ["I can finish checking the glass by ten. I can’t promise all of it will pass.","我十點前可以檢查完玻璃，但沒辦法保證全部通過。","W2"],
        ["I’ll check transport. Let’s put both answers in the same message.","我來查運輸。兩個結果一起回覆。","M2"],
      ],"by noon 修飾 send an update，買家收到的是檢查進度和運輸資訊。","告知採購你們明天中午會回報，但週五送達還未確認。","We’ll update you by noon tomorrow. Friday delivery is still unconfirmed."),
    ],"把能控制的下一步說清楚。工坊檢查、買家驗色和到貨承諾要分開。","先把六盞已通過檢查的狀態說清楚，再說要向誰查車程。","Six have passed inspection. I’ll check with the driver before confirming delivery."),
);

// New Orleans · Don't Pack Up Yet
const printmakers={M:"你 · Yuan",W:"Del · 版畫家"};
lessons.push(
  { ...localLesson("nola","travel","St. Charles Avenue","傘下還有一個位子嗎？","你是來紐奧良參加版畫市集的台灣插畫家阿元。聖查爾斯大道突然下起大雨，電車還沒到，你懷裡的畫筒已經開始滴水。",[
    ["Mind if I squeeze in under your umbrella?","介意我擠一下，跟你一起撐傘嗎？"],
    ["Come on in. What’s in that tube that’s worth getting soaked for?","快進來。筒子裡是什麼寶貝，值得你淋成這樣？"],
    ["My prints. I’ve got a table at the art market. Do you know the way?","我的版畫。我在藝術市集有個攤位。你知道怎麼去嗎？"],
    ["I should hope so. I’m at the table next to yours.","我當然得知道了。我的攤位就在你隔壁。"],
  ],"squeeze in 是擠進一個小空間。Del 說 I should hope so. 時是在逗你，意思接近「我可不能不知道」。","電車來了。旁邊的乘客挪了挪袋子，你想問能不能坐進去。","Mind if I squeeze in next to you?"),cast:printmakers },
  { ...localLesson("beignets","cafe","French Quarter","糖粉沾到了嗎？","法國區的咖啡館裡，剛炸好的貝涅甜甜圈蓋著厚厚一層糖粉。Del 把餐巾遞給你，指了指你新買的棕色背心。",[
    ["How do you eat one of these without getting sugar everywhere?","這個要怎麼吃，才不會弄得到處都是糖粉？"],
    ["You don’t. Just don’t breathe in when you take a bite.","辦不到。咬下去的時候，記得別吸氣。"],
    ["Too late. Does it show?","太遲了。看得出來嗎？"],
    ["Only when you stand up. Or sit down. Here, take another napkin.","只有站起來的時候。還有坐下來的時候。來，再拿張餐巾。"],
  ],"Does it show? 可以問衣服上的痕跡明不明顯，也可以問心情是不是寫在臉上。回答第一句就停一下，笑點在後半句。","上台前你有點緊張，想問朋友看不看得出來。","I’m a little nervous. Does it show?"),cast:printmakers },
  { ...localLesson("linocut","friends","Print Studio","為什麼留一塊空白？","雨還沒停。Del 帶你去她的小工作室晾畫，掀起一張剛印好的街景。紙上的店面、欄杆都有了，騎樓下卻空著一塊。",[
    ["Did you leave that space blank on purpose?","你是故意把那一塊留白的嗎？"],
    ["I did. I’m waiting to see who walks into the picture.","對啊。我在等，看誰會走進這幅畫。"],
    ["What if nobody comes out in this rain?","如果這麼大的雨，沒人出門呢？"],
    ["Somebody did. He got powdered sugar all over his vest.","已經有人出門啦。他把背心弄得全是糖粉。"],
  ],"on purpose 是「特地、故意」。問藝術家是不是刻意留白，比直接說漏印了一塊更能打開話題。","朋友的海報只用了兩個顏色。問他是不是刻意這麼做。","Did you use just two colors on purpose?"),cast:printmakers },
  discussion("rainplan","The Art Market","換到騎樓，客人找得到嗎？","開市前半小時，主辦人 Nia 提議把版畫攤移到有遮雨棚的走廊。你和 Del 已各付一個攤位的費用。位置、加價和通知客人，哪件事要先問？",
    {...printmakers,W2:"Nia · 市集主辦人"},[
      ["I can get you under the awning, but there’s only one table left. Are you in?","我能讓你們搬到雨棚下，但只剩一張桌子了。要搬嗎？","W2"],
      ["We paid for two tables. And people are expecting us by the fountain.","我們付了兩張桌子的錢。客人還以為我們在噴泉旁邊。","W"],
    ],[
      reply("rainplan-space","先量量桌子",[
        ["How wide is the table, and can we keep the prints away from the rain?","桌子有多寬？版畫能放在淋不到雨的地方嗎？","M"],
        ["Six feet across. The end by the steps still gets wet.","六英尺寬。靠階梯那頭還是會淋到。","W2"],
        ["Let’s lay out one print each and see how much dry space we actually have.","我們各擺一張畫，看看真正能保持乾燥的地方有多大。","W"],
      ],"six feet across 是整張桌子的寬度。先確認可用面積，還要留出包裝和收款空間。","提議先試擺，再決定能不能共用。","Could we try the layout before we agree to share?"),
      reply("rainplan-fee","兩份攤租怎麼算",[
        ["If we share one table, what happens to the second fee?","如果我們共用一張桌子，第二筆攤租怎麼處理？","M"],
        ["I’d rather have a refund than a credit for next time.","比起下次折抵，我比較想要退款。","W"],
        ["I can request a refund, but the market manager has to approve it.","我可以申請退款，但得由市集經理核准。","W2"],
      ],"request a refund 是提出申請。先問誰會確認、何時回覆，別把申請當成已退款。","你要回覆搭檔。說明主辦人能申請，但退款還沒核准。","She can put in a request, but the refund hasn’t been approved yet."),
      reply("rainplan-sign","把黃傘當路標",[
        ["Could we put a sign by the fountain and use the yellow umbrella as a landmark?","可以在噴泉旁放指示牌，用黃傘當路標嗎？","M"],
        ["I’ll check with the manager about the sign. Where will the umbrella be?","牌子得先問經理。你們會把傘放在哪裡？","W2"],
        ["Right by our table. I’ll tie it to the railing so it won’t blow away.","就在桌子旁邊。我會把傘綁在欄杆上，免得吹走。","W"],
      ],"landmark 也可以是約好辨認的物件。指示牌尚待同意，別先告訴客人已經立好。","告訴客人到雨棚下找黃傘。","Look for the yellow umbrella under the awning."),
    ],"Are you in? 是在問你是否參加。先確認共用的條件，再和搭檔決定。","主辦人要你立即決定。先請她保留桌子五分鐘，讓你和搭檔討論。","Could you hold the table for five minutes while I check with my partner?"),
);

const makers = {M:"你 · Wei", W:"Luz · 織品設計師"};
lessons.push(
  {...localLesson("cdmx","cafe","Alameda Central","綠的真的比較不辣嗎？","你是來選家飾的阿維。Luz 約你在阿拉梅達中央公園旁吃 chilaquiles。酥脆玉米片淋上醬汁，一旁還有一碗紅醬。",[
    ["Is the green sauce milder than the red one?","綠醬比紅醬不辣嗎？"],
    ["Not today. Try a drop of each before you decide.","今天可不是。各試一滴再決定吧。"],
    ["Could I have the sauce on the side?","可以把醬另外放嗎？"],
    ["Good call. See that red flower on my bag? Let’s see if you can spot it again today.","這樣好。看到我袋子上的紅花了嗎？看看今天還能不能找到它。"],
  ],"milder 是比較不辣。on the side 是請店家把醬分開放，跟少放一點不一樣。","想試兩種醬，又怕玉米片泡軟。請店家把兩種醬都分開放。","Could I get both sauces on the side?"),cast:makers},
  {...localLesson("fresco","friends","Palacio de Bellas Artes","別急著告訴我答案","美術宮裡，Luz 停在一幅描繪市集的壁畫前。你先注意到一雙手，才發現手裡有朵紅花。",[
    ["What caught your eye first?","你第一眼注意到什麼？"],
    ["The woman near the edge. What do you think she’s holding?","邊上那個女人。你覺得她手裡拿著什麼？"],
    ["It looks like the flower on your bag. Is it a dahlia?","很像你袋子上的花。是大理花嗎？"],
    ["That’s what I see, too. My grandmother used to stitch them on everything.","我看也像。以前我外婆什麼都愛繡上大理花。"],
  ],"What caught your eye? 問的是什麼吸引了對方的目光。看不清楚時，用 It looks like… 留下討論空間。","同行的朋友在展廳裡看了很久。問問哪幅畫吸引了她。","Which painting caught your eye?"),cast:makers},
  {...localLesson("dahlia","travel","La Ciudadela","可以拍下這朵花嗎？","走進 La Ciudadela 手工藝市集，阿維找到一只繡著紅色大理花的抱枕套。他想讓台北的合夥人看看針腳。",[
    ["Would it be okay to take a close-up of the stitching?","可以近拍這些針腳嗎？"],
    ["Who would the photo be for?","照片是給誰看的？"],
    ["Just my business partner in Taipei. I won’t post it anywhere.","只給我在台北的合夥人看。我不會公開貼出來。"],
    ["That’s fine. Let me turn it over. My grandmother always checked the back first.","那可以。我翻過來給你看。外婆總是先看背面。"],
  ],"a close-up 是特寫。先說明照片要給誰看。對方同意私下分享，並不等於可以用來做廣告。","你想把剛拍的照片放上店裡的網站，重新問一次授權。","May we use this photo on our store’s website?"),cast:makers},
  discussion("pilotorder","Luz’s Studio","十二件，算一張訂單嗎？","夕陽照進工作室。Luz 的夥伴 Inés 管排程，台北團隊還沒核准採購。保留刺繡細節、樣品費與出貨時間，先釐清哪件事？",
    {...makers,W2:"Inés · 工作室夥伴"},[
      ["I can fit twelve cushion covers into our schedule. Should I book the slot?","排程還能做十二件抱枕套。要我把時段訂下來嗎？","W2"],
      ["Each flower is stitched by hand. No two will look exactly alike.","每朵花都是手繡的。沒有兩朵會一模一樣。","W"],
    ],[
      reply("pilotorder-range","先看手工差異",[
        ["Before we commit, could you show us how much the flowers might vary?","決定之前，可以讓我們看看花樣的差異範圍嗎？","M"],
        ["Here are two. Look at the petals along the edge.","這裡有兩件。你看邊緣的花瓣。","W"],
        ["I can send photos of both for your team to review.","我可以寄兩件的照片讓你們團隊評估。","W2"],
      ],"vary 指有差異。拿實例向團隊確認可接受的範圍，不要求手繡品完全一致。","請對方先以照片呈現可接受的差異範圍。","Could you show the range in photos before we decide?"),
      reply("pilotorder-cost","問清樣品費",[
        ["Could you quote one sample and shipping separately before we decide?","我們決定前，可以分開報一件樣品的價格和運費嗎？","M"],
        ["Of course. The sample fee would only be credited on an order of twenty or more.","可以。訂二十件以上才能折抵樣品費。","W2"],
        ["So a trial order of twelve wouldn’t qualify.","所以十二件的試單不符合折抵條件。","W"],
      ],"quote 是請對方報價，還沒請她製作。折抵門檻是二十件，試算十二件時，別先扣掉樣品費。","回覆你在等團隊核准，不要先做樣品。","Please wait for our approval before making the sample."),
      reply("pilotorder-time","先問排程期限",[
        ["How long can you hold the slot without a commitment from us?","在我們還沒承諾下單的情況下，可以保留時段多久？","M"],
        ["Until noon tomorrow, local time. After that, I’ll need to check again.","當地時間明天中午以前。之後就要重新查了。","W2"],
        ["And that’s a window to decide, not a shipping date.","那是留給你們決定的時間，不是出貨日。","W"],
      ],"hold the slot 是暫留時段。要分清保留期限、出貨時間和到貨日期。","告訴合夥人，出貨日還沒確認。","We have until noon to decide, but the ship date is still open."),
    ],"book the slot 可能讓人開始排產。尚未核准時先釐清條件，別說 Go ahead。","請對方先提供十二件的書面報價，不要先排產。","Could you send a written quote for twelve without booking the slot?"),
);

// Evelyn uses the learner slot (M). Matteo and Isabella have independent voices.
const boatyard={M:"你 · Evelyn",M2:"Matteo · 木船修復師"};
lessons.push(
  {...localLesson("venice","travel","05:47 · Grand Canal","晚了十分鐘","你是來自台灣的聲音紀錄工作者林映秋（Evelyn）。離開廣播電台後，你帶著錄音機旅行。在大運河邊，木船修復師 Matteo 在你身旁停下腳步。",[
    ["Would you mind stepping back a little?","可以麻煩你稍微退後一點嗎？","M"],
    ["Oh, sorry. Are you recording the water?","喔，抱歉。你在錄水聲嗎？","M2"],
    ["Actually, I’m trying to record the silence.","其實，我想錄下這裡的寂靜。","M"],
    ["Then you’re about ten minutes too late.","那你大概晚了十分鐘。","M2"],
  ],"Would you mind 後面接動名詞，適合請陌生人幫個小忙。Matteo 在開玩笑，整座城已經醒了。","你決定留下對方剛才的笑話，只供自己回聽。開口徵求同意。","Would you mind if I kept that last bit for my own listening?"),cast:boatyard},
  {...localLesson("cicchetti","cafe","08:15 · Dorsoduro","先吃一口再告訴我","在小酒館的木吧檯旁，Matteo 推來一盤威尼斯小食 cicchetti。你指著一片抹了白色魚醬的烤麵包。",[
    ["What’s that white spread on the bread?","麵包上白色的抹醬是什麼？","M"],
    ["It’s whipped salt cod. Want to try some?","是打成泥的鹽漬鱈魚。想嚐嚐嗎？","M2"],
    ["Only if you promise not to tell me how it’s made until afterwards.","可以，只要你答應等我吃完再說怎麼做的。","M"],
    ["Deal. Listen to that crunch. Did you get it?","成交。聽聽那個喀嚓聲。你錄到了嗎？","M2"],
  ],"這道抹醬叫 baccalà mantecato。Only if… 是「只有在這個條件下才行」，朋友間也能拿來開玩笑。","朋友想請你吃另一塊。你答應，但要他一起分。","Only if you split it with me."),cast:boatyard},
  {...localLesson("squero","friends","14:30 · Squero","先聽，再下刀","在修船工坊裡，Matteo 讓你錄下木槌聲。牆上的老照片裡，他祖父也把耳朵湊近船身。兩下短的，一下長的。",[
    ["How do you know which pieces to replace?","你怎麼知道哪些木頭該換了？","M"],
    ["My grandfather used to say, “Listen before you cut.”","我祖父以前常說：「先聽，再下刀。」","M2"],
    ["Could you tap that spot again? I think I hear the difference.","可以再敲一次那個地方嗎？我好像聽得出差別了。","M"],
    ["There. That hollow sound. Now you know what I’m listening for.","就是那個空空的聲音。現在你知道我在留意什麼了。","M2"],
  ],"listen to the boat 是聽船身的聲音。listen for a hollow sound 則是特別留意某種聲音。","你在剪輯錄音。想問 Matteo 還有哪些聲音值得留意。","What else should I listen for?"),cast:boatyard},
  discussion("soundrights","18:20 · Hotel Terrace","那段聲音，誰能答應？","旅館創意總監 Isabella 剛聽完你們在露台上播放的木槌聲。Matteo 同意讓她試聽，雙方還沒談過廣告使用。現在由你回應。",
    {...boatyard,W2:"Isabella · 創意總監"},[
      ["We love the recording. Could we use it in our campaign?","我們很喜歡這段錄音。能用在我們的廣告裡嗎？","W2"],
      ["I said you could listen to it. I didn’t know it was for an ad.","我說可以讓你們試聽。我不知道是要做廣告。","M2"],
    ],[
      reply("soundrights-scope","先問用途與期限",[
        ["Before I agree, where would you run the ad, and for how long?","在我答應之前，能先說明廣告會在哪裡播、播多久嗎？","M"],
        ["Our Italian website for three months. We might want social media later.","先在我們的義大利網站放三個月。之後也許會想用在社群媒體上。","W2"],
        ["Could we discuss social media separately if that comes up?","如果之後要放社群，可以另外談嗎？","M2"],
      ],"run the ad 是刊登或播放廣告。詢問投放範圍不代表同意網站或社群使用。","請對方寫下網站、地區和期限，留待審閱。","Could you put the website, territory and duration in writing for us to review?"),
      reply("soundrights-consent","先聽工坊怎麼想",[
        ["Matteo, what would you be comfortable sharing?","Matteo，你願意分享錄音裡的哪些部分？","M"],
        ["Maybe the tapping. I’d like to keep the story about my grandfather private.","敲木頭的聲音也許可以。我想把祖父的故事留給自己。","M2"],
        ["Understood. Could we hear a version without any voices?","明白。能讓我們聽聽沒有任何人聲的版本嗎？","W2"],
      ],"be comfortable with 是問對方能接受的範圍。Matteo 只說也許，連敲擊聲都還沒獲准使用。","你願意準備一份試聽版，但還沒同意發布。","I can prepare a preview, but please don’t publish it."),
      reply("soundrights-terms","釐清費用、剪輯與署名",[
        ["What fee did you have in mind, and who would approve the final edit?","你們預計付多少費用？最後剪輯由誰核准？","M"],
        ["I’ll need to check the budget. We can send you a cut before it goes live.","預算得再確認。上線前可以給你們看一版。","W2"],
        ["I’d like a say in the edit, and I’d like the workshop credited.","我希望能參與剪輯決定，也希望工坊能被署名。","M2"],
      ],"看過剪輯和有權核准剪輯是兩件事。a say in the edit 表示希望對剪輯有發言權。","請對方把費用、署名和最終核准方式寫進提案。","Please include the fee, the credit and the approval process in your proposal."),
    ],"試聽、剪輯與公開使用要分開談。先說自己能做的下一步，再講清楚還不能答應什麼。","請對方寄來使用計畫。你會和 Matteo 討論，但現在不核准使用。","Please send us the plan. We’ll review it together, but we haven’t approved any use yet."),
);

// Vivian takes the learner slot, Zoe the second female voice.
const familyTrip={M:"你 · Vivian 雅雯",W2:"Zoe · 以晴"};
const rugStudio={...familyTrip,M2:"Youssef · 織毯師"};
lessons.push(
  {...localLesson("marrakech","cafe","08:10 · The Riad","地圖壓在茶壺下","你是台灣室內設計師陳雅雯。你花了三週安排這趟替旅館選品的旅行，女兒以晴卻在傳統庭院旅館的早餐桌上，把地圖拿來墊茶壺。",[
    ["Is that my map under the teapot?","茶壺底下那張是我的地圖嗎？","M"],
    ["Can we get lost today?","今天可不可以讓我們迷路一下？","W2"],
    ["I spent three weeks planning this trip.","我花了三個星期規劃這趟旅行耶。","M"],
    ["Exactly.","所以才要啊。","W2"],
  ],"get lost 在這裡是故意不照地圖走。Exactly 字面是「沒錯」，以晴卻用它把媽媽的理由反過來說。","你願意隨意逛逛，但得在三點前趕回來見織毯師。","Let’s wander for a bit, as long as we’re back by three."),cast:familyTrip},
  {...localLesson("madder","travel","11:35 · The Souks","不太像紅色","穿過香料攤和黃銅燈，陽光從棚頂的縫隙落在一匹布上。以晴放下相機，你的手還捏著布邊。",[
    ["Do you remember the curtains in Grandma’s living room?","還記得外婆客廳的窗簾嗎？","M"],
    ["The red ones?","紅色那一對？","W2"],
    ["They weren’t quite red.","不完全是紅色。","M"],
    ["You used to hide behind them. I could always see your feet.","你以前都躲在後面。我每次都看得到你的腳。","W2"],
  ],"not quite 表示很接近，卻還差一點。想起同一個房間，雅雯先想到顏色，以晴卻想到小時候跟媽媽捉迷藏。","你想買一小塊試色。先問布料一公尺多少錢，再問能否只買半公尺。","How much is this per meter? Could I buy just half a meter?"),cast:familyTrip},
  {...localLesson("woollight","friends","15:20 · The Workshop","同一張毯，三種光","Youssef 拉開工坊的窗簾。你重新看那張大菱紋織毯，以晴舉起底片相機，鏡頭卻對著你。",[
    ["Is that the same rug we saw a minute ago?","這是剛才看到的那一張毯子嗎？","M"],
    ["Same rug. Different light.","同一張毯，不同的光。","M2"],
    ["It looked warmer under the lamp.","剛才在燈下看起來更暖。","M"],
    ["Maybe that’s how you remember it, Mom.","媽，也許你記得的就是那個樣子。","W2"],
  ],"looked warmer 描述當時看起來的色調。說出光源，再比較顏色，對方才知道你是在哪種環境下看到的。","旅館房間用暖光。請對方讓你在相近的燈光下看同一張毯。","Could I see this rug under warm lighting, like in the hotel rooms?"),cast:rugStudio},
  discussion("rugorder","18:40 · The Rooftop","三十張，要多像才算一樣？","旅館考慮採購三十張手工織毯。你能談條件，還不能替旅館下單。屋頂露台上，Youssef 把兩份毛線色樣放在你面前。",
    rugStudio,[
      ["We can match the design, but I can’t promise every rug will be exactly the same shade.","花樣可以照做，但我不能保證每張毯子顏色完全相同。","M2"],
      ["Mom, the hotel rooms don’t all get the same light, either.","媽，旅館每個房間的採光也不一樣。","W2"],
    ],[
      reply("rugorder-range","先確認色差範圍",[
        ["Could we agree on an acceptable range of shades before placing an order?","下單前，我們能先談妥可接受的色差範圍嗎？","M"],
        ["I can send two swatches showing the lightest and darkest shades.","我可以寄兩塊色樣，分別代表最淺和最深的顏色。","M2"],
        ["Let’s ask the hotel to check both in the same room.","我們請旅館在同一間房裡比較這兩塊吧。","W2"],
      ],"agree on a range 是談容許範圍。色樣先交給旅館在約定光源下確認，不能把寄樣當作核准。","請對方等旅館書面認可兩塊色樣，先不要開工。","Please wait for the hotel’s written approval of both swatches before starting production."),
      reply("rugorder-trial","先問三張的試做費",[
        ["Could you quote a trial run of three, including delivery?","可以先報三張試做的價格，含運費嗎？","M"],
        ["Would those three count toward the thirty?","那三張會算在三十張裡面嗎？","W2"],
        ["Only if the hotel accepts them. I’ll list the trial cost separately.","要旅館接受那三張才算。我會把試做費用另外列出來。","M2"],
      ],"quote a trial run 是請對方估價。三張是否算入總數和試做費能否折抵，是兩個不同的問題。","追問試做費能不能抵貨款，不要先答應試做。","Would the trial fee be credited toward a later order?"),
      reply("rugorder-batch","分批交貨怎麼控色",[
        ["If we split the shipment, could all the wool come from one dye lot?","如果分批出貨，羊毛可以來自同一染批嗎？","M"],
        ["I’ll have to check how much wool we have. I can’t confirm the dates yet.","我要先查羊毛夠不夠，現在還無法確認日期。","M2"],
        ["And if we need a second dye lot, let’s see a new swatch first.","如果得用到第二個染批，就先看看新的色樣吧。","W2"],
      ],"a dye lot 指同一批染色的材料。分批出貨不等於一定要分批染色；同一染批也不保證手工成品完全相同。","請對方確認庫存後，分別列出兩批預計出貨日。","Once you’ve checked the stock, could you give us an estimated ship date for each batch?"),
    ],"match the design 是花樣一致，same shade 才是色調相同。先釐清再請旅館核准。","請 Youssef 寄來討論過的條件。說明你還在等旅館確認。","Please send me the terms we discussed. I still need the hotel’s approval."),
);

const classmates={M:"你 · Daniel",W:"Elena · 老同學"};
lessons.push(
  {...localLesson("prague","travel","08:05 · The Wrong Tram","搭錯的那班電車","你是台灣建築師 Daniel。電車門一開，有人叫了你的英文名字。上次聽見她這樣喊你，是二十八年前。",[
    ["Elena? Am I on the right tram for the castle?","Elena？去城堡是搭這班車嗎？","M"],
    ["Right stop. Wrong direction.","站是對的，方向反了。","W"],
    ["So I should cross the street?","所以我要過馬路去搭？","M"],
    ["Or you could buy me that coffee you owe me.","或者，你可以請我喝那杯欠了我的咖啡。","W"],
  ],"先用 Am I on the right tram for …? 問方向，再用 So I should …? 複述下一步。那杯咖啡，是老同學的邀請。","你改去河邊。確認是不是要在下一站下車。","So I should get off at the next stop for the river?"),cast:classmates},
  {...localLesson("twocoffees","cafe","09:15 · Two Coffees, Please","欠了二十八年的咖啡","你們在窗邊坐下。Elena 現在修復老電影。她把你當年寄給她的街景照推過來，背面有一個咖啡杯印。",[
    ["Two coffees, please. Do you still take sugar?","麻煩來兩杯咖啡。妳現在還加糖嗎？","M"],
    ["Not since you put salt in mine.","自從你把鹽加進我那杯就不加了。","W"],
    ["You kept that photo?","那張照片妳還留著？","M"],
    ["I kept the envelope, too. You drew me a map.","信封我也留著。你在上面給我畫了張地圖。","W"],
  ],"still 問現在是否還有這個習慣。You kept that photo? 用陳述句語序加上揚語調，帶出驚喜。","想起她以前常畫畫。問她現在還有沒有時間畫。","Do you still find time to sketch?"),cast:classmates},
  {...localLesson("stonebird","friends","14:20 · Where We Stood","石燕子還在","沿著信封上的鉛筆線走到小城區。你記得戲院旁邊有間咖啡館，眼前卻只看見一家書店。",[
    ["This used to be a cinema, didn’t it?","這裡以前是間戲院，對吧？","M"],
    ["What makes you think so?","你怎麼看出來的？","W"],
    ["See that swallow above the door? It’s in your photo.","看到門上那隻燕子嗎？妳那張照片裡也有。","M"],
    ["Then our café was next door. We’re standing right where you took it.","那我們常去的咖啡館就在隔壁。我們正站在你拍照的地方。","W"],
  ],"used to be 說以前的樣子，still 說留下的線索。先說你猜的，再讓對方看證據。","這裡以前是郵局。指給朋友看牆上還在的舊時鐘。","This used to be a post office. The old clock is still on the wall."),cast:classmates},
  {...discussion("lastframe","16:35 · The Last Frame","最後一格留給誰？","查理大橋上，一位攝影學生看見你的老相機，停下腳步。你看了一眼計數器。這卷底片還能拍一張。",
    {...classmates,M2:"Tomáš · 攝影學生"},[
      ["I have the same camera. How many shots do you have left?","我也有同一台相機。你還能拍幾張？","M2"],
      ["Just one. He’s been saving it all afternoon.","只剩一張。他已經留了整個下午。","W"],
    ],[
      reply("lastframe-river","拍下河面上的船",[
        ["Could we wait for that boat to catch the light?","能等那艘船駛進亮處嗎？","M"],
        ["I’ll step out of the way.","我讓開一點。","M2"],
        ["You always waited for something to move.","你總要等畫面裡有什麼動起來。","W"],
      ],"wait for 加上人或物，再接 to 和動詞，說出你在等哪個瞬間。","請朋友等到橋燈亮起再走。","Could we wait for the lamps to come on before we leave?"),
      reply("lastframe-portrait","先問 Elena 能不能拍她",[
        ["Would you mind if I took your picture?","妳介意我替妳拍張照嗎？","M"],
        ["Not at all. Just don’t tell me to smile.","不介意。只要別叫我笑就好。","W"],
        ["I’ll leave you two to it.","我就不打擾兩位了。","M2"],
      ],"Would you mind if I took …? 禮貌徵求同意。Not at all 在這裡是「完全不介意」。","她同意拍照。另問她是否願意讓你把照片放進展覽。","Would you mind if I included the photo in my exhibition?"),
      reply("lastframe-together","請路人幫你們合照",[
        ["Elena, shall we get one together?","Elena，一起拍一張好嗎？","M"],
        ["Yes. And this time, get in the picture.","好啊。這一次，你也要入鏡。","W"],
        ["I can take it if you like.","如果你們願意，我可以幫忙拍。","M2"],
      ],"shall we 把決定交給兩人。請路人拍合照時說 of us，才知道你也要入鏡。","接受他的好意，請他幫你們拍一張，把城堡也拍進去。","Could you take a picture of us with the castle in the background?"),
    ],"一格底片，三個選擇。練習請人稍等、先徵求同意，或邀老朋友合照。","你想請對方拍一張橫的合照。","Could you take a horizontal photo of us?"),area:"friends"},
);

// Vancouver · Four scenes from one fictional autumn day. The trial is an inquiry, not an order.
const vancouverCast={M:"Alex · 台灣織品業務",W:"Claire · 當地友人",M2:"Noah · 選物店主"};
lessons.push(
  {...localLesson("vancouver","travel","08:10 · Under the White Sails","白帆下等你","你是來溫哥華拜訪客戶的台灣織品業務 Alex。加拿大廣場的雨愈下愈大，手提袋裡還放著今天要展示的布樣。先和 Claire 確認碰面位置。",[
    ["Could we meet under the canopy? My sample bag is getting wet.","我們可以在遮雨棚下碰面嗎？我的樣品袋快濕了。","M"],
    ["I’m by the glass doors, just below the white sails. Can you see me?","我在白帆下方的玻璃門旁。你看得到我嗎？","W"],
    ["Yes, I can. Could you give me a minute to get there?","看到了。可以給我一分鐘走過去嗎？","M"],
    ["Of course. Let’s get those samples inside first.","當然。先把那些樣品拿進室內吧。","W"],
  ],"under the canopy 說的是在遮棚下；by the glass doors 則是更具體的地標。Could you give me a minute? 把「等一下」說成對方容易配合的請求。","你到了車站，但行李快被雨淋濕了。改約在售票處旁的屋簷下。","Could we meet under the canopy by the ticket office?"),cast:{M:vancouverCast.M,W:vancouverCast.W}},
  {...localLesson("granvillemarket","cafe","10:40 · Two Separate Bags","請把麵包分開包","格蘭維爾島公共市場裡飄著麵包香。Claire 買了蘋果，你選了一條麵包。店員拿起一個紙袋，你想請她分開包裝，免得麵包被壓壞。",[
    ["Could you pack the bread separately from the apples?","可以把麵包和蘋果分開包嗎？","M"],
    ["Sure. Would you like the bread sliced?","可以。麵包要切片嗎？","W"],
    ["Not this time, thanks. We’re taking it for a picnic.","這次不用，謝謝。我們想帶去野餐。","M"],
    ["No problem. I’ll put it in its own bag.","沒問題。我幫你另外裝一袋。","W"],
  ],"separately from 表示和另一樣東西分開。Would you like it sliced? 是問你是否需要店員切片。Not this time, thanks. 可以自然拒絕這次不需要的服務。","你想把一盒餅乾和一杯飲料分開裝，請店員不要放在同一袋。","Could you put the cookies and the drink in separate bags, please?"),cast:{M:vancouverCast.M,W:"市場店員"}},
  {...localLesson("seawallwalk","friends","13:20 · A Break in the Clouds","走水邊那一條","雨暫時停了。你和 Claire 到史丹利公園海堤散步。路面還濕著，單車從另一條路經過，你先確認走哪一側，再決定要不要繼續往前。",[
    ["Is this the walking path or the bike path?","這是步行道，還是自行車道？","M"],
    ["The walking path is closer to the water here. Let’s follow the signs.","這一段步行道比較靠水邊。我們照指示走吧。","W"],
    ["The clouds are breaking. Shall we walk a little farther?","雲散開了。我們再往前走一點好嗎？","M"],
    ["Sure, but let’s turn back if it starts raining again.","好，不過要是又下雨，我們就折返。","W"],
  ],"the clouds are breaking 指雲層散開、露出一點光。Shall we…? 用來提議一起做某件事；Let’s… if… 適合說明備用計畫。","朋友想再走一段，你提議如果風變大就折返。","Let’s walk a little farther, but turn back if the wind picks up."),cast:{M:vancouverCast.M,W:vancouverCast.W}},
  discussion("gastowntrial","17:10 · A Small Beginning","先談清楚，再寄樣","煤氣鎮一家虛構選物店裡，店主 Noah 想先試賣台灣桌墊。Claire 平常協助店主選品，她提醒你，今天只是詢問條件。你得以賣方身分回應，不替公司承諾價格、交期或補貨。",{...vancouverCast,W:"Claire · 選品顧問"},[
    ["I’d like to try twenty-four placemats, twelve in each color. Could you send a quote?","我想先試二十四張桌墊，每色十二張。可以寄一份報價嗎？","M2"],
    ["The packaging matters, especially if they’re shipped in wet weather.","包裝很重要，尤其是遇到潮濕天氣運送時。","W"],
  ],[
    reply("gastowntrial-pack","先確認內包裝",[
      ["Could we test the inner packaging before I quote?","我報價之前，可以先測試內包裝嗎？","M"],
      ["That would help. I’d want them to arrive dry and flat.","那會有幫助。我希望到貨時是乾燥、平整的。","M2"],
      ["Let’s check the packing requirements with your team first.","我們先和你的團隊確認包裝要求吧。","W"],
    ],"before I quote 意味報價還沒發出。test the inner packaging 是先驗證內包裝，不是保證防水。","客人希望運送過程不要受潮，你先確認內袋材質能否符合要求。","Could I check the inner bag material with our team before we quote?"),
    reply("gastowntrial-quote","確認報價範圍與規格",[
      ["Would a quote for twenty-four pieces, with packing and estimated shipping costs, be useful?","一份二十四件、列出包裝與預估運費的報價，會有幫助嗎？","M"],
      ["Yes, please include the product specifications as well.","會，也請列上產品規格。","M2"],
      ["It’s a quotation, not a confirmed order. We’ll review it first.","這是報價，不是已確認訂單。我們會先審閱。","W"],
    ],"Would … be useful? 先確認報價內容是否符合客戶需求。estimated shipping costs 是預估運費，不是已確認金額。","客人要兩種尺寸，你先請他確認每種數量，再回去核算成本。","Could you confirm the quantity for each size before I prepare the quote?"),
    reply("gastowntrial-restock","先查供應，再承諾交期",[
      ["Before I promise a restock date, could I check our production schedule?","在我承諾補貨日期前，可以先確認我們的生產排程嗎？","M"],
      ["Of course. I’d rather have a reliable date than a quick answer.","當然。我寧可等到可靠的日期，也不要一個太快的答案。","M2"],
      ["Please send us an update once the schedule is confirmed.","排程確認後，再請回覆我們最新資訊。","W"],
    ],"I’d rather have A than B 表示寧可選 A。once the schedule is confirmed 設定了下一個回覆條件，並不是已經承諾交期。","客戶問下個月是否可以補貨，你先確認原料供應，不立即承諾日期。","Could I check material availability before I confirm a restock date?"),
  ],"對方有試單意願，不等於訂單成立。選一種你最需要查清楚的條件，練習回應並留下下一步。","客人問是否本月底能出貨。不要直接答應，要求先確認生產排程。","Could I confirm the production schedule before I commit to a shipping date?"),
);

// Beijing • A printmaker brings her mother's drawing back to an old courtyard.
const inkCast={M:"林禾 · 台灣版畫師",M2:"沈師傅 · 紙本文物修復師"};
lessons.push(
  {...localLesson("beijing","travel","08:20 · A Red Gate","銀杏樹下的紅門","你是版畫師林禾。媽媽三十年前在北京畫過一張山水，背面只寫著「銀杏下，紅門」。今天沈師傅帶你找她當年借住的院子。",[
    ["Could this be the gate my mother wrote about?","這會是我媽媽寫的那扇門嗎？","M"],
    ["The color’s right. But there are three red gates in this alley.","顏色對了。可這條胡同有三扇紅門。","M2"],
    ["She said she could hear a bicycle bell from her window.","她說從窗邊聽得見自行車鈴。","M"],
    ["That was me. I used to deliver paper to her every Friday.","那是我。以前每個星期五都是我給她送紙。","M2"]
  ],"Could this be…? 帶著線索求證，保留猜錯的空間。used to + 原形動詞講過去常做的事。","你找到一家舊書店，問是否就是對方提過的那一家。","Could this be the bookshop you told me about?"),cast:inkCast},
  {...localLesson("paperlight","cafe","11:10 · Liulichang","琉璃廠，迎著光看紙","琉璃廠的紙店裡，沈師傅拿出兩張顏色相近的宣紙。你想試印一張自己的版畫，不想在母親的畫上試。",[
    ["Could I hold this sheet up to the light?","我可以把這張紙舉起來透著光看嗎？","M"],
    ["Go ahead. See those long fibers near the edge?","當然。看到邊上那些長纖維了嗎？","M2"],
    ["I do. Could I try a small piece before I buy a whole sheet?","看到了。買整張以前，可以先試一小片嗎？","M"],
    ["Here’s an offcut. Your mother always asked for two.","這是一張邊料。你媽媽以前總是要兩張。","M2"]
  ],"hold it up to the light 是把東西舉到光前看。an offcut 是裁切後剩下的一小塊材料。","想先比較兩種紙，請店家各給一小片試用。","Could I try a small piece of each before I decide?"),cast:inkCast},
  {...localLesson("paperbird","friends","14:35 · The Little Bird","折痕裡的小鳥","工作桌上，畫角有一道裂口。旁邊那個像墨點的小東西，讓沈師傅停了手。",[
    ["Could we leave that little mark alone?","那個小記號，可以先別動它嗎？","M"],
    ["Look closer. Can you make out a beak?","靠近看。看得出鳥嘴嗎？","M2"],
    ["A bird! I used to draw them on every letter I sent her.","是鳥！以前我每次寫信給她，都會畫一隻。","M"],
    ["She’d trace one onto a scrap of paper and tuck it into her sketchbook.","她會在小紙片上描一隻，夾在速寫本裡。","M2"]
  ],"leave it alone 是先別動它。make out 在這裡指費力辨認一個不太清楚的形狀。","請對方只修補裂口，保留旁邊的鉛筆線。","Could you mend the tear but leave the pencil line as it is?"),cast:inkCast},
  discussion("inkedition","17:20 · Twelve Prints","十二張，還不是訂單","策展人周寧想在展覽裡展出十二張複製畫。原畫是母親的作品，林禾只是帶來詢問修復。你要選擇先釐清哪件事。",{...inkCast,W2:"周寧 · 策展人"},[
    ["We’d love twelve prints for our exhibition. Could we open with them next month?","我們想為展覽做十二張複製畫。下個月開展時能用上嗎？","W2"],
    ["So far, we’ve only discussed repairing the original.","目前我們只談過修復原畫。","M2"]
  ],[
    reply("inkedition-permission","先問母親是否同意",[
      ["May I check with my mother before we discuss reproductions?","談複製之前，我可以先問問我媽媽嗎？","M"],
      ["Of course. I’ll send a written request explaining how we’d use the image.","當然。我會寄一份書面申請，說明圖像用途。","W2"],
      ["I’ll keep the original here for now.","原畫我先保管在這裡。","M2"]
    ],"詢問意願不等於取得授權。先確認權利人、使用範圍和書面許可，再談製作。","對方還想把圖放上網站。請他把這項用途另列在申請中。","Could you list online use separately in the request?"),
    reply("inkedition-proof","先釐清打樣範圍",[
      ["If we get permission, could we review one proof before discussing the full run?","如果取得許可，能不能先看一張校樣，再談整批印製？","M"],
      ["We could compare it with the original in daylight.","到時可以在日光下和原畫比對。","M2"],
      ["I’ll ask about the cost of a single proof first.","我先問一張校樣的費用。","W2"]
    ],"If we get permission 保留前提。一張校樣的詢價不等於授權打樣，也不包含整批印製。","只詢問一張校樣的費用，請對方先不要開印。","Could you quote for one proof without starting production?"),
    reply("inkedition-date","把開展日和交期分開",[
      ["What’s the installation date? I can’t confirm delivery until we have permission and a production schedule.","哪一天布展？取得授權和製作排程前，我無法確認交期。","M"],
      ["We install on the tenth. I’ll plan a backup in case the prints aren’t ready.","十號布展。我會準備備案，以防複製畫來不及。","W2"],
      ["I’ll check when the original will be ready for review.","我會查原畫何時能供檢視。","M2"]
    ],"布展日是對方的需求，不是你答應的交期。修復進度也不能代替製作排程。","先問最後收件日，別把它說成已確認的交期。","What’s the latest date you could accept delivery?"),
  ],"修復、複製許可、打樣、正式訂單與交期是不同的決定。先確認其中一個前提。","你收到展覽邀請，但還未取得書面授權，請對方暫停印刷。","Please hold off on printing until we have written permission."),
);

// Naha · an eight-seat kitchen and a ninth bowl.
const nahaCast={M:"阿凱 · 台灣廚師",W:"侑娜 · 潛水教練"};
lessons.push(
  {...localLesson("naha","cafe","09:10 · Makishi Market","這條魚真的這麼藍？","你是阿凱，準備在台灣開一間只有八個位子的麵店。妹妹侑娜在沖繩教潛水。兄妹倆好久沒一起逛市場了。",[
    ["Is that fish really that blue?","這條魚真的這麼藍嗎？","M"],
    ["It is! It’s a parrotfish. I see them when I dive.","真的！那是鸚哥魚。我潛水時會看到牠們。","W"],
    ["Can we take it upstairs and have it cooked?","可以帶到樓上請人料理嗎？","M"],
    ["Let’s ask how much they charge first.","我們先問問料理費怎麼算。","W"],
  ],"that blue 的 that 是「那麼」。have it cooked 指請別人料理。牧志市場有樓上代客料理的選擇，先問店家是否承接，再確認費用。","你想跟攤商確認，這個價錢有沒有包含樓上的料理費。","Does that price include the cooking fee upstairs?"),cast:nahaCast},
  {...localLesson("tsuboya","cafe","11:25 · Tsuboya Yachimun Street","碗邊的那一抹藍","壺屋陶街上，陽光從紅瓦屋簷下照進小店。侑娜低頭看著海綠色的淺碗，阿凱掂了掂手裡的深碗。碗邊那抹藍，像極了早上那條魚。",[
    ["What does that word on the sign mean?","招牌上的那個詞是什麼意思？","M"],
    ["It’s the Okinawan word for pottery.","那是沖繩話裡「陶器」的意思。","W"],
    ["Would this bowl be deep enough for noodles?","這只碗拿來盛麵夠深嗎？","M"],
    ["Try holding it with both hands. Now imagine it full of broth.","你用兩隻手捧捧看。再想想盛滿湯的重量。","W"],
  ],"やちむん（yachimun）是沖繩話裡的陶器。壺屋的製陶傳統可以追溯到琉球王國時期。deep enough for… 用來衡量是否適用。","想買幾只陶碗，先確認疊放時能不能收進店裡的架子。","Would these fit on the shelf if we stacked them?"),cast:nahaCast},
  {...localLesson("naminoue","friends","14:40 · Naminoue Beach","海風吹掉的那句話","波之上海灘，橋上有車經過。侑娜用手指在沙上畫了八個圈，又多點了一下。風把她的話吹散了。",[
    ["Sorry, did you say eight or nine?","不好意思，妳說八還是九？","M"],
    ["Nine. Eight for the counter, and one more.","九。吧檯八個，再多一個。","W"],
    ["Who’s the extra one for?","多的那個是給誰的？","M"],
    ["Someone who’s always the last to eat.","一個每次都最後才吃飯的人。","W"],
  ],"did you say A or B? 在嘈雜的地方直接說出兩個可能，比只請對方重講更容易確認。extra 表示額外的。","海風太大，確認對方剛才說的是十五還是五十。","Did you say fifteen or fifty?"),cast:nahaCast},
  discussion("ninthbowl","16:40 · Back at the Studio","八只報價，還有一只呢？","你們回到壺屋。架上多是展示品。陶藝師美紀拿出釉色樣片，指了指日曆上的日期。麵店要詢八只，妹妹想另買一只。先選一件最需要問清楚的事。",{...nahaCast,W2:"美紀 · 陶藝師"},[
    ["I have one bowl here. The others would need to be made.","這裡可以直接買走的只有一只，其他的需要訂做。","W2"],
    ["Could we keep this one separate from the restaurant order?","這只可以和店裡要訂的分開嗎？","W"],
  ],[
    reply("ninthbowl-quote","分開詢價，還不下單",[
      ["Could you quote for eight bowls and list this one separately?","能否報八只碗的價格，這一只另列？","M"],
      ["Of course. Would you like me to include shipping to Taiwan?","當然。要把寄往台灣的運費也列入嗎？","W2"],
      ["Please leave my bowl off the shipping list. I’ll carry it.","我的碗不用寄。我自己帶。","W"],
    ],"quote for eight 是詢價。把單價、包裝、運費和自取項目分開確認，沒有授權開工。","請對方把包裝費另列，先不要開始製作。","Could you list the packing cost separately and wait for our confirmation?"),
    reply("ninthbowl-glaze","先確認手作差異",[
      ["Could we see how much the blue varies from bowl to bowl?","可以看看每只碗的藍色會差多少嗎？","M"],
      ["I like the one with a little green around the rim.","我喜歡碗邊帶一點綠的那只。","W"],
      ["I can show you a range of samples, but I can’t promise an exact match.","我能拿幾件樣品給你們比較，但不能保證完全一樣。","W2"],
    ],"from bowl to bowl 談的是個體差異。看過樣品不代表同意收下任何色差，先談可接受的範圍。","你想先看兩個釉色範例，再決定可接受的範圍。","Could we compare two glaze samples before agreeing on a range?"),
    reply("ninthbowl-date","把出窯和到貨分開",[
      ["Is that the day they come out of the kiln or the day they arrive?","那是出窯日，還是到貨日？","M"],
      ["That’s my estimate for the next firing. I haven’t checked shipping yet.","那是我估計下一次燒製的時間。還沒查運送時程。","W2"],
      ["Then let’s keep the opening date flexible.","那就先別把開店日期定死。","W"],
    ],"燒製、出窯、檢查、包裝、出貨與到貨各有時間。預估的燒製日期不能當作已確認的到貨日。","請對方確認寄送所需的時間，再估算到貨日期。","Could you check the transit time before estimating the arrival date?"),
  ],"這是分開詢問店用和自用的需求。店用八只仍待確認，不因妹妹要買現貨就變成正式訂單。","請對方先寄八只的書面報價，在收到確認前不要製作。","Could you send a written quote for eight and wait for our approval?"),
);

// New Taipei City · two days of listening, from Banqiao to Jiufen.
const taipeiCast={M:"阿澤 · 錄音師",M2:"明叔 · 阿澤的爸爸"};
lessons.push(
  {...localLesson("newtaipei","travel","DAY 1 · 08:15 · Banqiao Station","等我聽見你","爸爸明叔開了三十多年公車，昨天剛退休。你是錄音師阿澤，想和爸爸一起為城市聲音展找素材。約在板橋車站，卻各自走到不同的出口。",[
    ["Dad, can you see the row of yellow taxis?","爸，你看得到那排黃色計程車嗎？","M"],
    ["I can hear your suitcase. That wheel still rattles.","我聽到你的行李箱了。那個輪子還是會喀啦響。","M2"],
    ["You can tell it’s mine from the sound?","光聽聲音就知道是我的？","M"],
    ["Turn around. I’m right behind you.","轉過來。我就在你後面。","M2"]
  ],"a row of 是排成一列的東西。tell 在這裡是「辨認出來」。from the sound 表示用什麼線索辨認。","朋友在另一個出口，請他在排班計程車旁等你。","Could you wait for me by the taxi stand?"),cast:taipeiCast},
  {...localLesson("linwindow","friends","DAY 1 · 10:30 · The Lin Family Garden","窗裡有水聲","林家花園裡，阿澤把耳機遞給爸爸。竹節形的漏窗把庭園框成一幅畫。爸爸不看窗，只閉上眼睛聽。",[
    ["What can you hear through that window?","從那扇窗，你聽到什麼？","M"],
    ["Water, mostly. And a bird somewhere behind us.","大多是水聲。還有一隻鳥，在我們後面某個地方。","M2"],
    ["I used to come here when I needed quiet.","以前我想靜一靜就會來這裡。","M"],
    ["Funny. It’s only quiet until you start listening.","真有意思。你仔細聽，才發現這裡一點也不安靜。","M2"]
  ],"mostly 表示主要聽見的聲音；somewhere behind us 表示知道方向，還不確定位置。through the window 強調聲音從窗的另一邊傳來。","你聽到主街上有車聲，還有附近的鳥叫。試著分出遠近。","I can hear traffic in the distance and a bird close by."),cast:taipeiCast},
  {...localLesson("sanchong","friends","DAY 1 · 15:50 · New Taipei Metropolitan Park","風箏線鬆開的時候","三重新北大都會公園，堤坡上的彩色溜滑梯旁有風箏升起。阿澤想錄風，爸爸卻說那座橋他以前每天都開車經過。",[
    ["Could you hold this for a second?","可以幫我拿一下這個嗎？","M"],
    ["Sure. I used to drive across that bridge every day.","好啊。我以前天天開車過那座橋。","M2"],
    ["Did you ever get to stop and watch the kites?","那你有機會停下來看風箏嗎？","M"],
    ["Today’s the first time.","今天是第一次。","M2"]
  ],"get to do something 有「有機會做某件事」的意思。Did you ever get to…? 常能問出一段故事。","問爸爸以前有沒有機會帶你來這裡騎車。","Did you ever get to bring me here for a bike ride?"),cast:taipeiCast},
  discussion("jiufentape","DAY 2 · 16:55 · Jiufen","先問爸爸，再按錄音","第二天下午，父子來到九份的茶樓。製作人若晴想把明叔的報站聲放進展覽。你的錄音機還關著。今天要先問他願不願意。",{...taipeiCast,W:"若晴 · 聲音展製作人"},[
    ["Could we use your dad’s voice in the exhibition?","我們可以在展覽裡用你爸爸的聲音嗎？","W"],
    ["Would people be able to hear it online, too?","網路上也聽得到嗎？","M2"]
  ],[
    reply("jiufentape-private","先留給家人",[
      ["Dad, would you rather keep this just between us?","爸，你會想讓這段話只留在我們之間嗎？","M"],
      ["Yes. I’d like to keep it in the family.","會。我希望只留給家人。","M2"],
      ["Of course. We can use the sound of the street instead.","當然。展覽可以改用街上的環境聲。","W"]
    ],"would you rather…? 讓對方說出偏好。只留給家人時，不把這段人聲交給展方。","告訴對方這段是私人錄音，請從展覽中拿掉。","This is a private recording. Please leave it out of the exhibition."),
    reply("jiufentape-room","分開談現場和網路",[
      ["Could you put the venue, dates and proposed use in writing first?","能不能先把場地、日期和打算怎麼使用寫下來？","M"],
      ["Yes. I’ll leave online use out of the proposal.","可以。提案裡不會包含網路使用。","W"],
      ["I’d like to read it before I decide.","我想先看過再決定。","M2"]
    ],"要求書面提案不代表同意。現場播放與網路發布分開談，決定權留給說話的人。","請對方等爸爸看過條件再決定，先不要發布。","Please don’t publish anything until my dad has reviewed the terms and agreed."),
    reply("jiufentape-cut","只錄一段試聽",[
      ["Dad, may I record a short sample just for you to hear?","爸，我可以錄一小段，只放給你聽嗎？","M"],
      ["All right. I want to hear it before anyone else does.","好。我想在其他人聽到之前先聽一遍。","M2"],
      ["I’ll wait for your decision before using anything.","我會等您決定之後再談使用。","W"]
    ],"just for you to hear 限定用途。這裡只取得錄一小段供本人試聽的同意，不能直接交件或公開。","說明錄音只供本人試聽，沒有同意就不會傳給別人。","This is just for you. I won’t share it without your permission."),
  ],"先問當事人能否錄音。試聽、展場使用和上網是不同的選擇；不要替爸爸同意。","先請製作人說明聲音會在哪裡播放，以及會用多久。","Could you tell us where the recording would be played and for how long?"),
);

// Barcelona · the chair on the last page
const roseCast={M:"Ethan · 台灣繪本編輯",W:"Laia · 花藝設計師"};
lessons.push(
  {...localLesson("barcelona","cafe","23 APR · 09:20 · Passeig de Gràcia","玫瑰要送給誰？","你是台灣獨立出版社的編輯 Ethan。聖喬治節這天，你在格拉西亞大道的書攤幫忙。一位花藝師把同一頁看了好久。",[
    ["Is the book for you or for someone else?","這本書是你自己要看，還是送人的？","M"],
    ["For me. But I’m still deciding who gets the rose.","給我自己。至於玫瑰要給誰，我還在想。","W"],
    ["What made you stop on that page?","是什麼讓你停在那一頁？","M"],
    ["There’s an empty chair facing the sea. I know a place just like that.","有張空椅子朝著海。我知道一個一模一樣的地方。","W"]
  ],"What made you…? 用來問一個選擇背後的原因。先問對方看見了什麼，再談你想推薦的書。","有人拿起一本攝影集，問是哪張照片吸引了他。","Which photo caught your eye?"),cast:roseCast},
  {...localLesson("gothiclane","travel","11:10 · Gothic Quarter","穿過石橋下的巷子","書攤換班後，Laia 帶你穿過哥德區，找一家她記得的舊書店。巷子盡頭有一道架在兩棟建築之間的橋。",[
    ["Do we turn left before the bridge or after it?","是在橋之前左轉，還是過了橋再轉？","M"],
    ["Walk under it first. Then look for a little green door on the left.","先從橋下走過去。然後找左手邊一扇綠色小門。","W"],
    ["The one with the brass handle?","有黃銅把手的那扇嗎？","M"],
    ["That’s it. Oh, it’s a bakery now.","就是那扇。啊，現在變成麵包店了。","W"]
  ],"walk under 是從下方走過，walk across 是走到另一邊。The one with…? 可以用一個醒目的細節確認地點。","你怕走錯，問是不是那家藍色遮陽棚的小店。","Do you mean the shop with the blue awning?"),cast:roseCast},
  {...localLesson("mosaicseat","friends","15:30 · Park Güell","留一張空椅子","午休時，Laia 曾帶你到花店看她為第一次個展準備的花。現在你們坐在奎爾公園的彩色長椅上，她忽然問起書裡那張椅子。",[
    ["What would you put in the middle of your first show?","你的第一次展覽，正中央想放什麼？","M"],
    ["I had a huge arrangement in mind. Now I’m thinking of leaving a chair there.","本來想放一大座花藝作品。現在我想在那裡留一張椅子。","W"],
    ["So people could sit down and take it all in?","這樣人們就能坐下來，慢慢感受整個展覽？","M"],
    ["Exactly. I want someone to stay a little longer.","對。我希望有人願意多留一會兒。","W"]
  ],"I had… in mind 回顧原先構想。So…? 把你聽見的意思換句話說，讓對方有機會補充。","朋友想開一間安靜的咖啡店。試著確認他是不是想讓人放慢腳步。","So you want to give people a place to slow down?"),cast:roseCast},
  discussion("rosebooks","18:15 · By the Sea","五十本，算成交了嗎？","Laia 認識海邊一家小書店的店主 Marc。窗邊真有一張面海的椅子。Marc 想寄售你的繪本，你還不能替出版社答應。",{...roseCast,M2:"Marc · 書店主人"},[
    ["I’d love to carry your book. Could we start with fifty copies on consignment?","我很想在店裡賣你的書。我們可以先寄售五十本嗎？","M2"],
    ["Do you mean you’d pay the publisher as the books sell?","你的意思是，書賣出去才付錢給出版社嗎？","W"]
  ],[
    reply("rosebooks-split","先談分潤與結算",[
      ["What percentage would the shop keep, and when would we get paid?","店裡會留多少比例？我們何時收到款項？","M"],
      ["We usually keep thirty percent of the selling price and settle monthly.","通常我們留實售價的三成，每月結算。","M2"],
      ["Would the statement show any discounts?","對帳單會列出折扣嗎？","W"]
    ],"店主說的是慣例。要再確認分潤基準、折扣授權、稅費、對帳和付款日，不能把每月結算當成已約定的到帳日。","請對方把計算基準和確切付款日寫進提案。","Could you specify the calculation basis and the payment date in your proposal?"),
    reply("rosebooks-returns","釐清退貨與損耗",[
      ["Who would cover return shipping for unsold copies?","沒賣完的書，退回運費由誰負擔？","M"],
      ["And what if a copy gets damaged on display?","展示時有書損壞怎麼辦？","W"],
      ["I’ll check our policy on both and send it over.","兩件事我都查過店裡的規定再寄給你。","M2"]
    ],"cover 指負擔費用。店主同意查詢，還沒有承擔運費或損耗。寄書前要確認盤點方式、退回期限和責任。","先問退回期限，以及誰負責清點未售書籍。","When would returns be due, and who would count the unsold copies?"),
    reply("rosebooks-trial","提議先試銷十本",[
      ["Would you consider a trial with ten copies, subject to our publisher’s approval?","如果出版社核准，你願意考慮先試銷十本嗎？","M"],
      ["Ten could work. Could we review sales after a month?","十本也許可以。一個月後一起看銷售狀況呢？","M2"],
      ["Let’s see the terms in writing before anything ships.","先看書面條件，再談寄書。","W"]
    ],"would you consider 是探詢意願，subject to 保留核准前提。試銷數量、期間及交貨仍未敲定。","請店主先寄試銷條件，等你書面確認後再安排。","Could you send the trial terms and wait for written confirmation?"),
  ],"寄售提議不是買斷訂單。談清楚條件後仍要取得出版社授權，別先答應出貨。","你需要先審閱書面條件，才能確認數量。","Could we review the written terms before confirming the quantity?"),
);

// Makati · a fictional hotel refurbishment. Dates are requests, not confirmed terms.
const makatiCast={M:"Daniel · 台灣業務主管",W:"Isabel · 採購總監"};
lessons.push(
  {...localLesson("makati","travel","08:10 · Ayala Avenue","如果時間變了，找誰？","你是台灣的家具業務主管 Daniel。你和採購總監 Isabel 通了三個月的信，今天第一次在馬卡蒂碰面。她比約定時間早到了二十分鐘。",[
    ["Isabel? How did you beat me here?","Isabel？妳怎麼比我還早到？","M"],
    ["I always leave a little extra time. How was the trip over?","我總會多留一點時間。過來還順利嗎？","W"],
    ["Smooth, thanks. It’s good to finally meet in person.","很順利，謝謝。終於當面見到妳了。","M"],
    ["Likewise. One quick question. If the schedule changes, who should I call?","我也是。先問一件事，如果時程變了，我該打給誰？","W"]
  ],"beat me here 口語指比我先到，適合已有往來的對象。較正式可說 You’re here early. 問候後，留意對方最先問了什麼。","請對方先找你，並說明你會向工廠確認。","Please call me first. I’ll check with the factory."),cast:makatiCast},
  {...localLesson("greenbelt","cafe","10:05 · Greenbelt","她在日期旁畫了兩條線","Greenbelt 花園旁的咖啡座。Isabel 收起飯店翻修時程表。你記得她剛才在九月十八日下面畫了兩條線。你想先弄清楚，這一天要發生什麼事。",[
    ["When you say the eighteenth, do you mean shipment or delivery?","妳說十八日，是指出貨還是送達？","M"],
    ["Delivery to the hotel. The installation crew starts the next morning.","送到飯店。安裝團隊隔天早上就要進場。","W"],
    ["Which rooms need to be ready first?","哪些房間得先準備好？","M"],
    ["The first twenty. The other sixty can wait a week.","先二十間。其他六十間可以晚一週。","W"]
  ],"釐清日期時，把地點也說出來。delivery to the hotel 是這次買方的要求。二十間房不是二十件家具，仍需逐間核對品項與數量。","請客戶寄來首批二十間房的品項明細，先不答應到貨日。","Could you send the item list for the first twenty rooms?"),cast:makatiCast},
  {...localLesson("makatimeeting","work","14:00 · The Boardroom","兩個條件，分開回答","玻璃窗外的雨雲壓了下來。Isabel 的預算比報價少 5%，財務希望延長帳期。她把降價和付款放在同一句話裡。",[
    ["Could we look at the price and payment terms separately?","我們能把價格和付款條件分開看嗎？","M"],
    ["We need five percent off and sixty days to pay.","我們需要降價百分之五，付款期限六十天。","W"],
    ["When would those sixty days start? I’d need separate approval for each request.","六十天從哪一天起算？這兩項要求我得分別取得核准。","M"],
    ["From acceptance at the hotel. What can you confirm today?","從飯店驗收後起算。今天你能確認什麼？","W"]
  ],"先問驗收人、驗收標準與期限，再送審。到貨和驗收可能不同日。I’d need approval 表示需要核准，沒有說已送審。","只答應查核兩項要求，不暗示折扣或帳期已獲准。","I can review both requests with my team, but I can’t approve either one today."),cast:makatiCast},
  discussion("poblacion","19:20 · Poblacion","散會後，她才說了實話","雨停了。Isabel 和營運主管 Carlo 邀你一起吃晚餐。鐵板上的 sisig 還在滋滋作響，她把酒紅色資料夾收了起來。", {...makatiCast,M2:"Carlo · 營運主管"},[
    ["It was never really about the price. Last time, I had to send the whole crew home.","我真正擔心的從來就不是價格。上次我得叫整個團隊回家。","W"],
    ["We found out the furniture was late when the truck didn’t show up.","貨車沒來，我們才知道家具會晚到。","M2"]
  ],[
    reply("poblacion-warning","先接住她的顧慮",[
      ["That must have been hard. How much notice would your crew need to reschedule?","那一定很難受。你們的團隊需要提前多久知道，才來得及改期？","M"],
      ["At least two working days, if possible.","可以的話，至少兩個工作天。","M2"],
      ["Even a warning that the date might slip would help.","就算只是預警可能延誤，也會有幫助。","W"]
    ],"先承認對方承受的壓力，再問預警需求。兩個工作天是對方的期望，還要確認風險通報機制是否做得到。","答應查核能否提前通知，別保證每次都能預知。","I’ll check how early we can flag a potential delay."),
    reply("poblacion-split","先保住第一批房間",[
      ["Would it help if we checked whether the first twenty rooms could be supplied separately?","如果我們先查能否把首批二十間的家具分開出貨，會有幫助嗎？","M"],
      ["Yes, provided each room has everything it needs.","會，前提是每間房的東西都要齊。","W"],
      ["A bed without the matching parts won’t solve the problem.","床到了，配件沒到，也解決不了問題。","M2"]
    ],"先查分批可行性，核對完整配套、運費和收貨安排。不要把假設說成已排定的貨運計畫。","請對方先確認完整配套清單，別先保證交期。","Could we verify the full list for each room before confirming a date?"),
    reply("poblacion-update","承諾回覆，不承諾到貨",[
      ["Could I send you a status update by noon tomorrow, even if the date is still open?","明天中午前我先回報進度，即使日期還沒定，可以嗎？","M"],
      ["Please copy me in so I can plan the crew’s time.","請也副本給我，我好安排團隊。","M2"],
      ["Noon in Manila works. Just tell us what’s still uncertain.","馬尼拉時間中午可以。告訴我們哪些事還不確定就好。","W"]
    ],"只有在你確實能做到時，才提出回報時限。對方接受了更新時間，不代表已接受訂單、價格或交期。","即使工廠還沒確認，也答應在約定時間前提供進度。","I’ll update you by noon Manila time, even if I’m still waiting for the factory."),
  ],"買方想提早知道風險。先決定怎麼回應，別用沒有依據的交期保證換取信任。","區分客戶希望的到貨時間和工廠尚未確認的排程。","I understand your target date, but the production schedule is still unconfirmed."),
);

// Peru · the learner is Grace. Only the four parent stops own progress.
const andesCast={M:"Grace · 台灣建築師",M2:"Mateo · 在地導覽員"};
lessons.push(
  {...localLesson("cusco","travel","DAY 1 · Plaza de Armas","先在廣場坐一會兒","你是 Grace，五十二歲的台灣建築師。第一次到庫斯科，在武器廣場見到導覽員 Mateo。你習慣照表走，今天卻想把步調放慢。",[
    ["Would you mind if we sat down for a minute?","我們先坐一下，你介意嗎？","M"],
    ["Not at all. There’s a bench in the shade.","當然不介意。樹蔭下有一張長椅。","M2"],
    ["I’m a little out of breath. I’m not used to the altitude.","我有點喘，還不習慣這裡的海拔。","M"],
    ["We can change the plan. What would you like to see from here?","我們可以改行程。從這裡，你想看什麼？","M2"]
  ],"Would you mind if we sat…? 用過去式把請求說得委婉。Not at all 在這裡是「完全不介意」。說明自己的感受，再提出需要的協助。","想先休息，晚點再開始步行。請對方調整計畫。","Could we take a break and start our walk a little later?"),cast:andesCast},
  discussion("sanpedroweave","DAY 2 · San Pedro Market","這個圖案，誰能決定？","聖佩德羅市場裡有麵包香和一排排水果。Mateo 介紹織工 Rosa 給你認識。你想為旅館設計案找一條掛毯，但還沒拿到採購授權。",{...andesCast,W2:"Rosa · 織工"},[
    ["I made this piece with my sister. Are you looking for something for your home?","這件是我和妹妹一起織的。妳想找家裡用的東西嗎？","W2"],
    ["Grace is an architect. She was asking about the pattern.","Grace 是建築師。她剛剛在問這個圖案。","M2"]
  ],[
    reply("sanpedroweave-fiber","先問纖維與織法",[
      ["Is this pure alpaca, or is it a blend?","這件是純羊駝毛，還是混紡？","M"],
      ["It’s a blend of alpaca and sheep’s wool. We weave it by hand.","是羊駝毛和綿羊毛混紡。我們手工織作。","W2"],
      ["Would you like the fiber content in writing?","需要把纖維成分寫下來嗎？","M2"]
    ],"a blend 表示混紡，不代表各半。客戶若有成分要求，要再取得比例與可核對的資料。","請對方提供兩種纖維的比例，別先對客戶宣稱是純羊駝毛。","Could you list the percentage of each fiber?"),
    reply("sanpedroweave-size","客製尺寸與製作時間",[
      ["Could you estimate the lead time for two pieces this size?","這種尺寸做兩件，大概要多久？","M"],
      ["Do you mean weaving time or delivery to Taiwan?","妳指的是織作時間，還是送達台灣的時間？","M2"],
      ["I can check our weaving schedule. Shipping would be separate.","我能先查織作排程。運送要另外估。","W2"]
    ],"estimate 是估算。兩件是詢價數量，還需確認尺寸、排程起算點和運輸，沒有下單或保證到貨。","想先看一件樣品的費用和製作時間，還不開始做。","Could you quote for one sample and wait for my approval before starting?"),
    reply("sanpedroweave-rights","圖案使用與合理報酬",[
      ["Who should I ask for permission to use this pattern in a hotel project?","想在旅館專案裡用這個圖案，我該向誰徵求同意？","M"],
      ["My sister and I need to discuss that with our weaving group first.","我和妹妹得先跟織作小組討論。","W2"],
      ["We can write down how you’d like to use it and ask about a fair fee.","可以先寫下妳想怎麼用，再詢問合理的費用。","M2"]
    ],"買下成品與取得圖案使用許可是兩件事。尊重創作者的決策方式，先說明用途、範圍和報酬，等對方確認再進行。","只想在內部提案展示照片，先詢問能否拍攝和使用。","May I photograph this piece and show the photo in a private presentation?"),
  ],"先說明需求，讓織工決定能否合作。詢問材質、時程或使用許可，不等於對方已同意製作或授權。","提案還在評估，先問能否取得書面估價。","Could I get a written estimate while the project is still under review?"),
  {...localLesson("valleytrain","travel","DAY 3 · Sacred Valley","口袋裡的三十年","從奧揚泰坦博搭車前往馬丘比丘鎮。烏魯班巴河在窗外轉彎，Grace 展開一張折了很多次的雜誌剪頁。",[
    ["Can you tell what this used to be?","你看得出這原本是什麼嗎？","M"],
    ["A page from a travel magazine? Look at those folds.","旅遊雜誌的一頁？你看那些摺痕。","M2"],
    ["I cut it out when I was twenty-two. I almost came here three times.","我二十二歲時剪下來的。有三次差一點就來了。","M"],
    ["What made this time different?","這次有什麼不同？","M2"]
  ],"I almost came 表示差點成行，當時並沒有來。What made this time different? 讓對方自己決定想分享多少。","說出這次的不同：你先選好日期，才去安排其他事。","This time, I picked a date first and planned everything else around it."),cast:andesCast},
  {...localLesson("cloudridge","friends","DAY 4 · Machu Picchu","等雲散開","隔天從山腳的小鎮轉乘接駁車，進入古城。霧中露出一小截石牆。Grace 第一次沒有拿出相機，也沒問下一站幾點出發。",[
    ["Could we just stand here for a moment?","我們可以在這裡靜靜站一會兒嗎？","M"],
    ["Of course. What do you notice first?","當然。妳最先注意到什麼？","M2"],
    ["The terraces. How did they build them on such a steep slope?","那些梯田。他們怎麼在這麼陡的山坡上建起來的？","M"],
    ["Look at how the walls follow the shape of the mountain.","妳看，那些牆是怎麼順著山勢延伸的。","M2"]
  ],"What do you notice first? 可以從一個細節聊起。such a steep slope 用 such a 加形容詞和單數名詞，說出驚嘆的原因。","遠方的山峰正從霧裡出現，請朋友一起看。","Can you see the peak coming out of the mist?"),cast:andesCast},
);

export function cityOf(id) {
  return cities.find(c => c.lesson === id || c.topics.includes(id));
}

export function cityLessons(city) {
  return [city.lesson,...city.topics].map(id => lessons.find(l => l.id === id));
}

// Branches have their own audio, but only the parent lesson owns progress and review.
function discussion(id, place, title, setting, cast, lines, branches, tip, cue, example) {
  return { ...localLesson(id, "work", place, title, setting, lines, tip, cue, example),
    speakFirst:false, cast:{M:"你", ...cast}, branches };
}
function reply(id, label, lines, tip, cue, example) {
  return { id, label, lines, tip, cue, example, speakFirst:true };
}
// Bali · Jun follows a print from his mother's photo shop back to its owners.
const baliCast={M:"Jun · 台灣沖印店店員",W:"Ayu · 水果攤主",M2:"Wayan · 修船師傅"};
lessons.push(
  {...localLesson("bali","cafe","DAY 1 · Ubud Market","紅毛丹旁的老照片","你是 Jun。整理媽媽的沖印店時，你找到一封寄不出去的信。信封背面只有「烏布市場，Ayu 家的水果攤」。",[
    ["Could I try one of these?","我可以試吃一顆這個嗎？","M"],
    ["Sure. Just twist the skin open. Have you had rambutan before?","可以，輕輕扭開果皮就好。你以前吃過紅毛丹嗎？","W"],
    ["Once, in Taiwan. By the way, do you recognize anyone in this photo?","在台灣吃過一次。對了，妳認得這張照片裡的人嗎？","M"],
    ["That’s my dad! And the little girl on his shoulders is me.","那是我爸！坐在他肩膀上的小女孩就是我。","W"]
  ],"Could I try one? 先問能否試吃。換話題前用 By the way，接著問對方認不認得照片裡的人。","你想買半公斤紅毛丹，順便問攤主明天是否也在。","Could I get half a kilo of rambutan? By the way, will you be here tomorrow?"),cast:baliCast},
  {...localLesson("paddybridge","travel","DAY 2 · Ubud","小橋兩邊的路","隔天一早，Ayu 帶你走一段稻田邊的小路。你們停在木橋前，農人在另一頭工作。下午約好搭車去沙努爾找她爸爸。",[
    ["Do we cross the bridge here or stay on this side?","我們在這裡過橋，還是沿著這一側走？","M"],
    ["Stay on this side. The bridge leads to someone’s field.","走這邊。那座橋通往別人的田。","W"],
    ["So we follow the water and turn left at the big tree?","所以我們沿著水走，到大樹那裡左轉？","M"],
    ["Exactly. You’ll see the road just past the tree.","對，過了那棵樹就看得到大馬路了。","W"]
  ],"用 or 把岔路說清楚。at the tree 是在樹那裡，just past the tree 是剛過那棵樹。","換成過了小店再右轉，用問句複述路線。","So we turn right just past the shop?"),cast:baliCast},
  {...localLesson("boatphoto","friends","DAY 2 · Sanur Beach","先把相機放下","海邊，Wayan 正在修一艘紅白相間的船。Ayu 先去拿茶。你把相機留在胸前，走近打聲招呼。",[
    ["Hi, I’m Jun, Ayu’s friend. Would you mind if I took a picture of you working?","您好，我是 Ayu 的朋友 Jun。您介意我拍一張您工作的照片嗎？","M"],
    ["I’d rather you didn’t. You can take one of the boat, though.","我不太想被拍。不過你可以拍船。","M2"],
    ["Of course. I’ll keep you out of the shot.","當然，我會避開您。","M"],
    ["Thanks. See that red stripe? My daughter painted it.","謝謝。看到那道紅條紋了嗎？那是我女兒漆的。","M2"]
  ],"I’d rather you didn’t 是婉拒。對方只同意拍船，取景時就要避開本人。這也沒有談到公開分享。","對方只讓你拍作品。先道謝，再確認不會拍到人。","Thanks. I’ll just photograph the boat and leave you out of the frame."),cast:baliCast},
  discussion("oldprint","DAY 3 · Sanur","照片交給誰？","隔天清早，Ayu 把茶放上工坊的桌子。你說媽媽多年前拍完這張照片，答應寄給他們。地址寫得不夠詳細，信又退回了沖印店。你從信封裡拿出兩張相同的相片。",baliCast,[
    ["I remember that day. I was trying to touch the clouds.","我還記得那天。我想伸手去摸雲。","W"],
    ["You kept telling me to stand on my toes.","妳一直叫我踮腳。","M2"]
  ],[
    reply("oldprint-each","父女各留一張",[
      ["Would you each like a copy?","你們想一人留一張嗎？","M"],
      ["I’d love one for the stall.","我想放一張在攤子上。","W"],
      ["I’ll keep mine here in the workshop.","我的就放在這間工坊。","M2"]
    ],"each 把『每個人』說清楚。兩人都有回應，再把照片分給他們。","請他們各挑一個放照片的地方。","Where would each of you like to put your photo?"),
    reply("oldprint-home","請他們決定怎麼保存",[
      ["Would you like to take both prints home?","你們想把兩張都帶回家嗎？","M"],
      ["Let’s put one in the family album.","我們放一張進家庭相簿吧。","M2"],
      ["And we can keep the other in its envelope.","另一張就留在信封裡。","W"]
    ],"print 指洗出來的實體相片，album 在這裡是相簿。先問他們的偏好。","確認要不要連舊信封一起留下來。","Would you like to keep the old envelope, too?"),
    reply("oldprint-private","確認能否放在店裡",[
      ["Could we display one at our shop in Taiwan, or would you prefer to keep both?","可以在台灣的店裡展示一張嗎？還是你們想兩張都留下？","M"],
      ["I’d prefer to keep this in the family.","我想只留給家人看。","W"],
      ["Me too. Both prints can stay with us.","我也是。兩張都留在我們這裡吧。","M2"]
    ],"keep this in the family 是只留給家人。對方婉拒展示，就不再爭取，也不改成上網分享。","接受決定，明說不展示也不上傳。","Of course. We won’t display it or post it online.")
  ],"交付紙本、在店裡展示、放上網是三件事。讓照片裡的兩個人都能說出自己的偏好。","照片交給父女，請他們決定要放在哪裡。","These are yours. Where would you like to keep them?")
);

// Kyoto · one parcel, four stops. The owner chooses how to collect the repaired umbrella.
const kyotoCast={M:"Mei · 台灣插畫家",M2:"森師傅 · 和傘職人",W2:"Hana · 師傅的女兒"};
lessons.push(
  {...localLesson("kyoto","travel","朝 · Gion","巷子裡的兩家店","你是四十歲的台灣插畫家 Mei。今天要畫一間快歇業的修傘工坊。旅宿收到一件錯送的長包裹，店主和森師傅通過電話，請你順路帶去。",[
    ["Excuse me, is the umbrella workshop on this street?","不好意思，修傘工坊在這條街上嗎？","M"],
    ["Not quite. Cross the little bridge and take the second left.","還要再走一點。過小橋後，在第二個路口左轉。","W2"],
    ["The second left, not the first one by the tea shop?","第二個路口，不是茶店旁的第一個，對嗎？","M"],
    ["That’s right. Look for a blue curtain with a white plum blossom.","沒錯，找一幅有白梅花的藍色門簾。","W2"]
  ],"take the second left 是遇到第二個可以左轉的路口再轉。複述時帶上地標，對方就能幫你確認。","改成過橋後第一個路口右轉，確認是不是麵包店旁邊。","So I take the first right after the bridge, by the bakery?"),cast:{M:kyotoCast.M,W2:"旅宿主人"}},
  {...localLesson("nishikiegg","cafe","昼 · Nishiki Market","一份熱騰騰的玉子燒","早上把包裹交給師傅後，你把畫具留在工坊。午休時到錦市場，攤主剛把厚厚的玉子燒切開。",[
    ["Is this rolled omelet sweet or savory?","這種玉子燒是甜的還是鹹的？","M"],
    ["This one’s savory. We make it with fish stock.","這款是鹹的，我們用魚高湯做。","W2"],
    ["Could I have one serving here and another to go?","可以一份在這裡吃，另一份外帶嗎？","M"],
    ["Of course. I’ll wrap the second one separately.","當然，第二份我會另外包起來。","W2"]
  ],"one serving 是一份。here 和 to go 放在各自的數量後面，就能一次說清楚怎麼分。攤主只說明這一款的材料。","朋友也想坐下吃，另外再帶一份給師傅。","Could we have two servings here and one to go?"),cast:{M:kyotoCast.M,W2:"玉子燒攤主"}},
  {...localLesson("plumrib","work","午後 · Machiya","請留住那枝白梅","吃過午飯，師傅把包裹裡的和傘擱上木檯。委託單上寫著更換傘面，標籤上的編號卻跟傘套不同。你看見他停下手來。",[
    ["Could there have been a mix-up? This ticket says to replace the paper.","是不是弄混了？這張單子寫的是要換傘面。","M"],
    ["That ticket is for a different umbrella. My daughter sent me this one.","那是另一把傘的單子。這把是我女兒寄來的。","M2"],
    ["So you’re replacing just the broken rib and keeping the original paper?","所以您只換斷掉的傘骨，保留原來的傘面嗎？","M"],
    ["If I can. I’ll check with her before I change anything.","如果能做到的話。動手之前我會先跟她確認。","M2"]
  ],"Could there have been a mix-up? 能提醒對方核對，先不歸咎任何人。If I can 留下可行性的空間，還沒答應一定修得好。","如果需要改做法，請先告訴客人費用再等她同意。","If the repair changes, could you check the cost with her and wait for her approval?"),cast:kyotoCast},
  discussion("kamoreturn","夕 · Kamo River","修好後，在哪裡見？","傍晚，Hana 在鴨川邊會合。她希望只換斷骨、保留傘面。師傅答應先試，若要換紙會停手再問。你幫父女把取傘安排說清楚。",kyotoCast,[
    ["I leave Kyoto tomorrow afternoon. Could I get it back before then?","我明天下午離開京都。能在那之前拿回來嗎？","W2"],
    ["I’ll know more in the morning. I don’t want to rush it.","明早我才會更清楚。我不想趕工。","M2"]
  ],[
    reply("kamoreturn-shop","明早先聯絡，再到店裡拿",[
      ["Could you call Hana before she comes to the shop?","可以在 Hana 來店裡之前先打給她嗎？","M"],
      ["I’ll call at nine, even if it’s not ready.","九點我會打電話，就算還沒修好也會打。","M2"],
      ["Thanks. I’ll wait for your call before I head over.","謝謝，我等你打來再過去。","W2"]
    ],"call at nine 是九點聯絡。就算進度落後，仍然照約定更新。","確認九點是回報進度，還沒約定取件。","Just to be clear, nine is for the call, not the pickup, right?"),
    reply("kamoreturn-bridge","修好才約橋邊交還",[
      ["If it’s ready by noon, could you meet here by the bridge?","如果中午前修好了，你們可以在這座橋旁碰面嗎？","M"],
      ["That works for me, as long as I hear from Dad first.","我可以，只要爸爸先通知我。","W2"],
      ["I’ll message you in the morning. Let’s set a time then.","早上我傳訊息給妳，到時再約時間。","M2"]
    ],"by noon 表示最晚中午，by the bridge 表示在橋邊。這是有條件的提議，還要確認時間。","如果還沒修好，請她先別出門。","If it’s not ready, could you let her know before she leaves?"),
    reply("kamoreturn-later","等下次回京都再拿",[
      ["Could you keep it at the shop until Hana gets back?","能先放在工坊，等 Hana 回來嗎？","M"],
      ["I’m retiring soon, but I can keep it at home.","我快退休了，不過可以放在家裡。","M2"],
      ["Then I’ll pick it up at your place next month.","那我下個月去你家拿。","W2"]
    ],"at your place 在這裡指對方家裡。地點從工坊改成住家，月份說好了，還沒有約哪一天。","請對方等車票訂好再確認確切日期。","Could you confirm the date once you’ve booked your train?")
  ],"把進度更新、完工時間和實際交還分開說。沒把握的事，用 if 把條件講清楚。","請師傅明天上午十點前回報，不要求十點前修好。","Could you give her an update by ten tomorrow morning, even if it’s not ready?")
);

// Rio · Learner plays Lucas in the match and Ethan elsewhere. Only parent stops count for the passport.
const rioCast={M:"Ethan · 台灣紀錄片工作者",W:"Sofia · 足球節目主持人",M2:"Lucas · 退役球員"};
lessons.push(
  {...localLesson("rio","friends","DAY 1 · Copacabana","麥克風先開，相機先收","你是 Ethan，三十八歲的台灣紀錄片工作者。清晨，視障主持人 Sofia 正在海濱錄足球節目。因傷退役的 Lucas 也來了。你們約好先打招呼。",[
    ["Hi, Sofia. It’s Ethan. Is this a good time to join you?","嗨，Sofia，我是 Ethan。現在方便加入你們嗎？","M"],
    ["Perfect timing. Lucas is here. Would you mind keeping the camera off for now?","來得正好，Lucas 也到了。可以先不要開相機嗎？","W"],
    ["Of course. Should I introduce myself on the recording?","當然。需要我在錄音裡自我介紹嗎？","M"],
    ["Yes, please. Tell us about the first game you ever saw.","好啊，請聊聊你第一次看的那場球。","W"]
  ],"先報名字，再問現在方不方便。for now 指目前，不表示稍後就可以拍攝。節目錄音與入鏡要分開問。","你可以接受錄音，但今天不想入鏡。","I’m happy to be on the podcast, but I’d rather not be filmed today."),cast:rioCast},
  {...localLesson("bondinho","travel","DAY 1 · Santa Teresa","電車在哪一邊？","午後，Sofia 帶你到聖特蕾莎街區採集聲音。她想剪一段電車進站的開場，請你把聽眾的位置說清楚。",[
    ["Can you hear the bell? The tram’s coming around the corner.","聽見鈴聲了嗎？電車正從轉角駛過來。","M"],
    ["Which way is it heading? Start from where we’re standing.","它往哪個方向開？從我們站的地方說起。","W"],
    ["It’s on our left, going uphill past a blue house.","它在我們左側，正往坡上開，經過一棟藍房子。","M"],
    ["That’s it. Now leave a little space for the bell.","就是這樣。接著留一點空白，讓大家聽見鈴聲。","W"]
  ],"先說 on our left，再用 going uphill 和 past a blue house 補上方向與地標。說完停一下，讓環境音把故事接下去。","改成電車在右側，往坡下開，經過一間咖啡店。","It’s on our right, going downhill past a café."),cast:rioCast},
  {...localLesson("ipanemalive","friends","DAY 2 · Ipanema","把這一球說給我聽","隔天的伊帕內瑪海灘，Sofia 把麥克風交給 Lucas。這一課換你演 Lucas，第一次試著播報。",[
    ["What if I miss a pass? I’ve never called a game before.","我漏掉一次傳球怎麼辦？我從來沒轉播過。","M"],
    ["Start with the ball. Where is it now?","從球開始。現在球在哪裡？","W"],
    ["Down the left wing. He cuts inside, squares it… and it’s in!","沿著左路推進。他往中路切，橫傳……球進了！","M"],
    ["You went quiet for a second. I could hear the whole beach cheering.","你剛才靜了一秒。我聽見整座海灘都在歡呼。","W"]
  ],"call a game 指播報球賽，squares it 指把球橫傳給隊友。先交代球在哪裡，再說動作和結果。","換你轉播。左路帶球、傳給隊友，隊友起腳得分。","He’s running down the left wing. He passes to his teammate, who shoots and scores!"),cast:{M:rioCast.M2,W:rioCast.W}},
  discussion("sugarloaf","DAY 2 · Sugarloaf","下一次，還要開麥嗎？","日落時，三人坐纜車上了烏爾卡山。Lucas 還沒決定要不要再播一場。Sofia 關掉錄音機，讓他自己選下一步。",rioCast,[
    ["For a few seconds, I knew exactly where I belonged.","有那麼幾秒鐘，我很清楚自己屬於哪裡。","M2"],
    ["I’d like to hear more, but we can leave the recorder off.","我還想多聽一點，不過我們可以不用錄音。","W"]
  ],[
    reply("sugarloaf-mic","問他想不想再試播一場",[
      ["Would you be interested in doing another episode together?","你有興趣一起再做一集嗎？","M"],
      ["I’d love to have you back. We could try one episode first.","很歡迎你再來。我們可以先試一集。","W"],
      ["One episode sounds good. Let’s see how it goes.","一集聽起來不錯，先看看效果吧。","M2"]
    ],"Would you be interested in…? 把決定留給對方。先試一集，日後是否固定合作還可以再談。","建議試播完再決定是否固定參與。","Could we try one episode before deciding whether to make it a regular thing?"),
    reply("sugarloaf-coach","問他想不想帶一次練習",[
      ["Would you like to show the kids how you read the game?","你想教孩子們怎麼判斷場上局勢嗎？","M"],
      ["Maybe. I’d like to watch a practice first.","也許吧。我想先去看一次練習。","M2"],
      ["I know the coach. I can ask if you can sit in.","我認識教練，可以先問他能不能讓你旁觀。","W"]
    ],"sit in 是旁聽或觀摩。對方只說想先看看，別替他答應帶隊。","先詢問能否觀摩星期六的練習，不承諾任教。","Could I watch Saturday’s practice before I decide?"),
    reply("sugarloaf-sand","今天先把麥克風收起來",[
      ["How about we just sit here for a while?","不如我們先在這裡坐一會兒，好嗎？","M"],
      ["I’ll put the recorder away. The rest is just for us.","我把錄音機收起來。剩下的就留給我們自己。","W"],
      ["Thanks. It’s nice not to have an answer for once.","謝謝。偶爾可以不用想好答案，感覺真好。","M2"]
    ],"How about we…? 可以提出一件現在一起做的小事。just for us 表明這段私人談話不拿去播。","邀朋友明天只去海邊走走，什麼也不錄。","How about a walk on the beach tomorrow, just the two of us, with no recording?")
  ],"鼓勵朋友時先問意願，再讓他選擇下一步。私人談話要取得同意才能公開。","朋友還在猶豫。讓他知道今天不用決定。","You don’t have to decide today. We can talk when you’re ready.")
);

export const recordingScripts = lessons.flatMap(l=>[l,...(l.branches ?? [])]);

// The learner is M. Group discussions can give each line an explicit voice.
export function conversationRole(item, i) {
  return item.lines[i][2] ?? (i % 2 === (item.speakFirst ? 0 : 1) ? "M" : "W");
}

export const conversationLocale = item => cityOf(item.id)?.locale ?? "en-US";

// The offline media cache keys files by pathname. Change the folder when replacing published takes.
export function conversationRecording(item, key) {
  return `audio/conversations-v1/${item.id}-${key}.mp3`;
}
