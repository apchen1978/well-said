// A buyer rings to push the price down. What the learner says next changes how he answers.
// Each choice: [kind, what you meant, how to say it, the buyer's answer, translation, what it did to the deal].
// hold = keeps the position, give = gives something away, stall = safe but leaves nothing to work with.
export const BUYER_CALLS = {
  david: {
    name: "David Miller", role: "採購總監 · New York", face: 0, voice: "en-US-ChristopherNeural",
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
  },
};

export const buyerLine = (id, key) => `audio/buyer-calls-v1/${id}-${key}.mp3`;
export function result(kinds) {
  if (kinds.every(kind => kind === "hold")) return ["你守住了價格", "三次都沒有白白讓步，他還願意等你的答覆。"];
  if (kinds.at(-1) === "give") return ["他掛電話時很開心", "因為你答應了還沒核准的價格。再打一次，看看能不能扳回來。"];
  if (kinds.includes("give")) return ["最後有拉回來", "中間讓了一步，好在你沒有當場答應最終價格。"];
  return ["價格沒丟，但籌碼不多", "你沒有亂答應。下次多問一個條件，他會更願意談。"];
}
