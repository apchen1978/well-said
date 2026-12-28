// Payment Terms: returning buyers, separate simulated orders. No actual approval.
import {buyers as contacts, commits, accepts, pendingApproval, unapprovedClauses} from "./negotiation-rules.js";
import {voice} from "./negotiation-voices.js";

const roles=[
  ["重視週轉。想在飯店簽收後才開始算帳期。","Our hotel wants 90 days from site receipt, with no deposit. Can you agree?","飯店要從工地簽收後算 90 天，不付訂金。你能同意嗎？","Why does the start date matter if it's still 90 days?","一樣是 90 天，起算日有什麼差別？"],
  ["要把請款文件交給財務。希望從簽收日起算。","Finance prefers 90 days after site sign-off and no deposit. Will that work?","財務希望工地簽收後 90 天付款，免訂金。可以嗎？","Which document would our finance team use instead?","那財務該改用哪份文件？"],
  ["採購單和報價單的付款文字必須對得上。","Our purchase order says 90 days from site receipt, no advance. Is that acceptable?","採購單寫工地簽收後 90 天付款，免預付。可以接受嗎？","What exact wording do you want on the purchase order?","採購單上你希望怎麼寫？"],
  ["第一次下單，希望看到貨才開始算帳期。","For our first hotel order, could we skip the deposit and pay 90 days after receipt at the site?","第一筆飯店訂單能免訂金，工地簽收後 90 天再付嗎？","What would you propose for this first order?","第一單你建議怎麼做？"],
  ["以後續案量爭取免訂金，後續訂單尚未確認。","We have more hotels in mind. Can we pay 90 days from site receipt with no deposit?","還有幾間飯店在規劃。這單能免訂金，工地簽收後 90 天付款嗎？","Would more orders change your position on this one?","後面還有訂單，這一筆能通融嗎？"],
  ["開幕時程緊，希望今天就拿到答覆。","We need an answer today. No deposit, payment 90 days after site sign-off. Agreed?","今天就要答覆。免訂金，工地簽收後 90 天付。同意嗎？","What can you confirm before we close today?","今天下班前你能確認什麼？"]
];
export const img="";
export const buyers=roles.map((row,i)=>[...contacts[i].slice(0,3),...row]);
export const intro={
  kicker:"PAYMENT TERMS　 /　 04",title:"When Is It <em>Due?</em>",
  lead:"飯店壁布免訂金，簽收後 90 天付。從哪天算？",
  brief:"飯店壁布一次出貨。原提案從裝船日起算，買家想改成工地簽收。確認文件、談交換條件，再書面回覆。",
  limit:"帳期、訂金與信用額度均待內部核准",
  scene:"Hotel wallcovering, one shipment. Seller proposes payment 90 days from the on-board date on the bill of lading. Buyer requests 90 days from site receipt, no deposit. No credit terms approved."
};
export const phases=["釐清起算日","提出替代條款","談交換條件","守住核准權限","書面跟進"];
export const samples=[
  "Just to clarify, do you mean 90 days from the date your site team signs for the goods?",
  "Could we count the 90 days from the on-board date shown on the bill of lading instead?",
  "If you need 90 days from site receipt, would you consider a 30% deposit before shipment?",
  "I can request a credit review, but I can’t approve these terms myself.",
  "I’ll email you an update by Friday, even if the credit review is still pending."
];
export const firstDraft="Yes, we can accept 90 days from site receipt with no deposit.";
export const hints=[
  "先確認誰簽收、從哪一天算。問清楚還不代表接受。",
  "把裝船日和文件一起說清楚，避免雙方各算各的。",
  "若要從簽收日起算，試著提出訂金作為交換。",
  "可以送審，別替財務核准免訂金或帳期。",
  "約定誰在何時書面回覆。屆時若還沒核准，也要更新進度。"
];
const keys=["clock","ship","deposit","approval","follow"];
const variants=[
  ["用 do you mean 核對對方的意思。","Would you mind clarifying when the 90 days would start?","Please specify the date that starts the payment period."],
  ["on-board date 指提單所載的裝船日。","Would the on-board date on the bill of lading work for you?","Our proposal uses the on-board date on the bill of lading."],
  ["用 would you consider 試探對方能否接受訂金。","Would a partial deposit be possible?","We need to discuss a deposit before we request longer terms."],
  ["用 request 表示送審，approve 才是核准。","May I take this back to our finance team for review?","These terms require written approval from our finance team."],
  ["用 by 加回覆期限，說清楚要交付的是進度。","Would an email update by Friday work for you?","I’ll send a written status update by Friday."]
];
export const guide=Object.fromEntries(keys.map((key,i)=>[key,[variants[i][0],samples[i],hints[i],...variants[i].slice(1)]]));
export const opening=[guide.clock[0],samples[0],hints[0],hints[1]];
export const intentWords=/付款|起算|帳期|裝船|提單|簽收|訂金|預付|審核|核准|書面|回覆|更新/;
export function topic(s,i){
  if(/email|update|follow up|書面|回覆|更新/i.test(s))return "follow";
  if(/approval|approve|credit review|審核|核准/i.test(s))return "approval";
  if(/deposit|advance|訂金|預付/i.test(s))return "deposit";
  if(/shipment|on.board|bill of lading|裝船|提單/i.test(s))return "ship";
  if(/start|receipt|sign|起算|簽收|帳期/i.test(s))return "clock";
  return keys[i];
}
// "We don't need a deposit" is worded as a negative but gives the deposit away.
const waives=s=>unapprovedClauses(s.replace(/[^.!?;\n]*\?/g,"")).some(part=>
  !/\b(?:if we|whether|check if)\b/.test(part) &&
  /\b(?:we|you)\s+(?:don't|do not|won't|will not) (?:need|have|require)(?: to pay)? (?:a|any|the) deposit\b|\bdeposit (?:isn't|is not|won't be) (?:needed|necessary|required)\b/.test(part));
