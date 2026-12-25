import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as terms from "../codex/js/negotiation-ep4.js";
import {safeText} from "../codex/js/negotiation-rules.js";

test("payment practice: six returning buyers, five rounds, no assumed credit approval",()=>{
  assert.equal(new Set(terms.buyers.map(b=>b[4])).size,6);
  for(const [b,buyer] of terms.buyers.entries()){
    assert.equal(buyer.length,8);
    assert.deepEqual(terms.nextBuyer(terms.samples[0],0,b),buyer.slice(6));
    for(const [i,line] of terms.samples.entries()){
      assert.equal(terms.risk(line),false,line);
      assert.equal(terms.mood(line),"open",line);
      assert.equal(terms.coach(line,i,b).length,4);
      assert.equal(terms.nextBuyer(line,i,b).length,2);
      assert.equal(terms.guide[terms.topic(line,i)].length,5);
      assert.ok(safeText(line));
    }
  }
  for(const text of [terms.firstDraft,"We can waive the deposit.","We agree to net 90.","You can pay after delivery.","We can’t ship now, but we accept 90 days."]){
    assert.equal(terms.mood(text),"skeptical",text);
    assert.match(terms.nextBuyer(text,1)[0],/approved/);
  }
  for(const text of ["We cannot approve 90 days.","I can request a review.","Could we agree on a deposit?","I’ll ask finance to review this."]){
    assert.equal(terms.risk(text),false,text);
  }
});

test("extract only an unambiguous payment clock",()=>{
  assert.equal(terms.trigger(terms.samples[0]),true);
  assert.equal(terms.trigger(terms.samples[1]),false);
  assert.equal(terms.trigger("Site receipt or the on-board date?"),null);
  assert.equal(terms.trigger("We can't accept 90 days from site receipt."),null);
});
test("single shipment with mill credit: compare receipts to the day 100 balance",()=>{
  for(const [site,late,day,peak] of [[false,false,90,13860],[false,true,120,22500],[true,false,110,22500],[true,true,140,22500]]){
    for(const advance of [false,true]){
      const need=peak-(advance?8280:0);
      assert.deepEqual(terms.funding(site,late,advance),{receipt:day,peak:need,gap:need-15000});
    }
  }
  const sw=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  assert.ok(sw.includes('"js/negotiation-ep4.js"'));
});

test("keep unsupported drafts separate from the fixed comparison",()=>{
  assert.equal(terms.trigger("We propose 60 days from shipment."),null);
  assert.equal(terms.depositChoice(terms.samples[2]),true);
  assert.equal(terms.depositChoice("Could we discuss no deposit?"),false);
  assert.equal(terms.depositChoice("We can't accept a 30% deposit."),null);
  assert.equal(terms.depositChoice("We prefer a 20% deposit."),null);
});
