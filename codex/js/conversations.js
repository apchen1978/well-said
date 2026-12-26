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
    ["Can you get this to me by Friday?", "週五前可以把這份資料給我嗎？"],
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
];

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
    ["Just the sample room for now. Can you have the curtains up by Friday?", "目前先做樣品房。週五前能把窗簾裝好嗎？", "M2"],
    ["I need to see how much light gets through before I sign off.", "我得先看看會透進多少光，才能核准。", "W"],
    ["I’ll send a separate quote for that room today. Let me check with our installer about Friday.", "今天我會把那一間的報價單獨寄給你。週五能不能裝好，我先問一下安裝師傅。", "M"],
    ["And the five percent?", "那降百分之五呢？", "M2"],
    ["I can ask about a volume discount, but I can’t promise five percent.", "我可以問問大量訂購的折扣，但還不能答應降百分之五。", "M"],
    ["Fair enough. Let’s see the quote for one room first.", "好，那就先看看一間的報價。", "M2"],
  ], "move forward 沒說要做多少。用 When you say…, do you mean…? 問清楚範圍。採購只要先看一間的報價，設計師還要看遮光效果才會 sign off（正式核准）。你答應的是今天寄報價，折扣和安裝日都還要確認。", "採購改口問，能不能把八十間的價格鎖到月底？先問他要的是預估價還是正式報價，再說明你要先確認布料成本。", "Do you need an estimate or a firm quote? I’ll need to check fabric costs before I can hold that price through the end of the month."),
    speakFirst:false, cast: {M:"你", M2:"Omar · 採購", W:"Leila · 設計師"},
  },
);

export function cityOf(id) {
  return cities.find(c => c.lesson === id || c.topics.includes(id));
}

export function cityLessons(city) {
  return [city.lesson,...city.topics].map(id => lessons.find(l => l.id === id));
}

// The learner is M. Group discussions can give each line an explicit voice.
export function conversationRole(item, i) {
  return item.lines[i][2] ?? (i % 2 === (item.speakFirst ? 0 : 1) ? "M" : "W");
}

export const conversationLocale = item => cityOf(item.id)?.locale ?? "en-US";

// The offline media cache keys files by pathname. Change the folder when replacing published takes.
export function conversationRecording(item, key) {
  return `audio/conversations-v1/${item.id}-${key}.mp3`;
}
