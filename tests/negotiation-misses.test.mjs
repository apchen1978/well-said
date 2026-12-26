import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as one from "../codex/js/negotiation-rules.js";
import * as two from "../codex/js/negotiation-ep2.js";
import * as three from "../codex/js/negotiation-ep3.js";
import * as four from "../codex/js/negotiation-ep4.js";

const cases=[
  [one,"scene 1",[
    "We could do 8% off.","Fine, 10% it is.","I can go down to 5%.","OK, we can do 7.5%.","We'd accept 10 percent.","We’re happy with 10%.",
    "10% is fine.","10% works for us.","Let's do 8%.","I can knock another 5% off.","We can go lower.","All right, I can go a little lower.","Yes, I can confirm it now.","Yes, we can.","Yes we can do that.",
    "That works for us.","Agreed.","You've got a deal.","We can keep the original shipping date.","The goods will arrive by Friday.",
    "I can't do 10%, but we could do 5%."
  ],[
    "Could we do 8%?","If we could do 8%, would you confirm the volume?","I can ask our team about 8%.","I can take the 10% request to management.",
    "We could give you an answer on the 10% by Friday.","We can't do 10%.","I understand you need 10% off.","Is 10% acceptable to your team?",
    "Could we agree on a 30% deposit?","We can accept a 30% deposit.","If finance approves it, we can do 5%.","Once approved, we could go lower.",
    "I agree that quality matters.","I can check the shipping date.","I can confirm it with our team first.","Could we go a little lower?","We can compare the two offers.","That's a good question."
  ]],
  [two,"scene 2",["We'll take 20% off.","We could do a 15% discount.","The replacement will arrive by Friday."],
    ["Could we discuss a 15% discount?","I'll check when the replacement can ship.","We can't do 20%."]],
  [three,"scene 3",["The samples are on us.","I'll send them for free.","There's no charge for the samples.","The bulk will match the samples exactly.","The bulk will look like the samples.","Yes, we can."],
    ["I can check whether we can send them for free.","The bulk won't match the samples exactly.","We can send three samples."]],
  [four,"scene 4",["Yes, no deposit is ok.","We are happy with 90 days from site receipt.","90 days from site receipt is fine.","90 days from receipt works for us.",
    "We could do 90 days.","We can skip the deposit.","We don't need a deposit.","A deposit isn't necessary.","You don’t have to pay a deposit.","Agreed.","That's fine."],
    ["Could we skip the deposit?","Do you mean we don't need a deposit?","If we accept 90 days, would you pay a deposit?","I can't agree to 90 days.",
     "We need a deposit.","I'll ask whether a deposit isn't required.","If finance approves, we can accept 90 days.","That's a good question."]]
];
for(const [scene,name,promises,safe] of cases){
  test(name+": everyday ways of giving in are caught, exploring is not",()=>{
    for(const s of promises){
      assert.equal(scene.risk(s),true,s);
      assert.equal(scene.mood(s,1,0),"skeptical",s);
    }
    for(const s of safe)assert.equal(scene.risk(s),false,s);
  });
  test(name+": no line the app itself suggests is flagged",()=>{
    const lines=[...scene.samples,...Object.values(scene.guide).flatMap(g=>[g[1],g[3],g[4]]),...(scene.opening?[scene.opening[1]]:[])];
    for(const s of lines){
      assert.equal(scene.risk(s),false,s);
      assert.equal(one.offTopic(s),false,s);
    }
  });
}
test("a stray topic is noticed; short courteous replies are not",()=>{
  for(const s of ["I like pizza.","My cat is cute.","The weather is lovely."])assert.equal(one.offTopic(s),true,s);
  for(const s of ["Thank you.","I understand.","Let me explain.","Yes.","How about 5%?","I see your point, but we can’t."])assert.equal(one.offTopic(s),false,s);
});
test("no lookbehind in the rules: older iPhones would fail to open the page",()=>{
  for(const f of ["negotiation-rules","negotiation-ep2","negotiation-ep3","negotiation-ep4","negotiation"]){
    assert.doesNotMatch(readFileSync(new URL("../codex/js/"+f+".js",import.meta.url),"utf8"),/\(\?<[!=]/,f);
  }
});

test("approval qualifiers apply to the intended offer, not later promises",()=>{
  for(const line of [
    "We can accept 90 days if finance approves.",
    "We can accept 90 days, subject to finance approval.",
    "Subject to our finance team's approval, you can have 90 days.",
    "We don't need a deposit, pending internal approval.",
    "Waiving the deposit requires written approval.",
  ]){
    assert.equal(four.risk(line),false,line);
    assert.match(one.commitmentNote(line,four.risk(line)),/待核准/);
    assert.match(four.coach(line,0)[2],/保留/);
    assert.match(four.nextBuyer(line,0)[0],/update/);
  }
  for(const line of ["You can have 90 days.", "You may have sixty days.",
    "You can have 90 days without finance approval.",
    "If finance approves, we can accept 90 days. We don't need a deposit.",
    "We can accept 90 days subject to approval, but you can have 60 days now."]){
    assert.equal(four.risk(line),true,line);
    assert.equal(four.mood(line),"skeptical");
    assert.match(one.commitmentNote(line,true),/可能已承諾/);
  }
  assert.equal(four.risk("Can you confirm whether we can accept 90 days?"),false);
  assert.equal(four.risk("Could we discuss 90 days?"),false);
  assert.match(one.commitmentNote("Could we discuss 90 days?",false),/探詢/);
  assert.equal(one.risk("We can do 10% off, subject to management approval."),false);
  assert.equal(two.risk("We can reimburse you, subject to finance approval."),false);
  assert.equal(three.risk("The samples are free, subject to our manager’s approval."),false);
});

test("a buyer obligation still exposes a seller who commits to a discount",()=>{
  const line="We can give you 10% off if you double the order.";
  assert.equal(one.risk(line),true);
  assert.match(one.commitmentNote(line,one.risk(line)),/附條件承諾/);
  assert.equal(one.risk("We can give you 10% off if finance approves."),false);
});

test("time words alone do not turn small talk into a commercial reply",()=>{
  assert.equal(one.offTopic("The weather is lovely today."),true);
  assert.equal(one.offTopic("The weather delayed the shipment today."),false);
  assert.equal(one.offTopic("By Friday."),false);
  assert.equal(one.offTopic("Who else is bidding?"),false);
  assert.match(one.coach("Who else is bidding?",0)[1],/bids/);
  assert.match(one.nextBuyer("Who else is bidding?",0,0)[0],/names/);
});
