import {voice,reaction} from "./negotiation-voices.js";
export const buyers = [
  ["David Miller","Purchasing Director","New York","想控制進貨成本，會直接追問你憑什麼比別人貴。","We like your curtain samples, but we have a lower offer. Can you take 10% off your price?","樣品我們喜歡，但另一家報價更低。你們能降價 10% 嗎？","What would justify paying more for your curtains?","你們的窗簾為什麼值得多付這筆錢？"],
  ["Charlotte Bennett","Category Manager","London","看重系列定位，希望你解釋價差和陳列價值。","The collection looks promising. Could you bring the price down by 10% to fit our range?","這個系列很有潛力。能降價 10% 以符合我們的價格帶嗎？","What makes this collection worth the extra shelf space?","為什麼值得為這個系列多留陳列空間？"],
  ["Markus Weber","Procurement Manager","Frankfurt","要能向採購團隊交代規格、品質和文件。","I need to justify this quote internally. Can you offer a 10% reduction?","我需要向內部說明這份報價。可以降價 10% 嗎？","Which specifications can you document for our review?","你能提供哪些規格文件供我們審查？"],
  ["Yuki Tanaka","Import Manager","Tokyo","在意批次穩定性，願意先談試單再看長期合作。","We’d like to start with a trial order. Would you consider a 10% discount?","我們想先試單，你們願意考慮九折嗎？","How would we check consistency on a repeat order?","再下單時，我們怎麼核對品質是否一致？"],
  ["Omar Hassan","Managing Director","Dubai","會拿後續採購量交換首單條件，注意哪些量已確認。","If we discuss a longer partnership, could you give us 10% off the first order?","如果談長期合作，首單能給我們九折嗎？","What would you need from me to review a volume discount?","你需要我提供什麼，才能評估數量折扣？"],
  ["Sophie Clarke","Retail Buyer","Sydney","需要趕上陳列檔期，會追問到貨時間與款式組合。","I like the samples, but the launch budget is tight. Is there room for a 10% cut?","我喜歡樣品，但上市預算很緊。可以降 10% 嗎？","How could we simplify the range without missing the launch?","如何縮減系列，又不錯過上市檔期？"]
];
export const phases=["確認價差","釐清規格","交換條件","守住權限","確認下一步"];
export const samples=[
  "Could we check whether both quotes cover the same fabric and freight terms?",
  "Could you share the specifications so we can compare the two offers fairly?",
  "If you can confirm the initial order volume, I can ask our team to review the price.",
  "Any change to the price or shipping schedule would need approval from our team.",
  "Could you send the final quantities? I’ll check with our team and follow up by email."
];
export const hints=[
  "先接住對方的預算壓力，再問兩份報價有沒有包含同樣的規格與運費。",
  "挑一項可以核對的差異。想想布料成分、是否加襯或貿易條件。",
  "用 If you can… 提出交換條件，把試單和預估全年採購量分開。",
  "說清楚你能做的是提交審核，交期也要另查。",
  "用一句話交代誰提供數量、誰回覆，以及用什麼方式確認。"
];
export const guide={
  compare:["先問報價基準，避免直接接受對方的價格前提。","Are both quotes based on the same specifications?","核對規格或運費是否一致。","Could we compare the two offers on the same basis?","We need to compare like for like before discussing price."],
  volume:["用 if 引出客人能交換的條件。","If you confirm the volume, I can request a price review.","請買方先確認首批訂量。","Would you be able to confirm the initial volume?","We need a confirmed order quantity before reviewing the price."],
  payment:["用 could 表示可以爭取，保留核准空間。","If we could shorten the payment term, I could request a price review.","帳期變短可以換取重新評估，不能自動換到折扣。","Would you consider a shorter payment term so I could revisit the price with our team?","We would need shorter payment terms before considering a revised price."],
  delivery:["用 check 或 confirm 區分查詢和保證。","I need to check the shipping schedule before confirming a date.","區分出貨日與到貨日，先取得可行的排程。","May I check the schedule before I confirm a shipping date?","I can’t commit to a shipping date without checking the schedule."],
  approval:["把能做的動作與還沒核准的結果分開。","I can take this to management, but I can’t approve a discount today.","保留核准權，同時給買方明確下一步。","Could I take this back to our team for review?","Any discount requires approval. I can submit a request today."],
  close:["用主詞與動詞說明誰要做什麼。","Once you send the figures, I’ll review them with my team and follow up.","約定一個回覆節點，別把回覆時間說成出貨承諾。","Would it work if I followed up after our review?","Please send the final quantities so we can complete the review."]
};
export function topic(s,i){
  if(/payment|credit|帳期|付款|賬期/i.test(s))return "payment";
  if(/ship|schedule|delivery|交期|到貨|出貨/i.test(s))return "delivery";
  if(/volume|quantit|units|數量|訂量|采购量|採購量/i.test(s))return "volume";
  if(/approv|management|discount|cannot|can’t|can't|核准|折扣|降價|主管/i.test(s))return "approval";
  if(/compar|spec|freight|fabric|規格|比較|運費/i.test(s))return "compare";
  return ["compare","compare","volume","approval","close"][i];
}
// A seller's internal approval condition is different from a buyer's volume condition.
// Split independent promises first, but keep "If finance approves, we can…" together.
const APPROVAL_IF = /\b(?:if|once|after|when|until|as soon as)\s+(?!you(?:r)?\b)(?:[\w']+\s+){0,4}approv/i;
const APPROVAL_TERM = /\b(?:subject to|pending|requires?|needs?|conditional on|contingent on)\s+(?!your\b)(?:(?:our|the|my|internal|prior|final|written|credit|finance|financial|team|department|management|manager|director|board|cfo)(?:'s)?\s+){0,5}approval\b/i;
export const pendingApproval = text => APPROVAL_IF.test(text) || APPROVAL_TERM.test(text);
export function unapprovedClauses(text){
  return text.toLowerCase().replaceAll("’","'").split(/[!?;\n]|\.(?!\d)|\b(?:but|however|although|even if)\b/)
    .flatMap(part=>part.split(/\band\s+(?=(?:we|i|the|you|all|our)\b)/))
    .flatMap(part=>pendingApproval(part.trim().split(",")[0]) ? [part] :
      part.split(/,\s*(?=(?:we|i|the|you|all|our)\b)/))
    .filter(part=>!pendingApproval(part));
}

export function commits(s,pattern,{bareAgreement=true}={}){
  if(/^(?:yes|sure|ok(?:ay)?|deal)[.! ]*$/i.test(s.trim()))return bareAgreement;
  return unapprovedClauses(s)
    .some(part=>{
      // "If we could…" and "Could we…" explore; only what is stated counts.
      const clause=part.trim().replace(/\bif\s+(?:i|we|the|that|your|\d).*$/,"").replace(/\b(?:could|can|shall|should|may) (?:we|i)\b/g,"");
      if(/\b(?:check|see|ask|confirm) (?:whether|if)\b/.test(clause))return false;
      if(/\b(?:cannot|can't|won't|isn't|aren't|not|never|unable to|don't|haven't|hasn't)\b/.test(clause))return false;
      return pattern.test(clause);
    });
}
// People concede in many ways: "We could do 8%", "Fine, 10% it is", "I can go lower", "Yes, we can".
// Questions ("Could we do 8%?") and "if we could…" are still exploring, so they do not count.
const PERCENT=String.raw`(?:\d+(?:\.\d+)?|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s*(?:%|percent\b|per cent\b)(?!\s*(?:deposit|advance|upfront|prepayment|down payment|more|larger|higher|increase|request|target|question|issue|gap))`;
const WHO=String.raw`\b(?:i|we)\s*(?:'ll|'d|will|can|could|would|might|may)\s+(?:(?:probably|maybe|perhaps|also|still|only|just|happily|be able to|be happy to|be willing to)\s+)*`;
const FILL=String.raw`(?:\s+(?:down|up|to|with|for|you|an?|the|your|our|that|about|around|another|extra|at|on|by|as|low|much|off|discount|of|unit|price|prices))*\s+`;
const CONCEDES=new RegExp([
  WHO+"(?:do|go|accept|agree|approve|allow|give|offer|come|drop|meet|manage|live|knock|take|make|reduce|cut|lower)"+FILL+PERCENT,
  WHO+String.raw`(?:go|come) (?:(?:a (?:little|bit)|slightly|even) )?(?:down|lower)\b`,
  String.raw`\b(?:i|we)\s+(?:accept|agree|approve|offer)`+FILL+PERCENT,
  String.raw`\b(?:i'm|we're|i am|we are) (?:happy|fine|ok|okay|good|willing)`+FILL+PERCENT,
  "(?:^|[^\\w.])"+PERCENT+String.raw`(?: off| discount)?(?: it is$| works\b|(?:'s| is) (?:fine|ok|okay|possible|acceptable|doable|agreed|approved|no problem|good (?:with|for))\b)`,
  String.raw`\blet's (?:do|say|go with|settle (?:on|at))`+"\\s+"+PERCENT
].join("|"));
export const concedes=s=>commits(s,CONCEDES,{bareAgreement:false});
// A short yes to the buyer's last request is an acceptance, even without repeating the terms.
const ACCEPTS=/^(?:(?:yes|ok|okay|sure|fine|alright|all right),?\s*)?(?:(?:i|we) (?:can|will|accept|agree)|agreed|no problem|it's a deal|that's a deal|you(?:'ve| have) got a deal|(?:i|we)(?:'ll| will| can| could)? (?:do|accept|agree to|approve|confirm) (?:that|it|this|your (?:request|offer|price|terms|target))(?: (?:for you|today|now|this time))?|(?:that|this|it)(?:'s| is| sounds) (?:fine|ok|okay|good|acceptable)(?: (?:with|for|by) (?:us|me))?|(?:that|this|it) works(?: for (?:us|me))?)$/;
export const accepts=s=>commits(s,{test:clause=>ACCEPTS.test(clause.replace(/[,\s]+$/,""))},{bareAgreement:false});
// Promising a date the factory has not checked.
const DATES=/\b(?:it|they|(?:the|your) (?:goods|order|shipment|curtains|replacements?|replacement panels|panels))\s*(?:'ll|will) (?:arrive|ship|be (?:there|delivered|shipped))\b[^.]*\b(?:by|on|before|within|tomorrow|today|next|in time)\b|\b(?:i|we)\s*(?:'ll|will|can) (?:still )?(?:keep|meet|hold|make|stick to) (?:to )?(?:the|that|your|this) (?:original )?(?:shipping |delivery |launch )?(?:date|schedule|deadline)\b|\b(?:the|that|your) (?:original )?(?:shipping |delivery )?(?:date|schedule) (?:is|stays|remains) (?:fine|ok|okay|no problem|the same|unchanged|safe)\b/;
export const promisesDate=s=>commits(s,DATES,{bareAgreement:false});
// Nothing in the line relates to the talk or to basic courtesy. The page asks once, then lets it through.
const ON_TOPIC=/\d|\b(?:yes|no|not|ok|okay|sure|fine|deal|agreed?|thanks?|thank|please|sorry|apolog\w*|regret|hello|hi|understand|appreciate|afraid|unfortunately|can't|cannot|won't|could|would|may|let|price\w*|pric\w*|cost\w*|cheap\w*|expensive|budget|discount\w*|offer\w*|quot\w*|order\w*|volume\w*|quantit\w*|unit\w*|sampl\w*|fabric\w*|colou?r\w*|curtain\w*|panel\w*|wallcover\w*|material\w*|product\w*|collection|range|qualit\w*|spec\w*|test\w*|inspect\w*|standard\w*|defect\w*|aql|batch\w*|bulk|match\w*|photo\w*|picture\w*|replac\w*|refund\w*|compensat\w*|credit|pay\w*|paid|deposit|advance|invoice\w*|days?|weeks?|months?|dates?|time|bids?|bidding|bidders?|tenders?|ship\w*|deliver\w*|freight|courier|factory|mill|suppl\w*|customer\w*|client\w*|hotel\w*|buyer\w*|competitor\w*|market\w*|contract\w*|terms?|condition\w*|approv\w*|review\w*|check\w*|confirm\w*|compar\w*|manage\w*|boss|team|finance|colleague\w*|compan\w*|busines\w*|partner\w*|send|sent|email\w*|call|write|written|update\w*|plan\w*|propos\w*|suggest\w*|recommend\w*|discuss\w*|explain\w*|happen\w*|problem\w*|issue\w*|mistake\w*|delay\w*|late|soon|asap|help\w*|need\w*|ask\w*|know|look into|work\w*|possible|promise\w*|guarantee\w*|better|best|free|receipt|sign\w*|lading|risk\w*)\b/i;
export function offTopic(s){
  const text=s.replaceAll("’","'").trim();
  if(/^(?:by |on )?(?:today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)[.!?]*$/i.test(text))return false;
  return !ON_TOPIC.test(text);
}

// Only label detectable intent. A neutral response isn't evidence of approval.
export function commitmentNote(s, risky){
  if(risky){
    if(/\b(?:if (?:you|your)|provided (?:that )?you|in exchange for|as long as you)\b/i.test(s))
      return "附條件承諾 · 買方一旦做到，你可能就得履行。";
    return "可能已承諾 · 先確認授權，再答應條件。";
  }
  if(pendingApproval(s))return "待核准提案 · 說清楚誰核准、何時回覆。";
  if(/\b(?:could|would|can|may|shall) (?:we|you|i)\b|\b(?:what|which|how|when|who)\b[^?]*\?/i.test(s))
    return "探詢 · 先釐清條件，尚未表示接受。";
  return "";
}
export function risk(s){
  return concedes(s) || accepts(s) || promisesDate(s) || commits(s,/\b(?:i|we)\s*(?:'ll|will|can|agree to|guarantee|promise|shall|are able to|confirm)\s+(?:give\b(?! (?:you )?(?:an? )?(?:written )?update)|offer\b(?! (?:you )?(?:an? )?(?:update|review))|lower|reduce|take (?:off|\d)|match|cut|ship|deliver|guarantee|promise|confirm (?:the )?(?:discount|date))|\b(?:guaranteed|you can have|you get|you'll get|deal!|we agree|consider it done)\b/i);
}
const asksAboutBidders=s=>/\bwho (?:else )?is bidding\b|\bother bidders?\b/i.test(s);
// v: the page's one verdict on this line {risk, open, clear}. Without it the scene judges the line itself.
export function coach(s,i,b=0,v={risk:risk(s)}){
  const goal=topic(s,i);
  const [language,phrase,commercial]=guide[goal];
  const correction=/better than them\b/i.test(s)?'比較的是兩款產品。把 “better than them” 改成 “better than theirs”，再說明依據。':
    /\bgive you \d+% discount/i.test(s)?'discount 是可數名詞。這裡說 “give you a 10% discount”。':
    /\b(can|could|would) you please kindly/i.test(s)?"please 和 kindly 留一個就好，問句會更自然。":
    /\b(can't|cannot|no way)\b/i.test(s)?"拒絕後補上一個你能做的動作，例如 I can check…，讓對話持續。":language;
  if(v.risk)return [correction,"I can request a review, but I can’t commit to a change yet.","買家可能把你的話當成正式承諾。下一句先澄清「可爭取」與「已核准」的差別。","先澄清權限，再談條件"];
  if(asksAboutBidders(s))return ["可以問競標情況。若對方不方便透露名稱，改問比較基準。","Could you tell me how the bids compare on specifications and freight?","知道競爭者是誰，也不代表報價條件相同。先核對規格和運費。","不用追問供應商名稱，也能把價差問清楚。"];
  if(/better|quality/i.test(s)&&!/spec|test|sample|compar/i.test(s))return [correction,"I can’t offer a 10% discount, but could we compare the fabric specifications first?","只說品質好，買家很難向內部交代價差。先問對方用哪項規格比較，不要編造測試結果。","補一項可核對的依據"];
  return [correction,phrase,commercial,hints[Math.min(4,i+1)]];
}
export function nextBuyer(s,i,b,v={risk:risk(s),open:mood(s)==="open"}){
  if(i===4 && v.risk)return ["I’ll hold off on a decision until you confirm those terms in writing.","在你書面確認這些條件之前，我會暫緩決定。"];
  if(v.risk)return ["Before I pass that on, is this approved or still subject to review?","在我轉告團隊之前，這已經核准了，還是仍待確認？"];
  if(i===4)return voice(1,b,4,v.open)??["Thank you. I’ll wait for written confirmation before making a decision.","謝謝。在做決定之前，我會等書面確認。"];
  if(asksAboutBidders(s))return ["I can’t share their names, but we can compare the offers. Which details do you need?","我不方便透露他們的名字，但可以比較報價。你需要哪些細節？"];
  if(i===3)return voice(1,b,3,v.open)??["What exactly will you check, and how will you get back to me?","你會確認哪些項目？要怎麼回覆我？"];
  if(i===2)return voice(1,b,2,v.open)??["If we adjust the terms, can you still guarantee the original shipping date?","如果調整條件，你還能保證原出貨日嗎？"];
  if(i===1)return voice(1,b,1,v.open)??["What would you need from us to reconsider the unit price?","重新討論單價前，你需要我們提供什麼？"];
  if(/quality|better/i.test(s))return reaction("quality",b)??["Every supplier says that. What exactly would I be paying more for?","每家供應商都這樣說。我多付的錢究竟買到什麼？"];
  if(topic(s,i)==="payment")return reaction("payment",b)??["Are you asking us to pay sooner? How would that affect the price review?","你的意思是要提早付款？這會如何影響價格審核？"];
  if(topic(s,i)==="volume")return reaction("volume",b)??["Would you base the review on our first order or our annual forecast?","你會依首單數量還是全年預估量評估？"];
  if(/spec|freight|compare|fabric/i.test(s))return reaction("spec",b)??["I don’t have the full breakdown. Which details would you need to compare?","我沒有完整明細，你需要哪些資料來比較？"];
  return buyers[b].slice(6);
}
export function safeText(text){
  return !/@|https?:\/\/|(?:\d[\s()+.-]*){8}|(?:sk-|AIza)[\w-]{10,}|(?:USD|NT\$|\$|€|￥|AED)\s*\d/i.test(text);
}
// The buyer's face after your reply: unconvinced when you sound like you are promising something you
// cannot, claim quality without anything to check, or refuse with nothing to offer; open when you bring a
// comparison, a condition or a concrete next step; otherwise neutral.
export function mood(s){
  if(!s)return "neutral";
  if(risk(s))return "skeptical";
  if(/better|quality/i.test(s)&&!/spec|test|sample|compar/i.test(s))return "skeptical";
  if(/\b(?:can't|cannot|no way)\b/i.test(s)&&!/\b(?:but|if|could|check|request|review)\b/i.test(s))return "skeptical";
  if(/compar|spec|sample|freight|\bif (?:you|we)\b|could we|would you|confirm|check|request a (?:price )?review|in writing|volume|trial/i.test(s))return "open";
  return "neutral";
}
export const MOOD_TAG={skeptical:"　·　存疑",open:"　·　鬆口",neutral:""};
