// Buyers ring about price, a late order, quality and payment. What the learner says next changes the answer.
// Each choice: [kind, what you meant, how to say it, the buyer's answer, translation, what it did to the deal].
// hold = keeps the position, give = gives something away, stall = safe but leaves nothing to work with.
export const BUYER_CALLS = {
  david: {
    name: "David Miller", they: "他", role: "採購總監 · New York", topic: "桌上有更低的報價，要你降一成", scene: 1, voice: "en-US-ChristopherNeural",
    brief: "他看過你的窗簾樣品，很喜歡。降價需要公司核准，你自己不能決定。",
    opening: ["Hi, it’s David Miller in New York. We like your curtain samples, but I’ve got a lower offer on my desk. Can you take ten percent off?",
      "嗨，我是紐約的 David Miller。我們喜歡你們的窗簾樣品，但我桌上有一份更低的報價。可以降一成嗎？"],
    rounds: [
      [
        ["give", "答應降一成，先把客人留住", "Okay, we can take ten percent off.", "Great, that was easy. So let’s make it fifteen, and we’re done. What do you say?", "太好了，真爽快。那就降一成五，我們就成交。怎麼樣？", "答應得太快，他知道還有空間，馬上再砍。"],
        ["hold", "先問兩份報價的規格和運費是否相同", "Could we check whether both quotes cover the same fabric and freight terms?", "Fair question. Theirs doesn’t include freight. But my boss still wants a better number. What can you do?", "問得好，他們的沒含運費。但我老闆還是想要更好的價格。你能怎麼做？", "一問就發現對方的報價沒含運費，價差沒有表面上那麼大。"],
        ["stall", "說沒辦法降價", "Sorry, we can’t do that.", "That’s it? Then give me one good reason not to go with the other supplier.", "就這樣？那給我一個不選另一家的好理由。", "你守住了價格，但沒給他留下來談的理由。"],
      ],
      [
        ["stall", "強調你們的品質比較好", "Our quality is better.", "Everybody tells me that. What can you actually show me? And can I get a final price today?", "每家都這樣說。你能拿出什麼證明？還有，今天能給我最終價格嗎？", "只說品質好，他沒辦法拿去說服老闆。"],
        ["give", "再讓一點點", "All right, I can go a little lower.", "Good, so the price keeps moving. What’s your real bottom line? Can you confirm it today?", "很好，看來價格還能動。你真正的底價是多少？今天能確認嗎？", "沒有交換條件就讓步，他開始打聽你的底價。"],
        ["hold", "請他先確認訂量，你再送公司審核", "If you can confirm the order volume, I can ask our team to review the price.", "Okay, that I can work with. Say, two thousand meters for the first order. Can you confirm the new price today?", "好，這可以談。第一單就算兩千公尺吧。今天能確認新價格嗎？", "你用訂量換審價，他第一次說出具體數量。"],
      ],
      [
        ["hold", "說價格要公司核准，約好週四前回信", "I can’t confirm a price today, but I’ll email you an answer by Thursday.", "Thursday works. Put it in writing, and I’ll hold off on the other offer. Talk soon.", "週四可以。用書面寫給我，另一家我先不回覆。保持聯絡。", "你沒有越權，還給了明確時間。他願意等你。"],
        ["stall", "說會再跟他聯絡", "Let me get back to you.", "When, exactly? I can’t wait forever. Call me when you have a date.", "到底什麼時候？我不能一直等。有日期再打給我。", "沒有時間點，他沒理由為你停下來。"],
        ["give", "當場答應新價格", "Yes, I can confirm it now.", "Perfect. I’ll put that price in the contract today. Bye.", "太好了，我今天就把這個價格寫進合約。再見。", "價格還沒核准，他已經當成正式承諾了。"],
      ],
    ],
    ends: [["你守住了價格", "三次都沒有白白讓步，他還願意等你的答覆。"], ["他掛電話時很開心", "因為你答應了還沒核准的價格。再打一次，看看能不能扳回來。"], ["最後有拉回來", "中間讓了一步，好在你沒有當場答應最終價格。"], ["價格沒丟，但籌碼不多", "你沒有亂答應。下次多問一個條件，他會更願意談。"]],
  },
  rahul: {
    name: "Rahul Mehta", they: "他", role: "採購主管 · Mumbai", topic: "貨晚了五天，還有色差，要你賠", scene: 2, voice: "en-IN-PrabhatNeural", pace: "+0%",
    brief: "窗簾晚到五天，B 批顏色不對。補償要公司核准，你還不知道有幾片受影響。",
    opening: ["Rahul here, from Mumbai. The curtains came five days late, and batch B is the wrong color. I want twenty percent back. When do I get it?",
      "我是孟買的 Rahul。窗簾晚了五天才到，B 批顏色也不對。我要退兩成。什麼時候給我？"],
    rounds: [
      [
        ["stall", "解釋是船公司晚到", "The shipping company was late, not us.", "I didn’t buy from the shipping company. I bought from you. So what are you going to do about it?", "我不是跟船公司買的，我是跟你買的。所以你打算怎麼處理？", "他只在乎誰來解決。先解釋是誰的錯，聽起來像推責任。"],
        ["hold", "先道歉，再問有幾片受影響", "I’m sorry about the delay. How many panels in batch B are affected?", "At least someone is asking. Forty panels, out of three hundred. So what are you going to do about them?", "總算有人問了。三百片裡有四十片。所以你打算怎麼處理？", "一問才知道是四十片，不是整批。問題的大小清楚了。"],
        ["give", "答應退兩成", "Okay, we’ll refund twenty percent.", "Good. The last order was late too, so let’s add that one. Now, what about the wrong panels?", "好。上一單也晚了，一起算進來吧。那顏色不對的那些呢？", "還沒弄清楚有幾片就答應，他馬上翻出上一單的舊帳。"],
      ],
      [
        ["give", "答應免費重做，下週送到", "We’ll deliver new panels next week, free of charge.", "Next week? Wonderful. I’ll tell my customer it’s confirmed. And who pays for my delay?", "下週？太好了，我跟客戶說已經確定了。那延誤的損失誰出？", "船期還沒查，他已經轉告客戶「確定了」。"],
        ["stall", "說會盡力處理", "We’ll try our best.", "Your best? I’ve heard that before. And who pays for my delay?", "盡力？這句話我聽過了。那延誤的損失誰出？", "「盡力」沒有做什麼，也沒有什麼時候，他沒辦法安排。"],
        ["hold", "提議先換有問題的那幾片，今天去查最快的船期", "I’d like to propose replacing the affected panels first. I’ll check the fastest shipping option today.", "Fine, replace them first. But I lost money on the delay. Who pays for that?", "好，先換那些。可是延誤讓我賠了錢，這筆誰出？", "有具體的做法，也沒有答應還沒查過的日期。"],
      ],
      [
        ["hold", "說補償要核准，約好週五前給書面方案", "I can’t confirm compensation today, but I’ll send you a written plan by Friday.", "Friday, in writing. All right. If it’s fair, we keep working together.", "週五，要書面的。好。如果合理，我們就繼續合作。", "你沒有越權，也讓他知道哪一天會有答案。"],
        ["give", "當場答應補償", "Yes, we’ll compensate you for the delay.", "Thank you. I’ll take it off the next payment myself. Goodbye.", "謝謝。我會自己從下一筆貨款扣掉。再見。", "金額還沒談，他已經決定自己扣款。"],
        ["stall", "說補償不歸你管", "That’s not my department.", "Then give me someone who can answer. I’m tired of this.", "那找一個能回答的人來。我已經受夠了。", "他不在乎是哪個部門，只覺得又被推開一次。"],
      ],
    ],
    ends: [["他願意等你的方案", "你先承認問題、問清楚片數，也沒有答應還沒核准的錢。"], ["他要自己扣貨款了", "補償還沒核准，也沒談金額，他卻已經當成定案。"], ["中間答應得太快，還好收得住", "日期和金額一說出口就會被記住，好在最後留了核准的空間。"], ["你沒亂答應，可是他更生氣了", "少了具體的下一步。先問片數，再給一個書面回覆的日期。"]],
  },
  thandiwe: {
    name: "Thandiwe Dlamini", they: "她", role: "採購負責人 · Johannesburg", topic: "要你保證大貨和樣品一模一樣", scene: 3, voice: "en-ZA-LeahNeural",
    brief: "她很喜歡樣品，準備第一次下單。染色每批都會有些差異，驗貨標準還沒談。",
    opening: ["Hello, this is Thandiwe, from Johannesburg. I love the samples. Before I order, promise me the bulk will be exactly the same. Can you do that?",
      "你好，我是約翰尼斯堡的 Thandiwe。樣品我很喜歡。下單之前，請保證大貨會一模一樣。做得到嗎？"],
    rounds: [
      [
        ["hold", "說染色會有些微差異，先約定色差範圍", "Dyeing always varies a little. Could we agree on a color tolerance first?", "A tolerance. Good, that’s something I can measure. And how will you check it?", "色差範圍，好，這個我量得出來。那你們怎麼檢查？", "你把「一模一樣」換成了雙方都能檢查的標準。"],
        ["give", "保證一模一樣", "Yes, the bulk will be exactly the same.", "Perfect. I’ll put that in the contract: exactly the same, or a full refund. And how will you check it?", "太好了，我會寫進合約：一模一樣，不然全額退款。那你們怎麼檢查？", "染色一定有批差，這句寫進合約就變成退款條件。"],
        ["stall", "說布料本來就會有差", "Well, fabric always changes.", "That doesn’t give me much confidence. How would I know what I’m getting? How do you check it?", "這樣我不太放心。我怎麼知道會收到什麼？你們怎麼檢查？", "說的是事實，但她聽到的是「不保證」。"],
      ],
      [
        ["stall", "說品管會很仔細", "Our team checks everything carefully.", "Carefully is not a number. Anyway, can you send me all the samples free, this week?", "「仔細」不是數字。算了，你能這週把樣品全部免費寄給我嗎？", "她要的是能寫在紙上的標準。"],
        ["hold", "提議 AQL 2.5 和出貨前第三方驗貨", "Could we agree on AQL 2.5, with a third-party inspection before shipment?", "That works for my team. One more thing. Can you send me all the samples free, this week?", "這個我們團隊可以接受。還有一件事，你能這週把樣品全部免費寄給我嗎？", "有數字、有時間點，也有第三方，她馬上能交代。"],
        ["give", "保證零瑕疵", "We guarantee zero defects.", "Zero? Nobody has ever promised me zero. I’ll hold you to it. Now, can you send me all the samples free, this week?", "零？從來沒有人跟我保證過零。我會記住這句話。那你能這週把樣品全部免費寄給我嗎？", "沒有工廠做得到零瑕疵，這句話遲早會回來找你。"],
      ],
      [
        ["give", "答應全部免費寄", "Sure, we can send all the samples for free.", "Lovely. I’ll need two sets, then. One for Cape Town as well. Bye!", "太好了，那我要兩套，開普敦也要一套。再見！", "沒有上限的「全部」，馬上就變成兩套。"],
        ["stall", "說不太確定", "I’m not sure about that.", "Well, let me know when you are sure. I have other suppliers to call.", "那你確定了再告訴我。我還要打給別的供應商。", "沒有給她任何選擇，她就去問別人了。"],
        ["hold", "這週先寄三本，問能不能用她的快遞帳號", "I can send three this week. Could we use your courier account?", "Three is enough to decide. I’ll email you the account number. Talk soon.", "三本就夠我決定了。帳號我寄給你。保持聯絡。", "有數量、有時間，運費也談好了。"],
      ],
    ],
    ends: [["她放心了，你也沒有說大話", "色差範圍、驗貨標準、樣品數量，每一句都做得到。"], ["她掛電話時很開心", "因為你答應了全部免費，而且沒有上限。再打一次，試著先設數量。"], ["有一句保證，日後要小心", "「一模一樣」和「零瑕疵」都會變成合約上的字。"], ["你很誠實，但她還是不安心", "少了可以檢查的標準。下次給她一個數字。"]],
  },
  charlotte: {
    name: "Charlotte Bennett", they: "她", role: "品類經理 · London", topic: "90 天付款，還要免訂金", scene: 4, voice: "en-GB-SoniaNeural",
    brief: "飯店壁布，一次出貨。帳期和訂金都要公司核准，你們原本提議從裝船日起算。",
    opening: ["Hi, it’s Charlotte in London. The hotel wants 90 days from the day the site signs for the goods, and no deposit. Is that all right with you?",
      "嗨，我是倫敦的 Charlotte。飯店想從工地簽收那天起算 90 天付款，而且免訂金。你們可以嗎？"],
    rounds: [
      [
        ["give", "答應 90 天", "Yes, 90 days is fine with us.", "Brilliant, I’ll tell the hotel. Sites often sign a month late, but you’re fine with that. Is there anything you’d like to change?", "太好了，我跟飯店說。工地常常晚一個月才簽，不過你們沒關係。你有想改什麼嗎？", "沒問從哪天算就答應，90 天可能變成 120 天。"],
        ["stall", "說 90 天太久了", "90 days is too long.", "It’s what the hotel always asks for. So what would you suggest instead?", "飯店每次都這樣要求。那你建議怎麼做？", "你說出了顧慮，但還沒有給她別的選擇。"],
        ["hold", "先問誰簽收、從哪一天起算", "Just to clarify, who signs for the goods, and when do the 90 days start?", "Good point. The site manager signs, and sites are often late. So what would you suggest instead?", "問得好。是工地主任簽，而且工地常常延後。那你建議怎麼做？", "一問就發現簽收日不在你手上，也不在她手上。"],
      ],
      [
        ["hold", "提議從提單上的裝船日起算", "Could we count the 90 days from the on-board date on the bill of lading?", "That’s clearer for our finance team. But the hotel still doesn’t want to pay a deposit. Can we leave it out?", "這樣我們財務比較清楚。可是飯店還是不想付訂金，可以不收嗎？", "裝船日寫在提單上，雙方都查得到。"],
        ["give", "直接說不用訂金", "We don’t need a deposit.", "Oh, lovely. So no deposit, and everything’s approved, is it?", "喔，太好了。那就免訂金，全部都核准了，對嗎？", "她還沒提出交換條件，你已經先放掉訂金。"],
        ["stall", "說讓她決定就好", "It’s up to you.", "That doesn’t help me, I’m afraid. And the deposit? Can we leave it out?", "這樣幫不上我的忙。那訂金呢？可以不收嗎？", "把決定丟回去，她只好照飯店說的做。"],
      ],
      [
        ["stall", "說應該沒問題", "It should be okay, I think.", "Should be? I can’t put “should be” in a contract. Ring me when you know.", "「應該」？我不能把「應該」寫進合約。你確定了再打給我。", "聽起來像答應，又不能用，她兩邊都不好交代。"],
        ["give", "當場同意免訂金", "Agreed. No deposit.", "Wonderful. I’ll send the order over tonight, with those terms on it. Bye!", "太棒了。我今晚就把訂單傳過去，條件照寫。再見！", "還沒送審，條件已經印在訂單上了。"],
        ["hold", "說要送信用審核，週五前用 email 回覆", "I can request a credit review, but I can’t approve it myself. I’ll email you by Friday.", "Friday’s fine. Send me the terms in writing, and I’ll get the hotel to confirm. Cheers.", "週五可以。把條件寫給我，我請飯店確認。謝啦。", "你說清楚誰能核准，也給了回覆日期。"],
      ],
    ],
    ends: [["條件談清楚了，你也沒有越權", "起算日、訂金、核准，三件事都沒有含糊過去。"], ["她今晚就會把訂單傳來", "可是帳期和訂金都還沒核准。再打一次，試著先送審。"], ["有一個條件，你先放掉了", "好在最後留了審核的空間，還來得及談回來。"], ["你沒亂答應，但她還是沒有答案", "給她一個可以轉告飯店的版本，例如從裝船日起算。"]],
  },
};

export const buyerLine = (id, key) => `audio/buyer-calls-v1/${id}-${key}.mp3`;
// ends: held every time, gave in at the last question, gave in earlier, never gave in but got stuck.
export function result(kinds, ends = BUYER_CALLS.david.ends) {
  if (kinds.every(kind => kind === "hold")) return ends[0];
  if (kinds.at(-1) === "give") return ends[1];
  return kinds.includes("give") ? ends[2] : ends[3];
}

const DONE = "wellsaid.buyer-calls.v1";
export function best() { try { return JSON.parse(localStorage.getItem(DONE)) ?? {}; } catch { return {}; } }
export function remember(id, kinds) {
  const held = kinds.filter(kind => kind === "hold").length, all = best();
  if (held < (all[id] ?? -1)) return;
  try { localStorage.setItem(DONE, JSON.stringify({ ...all, [id]: held })); } catch { /* the call still works */ }
}
