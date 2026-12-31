// Fresh, isolated Playwright page. Synthetic progress, no microphones.
import assert from "node:assert/strict";

export default async function marrakech(page, base) {
  const url=base+"/codex/conversation.html#";
  const key="wellsaid.conversations.v1";
  const done=["marrakech","madder","woollight"];
  const stored=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.goto(url+"woollight");
  await page.waitForSelector(".rug-study");
  const before=await stored();
  for(const name of ["morning","sun","night"]){
    const button=page.locator('[data-light="'+name+'"]');
    await button.press("Enter");
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    const still=page.locator(".rug-window img:visible");
    await still.evaluate(img=>img.decode());
    assert.equal(await still.getAttribute("src"),"images/rug-"+name+".webp");
    assert.equal(await page.locator(".rug-lines [data-play]:visible").getAttribute("data-play"),name);
  }
  assert.deepEqual(await stored(),before,"switching light must not award lesson credit");
  await page.evaluate(([k,done])=>localStorage.setItem(k,JSON.stringify({done,last:"woollight"})),[key,done]);
  await page.goto(url+"city-marrakech");
  await page.waitForSelector(".town-places");
  assert.equal(await page.locator(".marrakech-end").count(),0);
  await page.click('a[href="#rugorder"]');
  await page.click('[data-do="next"]');
  await page.click('[data-reply="rugorder-trial"]');
  await page.click('[data-do="next"]');
  await page.click("#check summary");
  await page.click('[data-do="finish"]');
  await page.waitForSelector(".marrakech-end");
  assert.deepEqual((await stored()).done,[...done,"rugorder"]);
  const progress=page.locator(".marrakech-end progress");
  await page.click("[data-dawn]");
  await page.waitForFunction(()=>document.querySelector(".marrakech-end progress").value>0);
  await page.click("[data-dawn]");
  assert.equal(await progress.evaluate(el=>el.value),0);
  const [file]=await Promise.all([page.waitForEvent("download"),page.click("[data-card]")]);
  assert.equal(file.suggestedFilename(),"Well-Said-Marrakech-26.png");
  assert.equal(await file.failure(),null);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
