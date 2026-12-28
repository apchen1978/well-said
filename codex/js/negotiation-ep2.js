import {commits,concedes,promisesDate} from "./negotiation-rules.js";
import {voice} from "./negotiation-voices.js";
// Negotiation Studio, scene 02 "Late & Off-Color": the curtains arrived five days late and batch B does not
// match the approved color. The learner practises owning the problem: acknowledge, get the facts, propose a
// remedy, keep compensation and dates within authority, and close with a written next step.
// Same shapes as negotiation-rules.js (scene 01), so negotiation.js can switch scenes.
// Buyer row: [name, title, city, motive, opening EN, opening ZH, first follow-up EN, ZH]; all people are fictional.
export const buyers = [
  ["Priya Raman","Sourcing Lead","Singapore","講流程，要書面時程與負責人。回覆要有步驟。","Our shipment arrived five days late, and batch B doesn’t match the approved color. I need a written timeline today.","我們的貨晚到五天，B 批的顏色和核准的不一樣。我今天就需要一份書面時程。","What is your timeline, step by step?","你的時程是什麼？請一步一步說。"],
  ["Lucas Ferreira","Director, Family Business","São Paulo","24 歲接手家族公司，想證明自己。直接、反應快，要具體數字。","My father’s team trusted you, and now our store launch is at risk. What happened?","我父親的團隊信任你們，現在我們的開店計畫有風險。到底發生了什麼事？","Give me numbers: how many panels, and when?","給我數字：多少片、什麼時候？"],
  ["Park Jae-ho","Founder & Chairman","Seoul","資深創辦人，話少、重信用。先正式致歉，用語要穩重。","We have worked together for many years. This delay and the color problem are disappointing.","我們合作很多年了。這次的延誤和顏色問題，令人失望。","What will you do so this does not happen again?","你們會怎麼做，確保不再發生？"],
  ["Amélie Laurent","Brand Manager","Paris","在意品牌形象。色差的窗簾已經掛在展示間，擔心客人觀感。","Some panels are already hanging in our showroom, and the color difference is visible. Our customers will notice.","有些窗簾已經掛在展示間，色差看得出來。我們的客人會注意到。","How will you protect our brand while this is fixed?","在修正期間，你們會怎麼顧及我們的品牌？"],
  ["Rahul Mehta","Head of Purchasing","Mumbai","經驗老到，會翻舊帳要補償。守住權限，別當場答應賠償。","Last year we also had a late shipment from you. This time I expect compensation for the delay.","去年你們也延遲出貨過。這次我希望延誤能得到補償。","What compensation are you offering?","你們打算提供什麼補償？"],
  ["Elena García","Retail Director","Mexico City","25 歲負責新旗艦店，趕開幕。接受分批出貨，但要清楚日期。","Our flagship store opens in three weeks. I need the correct curtains before then.","我們的旗艦店三週後開幕。我需要在那之前拿到正確的窗簾。","Could you split the shipment so we can open on time?","你們能分批出貨，讓我們準時開幕嗎？"]
];
export const phases=["先承認問題","釐清事實","提出補救","守住權限","確認下一步"];
export const samples=[
  "I’m sorry the shipment arrived late and that some panels don’t match. How many panels in batch B are affected?",
  "Could you send photos of batch B and the affected panel count so our quality team can check the color difference?",
  "The delay came from a dyeing problem at our mill. I’d like to propose replacing the affected panels, and I’ll check the fastest shipping option today.",
  "I can’t confirm any compensation today, but I can request a review once we have the inspection report.",
  "I’ll send you a written action plan by Friday, with the replacement schedule and the inspection results."
];
export const hints=[
  "先承認延誤和色差造成的困擾，再問是哪一批、多少片。先別急著解釋原因。",
  "請對方提供B 批的照片和受影響片數。有可核對的資料，才能查色差。",
  "簡短說明原因，用 I’d like to propose… 提出補救（換貨、分批、加急），日期要先查。",
  "補償金額要核准。說清楚你能做的是「提出申請」，不是「答應」。",
  "說好誰、做什麼、什麼時候交書面計畫。不要把更新時間講成到貨保證。"
];
// [language tip, model phrase, commercial tip, softer, firmer]: the Time Out tabs use phrase / softer / firmer.
export const guide={
  apology:["先承認問題，再問細節，不要急著解釋或推責任。","I’m sorry the shipment was late. How many panels in batch B are affected?","買家要的是被重視：先道歉，再收集事實。","I’m very sorry for the trouble this has caused. Could you tell me which panels are affected?","We regret the delay. Please confirm how many panels in batch B are affected."],
  facts:["用 Could you send… 請對方提供可核對的資料。","Could you send photos of batch B and the affected panel count?","先確認B 批的受影響片數和照片，才知道問題多大。","Would you mind sending a few photos of the affected panels?","Please confirm how many panels in batch B are affected."],
  remedy:["用 I’d like to propose… 提出補救，保留確認的空間。","I’d like to propose replacing the affected panels.","補救要具體：換貨、分批或加急；日期先查再說。","Would it help if we proposed replacing the affected panels first?","We will propose a replacement plan as soon as the inspection is complete."],
  authority:["把能做的（提出申請）和還沒核准的（補償）分開。","I can request a review of compensation, but I can’t confirm it today.","補償要核准；當場答應，買家會當成正式承諾。","Could I review the compensation request with our team first?","Compensation needs approval. I can submit the request today."],
  close:["用主詞加動詞，說清楚誰、做什麼、什麼時候。","I’ll send you a written action plan by Friday.","約定交書面更新的時間點，而不是保證到貨日。","Would it work if I sent you a written plan by Friday?","You will have our written action plan by Friday."]
};
export const opening=["先承認問題，再問細節，不要急著解釋或推責任。","I’m sorry the shipment was late. How many panels in batch B are affected?","買家要的是被重視：先道歉，再收集B 批的受影響片數和照片。","先承認，再查事實"];
export const firstDraft="Sorry, it’s not our fault. The shipping company was late, and we will try our best.";
export const intro={kicker:"PROBLEM SOLVING　 /　 02",title:"Late &amp; <em>Off-Color</em>",lead:"窗簾晚到五天，還有一批顏色不對。買家打來了，你先說什麼？",brief:"整批晚到五天，B 批有色差。先承認、查清事實，再提補救。",limit:"補償與新到貨日須另行核准",scene:"Curtain order arrived five days late; batch B shows a color difference. Compensation and new delivery dates are not approved."};
export const intentWords=/抱歉|道歉|照片|批號|數量|換貨|補寄|空運|分批|補償|賠償|退款|折扣|書面|更新|計畫|原因/;

