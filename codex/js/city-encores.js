// Every pair contains the learner (M) and one other speaker. The first
// speaker follows the last turn of the scene or the learner's branch example.
function pair(roles, label, en, zh, answer, translation) {
  const [first, second] = roles.split("/");
  return { label, lines: [[en, zh, first], [answer, translation, second]] };
}

export const encoreRecording = (id, index) => `audio/conversations-v1/encores/${id}-${index}.mp3`;

export const encores = {
  rio:[
    pair("M/W","先徵求同意","Is it okay if I record our conversation?","我可以錄下我們的談話嗎？","Only the introduction, please.","請只錄開場。"),
    pair("M/W","介紹自己","What should I tell your listeners?","我該跟聽眾說些什麼？","Start with your name and what you do.","先說名字和工作。")],
  bondinho:[
    pair("M/W","補一個地標","What’s just past the bend?","轉彎過去有什麼？","There’s a little bakery on the right.","右手邊有間小麵包店。"),
    pair("M/W","留白","Should I keep talking?","要繼續說嗎？","Let’s listen to the tram for a moment.","我們先聽一會兒電車聲。")],
  ipanemalive:[
    pair("M/W","慢半拍","What if I lose track of the ball?","跟丟球怎麼辦？","Take a breath and tell me who has it now.","先喘口氣，再說現在誰控球。"),
    pair("M/W","先報位置","What should I say first?","第一句該說什麼？","Tell me where the ball is.","告訴我球在哪裡。")],
  "sugarloaf-mic":[pair("W/M","試播一集","Should I book a whole season?","要訂下一整季嗎？","Let’s start with one episode.","先從一集開始吧。")],
  "sugarloaf-coach":[pair("M2/M","觀摩練習","Could you come with me?","你能陪我去嗎？","Of course. Let’s ask the coach first.","當然，先問過教練吧。")],
  "sugarloaf-sand":[pair("W/M","關掉錄音","Do we need to record this?","這段需要錄嗎？","No, let’s keep it between us.","不用，留給我們自己就好。")],
  kyoto:[
    pair("M/W2","看門簾","Is that the shop with the blue curtain?","是那間有藍門簾的店嗎？","Yes, just past the tea shop.","對，就在過了茶店的地方。"),
    pair("M/W2","問步行時間","How far is it on foot?","走路還要多遠？","About five minutes from here.","從這裡大約走五分鐘。")],
  nishikiegg:[
    pair("M/W2","分開包","Could you wrap these separately?","這些可以分開包嗎？","Sure, I’ll use two boxes.","可以，我會裝兩盒。"),
    pair("M/W2","問配料","What’s in the stock?","高湯裡有什麼？","We use dried bonito and kelp.","我們用柴魚和昆布。")],
  plumrib:[
    pair("M/M2","核對編號","Do the numbers match?","編號對得上嗎？","No, this is the wrong ticket.","沒有，這張單子拿錯了。"),
    pair("M/M2","保留傘面","Can you save the paper?","可以保留傘面嗎？","I’ll have to take a closer look.","我要仔細看過才知道。")],
  "kamoreturn-shop":[pair("W2/M","等電話","Should I head over at nine?","我九點過去嗎？","Wait for his call first.","先等他打電話。")],
  "kamoreturn-bridge":[pair("W2/M","確認碰面","Have we set a time yet?","我們約好幾點了嗎？","Not yet. He’ll message you in the morning.","還沒，他早上會傳訊息。")],
  "kamoreturn-later":[pair("M2/M","確認地點","Where will she pick it up?","她會去哪裡拿？","At your place next month.","下個月去您家拿。")],
  bali:[
    pair("M/W","挑水果","How can I tell if it’s ripe?","怎麼看它熟了沒？","I can help you pick a few.","我可以幫你挑幾顆。"),
    pair("M/W","認人","Is that your father in the photo?","照片裡那位是妳爸爸嗎？","Yes, that’s him by the boat.","對，船旁邊就是他。")],
  paddybridge:[
    pair("M/W","確認方向","Do I turn before the tree?","在樹前面轉嗎？","No, just after it.","不，剛過樹再轉。"),
    pair("M/W","辨認小徑","Is this path open to visitors?","遊客可以走這條路嗎？","Yes, but please stay on the path.","可以，但請走在小徑上。")],
  boatphoto:[
    pair("M/M2","換個角度","Can I photograph the boat from here?","我能從這裡拍船嗎？","Sure, give me a second to move.","好，等我移開一下。"),
    pair("M/M2","聊船身","Who chose the color?","誰挑的顏色？","My daughter did.","我女兒挑的。")],
  "oldprint-each":[pair("W/M","分兩張","Are the prints identical?","兩張一樣嗎？","Yes, one for each of you.","對，你們一人一張。")],
  "oldprint-home":[pair("M2/M","保留信封","May I keep the envelope?","我可以留下信封嗎？","Of course. It’s yours.","當然，這是您的。")],
  "oldprint-private":[pair("W/M","尊重意願","Can we keep it private?","可以不要公開嗎？","Absolutely. I won’t share it.","當然，我不會分享出去。")],
  cusco:[
    pair("M/M2","調整步調","Could we walk a little more slowly?","我們能再走慢一點嗎？","Sure. You set the pace.","可以，照妳的步調來。"),
    pair("M/M2","先看建築","Which building is the cathedral?","哪一棟是主教座堂？","The one with the two square towers over there.","那邊有兩座方塔的那一棟。")],
  "sanpedroweave-fiber":[pair("W2/M","回覆材質需求","Do you need a particular blend?","妳需要特定的混紡比例嗎？","I’ll check the specifications with my client.","我會和客戶核對規格。")],
  "sanpedroweave-size":[pair("M2/M","說明詢價階段","Are you ready to place an order?","妳準備好下單了嗎？","Not yet. I’m gathering estimates.","還沒有，我正在蒐集估價。")],
  "sanpedroweave-rights":[pair("W2/M","說明用途","Would the design appear in advertising?","圖案會出現在廣告裡嗎？","We’d ask separately before using it in any advertising.","用於任何廣告前，我們都會另外徵求同意。")],
  valleytrain:[
    pair("M/M2","談起遺憾","Do you ever wish you’d done something sooner?","你有沒有希望自己早點做某件事的時候？","Yes. I wish I’d written down my grandfather’s stories.","有。我希望自己早點把祖父的故事寫下來。"),
    pair("M/M2","確認下一站","Does the train go all the way to the ruins?","火車會直接到遺址嗎？","No, it stops in the town below.","不會，火車停在山腳的小鎮。")],
  cloudridge:[
    pair("M/M2","請教歷史","What were these terraces used for?","這些梯田以前是做什麼用的？","Some were used to grow crops.","有些用來種植作物。"),
    pair("M/M2","說出感受","Have you ever seen the light change so quickly?","你見過光線變化這麼快嗎？","Every morning is different up here.","這裡的每個清晨都不一樣。")],

  makati:[
    pair("M/W","留下窗口","Would you like my direct number?","需要我的直撥電話嗎？","Yes, that would be helpful.","好，那就太好了。"),
    pair("M/W","確認備援","Should I also give you a backup contact?","要不要也給妳一位備援聯絡人？","Please do. We work across several sites.","麻煩你。我們有好幾個工地。")],
  greenbelt:[
    pair("M/W","收貨時段","Is there a specific delivery window?","有指定收貨時段嗎？","Only in the morning, before the lobby gets busy.","只有早上，大廳還不忙的時候。"),
    pair("M/W","提早送達","Could the hotel store anything in advance?","飯店有辦法提前存放貨物嗎？","No, we have very little storage space.","不行，我們存放空間很小。")],
  makatimeeting:[
    pair("M/W","誰負責驗收","Who signs off on acceptance?","誰簽字確認驗收？","Our site manager does.","我們的現場經理。"),
    pair("M/W","釐清預算","Does your budget include installation?","預算包含安裝嗎？","No, we handle that separately.","沒有，安裝另外處理。")],
  "poblacion-warning":[pair("W/M","避免過度承諾","Can you guarantee two days’ notice?","能保證提前兩天通知嗎？","I can’t guarantee that. Let’s agree on when to raise the alarm.","我不能保證。我們先談好什麼時候要發出預警。")],
  "poblacion-split":[pair("M2/M","確認運費","Would the second shipment cost extra?","第二批需要加運費嗎？","I’ll need to check the freight cost for each shipment.","我需要分別確認兩批的運費。")],
  "poblacion-update":[pair("W/M","核對日期","So the eighteenth is confirmed?","所以十八日確認了嗎？","No. I’m confirming the update, not the delivery date.","還沒有。我確認的是回報時間，到貨日還沒定。")],

  barcelona:[
    pair("M/W","猜猜她的選擇","Have you picked a rose yet?","你挑好玫瑰了嗎？","Yes, but that part’s a surprise.","挑好了，不過那是個驚喜。"),
    pair("M/W","聊聊圖畫","Does the picture remind you of someone?","這幅畫讓你想起誰嗎？","Actually, it reminds me of a place.","其實它讓我想起一個地方。")],
  gothiclane:[
    pair("M/W","找附近另一家","Is there another bookshop nearby?","附近還有別家書店嗎？","There’s one by the sea. I know the owner.","海邊有一家。我認識店主。"),
    pair("M/W","臨時改計畫","Should we get something to eat while we’re here?","既然來了，要買點吃的嗎？","Only if you let me pick the pastries.","好啊，但甜點得讓我挑。")],
  mosaicseat:[
    pair("M/W","表示想出席","Would it be all right if I came to the opening?","我可以來看開幕嗎？","I was hoping you’d ask.","我正希望你會問呢。"),
    pair("M/W","延伸她的想法","What would you want them to notice first?","你最希望他們先注意到什麼？","The scent, before they even see the flowers.","香味。還沒看到花就先聞到。")],
  "rosebooks-split":[pair("M2/M","折扣權限","Could we offer a discount on opening night?","開幕當晚可以打折嗎？","I’d need to check with the publisher first.","我得先問出版社。")],
  "rosebooks-returns":[pair("W/M","退回方式","Should we send the books back by mail?","要用郵寄退書嗎？","Let’s check the cost before we decide.","先查費用再決定。")],
  "rosebooks-trial":[pair("M2/M","出貨界線","Can you ship the ten copies tomorrow?","明天可以寄出那十本嗎？","I can’t confirm shipment until the trial is approved.","試銷核准以前，我還不能確認出貨。")],

  newtaipei:[
    pair("M/M2","換個碰面點","Could we meet by the main entrance instead?","改約在正門好嗎？","Sure. I’ll walk over now.","好，我現在走過去。"),
    pair("M/M2","認出彼此","How did you know it was me?","你怎麼知道是我？","I know the way you walk.","我認得你走路的聲音。")],
  linwindow:[
    pair("M/M2","再聽一次","Could you listen for that bird again?","你可以再留意一下那隻鳥的叫聲嗎？","There it is, just above the wall.","聽到了，就在牆的上方。"),
    pair("M/M2","借一點安靜","Could we stay here a little longer?","我們能在這裡多待一會兒嗎？","We’ve got all morning.","整個早上都有空。")],
  sanchong:[
    pair("M/M2","看風向","Which way is the wind blowing?","風往哪裡吹？","Look at the grass by the path.","看看步道旁的草。"),
    pair("M/M2","放慢腳步","Do we need to hurry?","我們要趕時間嗎？","Not anymore. Let’s take the long way.","現在不用了。我們繞遠路吧。")],
  "jiufentape-private":[pair("W/M","確認替代素材","Can we use the sound of the teacups?","我們能用茶杯的聲音嗎？","Let me check with the owner first.","我先問過店主。")],
  "jiufentape-room":[pair("W/M","拒絕擴大用途","Could we include it in a podcast later?","以後可以放在播客裡嗎？","That would need separate permission.","那需要另外取得同意。")],
  "jiufentape-cut":[pair("M2/M","尊重撤回","What if I don’t like it?","如果我不喜歡呢？","I’ll delete the sample if you want me to.","你希望的話，我會把試錄檔刪除。")],

  naha:[
    pair("M/W","確認份量","Would one be enough for both of us?","一條夠我們兩個人吃嗎？","Let’s ask how big the portions are.","先問問看每份有多大。"),
    pair("M/W","先問料理方式","Could we have it steamed?","我們能請人清蒸嗎？","Let’s check with the restaurant upstairs.","和樓上的餐廳確認一下吧。")],
  tsuboya:[
    pair("M/W","說出手感","It’s lighter than it looks, isn’t it?","比看起來輕，對吧？","It is. Try the one next to it.","是啊。試試旁邊那只。"),
    pair("M/W","比較碗口","Which one has the wider rim?","哪只的碗口比較寬？","The one with the green brushstrokes.","有綠色筆觸的那只。")],
  naminoue:[
    pair("M/W","風聲太大","Could we move out of the wind?","我們可以到避風處嗎？","Sure. Let’s sit behind that wall.","好，坐到那面牆後面吧。"),
    pair("M/W","多帶一只","Are you thinking of getting a spare?","妳是想多買一只備用嗎？","No, I have someone in mind.","不是。我有個人選了。")],
  "ninthbowl-quote":[pair("W2/M","確認是否開工","Should I start making the bowls?","要開始做碗了嗎？","Not yet. We’re just requesting a quote.","還不用，我們只是在詢價。")],
  "ninthbowl-glaze":[pair("W/M","確認差異","Do they all have to look exactly alike?","每一只都得完全一樣嗎？","No, but we should agree on the range first.","不必，但我們應該先談好差異範圍。")],
  "ninthbowl-date":[pair("W2/M","確認急迫性","Do you have a firm deadline?","你有確定的期限嗎？","Not yet. We’re still planning the opening.","還沒有，開店時間還在安排。")],

  beijing:[
    pair("M/M2","再找一個線索","Was there a stone step by the gate?","門旁以前有石階嗎？","Yes, just one. It’s still there.","有，只有一階。它還在。"),
    pair("M/M2","請他帶路","Could you show me which way she used to walk?","能帶我走她以前常走的路嗎？","Sure. It’s just around the corner.","當然，就在前面轉角。")],
  paperlight:[
    pair("M/M2","問第二張的用途","What was the second piece for?","第二張是做什麼用的？","She kept it for someone back home.","她總要留給家裡的一個人。"),
    pair("M/M2","確認紙張厚薄","Is this the thinner of the two?","這是兩張裡比較薄的那張嗎？","Yes. Try them side by side.","對。把它們並排比較看看。")],
  paperbird:[
    pair("M/M2","問可否拍照","Would it be all right if I took a photo for her?","我能拍張照給她嗎？","Yes. Just turn off the flash, please.","可以，請先關掉閃光燈。"),
    pair("M/M2","說出發現","I thought it was just a spot of ink.","我以為那只是個墨點。","So did I, until I saw the tiny feet.","我也是，直到我看到那雙小腳。")],
  "inkedition-permission":[pair("W2/M","先等回覆","Can we announce it today?","今天可以公布嗎？","Please wait until we have her written approval.","請等她書面同意後再公布。")],
  "inkedition-proof":[pair("M2/M","釐清校樣","Does that include the whole run?","那包括整批嗎？","No, we’re only asking about the cost of one proof.","沒有，我們只在問一張校樣的費用。")],
  "inkedition-date":[pair("W2/M","保留時程","Should I book the installation team?","我該預約布展團隊嗎？","Not on our account. We haven’t confirmed a date.","別為了我們先預約。我們還沒確認日期。")],
  vancouver:[
    pair("M/W","改約室內","Could we wait inside until the rain eases?","可以先在室內等雨小一點嗎？","Of course. We’ve got plenty of time.","當然。我們還有很多時間。"),
    pair("M/W","確認見面位置","Are you by the entrance facing the water?","你在面向水面的入口旁嗎？","Yes. I’m right next to the glass doors.","對。我就在玻璃門旁邊。"),
  ],
  granvillemarket:[
    pair("M/W","試吃一小口","Could I try a small piece first?","我可以先試吃一小塊嗎？","Sure. This one has a lovely crust.","可以。這款的外皮很香。"),
    pair("M/W","避免壓壞","Could you put the loaf on top so it doesn’t get crushed?","可以把麵包放上面，以免被壓壞嗎？","Absolutely. I’ll pack it last.","當然。我最後再放進去。"),
  ],
  seawallwalk:[
    pair("M/W","看懂分流指示","So we stay on this side of the path, right?","所以我們走這一側就好，對嗎？","Right. Keep an eye on the signs.","對。留意沿途指示。"),
    pair("M/W","約定折返","How about we turn back in twenty minutes?","我們二十分鐘後折返如何？","Sounds good. That gives us time to get to the shop.","好啊。這樣還有時間去店裡。"),
  ],
  "gastowntrial-pack":[pair("M2/M","不保證防水","Can you guarantee the packaging is waterproof?","可以保證包裝防水嗎？","Not yet. I’d need to confirm the material and test results.","還不能。我需要先確認材質和測試結果。")],
  "gastowntrial-quote":[pair("W/M","確認用途","Could we use the quote to decide whether to proceed?","我們可以用這份報價來決定要不要進行嗎？","Of course. I’ll mark the costs as estimates where needed.","當然。我會把需要的地方標成預估費用。")],
  "gastowntrial-restock":[pair("M2/M","約定下一次回覆","When can you give me an update?","何時可以給我最新消息？","I’ll check with the team and let you know when I have a reliable answer.","我會向團隊確認，有可靠答案後再告訴你。")],
  "coffee": [
    pair("W/M", "可頌賣完了", "We’ve sold out of croissants. Would a toasted teacake do?", "可頌賣完了。換烤果乾麵包可以嗎？", "Does it have raisins in it? I’m not keen on them.", "裡面有葡萄乾嗎？我不太喜歡。"),
    pair("W/M", "臨時改外帶", "Would you like me to warm that up?", "幫你加熱嗎？", "Yes, please. Actually, could I have the whole order to take away?", "好，麻煩你。對了，能幫我把整份都改成外帶嗎？"),
  ],
  "tate": [
    pair("M/W", "找個看展角度", "What should I look for in the hall?", "我進大廳可以留意什麼？", "Watch how people move around the piece. That’s half the fun.", "看看大家怎麼繞著作品走。那也是看展的一大樂趣。"),
    pair("M/W", "約好分頭逛", "Shall we split up and meet back here in forty minutes?", "要不要分頭看，四十分鐘後回這裡碰面？", "Good idea. Let’s each pick one work to show the other.", "好啊。我們各挑一件想帶對方看的作品吧。"),
  ],
  "borough": [
    pair("M/W", "請攤主分裝", "Could you wrap half of it separately? It’s for a friend.", "能把一半另外包嗎？我要送朋友。", "Of course. Shall I label the two pieces for you?", "當然。兩塊都要幫你貼上標籤嗎？"),
    pair("M/W", "形容入口的變化", "It’s quite sharp at first. Is there a creamier one?", "剛入口味道挺衝的。有沒有更滑順的？", "Try this one. Let it sit on your tongue for a moment.", "試試這塊。先含一下，感受它的味道。"),
  ],
  "thames": [
    pair("M/W", "聊一段回憶", "What brought you to that bench the first time?", "你第一次怎麼會走到那張長椅旁？", "I missed my bus one evening. Best bus I ever missed.", "有天傍晚我沒趕上公車。那次錯過得最值得。"),
    pair("M/W", "婉拒但留住邀請", "Could we save it for tomorrow? I’ve got a train to catch.", "能留到明天嗎？我得去趕火車。", "Of course. Same time, same spot?", "當然。老時間、老地方？"),
  ],
  "taipei": [
    pair("W/M", "形容餅皮口感", "Is the pancake soft or crispy?", "餅皮是軟的還是脆的？", "The middle’s chewy. I always ask for extra crispy edges.", "中間有嚼勁。我都請老闆把邊煎脆一點。"),
    pair("W/M", "帶朋友試醬料", "Do I pour this sauce over the whole thing?", "這個醬要整份淋上去嗎？", "Try a bite on its own first. Then dip one end in the sauce.", "先吃一口原味，再用一頭沾點醬。"),
  ],
  "taipei101": [
    pair("M/W", "確認沒有坐反", "So if the sign says Tamsui, I’m on the wrong side?", "所以看板寫淡水，就表示我走錯邊了？", "Right. Look for Xiangshan on the sign before you get on.", "對。上車前先看指示牌有沒有寫象山。"),
    pair("M/W", "釐清目的地", "Actually, I’m meeting someone at the station, not the mall. Where should we meet?", "其實我們約在車站，不在商場。在哪碰面好？", "How about by the ticket gates? That way neither of you has to go outside.", "約在閘門旁呢？這樣兩人都不用走到外面。"),
  ],
  "raohe": [
    pair("M/W", "弄清楚辣在哪裡", "Is that heat from chili or from the pepper?", "辣味來自辣椒還是胡椒？", "Mostly black pepper. You’ll feel it at the back of your throat.", "主要是黑胡椒。喉嚨後面會有點辣。"),
    pair("M/W", "分著吃留點胃口", "Want to share one? I’ve got my eye on those noodles, too.", "要不要分一個？我還想吃那邊的麵。", "Deal. I’ll get the bun if you grab us a table.", "好。你去找位子，我來買餅。"),
  ],
  "dihua": [
    pair("M/W", "把回憶帶回家", "Do you still make her soup?", "你現在還會煮她那道湯嗎？", "I try. The whole kitchen smells like her house when I soak the mushrooms.", "我會試著煮。香菇一泡，整間廚房就有她家的味道。"),
    pair("M/W", "追問小時候的最愛", "Which sweet did you always go for?", "你以前最常挑哪種糖？", "Peanut brittle. I’d eat half of it on the way home.", "花生糖。回家的路上就吃掉一半了。"),
  ],
  "shanghai": [
    pair("W/M", "解決地標不明", "There are three lampposts here. Which one do you mean?", "這裡有三根路燈。你說哪根？", "The one beside the bench. I’m holding up a blue folder.", "長椅旁那根。我正舉著藍色資料夾。"),
    pair("W/M", "釐清對方在哪一側", "I’m actually at the foot of the clock tower. Should I come over?", "我其實在鐘樓底下。要走過去嗎？", "Stay there. We’ll use the crossing and come to you.", "你留在那裡。我們走行穿線過去找你。"),
  ],
  "xintiandi": [
    pair("M/W", "讀懂建築細節", "What made you stop at this doorway?", "這扇門有什麼讓你停下來看？", "See the worn stone step? Imagine how many feet have crossed it.", "看到磨凹的石階了嗎？想想有多少人走過。"),
    pair("M/W", "確認能走多遠", "Is it all right to go through that gate?", "那扇門可以進去嗎？", "I’d stay on this side. That looks like someone’s courtyard.", "我會留在這邊。那裡看起來是人家的院子。"),
  ],
  "shengjian": [
    pair("M/W", "第一口破皮了", "Mine just split open. What do I do now?", "我的剛破了。現在怎麼辦？", "Hold your spoon underneath. You can still catch some of the broth.", "拿湯匙在下面接著，還能接到一些湯汁。"),
    pair("M/W", "問在地吃法", "Do you dip the whole thing in vinegar?", "你會整顆泡進醋裡嗎？", "Just a corner. I like to keep the bottom crisp.", "只沾一角。我喜歡讓底部保持酥脆。"),
  ],
  "creek": [
    pair("M/W", "找拍倒影的位置", "How did you get both the bridge and its reflection in one shot?", "你怎麼把橋和倒影一起拍進去的？", "I stepped back a bit and turned my phone sideways.", "我往後退一點，把手機橫過來。"),
    pair("M/W", "約定折返點", "Shall we turn back at the next bridge?", "走到下一座橋就折返好嗎？", "Let’s cross there and walk back on the other side.", "我們在那裡過橋，沿對岸走回來吧。"),
  ],
  "singapore": [
    pair("M/W", "留出吃飯時間", "How far can we go if we need to be back in half an hour?", "要半小時內回來，可以走多遠？", "Let’s give it ten minutes, take a photo and head back.", "先走十分鐘，拍張照就往回走吧。"),
    pair("M/W", "調整拍照位置", "Would you mind moving a little to your left? The sun’s right behind you.", "能麻煩你往左一點嗎？太陽就在你正後方。", "How’s this? Can you still get the skyline in?", "這樣呢？天際線還拍得進去嗎？"),
  ],
  "chope": [
    pair("M/W", "幫同行的人留位", "Thanks. Is it okay if my friend takes the other seat?", "謝謝。另一個位子可以給我朋友坐嗎？", "Sure. I’ll move my bag so you can sit together.", "好啊。我把包包移開，你們就能坐一起。"),
    pair("M/W", "帶著餐盤借過", "Thanks! Could you slide your tray over a little?", "謝謝！能把你的餐盤稍微挪過去嗎？", "Sorry, I didn’t see you there. Let me make some room.", "抱歉，剛才沒看到你。我騰點空間。"),
  ],
  "kopi": [
    pair("M/W", "替朋友核對兩杯", "So one with sugar and one without. How will I tell them apart?", "一杯加糖，一杯不加。我要怎麼分？", "I’ll put a sticker on the one without sugar.", "我在無糖那杯貼個貼紙。"),
    pair("M/W", "點錯後及時改口", "Sorry, did I say two? I meant one black coffee, no sugar.", "抱歉，我剛說兩杯嗎？我要的是一杯無糖黑咖啡。", "Just one, then. Would you like it iced?", "那就一杯。要冰的嗎？"),
  ],
  "joochiat": [
    pair("M/W", "避開住戶入鏡", "Could we wait until that family’s gone inside?", "等那家人進屋再拍好嗎？", "Of course. We can look at the tiles while we wait.", "當然。等的時候可以看看那些花磚。"),
    pair("M/W", "發現圖案不同", "Are those two patterns the same? They look alike from here.", "那兩種圖案一樣嗎？從這裡看好像。", "Look at the corners. One has tiny leaves instead of flowers.", "看看角落。其中一款是小葉子，另一款是花。"),
  ],
  "seoul": [
    pair("M/W", "順著回憶聊下去", "What do you remember most about their house?", "你對他們家印象最深的是什麼？", "The courtyard. We used to race outside as soon as the rain stopped.", "院子。以前雨一停，我們就搶著往外跑。"),
    pair("M/W", "想多坐一會兒", "It’s clearing up. Are you in a hurry to leave?", "天快放晴了。你急著走嗎？", "Not really. Shall we share another pot of tea?", "不急。要不要再一起喝壺茶？"),
  ],
  "gwangjang": [
    pair("M/W", "分出最脆的部分", "Want the edge? I like the soft bit in the middle.", "你要吃邊邊嗎？我喜歡中間軟的地方。", "You remembered! Here, try this bit while it’s hot.", "你還記得！來，趁熱試試這塊。"),
    pair("M/W", "商量下一攤", "Something sweet next, or are you still hungry?", "下一攤吃點甜的，還是你還沒吃飽？", "Let’s walk around first. I want to see what smells so good.", "先逛逛吧。我想知道是什麼這麼香。"),
  ],
  "seongsu": [
    pair("M/W", "確認拍攝範圍", "Is this close enough to keep the name out of the shot?", "拍這麼近能避開名字嗎？", "Almost. Tilt the camera down a little. There you go.", "差一點。鏡頭往下一點。這樣就行了。"),
    pair("M/W", "另外徵求分享同意", "Would you be comfortable with me posting the photo online?", "你介意我把照片放到網路上嗎？", "I’d rather you kept it for yourself, if that’s okay.", "可以的話，我希望你自己留著看就好。"),
  ],
  "hangang": [
    pair("M/W", "怕定位不準", "The pin puts you in the river! Which side of the bridge are you on?", "定位顯示你在河裡！你在橋的哪一邊？", "Look for the bike racks. I’m on the grass just past them.", "找一下自行車架。我就在過去一點的草地上。"),
    pair("M/W", "留意朋友的口味", "I’m ordering now. How spicy can you go?", "我要點餐了。你能吃多辣？", "Pretty mild, please. Could we get the sauce on the side?", "微辣就好。可以請他們把醬另外裝嗎？"),
  ],
  "sf": [
    pair("M/W", "分辨兩條路線", "This one says Powell-Mason. Should I wait for the next one?", "這班寫的是鮑威爾梅森線。要等下一班嗎？", "Yes, look for Hyde on the sign. That’s the end of the wharf you want.", "對，找寫著海德的車。那才是你要去的碼頭那一頭。"),
    pair("M/W", "請人幫忙認站", "Would you mind giving me a heads-up when we get close?", "快到時能提醒我一下嗎？", "Sure. I’m getting off there myself.", "當然。我自己也在那裡下車。"),
  ],
  "crissy": [
    pair("M/W", "換個拍法", "What if we frame just the top of one tower?", "不如只拍一座橋塔的頂端？", "I like that. It looks like it’s floating.", "我喜歡。看起來像浮在空中。"),
    pair("M/W", "給等待設個期限", "If it’s still foggy in ten minutes, shall we call it a day?", "十分鐘後還有霧，今天就收工好嗎？", "Deal. I could use something hot to drink.", "行。我正想喝點熱的。"),
  ],
  "ferrybread": [
    pair("M/W", "挖出來的麵包怎麼用", "What do you do with the bread you scoop out?", "挖出來的麵包你都怎麼處理？", "I tear it into chunks and toast them for the soup.", "我撕成小塊烤脆，配湯吃。"),
    pair("M/W", "想分成兩份", "Could we do two small bread bowls instead of one big one?", "能改做兩個小麵包碗嗎？", "These little rounds should work. Go easy on the soup, though.", "這幾個小圓麵包應該可以。湯別裝太滿。"),
  ],
  "soma": [
    pair("M/W2", "先定篩選標準", "Jo, what would get a fabric onto your shortlist?", "Jo，什麼條件能讓一塊布進入候選名單？", "Price and lead time first. Then Maya can check the feel.", "先看價格和交期。再請 Maya 確認手感。"),
    pair("M/W", "問畫面看不出的細節", "Maya, what can’t you tell from a screen?", "Maya，哪些地方是螢幕上看不出來的？", "How it hangs when I pull it back. I’d want a full-length sample for that.", "拉開時的垂墜感。那得看整幅長度的樣布。"),
  ],
  "dubai": [
    pair("M/W", "確認上岸後的方向", "When we get off, do we follow the water or head inland?", "下船後要沿著水邊走，還是往裡走？", "I’m taking the lane by that blue door. Can you see it?", "我要走那扇藍門旁的巷子。你看到了嗎？"),
    pair("M/W", "接受好意但不耽誤人", "Thanks. I’m waiting for a friend, so don’t let me hold you up.", "謝謝。我要等朋友，就不耽誤你了。", "No problem. I can point out the entrance before I go.", "沒問題。我走之前可以指給你看入口在哪。"),
  ],
  "souk": [
    pair("M/W", "先確認整筆金額", "Before you cut it, that’s two hundred and twenty-eight for all six meters, right?", "裁之前先確認，六公尺總共是兩百二十八，對嗎？", "Right. That’s six at thirty-eight each.", "對。六公尺，每公尺三十八迪拉姆。"),
    pair("M/W", "先比色再決定", "Yes, please. Could I hold it next to my sample outside?", "好，麻煩你。我可以拿到外面跟樣布比色嗎？", "Of course. See how much warmer it looks out here?", "當然。有沒有發現它在外面看起來暖很多？"),
  ],
  "downtown": [
    pair("M/W", "定位傳不出去", "My map won’t load. What can you see from where you’re standing?", "我的地圖打不開。你站的地方看得到什麼？", "There’s a couple taking wedding photos right in front of me.", "我正前方有一對新人在拍婚紗照。"),
    pair("M/W", "改到安靜處碰面", "Would it be easier to meet just inside the mall?", "約在商場門口裡面一點會不會比較好找？", "Good call. I’ll wait inside by the doors facing the bridge.", "好主意。我會在面向橋的那排門裡面等。"),
  ],
  "mockroom": [
    pair("M/M2", "確認報價範圍", "Omar, should I show installation as a separate item?", "Omar，安裝費要單獨列一項嗎？", "Yes, please. I need to see the cost of the curtains alone.", "麻煩你了。我要看單算窗簾的費用。"),
    pair("M/W", "釐清驗收方式", "Leila, when would you like to check the light in the sample room?", "Leila，你想什麼時候看樣品房的透光情況？", "Early morning. That’s when the sun hits those windows directly.", "一早。那時陽光會直射那幾扇窗。"),
  ],
  "tokyo": [
    pair("M/W", "附近有人穿一樣的衣服", "I see two people in tan coats. Are you carrying a bag?", "我看到兩個穿棕褐色外套的人。你有帶包嗎？", "Yes, a bright red one. I’ll hold it up.", "有，一個鮮紅色的。我舉起來。"),
    pair("M/W", "避免兩人又錯過", "Could you stay put until I get there?", "我到之前，你能留在原地嗎？", "Will do. I’m right under the east exit sign.", "沒問題。我就在東口指示牌下。"),
  ],
  "tsukiji": [
    pair("M/M2", "比較兩種調味", "Should I try the second piece with soy sauce?", "第二貫要不要試試沾醬油？", "Just a drop on the fish. Then see which you prefer.", "在魚肉上點一滴就好。再看看你比較喜歡哪個。"),
    pair("M/M2", "請師傅教你品嚐", "What should I notice after the first bite?", "第一口之後，可以留意什麼？", "Take your time. There’s a little sweetness at the end.", "慢慢吃。尾韻有一點甜。"),
  ],
  "daikanyama": [
    pair("M/W", "小房間怎麼試光", "How can I tell if the fabric will let in enough light?", "怎麼知道這塊布夠不夠透光？", "Hold a sample up to your own window around noon.", "中午左右拿塊樣布在自家窗前比比看。"),
    pair("M/W", "換成租屋族的難題", "I rent, so I can’t drill into the walls. Any ideas?", "我租房子，不能在牆上鑽孔。有什麼辦法嗎？", "Is there a rail already? We might be able to use that.", "已經有窗簾軌道嗎？也許可以沿用。"),
  ],
  "ginza-budget": [
    pair("M2/M", "尺寸還沒定案", "We only have rough measurements. Can you still quote?", "我們只有大概尺寸。還能報價嗎？", "I can give you a range. I’ll need the final measurements for a firm quote.", "可以先給價格區間。正式報價要等尺寸定案。"),
  ],
  "ginza-keep": [
    pair("W/M", "照片看得出手感嗎", "Can you tell from a photo if it feels like linen?", "光看照片能判斷摸起來像不像亞麻嗎？", "You can see the weave, but I’d wait for the swatch to judge the feel.", "看得出織紋，但手感我會等布樣到了再判斷。"),
  ],
  "hk": [
    pair("M/W", "反光擋住夜景", "I’m getting my own reflection in every shot. Any tricks?", "每張都拍到自己的倒影。有什麼訣竅嗎？", "Try holding the lens closer to the glass.", "試著把鏡頭靠近玻璃一點。"),
    pair("M/W", "請朋友入鏡", "Would you mind being in the picture? Just your silhouette.", "你介意入鏡嗎？只拍剪影。", "Sure. Tell me when to look out at the harbor.", "可以啊。要我看向海港時跟我說。"),
  ],
  "dimsum": [
    pair("M/W", "留一顆給遲到的朋友", "Should we set one aside for Sam? He’s on his way.", "要留一顆給 Sam 嗎？他在路上了。", "Let’s wait and order his when he gets here. They’re better hot.", "等他到了再幫他點吧。熱的比較好吃。"),
    pair("M/W", "請大家決定怎麼分", "Who wants the last shrimp dumpling?", "最後一顆蝦餃誰要？", "You take it. I’ll get first pick when the egg tarts come.", "你吃吧。蛋塔來了我先挑。"),
  ],
  "dingding": [
    pair("M/W", "描述店面線索", "Is it the one with the yellow awning?", "是那家有黃色遮雨棚的店嗎？", "Yes! I used to buy a pineapple bun there after school.", "對！以前放學後我都去那裡買菠蘿包。"),
    pair("M/W", "坐過頭怎麼辦", "I think we just passed it. Shall we get off at the next stop?", "好像剛經過了。下一站下車好嗎？", "Let’s do that. We can walk back and see what’s fresh.", "好。我們走回去看看有什麼剛出爐。"),
  ],
  "kowloon-split": [
    pair("M2/M", "追問實際送達時間", "They can pick up on Thursday. Is that good enough?", "他們週四能取件。這樣可以嗎？", "What time can they deliver? May needs the goods before the store opens.", "幾點能送到？May 得在開店前收到貨。"),
  ],
  "kowloon-pickup": [
    pair("M2/M", "不是每箱都一樣大", "Two cartons are taller than the rest. Does that matter?", "有兩箱比較高。有影響嗎？", "Please send both sizes and the count for each. I’ll check with the driver.", "請傳兩種尺寸和各自的箱數。我來跟司機確認。"),
  ],
  "frankfurt": [
    pair("M/W", "下雨也想拍照", "Do you think it’s worth waiting for the rain to stop?", "你覺得值得等雨停嗎？", "Look down. You’ve got the whole skyline in that puddle.", "往下看。那個水窪裡就有整片天際線。"),
    pair("M/W", "請人幫忙構圖", "Could you take one of me with the bridge behind me?", "能幫我拍張背後有橋的照片嗎？", "Of course. Take a step to your right so I can fit it all in.", "當然。往右一步，我就能把整座橋拍進去。"),
  ],
  "greensauce": [
    pair("M/W", "猜一猜香草味", "Yes, please. Is that parsley I can taste?", "好，麻煩你。我吃到的是歐芹嗎？", "It is. Try it with a bit of egg this time.", "是的。這次配一點蛋試試。"),
    pair("M/W", "先要一小份", "Could I try just a spoonful before I order a whole plate?", "點一整盤前，可以先試一小匙嗎？", "Of course. Here’s a piece of potato to go with it.", "當然。給你一塊馬鈴薯配著吃。"),
  ],
  "romerberg": [
    pair("M/W", "再次核對行程", "Before we join them, is this the walk that ends by the river?", "加入之前先確認一下，這團是走到河邊結束嗎？", "Let’s ask. There’s another group with red folders over there.", "問一下吧。那邊還有另一團也拿紅色文件夾。"),
    pair("M/W", "跟不上怎麼會合", "Where should we meet if we get separated?", "萬一走散，要在哪碰面？", "Let’s come back to this fountain. I’ll take a picture of it.", "回這座噴泉吧。我拍一張留著。"),
  ],
  "heimtextil-sample": [
    pair("W/M", "樣品要趕上會議", "Can it reach the studio by Tuesday?", "週二前能送到工作室嗎？", "Let me check the courier’s cutoff before I confirm a date.", "讓我先查快遞截件時間，再確認日期。"),
  ],
  "heimtextil-spec": [
    pair("M2/M", "報價單位要對得上", "Yes, but our team compares prices per meter. Is that possible?", "要，但團隊是以每公尺比價。能這樣報嗎？", "Sure. I’ll include the fabric width so you can compare like for like.", "可以。我會附上布幅寬度，方便按相同條件比較。"),
  ],
  "milan": [
    pair("M/W", "入場前先問重點", "If we only see one thing, what should it be?", "如果只看一樣，該看什麼？", "The lamps under the arches. The shadows are part of the design.", "拱門下的燈。影子也是設計的一部分。"),
    pair("M/W", "碰上排隊人潮", "What if there’s a long line when we get there?", "到那裡如果要排很久呢？", "Let’s peek into the workshops nearby and come back later.", "先逛逛附近的工作室，晚點再回來。"),
  ],
  "brera": [
    pair("M/W", "解決燈光刺眼", "Would the bulb be in my line of sight if I sat here?", "我坐在這裡會直接看到燈泡嗎？", "Try leaning back. Now you can see why I’d lower the shade.", "試著往後靠。現在你知道我為什麼想把燈罩調低了。"),
    pair("M/W", "保留走道空間", "How much space would the base take up?", "燈座會占多少空間？", "Let’s mark it out on the floor and see if we can still walk past.", "先在地上標出範圍，看還能不能走過去。"),
  ],
  "salone": [
    pair("M/M2", "讓買家親手比較", "Here’s a piece of oak. Would you run your hand along the edge?", "這是橡木。你摸摸看邊緣好嗎？", "It feels just as smooth, but the grain stands out more.", "一樣光滑，不過木紋更明顯。"),
    pair("M/M2", "缺樣時先問需求", "I don’t have one here. Is it the color or the weight you’d like to compare?", "我手邊沒有。你想比較的是顏色還是重量？", "The color. We’re trying to match an existing floor.", "顏色。我們想配合現有地板。"),
  ],
  "studio-linen": [
    pair("M2/M", "家裡養狗，要怎麼試", "My dog tracks in mud. Can I put the rug in the wash?", "我家狗會把泥巴帶進來。地毯可以機洗嗎？", "Let’s check the care label before we pick a size.", "選尺寸前，我們先看一下洗滌標示。"),
  ],
  "studio-color": [
    pair("M2/M", "留住暖意，減少花色", "Could we lose the print but keep that warmth?", "能去掉圖案又保留那份暖意嗎？", "Let’s try a solid cushion in the same shade and leave the lamp on.", "換成同色系的素面抱枕，燈先開著看看。"),
  ],
  "studio-life": [
    pair("M2/M", "扶手椅擋到動線", "Will I still be able to get to the balcony?", "這樣我還走得到陽台嗎？", "Let’s angle the chair toward the sofa and walk through the gap.", "把椅子斜向沙發，再實際走一遍看看。"),
  ],
  "shenzhen": [
    pair("M/W", "不用手機記住一刻", "How would you describe it to someone who missed it?", "要怎麼形容給錯過的人聽？", "It was like watching a constellation come to life.", "就像看著一個星座活過來。"),
    pair("M/W", "猜下一個圖案", "Those lights are spreading out. What do you think comes next?", "那些光點散開了。你猜接下來是什麼？", "I’m betting on a bird. See those wings taking shape?", "我猜是鳥。看到翅膀慢慢成形了嗎？"),
  ],
  "robocafe": [
    pair("M/W", "畫面跳過了我的號碼", "It just jumped to thirteen. Did I miss mine?", "剛跳到十三號。我錯過自己的了嗎？", "Let’s check your order history before you pay again.", "先看你的訂單紀錄，別急著再付一次。"),
    pair("M/W", "號碼對了，飲料不對", "The number matches, but this is iced. I ordered a hot one.", "號碼對，可是這杯是冰的。我點熱的。", "Keep the lid on. Let’s show the staff your receipt.", "先別掀蓋。我們拿收據給店員看。"),
  ],
  "huaqiang": [
    pair("M/M2", "分清感測和控制", "Will it turn the lights on by itself?", "它自己就能開燈嗎？", "No, it just gives you a reading. What are you connecting it to?", "不，它只提供讀值。你打算接到什麼設備？"),
    pair("M/M2", "讓測試更公平", "Could we try both sensors under the same lamp?", "可以把兩個感測器放在同一盞燈下試嗎？", "Sure. Keep your hand still and I’ll dim the light.", "好。你的手別動，我來把燈調暗。"),
  ],
  "smartsuite-call": [
    pair("W/M", "攝影機裡還是逆光", "The view looks great, but my face is still dark.", "窗景很漂亮，但我的臉還是很暗。", "Let’s angle the desk lamp toward you and check again.", "把桌燈轉向你，再看一次鏡頭畫面吧。"),
  ],
  "smartsuite-sleep": [
    pair("M2/M", "從床上能調嗎", "Will guests need their phones to change that setting?", "房客要用手機才能改設定嗎？", "Let’s put a switch by the bed so they can reach it in the dark.", "在床邊放個開關吧，摸黑也碰得到。"),
  ],
  "smartsuite-arrival": [
    pair("W/M", "第二位住客才抵達", "What if the second guest checks in separately?", "如果第二位房客分開辦理入住呢？", "Let’s trigger it once per stay, not once per key card.", "每次住宿只啟動一次，別讓每張房卡都觸發。"),
  ],
  "sydney": [
    pair("M/W", "拍完換回來", "Thanks. Shall we swap back once we’re past the Opera House?", "謝謝。過了歌劇院就換回來好嗎？", "Take your time. I’m enjoying the breeze over here.", "慢慢來。我在這裡吹風很舒服。"),
    pair("M/W", "回請一張合照", "Can I return the favor and take one of you two?", "換我幫你們兩位拍一張當作回禮好嗎？", "That’d be lovely. Could you get the bridge in as well?", "太好了。能把橋也拍進去嗎？"),
  ],
  "flatwhite": [
    pair("M/W", "等朋友來再點", "My friend’s running late. Is it okay if I save this seat?", "朋友會晚到。我能先幫他留這個位子嗎？", "Of course. I’ll leave another menu on the table.", "當然。我多留一份菜單在桌上。"),
    pair("M/W", "咖啡送來先確認", "Sorry, just checking. Is this the one with oat milk?", "抱歉，確認一下。這是燕麥奶那杯嗎？", "Let me check the ticket before you take a sip.", "我先看一眼單子，你等一下再喝。"),
  ],
  "bondi": [
    pair("M/W", "朋友想多走一段", "Would you mind if I turned back here and you kept going?", "我在這裡折返，你繼續走，可以嗎？", "That works. Send me a message when you’re back.", "可以啊。回到原地傳訊息給我。"),
    pair("M/W", "拍照已經花了時間", "We’ve spent ten minutes taking pictures. How much time do we have left?", "拍照已經花了十分鐘。我們還有多少時間？", "We’ve got time to get back, but let’s skip the next lookout.", "走回去來得及，不過下一個觀景點就先跳過吧。"),
  ],
  "rocks-walk": [
    pair("M2/M", "請他說出設計取捨", "We tried warm walls, but the rooms felt smaller.", "牆面試過暖色，可是房間感覺變小了。", "What if we kept the walls light and picked up the sandstone color in the curtains?", "牆面維持淺色，用窗簾呼應砂岩色，你覺得呢？"),
  ],
  "rocks-project": [
    pair("M2/M", "減少反光又保留窗景", "The guest rooms. Guests keep closing the curtains to watch TV.", "客房。房客為了看電視，常把窗簾拉上。", "Could we test a sheer fabric in one room before we block out the view?", "在遮住窗景前，我們能先挑一間房試試薄紗嗎？"),
  ],
  "rocks-coffee": [
    pair("M2/M", "時間只能留一刻鐘", "Thursday at three works, but I only have fifteen minutes.", "週四三點可以，但我只有十五分鐘。", "That works. Would you like me to bring a couple of swatches?", "可以。要我帶幾塊布樣過去嗎？"),
  ],
  "saopaulo": [
    pair("M/W", "為朋友指路", "How should I describe this spot to the others?", "要怎麼跟其他人形容這個位置？", "Tell them to follow the music. The guitarist’s still here.", "叫他們循著音樂聲走。吉他手還在這裡。"),
    pair("M/W", "遇上地標消失", "The guitarist’s packing up. Where should we wait for Ana?", "吉他手在收東西了。我們在哪裡等 Ana 好？", "Stay by this pillar. I’ll send her a photo of us.", "留在這根柱子旁。我傳一張我們的照片給她。"),
  ],
  "mercadao": [
    pair("M/W", "多汁水果怎麼試", "Could we try a piece before we buy a whole one?", "買一整顆之前可以先試一塊嗎？", "Let’s ask how much it costs by weight first.", "先問問按重量怎麼算錢吧。"),
    pair("M/W", "請人把一半包起來", "I’m full already. Could we get my half wrapped up?", "我已經飽了。我的那一半能包起來嗎？", "Sure. I’ll ask for a bag and a few extra napkins.", "好。我去要個袋子，再多拿幾張餐巾紙。"),
  ],
  "ibirapuera": [
    pair("M/W", "說出工作的小困難", "I like the work. I’m still getting used to the commute, though.", "工作我喜歡。不過還在適應通勤。", "Is it the early start or the traffic that gets to you?", "讓你吃不消的是早起，還是塞車？"),
    pair("M/W", "把話題交還朋友", "Pretty well, thanks. How did your interview go?", "挺好的，謝謝。你的面試怎麼樣？", "I got a second interview! That’s what I wanted to tell you.", "我進第二輪了！這正是我想跟你說的。"),
  ],
  "vila-taste": [
    pair("W/M", "保留陳列焦點", "The cream works. Do we need the yellow one as well?", "米白搭得不錯。還需要黃色那款嗎？", "Let’s start with the green and cream and see which one people pick up.", "先擺綠色和米白色，看看大家會拿起哪款。"),
  ],
  "vila-trial": [
    pair("M2/M", "混裝不成怎麼辦", "What if they have to ship in separate cartons?", "如果必須分箱出貨呢？", "I’ll compare the freight costs before you decide on the mix.", "我先比較運費，你再決定怎麼配色。"),
  ],
  "vila-restock": [
    pair("M2/M", "先問最晚到店日", "Our display changes next month. Can we count on a refill by then?", "下個月要換陳列。到時能指望補到貨嗎？", "What’s the latest date you can receive it? I’ll check that against the shipping schedule.", "最晚哪天得收到？我會對照出貨時程。"),
  ],
  "capetown": [
    pair("M/W", "雲散了就能上山嗎", "The cloud’s lifting. Does that mean we can go up?", "雲散了。這表示我們可以上山了嗎？", "Not necessarily. Let’s check whether the cable car’s running again.", "不一定。先查一下纜車有沒有恢復行駛。"),
    pair("M/W", "不想等整個下午", "How long are you willing to wait after lunch?", "午餐後你願意等多久？", "Half an hour at most. Then I’d rather head to the waterfront.", "最多半小時。之後我比較想往港邊走。"),
  ],
  "waterfront": [
    pair("M/W", "點完才想到魚刺", "One more thing. Does the fish come on the bone?", "還有一件事。這道魚帶骨嗎？", "It’s a fillet, but you may still find the odd small bone.", "是魚排，不過偶爾可能還是會有小刺。"),
    pair("M/W", "請人搭一道配菜", "What would you serve with it if you were having it yourself?", "如果你自己吃，會配什麼？", "I’d go for the salad. It’s got a lovely citrus dressing.", "我會選沙拉。它的柑橘醬汁很好吃。"),
  ],
  "zeitz": [
    pair("M/W", "把比喻講清楚", "What makes it feel like a cathedral to you?", "什麼讓你覺得這裡像教堂？", "The height, mostly. Even our whispers seem to travel.", "主要是高度。連悄悄話好像都傳得很遠。"),
    pair("M/W", "換角度再比較", "Shall we take a photo here and another from above?", "在這裡拍一張，再從上面拍一張好嗎？", "Yes. Let’s see if we can spot the same opening in both.", "好啊。看看兩張能不能找到同一個開口。"),
  ],
  "watershed-weave": [
    pair("W2/M", "落差在日光下更明顯", "The darker one looks almost blue in this light. Is that typical?", "深色那塊在這種光線下看起來快變藍了。通常都這樣嗎？", "Zola, could we see a swatch from the next batch before we decide?", "Zola，決定之前能看看下一批的色樣嗎？"),
  ],
  "watershed-pattern": [
    pair("W/M", "圖案縮到多小才合適", "Would you like the whole design on each cushion?", "每個靠墊都要放完整圖案嗎？", "Could we try just one detail from the border on a plain background?", "能挑一個邊飾細節，放在素色底上試試嗎？"),
  ],
  "watershed-runner": [
    pair("W/M", "先訂試洗判準", "How much shrinkage can you accept?", "你們能接受縮水多少？", "Let’s measure the bed first so we know how much overhang we need.", "先量床，才知道兩側需要垂下來多少。"),
  ],
  "paris": [
    pair("M/W", "先留出趕車時間", "Could you give me a nudge at half past? I lose track of time in galleries.", "半點可以提醒我一下嗎？我看展常忘了時間。", "I’ll set an alarm. You’ve still got to pick up your bag.", "我設個鬧鐘。你還要去拿行李。"),
    pair("M/W", "為下一次看展留線索", "What was it about those watercolors that made you want to go back?", "那些水彩畫有什麼讓你想再去看？", "The light. A few strokes and you could almost feel the sun.", "光線。才幾筆，就幾乎能感覺到陽光。"),
  ],
  "orsay": [
    pair("M/W", "幫畫面編個故事", "Do you think they’re arriving or saying goodbye?", "你覺得他們剛抵達，還是在道別？", "Saying goodbye. See how tightly they’re holding hands?", "在道別吧。你看他們的手握得多緊。"),
    pair("M/W", "邀朋友交換視角", "Come stand where I am. What can you see between the hands of the clock?", "來我這邊站。你從兩根鐘針之間看到什麼？", "A little patch of sky. I hadn’t noticed it before.", "一小片天空。剛才都沒注意到。"),
  ],
  "marais": [
    pair("M/W", "等香味變化", "Could I take the test strip and come back in an hour?", "我能帶走試香紙，一小時後再回來嗎？", "Of course. I’ll write the name on the back for you.", "當然。我把名字寫在背面給你。"),
    pair("M/W", "送禮想保留驚喜", "Could you leave the price off the gift box?", "禮盒上可以不要有價格嗎？", "Certainly. I’ll put the receipt in a separate envelope.", "可以。我把收據另外放進信封。"),
  ],
  "maison-craft": [
    pair("W/M", "小卡空間有限", "We have six stores. Can the story fit on a tiny tag?", "我們有六家店。這個故事能放進小吊牌嗎？", "Yes. I’d use one line about the weave and let shoppers feel the rest.", "可以。我會用一句話介紹織法，其他的讓顧客用手感受。"),
  ],
  "maison-home": [
    pair("M2/M", "展示空間還要留給別人", "We have a meter, but the lamp needs some of that space.", "有一公尺，但燈也要占一部分。", "How wide is the base? Let’s sketch the layout to scale.", "燈座多寬？我們按比例畫一下配置。"),
  ],
  "maison-retail": [
    pair("M2/M", "同售價怎麼比毛利", "We’d keep the retail price the same. Can you show the difference per unit?", "我們想維持同一個零售價。能列出每件的差額嗎？", "I’ll show the extra cost per box so you can see the impact on your margin.", "我會列出每個盒子多出的成本，方便你看毛利會受多少影響。"),
  ],
  "nyc": [
    pair("M/W", "跟通勤的人聊習慣", "Is there a spot where you always slow down?", "有沒有一段路你每次都會放慢腳步？", "Right here. I like watching the ferries slip under the bridge.", "就是這裡。我喜歡看渡輪從橋下穿過。"),
    pair("M/W", "想停下來又怕遲到", "Can we spare a minute for a picture, or are we cutting it close?", "能留一分鐘拍照嗎？還是時間有點趕？", "One quick shot. Then we’ll have to pick up the pace.", "快速拍一張吧。接著得加快腳步。"),
  ],
  "deli": [
    pair("M/W", "帶給同事要分袋", "Could you put the sandwich in a separate bag? It’s for a coworker.", "三明治能另外裝一袋嗎？是給同事的。", "Sure. Want me to cut it in half, too?", "好。要順便幫你切半嗎？"),
    pair("M/W", "結帳前改口", "Actually, make that two coffees. One black and one with milk.", "對了，改成兩杯咖啡。一杯黑的，一杯加奶。", "Both small, or just the black one?", "兩杯都小杯，還是只有黑咖啡要小杯？"),
  ],
  "soho": [
    pair("M/W", "換到街對面看", "From across the street, what do you notice first?", "到街對面看，你先注意到什麼？", "The blue. From here I can barely see the lamp.", "藍色。從這裡幾乎看不見那盞燈。"),
    pair("M/W", "替櫥窗減一樣東西", "If you had to take one thing out, what would go?", "如果一定得拿掉一樣東西，你會拿掉什麼？", "The little sign. I keep trying to read it instead of looking at the chair.", "那塊小牌子。我一直想讀上面的字，反而沒在看椅子。"),
  ],
  "hudson-touch": [
    pair("W/M", "設計師還要配色", "Yes, and could you label it so she can match it to the price list?", "好，能標清楚讓她對照價目表嗎？", "I’ll put the color code and the fabric name on the back.", "我會把色號和布名寫在背面。"),
  ],
  "hudson-stock": [
    pair("W/M", "追問缺貨時的交期", "Is that lead time for items you have in stock?", "那是有現貨時的交期嗎？", "I’ll list stock and made-to-order lead times separately.", "我會把現貨和接單製作的交期分開列。"),
  ],
  "hudson-needs": [
    pair("W/M", "下次見到 Grace 時再問", "Shelf space. We can only give you one shelf.", "貨架空間。我們只能給你一層。", "How wide is it? I can suggest a mix that fits.", "那層多寬？我可以推薦放得下的組合。"),
  ],
  "rovaniemi": [
    pair("M/W", "在卡片上留一句話", "How would you describe this blue to someone who’s never been here?", "你會怎麼向沒來過這裡的人形容這種藍？", "I’d say it’s the color of the sky just before the first star comes out.", "我會說，那是第一顆星星出現前的天空顏色。"),
    pair("M/W", "請朋友幫忙取景", "Should I include the whole bridge or just the lights?", "我要畫整座橋，還是只畫燈就好？", "Just the lights. Your mom can ask you about the bridge when you get home.", "只畫燈吧。等你回家，媽媽就可以問你這座橋的故事。"),
  ],
  "arcticpost": [
    pair("M/W", "多留一個郵戳", "Could I mail one to myself, too?", "我也能寄一張給自己嗎？", "Sure. You’ll have a little piece of your trip waiting for you in the mail.", "當然。收到信時，你又能重溫這段旅程了。"),
    pair("M/W", "背面快寫滿了", "Have I left enough room for the stamp?", "我留給郵票的位置夠嗎？", "Yes, there’s just enough space in the top right corner.", "夠，右上角剛好放得下。"),
  ],
  "aurora": [
    pair("M/W", "窗上的光是哪裡來的", "Is that a glow in the sky, or am I seeing things?", "天空是不是亮了一點，還是我看錯了？", "Let me turn off the lamp. It might be a reflection.", "我先把燈關掉。說不定是反光。"),
    pair("M/W", "從檳城到雪國", "In the winter, what do you miss most about Penang?", "冬天的時候，你最想念檳城的什麼？", "The rain on my mom’s roof. It’s so quiet when it snows. I still wake up expecting to hear the rain.", "雨打在媽媽家屋頂上的聲音。下雪時好安靜，我醒來還以為會聽見雨聲。"),
  ],
  "cabin-view": [
    pair("M2/M", "窗邊沒有多餘空間", "What if there isn’t enough wall space on one side?", "要是其中一側牆面不夠寬呢？", "We could try drawing both panels to the other side and check the view again.", "可以試著把兩片窗簾都收到另一側，再看看視野。"),
  ],
  "cabin-light": [
    pair("M2/M", "從床上驗收", "How will we know if the overlap is enough?", "怎麼知道重疊的寬度夠不夠？", "Let’s check from both sides of the bed while it’s still light outside.", "趁外面天還亮著，我們從床的兩側都看一次吧。"),
  ],
  "cabin-trial": [
    pair("M2/M", "對方明天要開會", "What can I tell the owners at tomorrow’s meeting?", "明天開會時，我可以怎麼跟業主說？", "We’re planning a one-room trial. The schedule for the other cabins is still open.", "我們正在規劃試掛一間，其他木屋的施工時間還沒定。"),
  ],
  kl: [
    pair("M/W","鏡頭先吃","Can I take a picture before we dig in?", "開動前我能拍張照嗎？","Too late. I already stole one of your anchovies.", "來不及了。我已經偷吃了一條你的小魚乾。"),
    pair("M/W","一口救火","Could I have a little more rice?", "可以再給我一點飯嗎？","Here. I’m guessing you don’t need any more sambal.", "給你。我猜你應該不用再加參巴醬了。"),
  ],
  manggis: [
    pair("M/W","那顆毛茸茸的呢","What’s the red one with all the little hairs?", "那顆紅紅的、長滿細毛的是什麼？","That’s a rambutan. Peel it and you’ll see why it reminds people of lychee.", "那是紅毛丹。剝開就知道大家為什麼會想到荔枝了。"),
    pair("M/W","想家的味道","Which fruit do you miss most when you’re in Finland?", "你在芬蘭最想念哪種水果？","Mangosteens. My mom used to chill them for me after school.", "山竹。以前媽媽會先冰好，等我放學吃。"),
  ],
  alor: [
    pair("M/W","第一次吃榴槤","Could we share a small piece of durian first?", "我們可以先分一小塊榴槤嗎？","Sure. If you don’t like it, I’ll finish it for you.", "好啊。你要是不喜歡，我就幫你吃光。"),
    pair("M/W","雙塔亮了","Can we walk over to the park and see the towers all lit up?", "我們可以走到公園去看雙子星塔的夜景嗎？","Let’s go. You can get both towers and their reflections in one shot.", "走吧。在那裡兩座塔和倒影可以一起入鏡。"),
  ],
  "klcc-light":[pair("W2/M","晚上再看","What if both colors look too warm?", "要是兩種顏色看起來都太暖呢？","I can bring a cooler shade so we can compare all three.", "我可以多帶一個偏冷的色調，三個一起比較。")],
  "klcc-care":[pair("W2/M","清洗之後","What should we compare after the wash?", "洗過之後要比什麼？","Let’s keep an unwashed sample and compare the color and size.", "我們留一塊沒洗的樣品，比對顏色和尺寸。")],
  "klcc-trial":[pair("W2/M","採購的會議","What can I tell my team this afternoon?", "下午我能怎麼跟團隊說？","We’re discussing six for the trial. The other fifty-four are still open.", "我們在談先試六個。其餘五十四個還沒定。")],
  baires: [
    pair("M/M2","再靠近一點","Would you like a closer look?", "你想靠近一點看嗎？","Yes, please. My eyes were better when I sewed that moon.", "好啊。當年我繡那彎月亮時，眼睛可好多了。"),
    pair("M/M2","請他帶路","Could you show me where the café used to be?", "可以帶我看看以前咖啡館在哪裡嗎？","You’re sitting in it. They moved the door to the other side.", "你就坐在裡面啊。他們把門搬到另一邊了。"),
  ],
  dorrego: [
    pair("M/M2","照片要留給誰","Do you think she’d like to keep the original?", "你覺得她會想留著那張原照嗎？","Ask her tonight. She keeps a whole box of family photos.", "今晚問她吧。她存了整整一盒全家人的照片。"),
    pair("M/M2","是什麼顏色","What color was the dress? It’s hard to tell in black and white.", "舞衣是什麼顏色？黑白照看不出來。","The color of red wine. I still have a scrap of that silk.", "像紅酒的顏色。我還留著一小塊那種絲布。"),
  ],
  milonga: [
    pair("M/W","先看一曲","Would you mind if I watched this one?", "我想先看完這曲，你介意嗎？","Not at all. I’ll come find you when the next one starts.", "一點也不。下一曲開始我再來找你。"),
    pair("M/W","怕踩到她","What if I step on your toes?", "要是我踩到你的腳呢？","Then you owe me a coffee.", "那你就欠我一杯咖啡了。"),
  ],
  "hemline-first":[pair("W/M","先告知團隊","What should I tell the stage manager?", "我該怎麼跟舞台監督說？","The repair comes first. I’ll let him know the photos can wait.", "修補優先。我會告訴他拍照可以等。")],
  "hemline-cost":[pair("M2/M","誰能批准","Can you approve the extra cost for her?", "你可以代她同意加價嗎？","I can pass on the estimate, but she’ll need to approve it herself.", "我能轉達估價，但得由她親自同意。")],
  "hemline-backup":[pair("W/M","把兩代放在一起","Could we put my mother’s picture next to the moon?", "能把媽媽的照片放在月亮旁邊嗎？","Of course. Let’s get both in the same frame.", "當然。我們把兩個都放進同一個畫面吧。")],
  lisbon: [
    pair("M/W","隔著紙包","Is that a bird on the tile?", "磚上畫的是鳥嗎？","A swallow. Careful, the corner’s sharp.", "是燕子。小心，邊角很利。"),
    pair("M/W","錯過一站","What if we miss our stop?", "要是坐過站怎麼辦？","Then you get a longer tour for the same price.", "那你就用一樣的票價多逛一段啦。"),
  ],
  nata: [
    pair("M/W2","怕燙又想吃","How long should I wait before I take a bite?", "要等多久才能咬一口？","Long enough to make coffee. Trust me, I learned the hard way.", "等煮好咖啡就差不多了。相信我，我可是燙過才知道。"),
    pair("M/W2","多帶兩個","Could you wrap these two separately?", "這兩個能分開包嗎？","Sure. Which one gets the cinnamon?", "可以啊。哪一個要撒肉桂？"),
  ],
  azulejo: [
    pair("M/W","回來的那天","When did you start painting this one?", "你從什麼時候開始畫這隻的？","The night she called to ask if the old oven still worked.", "她打電話來問那座老烤爐還能不能用的那天晚上。"),
    pair("M/W","留一個空位","Did anyone ever ask about that empty space?", "有人問過那個空位嗎？","Every morning. One little boy even drew me a bird to put there.", "每天早上都有人問。還有個小男孩幫我畫了一隻鳥要貼上去。"),
  ],
  "forno-time":[pair("W2/M","來電催答覆","What can I tell them right now?", "我現在能跟他們說什麼？","Tell them we’re checking the timing. Eight is still a request.", "告訴他們我們在查時間。八點仍是對方的要求。")],
  "forno-split":[pair("W2/M","不接受分批","What if they need everything in one delivery?", "如果他們堅持一次送齊呢？","Then let’s ask whether a later delivery would work.", "那就問問他們能不能晚點收貨。")],
  "forno-reserve":[pair("W/M","留給門邊的客人","Did you count the two by the door?", "門邊那兩個你算進去了嗎？","Yes. They’re part of the twenty-four, not two more.", "有啊。那兩個算在二十四個裡面，沒有另外多算。")],
  istanbul:[
    pair("M/M2","問起第二杯茶","Who was the other glass for?","另一杯原本是給誰的？","A hotel buyer. She just texted me. She missed the ferry.","旅館的採購。她剛傳訊息來，沒趕上船。"),
    pair("M/M2","把玩笑接下去","Does the tea come with the seat?","這個位子還附茶嗎？","Only if you tell me what you’re recording.","那得先告訴我你在錄什麼。"),
  ],
  lokum:[
    pair("M/M2","留一點給自己","Should we get a few extra for the ride back?","回程要不要多買幾塊？","Only if you can make them last that long.","前提是你能忍到回程再吃。"),
    pair("M/M2","聽市場的聲音","Did you hear that scoop hit the tin?","剛剛有聽到勺子敲到鐵罐嗎？","You really do listen to everything, don’t you?","你真的什麼聲音都在聽，對吧？"),
  ],
  mosaic:[
    pair("M/W2","聲音像什麼","Do you hear it? It reminds me of a spoon against a tea glass.","你聽到了嗎？好像茶匙碰到茶杯。","Then you’ve already heard my favorite sound in this city.","那你已經聽過我在這座城市最愛的聲音了。"),
    pair("M/W2","尊重她的意思","Would you rather I kept this recording private?","你希望這段錄音不要公開嗎？","Yes, please. I’d like to hear the finished piece first.","對，麻煩你了。我想先聽完成的作品。"),
  ],
  "lanterns-color":[pair("W2/M","還沒收到書面回覆","She liked the darker blue. Is that enough?","她喜歡深一點的藍。這樣夠了嗎？","Let’s wait for her to confirm the range in writing.","等她書面確認範圍吧。")],
  "lanterns-six":[pair("M2/M","剩下的燈","Can we put a date on the other eighteen?","另外十八盞可以訂日期嗎？","Not yet. We need the inspection results first.","還不行，要先有檢查結果。")],
  "lanterns-time":[pair("M2/M","一句話重申","What exactly are we promising by noon?","我們答應中午前給什麼？","An update on inspection and transport. The delivery date is still open.","檢查和運輸的進度。到貨日還沒定。")],
  prague:[
    pair("M/W","確認方向","Is this the right side for the castle?","往城堡是這一邊嗎？","No, you want the other side.","不，得去對面。"),
    pair("M/W","接受邀約","For you? I’ve got all morning.","妳約我？整個早上都行。","Good. I know just the place.","太好了。我知道一個好地方。"),
  ],
  twocoffees:[
    pair("M/W","猜猜看","Did I write anything on the back?","我有在背面寫什麼嗎？","Just three words. See you soon.","只有三個字。回頭見。"),
    pair("M/W","聊近況","Do you still go to the movies?","妳還看電影嗎？","Every day. One frame at a time.","每天看。一次看一格。"),
  ],
  stonebird:[
    pair("M/W","指出改變","There are books where the posters used to be.","以前貼海報的地方現在放著書。","And the ticket window is gone.","售票口也沒了。"),
    pair("M/W","不確定時","Are you sure it’s the same street?","妳確定是同一條街？","I think so. Look at the dome on the left.","應該是。看左邊那個圓頂。"),
  ],
  "lastframe-river":[pair("W/M","再等一下","Now?","現在嗎？","Almost. Just another second.","快了。再等一秒。")],
  "lastframe-portrait":[pair("W/M","尊重意願","Can we keep this between us?","這張只留給我們看好嗎？","Of course. I won’t share it.","當然。我不會分享出去。")],
  "lastframe-together":[pair("M2/M","請人幫忙","Would you like a vertical shot instead?","要不要改拍直的？","Thanks, but we’d prefer a horizontal one.","謝謝，我們比較想要橫的。")],
  marrakech:[
    pair("M/W2","誰來帶路","All right. Which way?","好吧，往哪走？","Whichever way smells like cinnamon.","哪邊有肉桂香就往哪走。"),
    pair("M/W2","茶要多甜","Would you like more sugar in your tea?","你的茶要再加糖嗎？","Just a little. I want to taste the mint.","一點就好。我想喝得到薄荷的味道。"),
  ],
  madder:[
    pair("M/W2","兩塊一起買","Could you ask if there’s a better price for two?","你能不能問問買兩塊是否有優惠？","Sure. Two pieces the same size?","好啊。兩塊一樣大嗎？"),
    pair("M/W2","那時幾歲","How old were you when we played that game?","我們玩那個遊戲的時候，你幾歲？","Five, maybe. You always let me win.","五歲吧。你每次都故意讓我贏。"),
  ],
  woollight:[
    pair("M/W2","鏡頭朝哪裡","Why are you taking a picture of me?","你怎麼在拍我？","You smiled when he opened the curtain.","他拉開窗簾時，你笑了。"),
    pair("M/M2","帶回房間看看","Could I borrow a swatch overnight?","我可以借一塊色樣回去看一晚嗎？","Of course. Bring it back in the morning.","可以，明早帶回來就好。"),
  ],
  "rugorder-range":[pair("M2/M","先看照片","Can I send a photo instead?","改寄照片可以嗎？","For a first look, yes. We’ll still need the swatches.","初步參考可以，實體色樣還是需要。")],
  "rugorder-trial":[pair("M2/M","先做三張嗎","Shall we start on the three rugs?","我們先做三張嗎？","Not yet. Please send the quote first.","先不要。請先寄報價。")],
  "rugorder-batch":[pair("W2/M","回覆期限","What should we tell the hotel tonight?","今晚該怎麼跟旅館說？","We’re checking the wool supply. The dates are still open.","我們在查羊毛供應，日期還沒定。")],
  venice:[
    pair("M/M2","留作私人回憶","May I keep your voice on the recording?","我可以把你說話的聲音留下來嗎？","For your own collection, sure.","留在你自己的收藏裡，當然可以。"),
    pair("M/M2","城市的鬧鐘","What did I miss ten minutes ago?","十分鐘前我錯過了什麼？","The first delivery boat. That’s my alarm clock.","第一艘送貨船。那就是我的鬧鐘。"),
  ],
  cicchetti:[
    pair("M/M2","再來一片","I missed the crunch. One more for the microphone?","我漏掉了喀嚓聲。為了麥克風，再來一片？","Funny how that keeps happening.","好巧，怎麼老是漏掉呢？"),
    pair("M/M2","問做法","All right, how do you make it so light?","好啦，怎麼把魚醬做得這麼輕盈？","They whip in the oil a little at a time.","他們把油一點一點地打進去。"),
  ],
  squero:[
    pair("M/M2","分辨兩處","Could you tap the other side for comparison?","可以也敲敲另一邊，讓我比較嗎？","Hear how much sharper that one sounds?","有沒有聽出這邊清脆多了？"),
    pair("M/M2","牆上的照片","Is that your grandfather in the photo?","照片裡是你祖父嗎？","Yes. That’s his mallet in my hand.","對，我手上這把木槌就是他的。"),
  ],
  "soundrights-scope":[pair("W2/M","擴大範圍","What if we want to run it worldwide?","如果我們想在全球播放呢？","Please send a separate proposal for that.","這部分請另外提案。")],
  "soundrights-consent":[pair("M2/M","保留私事","Can we leave my voice out entirely?","能不能完全不放我的聲音？","Of course. I’ll leave it out of the preview.","當然，試聽版裡我會拿掉你的人聲。")],
  "soundrights-terms":[pair("W2/M","剪輯確認","Would a preview link be enough?","給你們試看片連結就可以嗎？","We’d also need to agree on who signs off.","還要談妥誰來做最後核准。")],
  cdmx:[
    pair("M/W","想加點酸味","Could I get a wedge of lime, too?","可以再給我一角萊姆嗎？","Here you go. Try it with the green sauce.","給你。試試配綠醬。"),
    pair("M/W","辣度不對勁","Did you switch the bowls?","你把兩碗醬的位置對調了嗎？","No, but I did warn you about the green one!","沒有，但我提醒過你綠醬很辣！"),
  ],
  fresco:[
    pair("M/W","聽她講外婆","Did she teach you how to stitch?","是她教你刺繡的嗎？","Yes. We started with a single petal.","對。我們從一片花瓣開始。"),
    pair("M/W","換個視角","Can you see it from down here?","你從下面這裡也看得到嗎？","Just the red. The hand disappears.","只看到紅色。手看不見了。"),
  ],
  dahlia:[
    pair("M/W","署名","How would you like to be credited?","你希望怎麼署名？","Please use the name of our workshop.","請用我們工作室的名字。"),
    pair("M/W","換個角度","Is this light good enough?","這樣的光線夠嗎？","Let’s move a little closer to the door.","我們再往門邊移一點。"),
  ],
  "pilotorder-range":[pair("W/M","兩件都收嗎","Would you take both versions?","兩種你都會收嗎？","Let me show them to my team first.","讓我先給團隊看看。")],
  "pilotorder-cost":[pair("W2/M","運費試算","Where should I get a shipping quote for?","需要估算寄到哪裡的運費？","Taipei, please. Just a quote for now.","請估到台北。目前先報價就好。")],
  "pilotorder-time":[pair("W2/M","期限到了","Shall I release the slot at noon?","中午就把時段釋出嗎？","Yes, unless you have written confirmation from us.","對，除非你收到我們的書面確認。")],
  nola:[
    pair("M/W","先把畫護好","Could you hold this end while I zip up my bag?","我拉上背包拉鍊的時候，可以幫我扶一下這頭嗎？","Sure. I’ve got it. Take your time.","好，我扶著了。慢慢來。"),
    pair("M/W","原來是鄰居","How did you know which table was mine?","你怎麼知道哪個是我的攤位？","I saw your name on the list. It’s on your bag, too.","我在名單上見過你的名字。你包包上也有啊。"),
  ],
  beignets:[
    pair("M/W","再點一份","Should we get another order of beignets to share?","要不要再點一份貝涅甜甜圈一起吃？","Only if we get a whole stack of napkins this time.","可以啊，只是這次我們得先拿一整疊餐巾。"),
    pair("M/W","咖啡裡的味道","What’s that flavor in the coffee?","咖啡裡那股味道是什麼？","Chicory. I like mine with plenty of warm milk.","菊苣。我喜歡加很多溫牛奶。"),
  ],
  linocut:[
    pair("M/W","讓我也試試","Could I try lifting the paper?","可以讓我試著掀紙嗎？","Start at the corner. Slowly. That’s it.","從角落開始。慢慢來。對，就是這樣。"),
    pair("M/W","先說好一件事","Could you leave out the sugar stains?","你能不能省略那些糖粉印？","And lose the best part of the story?","那不就少了故事裡最精彩的部分？"),
  ],
  "rainplan-space":[pair("W/M","留點空間","Where will we wrap the prints?","我們要在哪裡包畫？","Let’s leave the middle clear for that.","就把中間留出來包畫吧。")],
  "rainplan-fee":[pair("W2/M","先給抵用金","Would a credit work for both of you?","改成抵用金，你們兩位都能接受嗎？","I can’t speak for both of us. Let me ask her first.","我沒辦法代表兩個人決定。我先問問她。")],
  "rainplan-sign":[pair("W2/M","不能放牌子","What if we can’t put up a sign?","如果不能立牌子呢？","Could you post the new location on the market page?","可以在市集網頁上公布新位置嗎？")],
};
