import {commits,concedes,accepts} from "./negotiation-rules.js";
import {voice} from "./negotiation-voices.js";
// Negotiation Studio, scene 03 "Samples & Inspection": a new buyer wants samples before a first order, then
// an inspection standard for the bulk. The learner practises: ask what samples are needed, set a sample limit
// and share courier costs, agree a checkable inspection standard, never promise "identical" or "zero defects",
// and close with samples plus a written plan. Same shapes as negotiation-ep2.js; all people are fictional.
// Buyer row: [name, title, city, motive, opening EN, opening ZH, first follow-up EN, ZH].
export const buyers = [
  ["Linh Nguyen","Product Developer","Ho Chi Minh City","細心，會拿色卡一格格比對。先確認面料、顏色和數量。","We like your catalog. Before we order, we need samples to check the colors against our design.","我們喜歡你們的型錄。下單前，我們需要樣品，對照我們設計的顏色。","How many samples can you send, and who pays the courier?","你們能寄幾個樣品？運費誰付？"],
  ["Kenji Mori","Quality Advisor","Osaka","67 歲資深品管顧問，客氣但不讓步。要講得出具體標準。","Before any order, I must see samples and understand how you control quality.","下單之前，我必須看到樣品，也要了解你們怎麼控管品質。","Which samples will you send, and how will you mark the batch and color?","你們會寄哪些樣品？批號和顏色會怎麼標示？"],
  ["Thandiwe Dlamini","Head of Sourcing","Johannesburg","務實、看成本，會問樣品費和運費誰付。","We’re interested, but sample costs add up. Are your samples free?","我們有興趣，但樣品費用加起來不少。你們的樣品免費嗎？","And the courier to Johannesburg: who pays for that?","寄到約翰尼斯堡的快遞費呢？誰付？"],
  ["Oscar Lindqvist","Co-founder","Stockholm","25 歲新創共同創辦人，第一次找海外工廠，想要很多樣品。要說清楚數量和費用的界線。","We’re launching our first curtain collection! Could you send samples of everything in your catalog?","我們要推出第一個窗簾系列！可以把型錄上每一款都寄樣品給我們嗎？","How many can we get for free?","我們可以免費拿幾個？"],
  ["Fatma Yılmaz","Owner","Istanbul","59 歲家族紡織貿易商老闆，很會談，會拿別家的條件來比。","I’ve worked with many suppliers. Show me your samples, and tell me your inspection terms.","我和很多供應商合作過。讓我看樣品，也告訴我你們的驗貨條件。","How quickly can the samples reach Istanbul, and at whose cost?","樣品多快能到伊斯坦堡？費用誰出？"],
  ["Grace Thompson","QC Manager","Toronto","品管經理，講流程，要書面的驗貨標準和報告格式。","Our QC team needs samples and a written inspection standard before we approve a supplier.","在核准供應商之前，我們品管團隊需要樣品和書面的驗貨標準。","Could you confirm the sample quantities and the shipping date in writing?","可以用書面確認樣品數量和寄出日期嗎？"]
];
export const phases=["確認樣品需求","談好寄樣條件","約定驗貨標準","不承諾零瑕疵","確認下一步"];
export const samples=[
  "Thank you for your interest. Could you tell me which fabrics and colors you’d like to see, and how many samples you need?",
  "Could we start with three samples? If you need more, we could share the courier cost.",
  "For the bulk order, could we agree on AQL 2.5 and a third-party inspection before shipment?",
  "I can’t promise zero defects, but I can share our inspection checklist and the fabric test reports.",
  "I’ll send the samples by courier this week, with the color reference and our inspection plan in writing."
];
export const hints=[
  "先問要哪些面料、顏色和數量。樣品是成本，不要一口答應全部都寄。",
  "提出樣品數量的上限，運費用 Could we share…? 來商量。",
  "把驗貨標準講成可以核對的：AQL 等級、第三方驗貨、什麼時候驗。",
  "不要答應「大貨和樣品一模一樣」或「零瑕疵」，改說你能控制什麼。",
  "說好什麼時候寄樣，以及會附上哪些書面資料。"
];
// [language tip, model phrase, commercial tip, softer, firmer]
export const guide={
  needs:["先問清楚要哪些面料、顏色和數量。","Could you tell me which fabrics and colors you’d like to see?","先確認需求，才知道要寄什麼、寄多少。","Would you mind telling me which colors matter most to you?","Please confirm the fabrics and colors you need so we can prepare the samples."],
  terms:["用 Could we… 提出數量上限或分攤運費，保留商量空間。","Could we start with three samples and share the courier cost?","樣品和運費都是成本：先設上限，多的再談。","Would it work if we started with three samples?","We can send three samples; additional ones are charged at cost."],
  standard:["用 agree on 約定可以檢查的標準。","Could we agree on AQL 2.5 and a third-party inspection before shipment?","把驗貨標準講成可以核對的數字和時間點。","Would AQL 2.5 work for you as a starting point?","We work to AQL 2.5, with a third-party inspection before shipment."],
  limits:["不說「保證一模一樣」，改說你能控制的範圍。","I can’t promise zero defects, but I can share our inspection checklist.","染色會有批差；答應「零瑕疵」會變成合約風險。","Could I show you how we control color between batches?","We can’t guarantee zero defects; we can commit to the agreed inspection standard."],
  close:["說清楚寄什麼、什麼時候寄、附哪些書面資料。","I’ll send the samples this week, with our inspection plan in writing.","約好寄樣日和書面資料，讓對方能安排比對。","Would it work if I sent the samples and the inspection plan this week?","You will receive the samples and our written inspection plan this week."]
};
export const opening=["先問清楚要看哪些面料、顏色和數量，再談費用。","Could you tell me which fabrics and colors you’d like to see?","樣品是成本：先確認需求，才知道要寄什麼、寄多少。","先確認需求，再談條件"];
export const firstDraft="Sure, we can send all the samples for free, and the bulk will be exactly the same.";
export const intro={kicker:"SAMPLES & QUALITY　 /　 03",title:"Samples &amp; <em>Inspection</em>",lead:"新買家想先看樣品，再談驗貨標準。你會怎麼回？",brief:"先確認要哪些樣品、運費誰付，再約定驗貨標準。",limit:"樣品費、驗貨標準與品質保證須另行確認",scene:"New buyer asks for curtain samples and inspection terms before a first order. Free samples, inspection standards and quality guarantees are not approved."};
export const intentWords=/樣品|顏色|規格|數量|運費|費用|免費|驗貨|抽樣|標準|瑕疵|保證|報告|書面|寄/;

