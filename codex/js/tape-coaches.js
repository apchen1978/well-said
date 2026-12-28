import { BUYER_CALLS, buyerLine } from "./buyer-call.js";

// Each coach works from the selected intent, never from the microphone.
// The listening cues double as the two questions for comparing takes.
const lessons = {
  david: [
    ["先比報價", "Could we check", "用 we 邀對方一起查。把重音放在 fabric 和 freight，讓買家聽出你要比哪兩項。",
      "兩張報價先對齊布料和運費，再看價差有多少。", "聽得出要核對哪兩項嗎？", "有先核對條件，再談折扣嗎？",
      "用問題開場。直接說 Okay，買家可能以為你已同意九折。", "拒絕之後補一句邀請，讓對方有話可接。"],
    ["用訂量換審價", "If you can confirm", "先說對方需要確認的量，停一下，再說你能做的事。把 ask 和 approve 分清楚。",
      "先取得首批訂量。你能送審，價格仍待核准。", "聽得出 if 後面的條件嗎？", "有用訂量交換審價嗎？",
      "別把 go lower 當作起手式。先問訂量，再談能送審的範圍。", "把 better 換成可回答的具體問題，例如首批要幾公尺。"],
    ["確認回覆時間", "I’ll email you an answer by Thursday", "把語氣落在 answer 和 Thursday。先說今天無法確認，再交代回覆方式和期限。",
      "能承諾的是回信時間，降幅仍要另外核准。", "期限與回覆方式都清楚嗎？", "有區分回信和核准價格嗎？",
      "把 confirm it 換成明確的 email you an answer，別讓 it 指向成交價。", "在 get back to you 後補上日期和管道。"]
  ],
  rahul: [
    ["先釐清受影響數量", "How many panels", "先用一句完整的道歉，稍停後再問數量。把焦點放在 batch B。",
      "先釐清哪一批、幾片受影響。退款比例還不能定。", "道歉後有問到受影響數量嗎？", "有先查範圍、保留退款決定嗎？",
      "先把百分比拿掉。用 How many 開頭，讓對方說出實際數量。", "先承認遲到，讓對方聽見你在處理，再問受影響的範圍。"],
    ["提出補救方案", "I’d like to propose", "用 propose 提方案，再用 I’ll check 說今天能完成的查詢。分兩口氣說。",
      "換貨範圍、費用和運送日期要分開確認。先查最快能怎麼寄。", "提議和查詢聽起來有區別嗎？", "有避開未確認的到貨日與費用嗎？",
      "把 We’ll deliver 改成 I’d like to propose，先留出核對物流的空間。", "把 try our best 具體化，說今天要查哪件事。"],
    ["留住補償核准權", "a written plan by Friday", "把 written plan 說完整，最後再落到 Friday。讓買家清楚會收到什麼。",
      "承諾提出書面方案。賠償金額與扣款方式要等公司確認。", "聽得出何時會收到什麼嗎？", "有避免買家把補償當成已核准嗎？",
      "用 send a plan 代替 compensate，明確說出下一步。", "把主詞換回 I，說清楚你會負責追蹤哪件事。"]
  ],
  thandiwe: [
    ["先說清可接受的色差", "a color tolerance", "把 color tolerance 當成一組念。用 Could we agree on…? 邀對方一起訂出標準。",
      "先約定可接受的色差與核對方式，再談量產驗收。", "色差標準的提問夠明確嗎？", "有避免保證每批完全相同嗎？",
      "把 exactly the same 換成雙方能約定的 color tolerance。", "說完染色有差異，接著邀請對方一起訂標準。"],
    ["把驗貨說具體", "before shipment", "先說提議的抽驗標準，再補誰來驗、何時驗。講到數字先放慢。",
      "AQL 2.5 是這場的抽驗提議。還要約定抽樣方式、缺點分類及驗貨方。", "標準、誰驗、何時驗聽得清嗎？", "有提出可執行的驗貨條件嗎？",
      "避免用 zero defects 作絕對保證。換成可討論的檢驗安排。", "比起 carefully，補上誰負責、何時驗更具體。"],
    ["界定寄樣範圍", "your courier account", "先說數量和時間，再用 Could we…? 詢問快遞帳號。重音放在 three 與 your。",
      "說明這次能寄的數量。寄費由誰負擔，和樣品本身是否收費要分開談。", "數量和寄送方式聽得清嗎？", "有分清運費和樣品費嗎？",
      "把 all 和 free 收窄成明確數量，再問寄費安排。", "把 I’m not sure 換成現在能提供的數量和時間。"]
  ],
  charlotte: [
    ["找出帳期起點", "Just to clarify", "用這個短語開場，先問 who，再問 when。兩個問題中間留一點停頓。",
      "工地何時簽收會影響收款日。要先問清楚簽收人和起算點。", "誰簽收、何時起算都問了嗎？", "有保留帳期的核准權嗎？",
      "把 fine with us 換成釐清問題，別讓對方當成已同意。", "說完顧慮再追問起算日，讓對方能補資料。"],
    ["換成可查的日期", "the on-board date", "在 on-board date 後稍停，再接 on the bill of lading，指出在哪份文件上找日期。",
      "把提單裝船日當作協商起點。帳期與免訂金是兩件事，分開談。", "日期和文件名稱能聽清楚嗎？", "有提出能核對的起算點嗎？",
      "先談付款起點，別在同一句把訂金也讓掉。", "把決定交還雙方，用 Could we count…? 提一個選項。"],
    ["說清信用審核權限", "request a credit review", "重讀 request，再把 can’t approve 說清楚。最後交代下一次聯絡時間。",
      "免訂金要經信用審核。你可以約定回覆時間，不能代替財務核准。", "送審和核准兩個動詞清楚嗎？", "有保留財務決定並給回覆日期嗎？",
      "先說可以申請審核，再明確補上自己無法核准。", "拿掉 should be okay，改說誰會審、何時回信。"]
  ]
};

