import assert from "node:assert/strict";

// Run in an isolated context. Exercises only the scripted studio, with no microphone.
export default async function englishVoice(page, base, width) {
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(r.method()==="POST")errors.push("unexpected submission")});
  const click=selector=>page.locator(selector).first().click();
  const url=base+"/codex/";
  await page.goto(url);
  await click(".today-more");
  await click(".ev-paths a:last-child");
  await page.waitForSelector("#say-better");
  await page.waitForFunction(()=>document.querySelector("#say-better").getBoundingClientRect().bottom<=innerHeight);
  for (let episode=0;episode<4;episode++) {
    if (episode) {
      await click("#practice-menu > summary");
      await page.locator("#scenes button").nth(episode).click();
      await click("#practice-menu > summary");
    }
    for(let i=0;i<5;i++){
      await click("#say-better");
      const levels=page.locator(".ev-tabs button");
      assert.equal(await levels.count(),3);
      const lines=new Set();
      for(const b of await levels.all()){
        await b.click();
        lines.add(await page.innerText(".ev-model blockquote"));
      }
      assert.equal(lines.size,3);
      if(i===0)await click(".ev-acts button");
      const words=await page.innerText(".ev-model blockquote");
      await click(".ev-acts .accent");
      assert.equal(await page.inputValue("#reply"),words);
      assert.equal(await page.locator("#log .mine").count(),i);
      await click("#submit");
      await page.waitForFunction(n=>document.querySelectorAll("#log .mine").length===n,i+1);
    }
    assert.equal(await page.locator(".ev-three > div").count(),3);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+"px");
  }
  await page.reload();
  await click("#voice-slot .ev-door");
  await page.waitForSelector(".ev-book[open] article");
  assert.equal(await page.locator(".ev-book article").count(),4);
  await click(".ev-book .ev-acts button");
  assert.match(await page.innerText(".ev-message"),/明天/);
  page.once("dialog",d=>d.accept());
  await click(".ev-remove");
  assert.equal(await page.locator(".ev-book article").count(),3);
  await page.keyboard.press("Escape");
  await page.waitForSelector(".ev-book",{state:"detached"});
  assert.deepEqual(errors,[]);
}