export function topic(s,i){
  if(/identical|exactly the same|zero defect|perfect|guarantee|100%|保證|一模一樣|瑕疵/i.test(s))return "limits";
  if(/\bAQL\b|inspect|third-party|defect|standard|驗貨|抽樣|標準/i.test(s))return "standard";
  if(/courier|cost|fee|free|charge|運費|費用|免費/i.test(s))return "terms";
  if(/written|plan|this week|書面|寄出/i.test(s))return "close";
  if(/which|colou?r|fabric|how many|規格|顏色|數量/i.test(s))return "needs";
  return ["needs","terms","standard","limits","close"][i];
}
// Promising what nobody can check or what costs money you have not agreed: identical bulk, zero defects,
// unlimited free samples, a discount; plus a bare "yes".
const FREE_SAMPLE=/\bsamples? (?:is|are|will be) (?:free|on us)\b|\b(?:i|we)\s*(?:'ll|will|can) send (?!all\b)[^.]*\b(?:for free|free of charge|at no (?:cost|charge))\b|\bno (?:charge|fee) for (?:the |your |these )?samples?\b/;
const promisesFreeSample=s=>commits(s,FREE_SAMPLE,{bareAgreement:false});
export function risk(s){
  return promisesFreeSample(s) || concedes(s) || accepts(s) || commits(s,/\b(?:will|'ll) (?:be the same as|look (?:exactly |just )?like|match) (?:the|your) samples?(?: (?:exactly|perfectly|100%))?$|\b(?:guarantee|promise|will be|is|are)\b[^.]*\b(?:identical|exactly the same|zero defects?|no defects?|perfect)\b|\b(?:bulk|production|order)\b[^.]*\b(?:identical|exactly the same)\b|\bas many (?:samples )?as you (?:want|like|need)\b|\ball (?:the )?samples (?:for )?free\b|\b(?:i|we)\s*(?:'ll|will|can)\s+(?:give|offer)\s+(?:you )?(?:a )?(?:discount|refund)\b/);
}
export const vague=(s)=>/as soon as possible|\basap\b|\bsoon\b|try (?:our|my) best/i.test(s)&&!/\b(?:by|on|within|before|this|next)\s+(?:\w+day|\d|week|month|the end|tomorrow|today)/i.test(s);
const STANDARD=/\bAQL\b|\d|standard|checklist|report|test|third-party|inspection plan/i;
const LIMIT=/\d|\b(?:one|two|three|four|five|six|ten)\b|courier|cost|fee|limit|up to|charge/i;

export function coach(s,i,b=0,v={risk:risk(s)}){
  const goal=topic(s,i);
  let [language,phrase,commercial]=guide[goal];
  const correction=/\bsamples is free\b/i.test(s)?"主詞是複數：說 “samples are free”。":
    /\bsend (?:you )?sample\b(?!s)/i.test(s)?"sample 是可數名詞：說 “send you a sample” 或 “send you samples”。":
    /\bzero defect\b(?!s)/i.test(s)?"習慣說法是複數：“zero defects”。":
    (b===1&&i>=2&&!STANDARD.test(s))?"對資深品管顧問，要講得出具體標準：例如 AQL 2.5、檢驗項目或測試報告。":language;
  if(b===3&&i<=1&&!LIMIT.test(s))commercial="年輕創辦人想要很多樣品：先說清楚數量上限，以及運費怎麼分。";
  if(promisesFreeSample(s))return [/\bsamples is/i.test(s)?correction:"這句把免費說成已確定。用 check whether 保留確認空間。","Let me check whether we can waive the sample fee.","樣品費和快遞費要分開確認。免費寄樣前先確認數量與授權。","先查費用，再回覆買家"];
  if(v.risk)return [correction,"I can’t promise the bulk will be identical, but we can agree on a color tolerance and an inspection standard.","「一模一樣」「零瑕疵」「全部免費」都會變成合約或成本風險。改說你能控制、能檢查的範圍。","承諾可檢查的事"];
  if(vague(s))return [correction,"I’ll send the samples by courier on Thursday and share the tracking number.","「很快」沒辦法讓對方安排比對。給一個寄出的日期。","給一個日期"];
  return [correction,phrase,commercial,hints[Math.min(4,i+1)]];
}
export function nextBuyer(s,i,b,v={risk:risk(s),open:mood(s,i,b)==="open"}){
  if(promisesFreeSample(s))return ["Does that include courier charges, or just the sample fee?","這包含快遞費，還是只有樣品費？"];
  if(i===4&&v.risk)return ["Then I’ll write “identical to samples” into the contract.","那我會把「與樣品一致」寫進合約。"];
  if(v.risk)return ["Can you really guarantee that? What happens if the bulk doesn’t match?","你真的能保證？如果大貨不一致怎麼辦？"];
  if(vague(s))return ["“Soon” doesn’t help me plan. Which day will the samples ship?","「很快」我沒辦法安排。樣品哪一天寄出？"];
  if(i===4)return voice(3,b,4,v.open)??["Good. Send the samples and the inspection plan, and we’ll review them together.","好。把樣品和驗貨計畫寄來，我們一起看。"];
  if(i===3)return voice(3,b,3,v.open)??["All right. What happens next, and when will I get the samples?","好。接下來怎麼做？我什麼時候會收到樣品？"];
  if(i===2)return b===3?["So the bulk will look exactly like the samples, right?","所以大貨會和樣品一模一樣，對吧？"]:voice(3,b,2,v.open)??["Can you guarantee the bulk will match the samples?","你能保證大貨和樣品一致嗎？"];
  if(i===1)return b===4?["Another supplier offered AQL 1.5 and a free inspection. Can you match that?","另一家供應商給 AQL 1.5，還免費驗貨。你們能比照嗎？"]:b===3?(v.open?["Great! And for the bulk order, how do you check quality?","太好了！那大貨的品質你們怎麼檢查？"]:["Okay. And for the bulk order, how do you check quality?","好。那大貨的品質你們怎麼檢查？"]):voice(3,b,1,v.open)??["Which inspection standard do you usually work with?","你們通常用什麼驗貨標準？"];
  return buyers[b].slice(6);
}
// Unconvinced by promises nobody can check, vague dates, or (for the quality advisor) no concrete standard;
// open when you ask about needs, set a clear limit or bring something checkable.
export function mood(s,i=0,b=0){
  if(!s)return "neutral";
  if(risk(s)||vague(s))return "skeptical";
  if(b===1&&i>=2&&!STANDARD.test(s))return "skeptical";
  if(/which|colou?r|fabric|how many|could we|\bAQL\b|inspect|checklist|report|test|written|plan|share|up to|\d/i.test(s))return "open";
  return "neutral";
}
