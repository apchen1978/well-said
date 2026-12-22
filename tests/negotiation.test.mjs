import {test} from "node:test";
import assert from "node:assert/strict";
import {buyers,coach,nextBuyer,topic,risk,safeText,samples} from "../codex/js/negotiation-rules.js";

test("six distinct buyer openings and a complete five-round session",()=>{
  assert.equal(new Set(buyers.map(b=>b[4])).size,6);
  for(const [i,b] of buyers.entries()){
    assert.match(b[4],/10%/);
    assert.deepEqual(nextBuyer("Let us review the order size.",0,i),[b[6],b[7]]);
    assert.equal(samples.length,5);
    samples.forEach((line,n)=>{
      const next=nextBuyer(line,n,i);
      assert.equal(next.length,2);
      assert.equal(coach(line,n).length,4);
      assert.equal(risk(line),false);
      if(n===4)assert.match(next[0],/written confirmation/);
    });
  }
});
test("grammar and commercial evidence have separate feedback",()=>{
  const a="Our quality is better than them.";
  assert.match(coach(a,0)[0],/theirs/);
  assert.match(coach(a,0)[2],/規格/);
  assert.match(nextBuyer(a,0,0)[0],/supplier/);
  assert.notEqual(nextBuyer(a,0,0)[0],nextBuyer(samples[0],0,0)[0]);
});
test("promise vs review, time out topics and public practice boundaries",()=>{
  for(const s of ["We can give you 10% off.","I guarantee delivery on Friday.","I'll ship today."]){
    assert.equal(risk(s),true);
    assert.match(nextBuyer(s,0,0)[0],/approved/);
  }
  assert.equal(risk("I can't promise a discount."),false);
  assert.equal(topic("若帳期從90天改成30天",0),"payment");
  assert.equal(safeText("real@example.com"),false);
  assert.equal(safeText("USD 2,000"),false);
  assert.equal(safeText(buyers[0][4]),true);
});

test("buyer expressions follow the reply: promises and empty claims look unconvinced, conditions and checks look open", async () => {
  const { mood, MOOD_TAG } = await import("../codex/js/negotiation-rules.js");
  assert.equal(mood("I think our quality is better than them, so we cannot give you 10% discount."), "skeptical");
  assert.equal(mood("OK, we will give you 10% off."), "skeptical");
  assert.equal(mood("We cannot do that."), "skeptical");
  assert.equal(mood("We cannot do 10%, but I can check the freight terms."), "open");
  assert.equal(mood(samples[0]), "open");
  assert.equal(mood("Thanks for your message."), "neutral");
  assert.equal(mood(""), "neutral");
  assert.equal(MOOD_TAG.neutral, "");
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../codex/negotiation.css", import.meta.url), "utf8");
  for (const m of ["skeptical", "open"]) {
    assert.match(css, new RegExp(`mood-${m}\\{background-image:url\\(images/negotiation-buyers-${m}\\.webp\\)`));
    const img = readFileSync(new URL(`../codex/images/negotiation-buyers-${m}.webp`, import.meta.url));
    assert.ok(img.length < 260_000, `${m} image budget`);
  }
  assert.match(css, /prefers-reduced-motion:reduce\)\{#photo\.swap\{animation:none\}/);
});