export const goals = id => lessons[id].map(row=>row[0]);
export const tags = {hold:"守住條件",give:"直接讓步",stall:"尚未推進"};
export const focusRound = picks => Math.max(0,
  picks.includes("give") ? picks.indexOf("give") : picks.indexOf("stall"));

export function coaching(id, round, kind) {
  const options=BUYER_CALLS[id].rounds[round];
  const chosen=options.find(o=>o[0]===kind);
  const best=options.find(o=>o[0]==="hold");
  const [goal,phrase,delivery,boundary,languageCheck,dealCheck,give,stall]=lessons[id][round];
  return {kind,example:chosen[2],goal,phrase,delivery,boundary,languageCheck,dealCheck,
    adjustment:kind==="give"?give:kind==="stall"?stall:"",
    intent:chosen[1],effect:chosen[5],response:chosen[3],translation:chosen[4],
    model:best[2],hint:best[1],sample:buyerLine(id,round+"-say"),
    voice:buyerLine(id,round+"-"+kind)};
}

export function promptAt(id,picks,r) {
  if (r===0) {
    const [en,zh]=BUYER_CALLS[id].opening;
    return {en,zh,url:buyerLine(id,"open")};
  }
  const previous=coaching(id,r-1,picks[r-1]);
  return {en:previous.response,zh:previous.translation,url:previous.voice};
}

export function callSources(id,picks,takes) {
  return [buyerLine(id,"open"),...picks.flatMap((kind,i)=>[takes.get(i).blob,buyerLine(id,i+"-"+kind)])];
}

// Two independent judgements from the learner. Never convert them into a score.
export function reflection(a,b,[voice,deal]=[]) {
  if(!voice||!deal)return "先連聽兩版。第一遍聽英文，第二遍只聽你答應了什麼。";
  const language=voice==="相近"?"兩版聽起來差不多，試著在關鍵詞前停半拍。":
    "保留 "+voice+" 版較清楚的語氣。";
  const selected=deal==="A"?a:b;
  const business=deal==="相近"?b.boundary:
    selected.kind==="hold"?"把 "+deal+" 版的做法帶進下一輪。"+selected.boundary:
    "你覺得 "+deal+" 版比較清楚。也留意這個策略的代價。"+selected.effect;
  return language+business;
}