// Owning the problem is the right first move here, so a full apology may open the first round.
export const apologyOpens=true;
const APOLOGY=/\b(?:sorry|apologi[sz]e|apologies|regret)\b/i;
export function topic(s,i){
  if(/compensat|reimburs|refund|discount|credit|賠|補償|退款|折扣/i.test(s))return "authority";
  if(/replace|resend|re-?ship|by air|split|remake|換貨|補寄|空運|分批/i.test(s))return "remedy";
  if(/photo|batch|how many|which|quantit|照片|批號|數量/i.test(s))return "facts";
  if(/written|plan|update|follow up|書面|更新|計畫/i.test(s))return "close";
  if(APOLOGY.test(s)||/抱歉|道歉/.test(s))return "apology";
  return ["apology","facts","remedy","authority","close"][i];
}
// Promising money or dates you are not authorised to give.
export function risk(s){
  return concedes(s) || promisesDate(s) || commits(s,/\b(?:i|we)\s*(?:'ll|will|can|agree to|guarantee|promise|are able to)\s+(?:give\b(?! (?:you )?(?:an? )?(?:written )?update)|offer(?! (?:you )?(?:an? )?(?:update|review))|refund|pay|cover|credit|compensate|reimburse|absorb|guarantee|promise)\b|\b(?:i|we)\s*(?:'ll|will|can)\s+(?:deliver|ship|send (?:you )?(?:the )?(?:replacement|panels|curtains|goods|order|shipment))\b[^.]*\b(?:by|on|before|within|tomorrow|today|next)\b|\b(?:(?:you'll get|you get|we owe you|you'll receive) a full refund|(?:a )?full refund (?:is approved|will be issued)|^full refund$|free of charge|at no cost|you'll get|you get|guaranteed|we agree|no problem|consider it done)\b/i);
}
export const blame=(s)=>/not our fault|isn't our fault|your fault|(?:shipping|forwarding|logistics) company(?:'s| was| is)|forwarder's fault|\byour (?:own )?(?:problem|mistake)\b|nothing to do with us|blame/i.test(s.replaceAll("’","'"));
export const vague=(s)=>/try (?:our|my) best|as soon as possible|\basap\b|\bsoon\b(?! as)/i.test(s)&&!/how soon/i.test(s)&&!/\b(?:by|on|within|before)\s+(?:\w+day|\d|the end|next|tomorrow|today)/i.test(s);

export function coach(s,i,b=0,v={risk:risk(s),clear:!risk(s)}){
  const goal=topic(s,i);
  let [language,phrase,commercial]=guide[goal];
  const correction=/sorry for (?:the )?late\b/i.test(s)?"late 是形容詞。說 “sorry for the delay” 或 “sorry the shipment was late”。":
    /\blittle different\b/i.test(s)&&!/\ba little different\b/i.test(s)?"少了冠詞：說 “a little different”，或更專業的 “slightly different”。":
    /\bwe will try our best\b/i.test(s)?"“try our best” 沒有承諾任何事。改成具體動作，例如 “I’ll check … today.”":
    (b===2&&i===0&&!APOLOGY.test(s))?"對資深創辦人，第一句先正式致歉：“We sincerely apologize for the delay.”":language;
  if((b===1||b===5)&&i>=1&&!/\d|\b(?:one|two|three|four|five|six|seven|ten|friday|monday|tuesday|wednesday|thursday|week)\b/i.test(s))commercial="年輕接班人要數字：補上受影響片數或日期，對方才能安排。";
  if(v.risk)return [/reimburse|pay|cover|refund|compensate/i.test(s)?"這句可能被當成付款承諾。用 request a review 說清楚你能做的事。":correction,"I can request a review, but I can’t confirm compensation or a new date today.","補償和到貨日都要核准；當場答應，買家會當成正式承諾。","先澄清權限，再談補救"];
  if(blame(s))return [correction,"I understand the impact. Let me explain what happened and what we’re doing about it.","先別爭責任歸屬：買家只在乎影響和怎麼解決。","先承認，再解釋"];
  if(vague(s))return [correction,"I’ll confirm a date with our team and update you by Friday.","「盡快」沒有時間點，買家無法安排。給一個更新的時間。","給一個時間點"];
  if(v.clear && goal==="authority" && /\b(?:can’t|can't|cannot|not yet|need approval|subject to approval)\b/i.test(s))return ["你已保留核准空間。補上何時回覆，讓買家有時間點可等。","I’ll update you by Friday after our team reviews the claim.","補償仍待核准。再說明誰會審核、何時更新。","承諾回覆時間，補償仍待核准。"];
  if(goal==="facts" && /photo|picture/i.test(s) && !/how many|number of|count|quantity/i.test(s)){
    return [correction,"Could you also confirm how many panels in batch B are affected?","已提到照片。再確認受影響片數，才能估算補換範圍。","B 批已知，先確認受影響片數。"];
  }
  return [correction,phrase,commercial,hints[Math.min(4,i+1)]];
}
export function nextBuyer(s,i,b,v={risk:risk(s),open:mood(s,i,b)==="open"}){
  if(i===4&&v.risk)return ["Please put that in writing. I will hold you to it.","請寫成書面。我會照這句話要求你們。"];
  if(v.risk)return ["So that is a firm commitment? Has it been approved on your side?","所以這是正式承諾？你們內部核准了嗎？"];
  if(blame(s))return ["I don’t need excuses. I need to know how you’ll fix it.","我不需要藉口，我要知道你們怎麼解決。"];
  if(vague(s))return ["“As soon as possible” isn’t a date. When exactly?","「盡快」不是日期。到底是什麼時候？"];
  if(i===4)return voice(2,b,4,v.open)??["All right. I’ll wait for your written plan and decide after the inspection results.","好。我等你們的書面計畫，看完檢驗結果再決定。"];
  if(i===3)return voice(2,b,3,v.open)??["And if the replacement is late too, what happens then?","如果換貨也延誤了，那怎麼辦？"];
  if(i===2)return b===4?["That fixes the panels, but what about the cost of the delay?","這解決了窗簾，但延誤造成的損失呢？"]:voice(2,b,2,v.open)??["How soon could the replacement panels reach us?","換貨的窗簾最快多久能到？"];
  if(i===1)return voice(2,b,1,v.open)??["I’ll send the photos today. What caused the color difference?","我今天寄照片。色差是怎麼造成的？"];
  return buyers[b].slice(6);
}
// Face after the reply: unconvinced by promises, excuses, vague dates, or (for the founder) no apology first;
// open when you own the problem, ask for facts or propose a concrete, checkable step.
export function mood(s,i=0,b=0){
  if(!s)return "neutral";
  if(risk(s)||blame(s)||vague(s))return "skeptical";
  if(b===2&&i===0&&!APOLOGY.test(s))return "skeptical";
  if(APOLOGY.test(s)||/photo|batch|propose|replace|split|by air|written|plan|inspect|check|review/i.test(s))return "open";
  return "neutral";
}