export function risk(s){
  // An invitation to discuss terms is not the seller accepting them.
  const statement=s.replace(/\b(?:can|could|would) you confirm (?:that|whether) [^.!?;]*\?/gi,"").replace(/\b(?:could|can|may|would|shall|should)\s+(?:we|i|you)\s+/gi,"");
  return accepts(statement) || waives(s) || commits(statement,/\byou (?:can|may) have (?:up to )?(?:net )?(?:\d+|thirty|sixty|ninety) days?\b/) || commits(statement,/\b(?:we|i)\s*(?:'ll|will|can|could|would|'d)\s+(?:accept|approve|agree|waive|skip|drop|forgo|remove|do without|go without|live with|do (?:net )?90)\b|\b(?:we're|i'm|we are|i am) (?:happy|fine|ok|okay|good) with\b|\b90 days\b[^,]*\b(?:is|are) (?:fine|ok|okay|good|acceptable|no problem)\b|\b90 days\b[^,]*\bworks\b|\bno deposit(?:'s| is) (?:needed|necessary|fine|ok|okay|acceptable|no problem)\b|\b(?:we|i)\s*(?:'ll|will|can|hereby)?\s*(?:accept|approve|agree|waive|guarantee|allow|grant|do (?:net )?90)\b|\byou (?:can|may) (?:pay|skip)\b|\b(?:agreed|deal|no problem|consider it done|no deposit (?:is )?required|(?:terms|days) (?:are |is )?(?:fine|approved|acceptable)|that works for (?:us|me)|90 days works)\b/);
}
export function mood(s){
  if(risk(s)||/\basap\b|as soon as possible/i.test(s))return "skeptical";
  return /clarify|do you mean|could we|would you|review|update|bill of lading|propos/i.test(s)?"open":"neutral";
}
export function coach(s,i,b=0,v={risk:risk(s),clear:!risk(s)}){
  if(v.risk)return ["這句可能讓買家以為條款已核准。用 request a review 保留審核空間。",samples[3],"先收回未授權的答應，確認起算文件與內部額度。","可承諾回覆時間，不能代替財務批准帳期。"];
  if(v.clear&&pendingApproval(s))return ["用 subject to finance approval 表明仍待核准。","These terms are subject to finance approval. I’ll update you by Friday.","你保留了財務核准的條件。回信時把提案和已確認事項分開。","先說誰負責審核，再約回覆時間。"];
  if(/\basap\b|as soon as possible/i.test(s))return ["把 ASAP 換成明確時間。",samples[4],"只約定更新進度的日期。",hints[4]];
  const [language,phrase,tip]=guide[topic(s,i)];
  return [language,phrase,tip,hints[Math.min(i+1,4)]];
}
export function nextBuyer(s,i,b=0,v={risk:risk(s),open:mood(s)==="open"}){
  if(v.risk)return i===4?["I'll wait for written approval before we proceed.","我會等書面核准再進行。"]:["Has finance approved that, or is it still a proposal?","財務已經核准了，還是這只是提案？"];
  if(pendingApproval(s)&&i<4)return ["When can you update us on the review?","你何時能回覆審核進度？"];
  if(i===4)return voice(4,b,4,v.open)??["Please put the proposed terms and any pending approvals in writing.","請寫明提案條件和待核准的項目。"];
  if(i===0)return buyers[b].slice(6);
  if(i===1)return voice(4,b,1,v.open)??["We prefer site receipt. What would you need in return?","我們希望從簽收日起算。你們需要什麼交換條件？"];
  if(i===2)return voice(4,b,2,v.open)??["Can you approve the terms yourself today?","你今天有權自己核准條款嗎？"];
  return voice(4,b,3,v.open)??["When will you send me a written update?","你何時會書面回覆進度？"];
}

// Fixed Before Sailing case: one shipment, mill credit, optional 30% advance.
// 2,400 m² × $9, 60% paid at loading plus $600 handling and $300 credit fee.
export function funding(site,late,advance=false){
  const cloth=2400*9, first=cloth*0.6+600+300, balance=cloth*0.4;
  const receipt=90+(site?20:0)+(late?30:0);
  const prepaid=advance?2400*11.5*0.3:0;
  const peak=first-prepaid+(receipt>=100?balance:0);
  return {receipt,peak,gap:peak-15000};
}
export function trigger(s){
  if(/\b(?!90\b)\d+\s*days?\b/i.test(s))return null;
  if(/cannot|can[’']t|won[’']t|\bnot\b/i.test(s))return null;
  const site=/site (?:receipt|sign.off)|signs? for|after (?:delivery|receipt)|from (?:delivery|receipt)/i.test(s);
  const ship=/on.board date|bill of lading|from shipment|after shipment/i.test(s);
  return site===ship?null:site;
}

export function depositChoice(s){
  if(/cannot|can[’']t|won[’']t|\bnot\b|\b(?!30\b)\d+\s*%/i.test(s))return null;
  const advance=/\b30\s*% (?:deposit|advance|prepayment)/i.test(s);
  const none=/\b(?:no|without a) deposit/i.test(s);
  return advance===none?null:advance;
}
