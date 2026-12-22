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

test("scene 02 Late & Off-Color: six fictional buyers across ages, five clean rounds, and promises, excuses or vague dates get caught", async () => {
  const two = await import("../codex/js/negotiation-ep2.js");
  assert.equal(two.buyers.length, 6);
  assert.equal(new Set(two.buyers.map((b) => b[4])).size, 6);
  for (const [b, row] of two.buyers.entries()) {
    assert.equal(row.length, 8, row[0]);
    assert.deepEqual(two.nextBuyer("Thanks for calling.", 0, b), [row[6], row[7]]);
    two.samples.forEach((line, n) => {
      assert.equal(two.risk(line), false, line);
      assert.equal(two.coach(line, n, b).length, 4);
      assert.equal(two.nextBuyer(line, n, b).length, 2);
      assert.equal(two.mood(line, n, b), "open", line);
    });
    assert.match(two.nextBuyer(two.samples[4], 4, b)[0], /written plan/);
  }
  for (const s of ["We will give you a full refund.", "We can ship the replacement by Monday.", "OK."]) {
    assert.equal(two.risk(s), true, s);
    assert.match(two.nextBuyer(s, 1, 0)[0], /approved/);
    assert.equal(two.mood(s, 1, 0), "skeptical");
  }
  assert.equal(two.risk("I’ll send you a written action plan by Friday."), false);
  assert.ok(two.blame(two.firstDraft) && two.vague(two.firstDraft));
  assert.match(two.coach(two.firstDraft, 0, 0)[2], /責任/);
  // age-aware coaching: the founder wants a formal apology first; the young heirs want numbers
  assert.match(two.coach("Let me explain what happened.", 0, 2)[0], /sincerely apologize/);
  assert.equal(two.mood("Let me explain what happened.", 0, 2), "skeptical");
  assert.match(two.coach("I will look into it.", 1, 1)[2], /數字/);
  assert.match(two.coach("I will look into it.", 1, 5)[2], /數字/);
  assert.equal(two.guide.apology.length, 5);
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../codex/negotiation.css", import.meta.url), "utf8");
  const html = readFileSync(new URL("../codex/negotiation.html", import.meta.url), "utf8");
  for (const [sel, file] of [["\\.ep2", "negotiation-buyers-2"], ["\\.ep2\\.mood-skeptical", "negotiation-buyers-2-skeptical"], ["\\.ep2\\.mood-open", "negotiation-buyers-2-open"]]) {
    assert.match(css, new RegExp(`\\.portrait${sel}\\{background-image:url\\(images/${file}\\.webp\\)`));
    assert.ok(readFileSync(new URL(`../codex/images/${file}.webp`, import.meta.url)).length < 260_000, file);
  }
  assert.match(html, /id="scenes"/);
  assert.match(readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8"), /js\/negotiation-ep2\.js/);
});

test("scene 03 Samples & Inspection: six buyers, clean sample rounds, no identical / zero-defect / free-for-all promises, age-aware tips", async () => {
  const three = await import("../codex/js/negotiation-ep3.js");
  assert.equal(three.buyers.length, 6);
  assert.equal(new Set(three.buyers.map((b) => b[4])).size, 6);
  for (const [b, row] of three.buyers.entries()) {
    assert.equal(row.length, 8, row[0]);
    assert.deepEqual(three.nextBuyer("Thank you.", 0, b), [row[6], row[7]]);
    three.samples.forEach((line, n) => {
      assert.equal(three.risk(line), false, line);
      assert.equal(three.mood(line, n, b), "open", `${row[0]} round ${n + 1}`);
      assert.equal(three.coach(line, n, b).length, 4);
      assert.equal(three.nextBuyer(line, n, b).length, 2);
    });
  }
  for (const s of [three.firstDraft, "The bulk will be identical to the samples.", "We guarantee zero defects.", "We can send as many samples as you want."]) {
    assert.equal(three.risk(s), true, s);
    assert.match(three.nextBuyer(s, 1, 0)[0], /guarantee/);
  }
  assert.equal(three.risk("I can’t promise zero defects, but we can agree on AQL 2.5."), false);
  assert.equal(three.vague("We will send them soon."), true);
  assert.match(three.coach("We check everything carefully.", 2, 1)[0], /AQL/);
  assert.equal(three.mood("We check everything carefully.", 2, 1), "skeptical");
  assert.match(three.coach("Sure, we can help.", 0, 3)[2], /數量上限/);
  assert.match(three.nextBuyer(three.samples[1], 1, 4)[0], /Another supplier/);
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../codex/negotiation.css", import.meta.url), "utf8");
  for (const [sel, file] of [["\\.ep3", "negotiation-buyers-3"], ["\\.ep3\\.mood-skeptical", "negotiation-buyers-3-skeptical"], ["\\.ep3\\.mood-open", "negotiation-buyers-3-open"]]) {
    assert.match(css, new RegExp(`\\.portrait${sel}\\{background-image:url\\(images/${file}\\.webp\\)`));
    assert.ok(readFileSync(new URL(`../codex/images/${file}.webp`, import.meta.url)).length < 260_000, file);
  }
  assert.match(readFileSync(new URL("../codex/negotiation.html", import.meta.url), "utf8"), /03 · 索樣與驗貨/);
  assert.match(readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8"), /js\/negotiation-ep3\.js/);
});
