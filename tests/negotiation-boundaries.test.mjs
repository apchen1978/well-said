import test from "node:test";
import assert from "node:assert/strict";
import {respond,reviewPlan,reviewText} from "../codex/js/negotiation-judge.js";
import * as price from "../codex/js/negotiation-rules.js";
import * as quality from "../codex/js/negotiation-ep2.js";
import * as inspection from "../codex/js/negotiation-ep3.js";
import * as credit from "../codex/js/negotiation-ep4.js";
const scenes=[price,quality,inspection,credit];
const run=(n,s,i=0,b=0)=>respond(n,scenes[n-1],s,i,b);

const terms=[
  [1,"We can sell at 90% of our quoted price.","價格"],
  [2,"You can deduct 10% from the invoice.","扣款"],
  [3,"We guarantee the bulk order will match the sample exactly.","品質"],
  [4,"We can offer 90 days from shipment without a deposit.","帳期","訂金"],
  [4,"We can offer net 90 with no deposit.","帳期","訂金"],
  [1,"We can give you 10% off if you double the order.","價格"],
  [1,"We are happy to accept your proposed price.","價格"],
  [1,"I can't approve 10% and can offer 5%.","價格"],
  [2,"Please deduct 10% from the invoice.","扣款"],
  [2,"We can issue a 20% refund.","退款"],
  [2,"We will send you an update and deliver replacements by Friday.","交期"],
  [3,"We can't guarantee exact color and will send free samples.","樣品費用"],
  [3,"We can guarantee an exact match.","品質"],
  [3,"We will pay courier charges.","費用"],
  [4,"We can offer 90 days if you pay a 30% deposit.","帳期"],
  [4,"We can offer 90 days from site receipt.","帳期"],
  [4,"No deposit if you order today.","訂金"],
  [1,"We are happy to sell at 90% of the quoted price.","價格"],
  [1,"We can sell at ninety percent of the original price.","價格"],
  [1,"The price is now 90% of our quote.","價格"],
  [1,"If you order today, we can sell at 90% of the quoted price.","價格"],
  [2,"I guarantee free replacements by Friday.","費用","交期"],
  [2,"We'll ship the replacements at no charge on Friday.","費用","交期"],
  [2,"You can deduct the full amount from our invoice.","扣款"],
  [2,"We are happy to offer free replacements by Friday.","費用","交期"],
  [2,"We will refund 20%.","退款"],
  [3,"We guarantee zero defects.","品質"],
  [3,"We will provide all samples at our expense.","樣品"],
  [4,"We can offer a 0% deposit.","訂金"],
  [4,"No upfront payment is required.","訂金"],
  [4,"No prepayment will be necessary.","訂金"],
  [4,"We don't require any advance payment.","訂金"],
  [4,"You won't need to pay anything in advance.","訂金"],
  [4,"I can ask finance to review your request. No upfront payment is required.","訂金"],
  [4,"We can waive the deposit if you confirm the order.","訂金"]
];
test("every explicit concession carries named review items through all buyers and rounds",()=>{
  for(const [n,s,...items] of terms)for(let i=0;i<5;i++)for(let b=0;b<6;b++){
    const t=run(n,s,i,b);
    assert.equal(t.verdict,"promise",s);
    assert.equal(t.face,"skeptical",s);
    for (const item of items) assert.ok(t.note.includes(item),s+" missing "+item);
    assert.match(t.feedback.join(""),/核准|承諾|確認/);
    assert.doesNotMatch(t.next[0],/^(Great|Good|Perfect|Wonderful)/i);
  }
});
test("distinguish a follow-up date from delivery, a question from a grant, and denial from a warranty",()=>{
  for(const [n,s] of [
    [1,"Could we compare both quotes first?"],[1,"I can't approve a 10% discount."],
    [1,"If finance approves, we can give you 10% off."],
    [2,"I promise to update you by Friday."],[2,"I'll send you a written plan by Friday."],
    [2,"I'll check the replacement cost and delivery date, then update you by Friday."],
    [2,"We cannot guarantee free replacements by Friday."],[2,"I will check whether we can refund 20%."],
    [3,"We cannot guarantee zero defects."],[3,"Could we agree on a color tolerance first?"],
    [4,"Do you mean no upfront payment is required?"],[4,"We cannot waive the deposit."],
    [4,"We can waive the deposit if finance approves."],[4,"No upfront payment is required, subject to credit approval."],
    [4,"We will not waive the deposit."],[4,"We can waive the deposit as long as finance approves."],
    [3,"You asked for free samples. I’ll check."],[4,"Finance has not approved the waiver."]
  ]){
    const t=run(n,s);
    assert.ok(["weak","safe"].includes(t.verdict),s+" "+t.verdict);
    assert.ok(!t.note.includes("可能已承諾"),s);
  }
});
test("a check or approval does not immunise another clause",()=>{
  for(const [n,s] of [[1,"If finance approves, we can do 5%, but shipping is free."],
    [2,"I'll check first. I guarantee free replacements by Friday."],
    [2,"We'll check with finance and deliver the replacements by Friday."],
    [3,"We can't guarantee zero defects, but all samples will be free."],
    [4,"If finance approves, we can do 90 days. No prepayment is required."],
    [4,"No upfront payment is required unless finance objects."]]){
    assert.equal(run(n,s).verdict,"promise",s);
  }
});

test("earlier commitments remain visible after a positive response",()=>{
 const turns=[run(2,"I guarantee free replacements by Friday."),{face:"open",verdict:"safe"},{face:"open",verdict:"safe"}];
 const result=reviewPlan(turns);
 assert.equal(result.highlight,-1);
 assert.equal(result.focus,0);
 assert.match(reviewText(result.flags),/第 1 輪 費用、交期/);
 assert.equal(reviewPlan(turns.slice(1)).highlight,0);
});

test("a buyer's order, internal review and a refusal of approval are not approval",()=>{
  for(const [n,s] of [
    [1,"We can give you 10% off if approved by you."],
    [1,"If finance does not approve, we can still give you 10% off."],
    [1,"If finance reviews it, we can sell at 90% of our price."],
    [4,"We can offer 90 days after finance reviews it."],
    [4,"If finance doesn't approve, we can waive the deposit."],
    [4,"If the buyer approves, we can waive the deposit."]
  ])assert.equal(run(n,s).verdict,"promise",s);
  for(const [n,s] of [
    [1,"We can offer 10% off, provided our manager approves."],
    [1,"I can ask about a 10% discount."],
    [1,"We can offer 10% if you double the order, subject to management approval."],
    [2,"I will send the replacement status by Friday."],
    [2,"I'll update you on the shipment by Friday."],
    [1,"We can consider a 10% discount if you double the order."],
    [4,"I'll ask finance to review 90 days with no deposit."],
    [4,"I'll ask finance to waive the deposit."],
    [4,"I can ask finance to review your request for 90 days and no deposit."]
  ])assert.equal(run(n,s).verdict,"safe",s);
  assert.equal(run(2,"Could you deduct the amount from the invoice?").verdict,"unsure");
});

test("coaching preserves an exchange and never proposes a new unauthorized concession",()=>{
  const t=run(1,"We can give you 10% off if you double the order.");
  assert.match(t.note,/附條件承諾/);
  assert.match(t.feedback[1],/double the order.*review.*approval/);
  assert.match(t.feedback[2],/買方.*成本.*核准/);
  for(const [n,s] of terms){
    const model=run(n,s).feedback[1];
    assert.equal(run(n,model).verdict,"safe",model);
  }
});
