// Isolated progress only. Exercise all explicit paths, then a real reload per Prague ending.
import assert from "node:assert/strict";
export default async function branches(page,base,snap=async()=>{}){
  const root=base+"/codex/conversation.html#";
  await page.goto(root+"all");
  const cases=await page.evaluate(async()=>{
    const {lessons}=await import("./js/conversations.js");
    return lessons.filter(l=>l.branches).map(l=>[l.id,l.branches.map(b=>b.id)]);
  });
  const click=s=>page.locator(s).first().click();
  const step=()=>click("[data-do=next]");
  const choose=id=>click('[data-reply="'+id+'"]');
  let checked=0;
  for(const [lesson,ids] of cases){
    await page.goto(root+lesson);
    await page.waitForSelector(".lesson-head");
    await step();
    for(const id of ids){
      await choose(id);
      await step();
      await click("[data-do=back]");
      await page.waitForSelector('[data-script="'+id+'"]');
      await choose("");
      assert.ok(await page.isDisabled("[data-do=next]"));
      checked++;
    }
  }
  await page.evaluate(()=>localStorage.setItem("wellsaid.conversations.v1",JSON.stringify({done:["prague","twocoffees","stonebird"],last:"stonebird"})));
  for(const id of ["river","portrait","together"]){
    await page.goto(root+"city-prague");
    await click('.town-places a[href="#lastframe"]');
    await step();
    if(await page.locator("[data-script]").count())await choose("");
    await choose("lastframe-"+id);
    await step();
    await page.reload();
    await click("#check summary");
    await click("[data-do=finish]");
    await page.waitForSelector(".pr-end");
    assert.equal(await page.getAttribute(".pr-end [data-film]","data-film"),id);
    assert.ok((await page.getAttribute(".pr-end img","src")).endsWith("frame-"+id+".webp"));
    await page.locator(".pr-end").evaluate(el=>el.scrollIntoView({block:"start"}));
    await snap(id);
    await click("[data-dawn]");
    await page.waitForFunction(()=>document.querySelector(".pr-end progress").value>0);
    await click("[data-dawn]");
    const [download]=await Promise.all([page.waitForEvent("download"),click("[data-card]")]);
    assert.ok(download.suggestedFilename().endsWith("-"+id+".png"));
    await page.reload();
    await page.goto(root+"city-prague");
    await page.waitForSelector(".pr-end");
    assert.equal(await page.getAttribute(".pr-end [data-film]","data-film"),id);
  }
  return checked;
}