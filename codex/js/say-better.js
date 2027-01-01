// Each row follows one negotiation phase. All three versions are proposals or
// questions, never an approval. The learner's own draft is kept separate.
const scenes = [
 [
  ["先對齊報價內容","先問兩份報價含哪些費用，才知道價差從哪裡來。","What’s included in the price?","Could we compare the two quotes first?","Before we discuss a discount, could we check whether both quotes include the same fabric and freight terms?"],
  ["拿到可比的規格","把「品質好」換成對方能核實的項目。","Can I see the specs?","Could you share the fabric specifications?","Could you send the fabric weight and finish so we can compare like for like?"],
  ["用數量談價格","先取得承購量，別用預估量交換折扣。","How many would you order?","What volume could you commit to?","If you confirm the first order quantity, I can ask our team to review the price."],
  ["保留核准權","承諾查詢和承諾降價是兩件事。","I need to check first.","Let me check with my manager first.","I can request a price review, but any discount would need approval."],
  ["約好下一步","把回覆人和方式說清楚，日期要先確認。","Could you email the quantities?","Could you send the quantities so I can follow up?","Once I have the final quantities, I can check with our team and follow up by email."]
 ],
 [
  ["先接住客訴","先承認造成的不便，別急著猜責任。","I’m sorry about the delay.","I’m sorry this has disrupted your plans.","I’m sorry about the disruption. Which part of your launch is most at risk?"],
  ["確認受影響範圍","照片和批號能幫忙界定問題。","Could you send a photo?","Which batch is affected?","Could you send the lot numbers, photos and affected quantities for our quality team?"],
  ["提出補救方向","先談優先次序，換貨量與運送時間要另外核實。","What do you need first?","Could we look at replacing the affected panels first?","Which panels should we prioritise while we check replacement stock and shipping options?"],
  ["釐清補償權限","分開調查責任和批准賠償。","I need to check the claim.","Let me ask our team to review the claim.","I can submit the claim for review, but I can’t approve compensation myself."],
  ["留下書面紀錄","先確認要回報的內容和收件人。","Who should I update?","Who should receive the written update?","Could we agree on a contact and a time for the next update while we verify the schedule?"]
 ],
 [
  ["縮小樣品範圍","詢問評樣人和用途，再決定寄哪幾款。","Which samples do you need?","Which colours would you like to compare first?","Who will review the samples, and which colours are essential for that review?"],
  ["樣品費與快遞費分開","對方願付運費，樣品本身仍需核算。","Who pays for shipping?","Could we discuss the courier cost separately?","Could you cover the courier charge while I check which samples we can offer?"],
  ["約定驗貨標準","把驗收條件寫清楚，雙方才知道依據。","What should we check?","Could we agree on an inspection checklist?","Could we agree in writing on the inspection method and acceptance criteria before production?"],
  ["避免零瑕疵承諾","用可查驗的流程取代絕對保證。","Let’s check the standard.","Could we review the inspection plan together?","I can’t guarantee zero defects. Could we agree on how to handle any nonconforming items?"],
  ["安排寄樣前確認","先把款式和收件資訊核對好。","Which address should we use?","Could you confirm your delivery details?","Could you confirm the sample list and delivery address so I can request dispatch approval?"]
 ],
 [
  ["確認帳期起點","同樣是九十天，裝船和到場簽收可能差好幾週。","When do the 90 days start?","Do you mean 90 days from delivery?","Would the 90 days run from the on-board date or from signed receipt at the site?"],
  ["換個起算日","用雙方都能查證的文件日期。","Can we count from shipment?","Could we start the payment term at shipment?","Could we use the on-board date on the bill of lading as the starting point?"],
  ["談預付款","用條件句測試意願，不要把試談當同意。","Would a deposit work?","Could you consider a deposit before shipment?","If payment runs from site receipt, would you consider a 30% deposit before shipment?"],
  ["守住授信權限","協助送審不代表核准帳期。","I need approval first.","I need to check with our finance team.","I can request a credit review, but I can’t approve the terms myself."],
  ["書面跟進","回報審核進度和確認付款條件要分開。","Could we follow up by email?","Who should receive the credit update?","Could we agree on a date for a written update, even if the credit review is still pending?"]
 ]
];
export const levels=["簡單說","自然說","商務說法"];
// The quality consultant asks for inspection evidence even at the follow-up.
const qualityFollowUp=[
 ["Which standard should we use?","Could we agree on an inspection checklist?","Could we specify the inspection standard and acceptance criteria in writing before production?"],
 ["Let’s check the standard.","Could we review the inspection plan together?","I can’t guarantee zero defects. Could we specify how to handle defects in the inspection plan?"],
 ["Who needs the report?","Who should receive the inspection report?","Could you confirm the sample list, delivery address and who should receive the test report?"]
];
export function expressions(scene,round,buyer=0){
 const [title,why,...lines]=scenes[scene][round];
 if(scene===2&&buyer===1&&round>=2)return {title,why:"這位品管顧問在意驗收依據。"+why,lines:qualityFollowUp[round-2]};
 return {title,why,lines};
}
export const watchFor=[
 "只說品質好，買家無從比較。先問報價範圍。",
 "先道歉、查明批次，別先把責任推給別人。",
 "免費寄樣和大貨品質都還沒確認，先問用途。",
 "直接答應帳期會占用資金。先確認起算日。"
];
