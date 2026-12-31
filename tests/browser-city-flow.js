// Isolated Playwright context, synthetic mic. Run against a local server.
import assert from "node:assert/strict";
export default async function cityFlow(page,base,snap=async()=>{}){
  const home=base+"/codex/", url=home+"conversation.html#", key="wellsaid.conversations.v1";
  const click=selector=>page.locator(selector).first().click();
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const tape=key=>click('[data-ct="'+key+'"]');
  await page.goto(home);
  await click("[data-space=explore]");
  await click(".day-cover a");
  await page.waitForSelector(".city-start");
  assert.equal(await page.getAttribute(".city-start","href"),"#prague");
  await snap("start");
  await click('.town-places a[href="#stonebird"]');
  await page.waitForSelector(".city-forward");
  await snap("lesson");
  assert.ok(await page.locator("[data-do=next]").evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight));
  await click("[data-do=dialogue]");
  await page.waitForSelector(".pr-slide");
  await click("[data-do=next]");
  assert.equal((await state()).step,1);
  await page.goto(home+"#explore");
  await page.waitForSelector(".day-cover");
  await snap("continue");
  assert.equal(await page.getAttribute(".day-cover a","href"),"conversation.html#stonebird");
  await click(".day-cover a");
  await page.waitForSelector("#talk");
  await click("[data-do=next]");
  await click("#check summary");
  await click("[data-do=finish]");
  await page.waitForSelector(".celebrate");
  await snap("finish");
  assert.equal(await page.getAttribute(".celebrate .actions a.primary","href"),"#prague");
  await click('.next-print a[href="./#explore"]');
  await page.waitForSelector(".day-cover");
  assert.equal(await page.getAttribute(".day-cover a","href"),"conversation.html#prague");

  // Complete the second stop first. The tape must return to stop one, not three.
  for(const finishCity of [false,true]){
    await page.evaluate(([key,done])=>localStorage.setItem(key,JSON.stringify({done,last:"stonebird"})),
      [key,finishCity?["prague","stonebird","lastframe"]:["stonebird"]]);
    await page.goto(url+"twocoffees");
    await click("[data-city-tape]");
    await tape("start");
    for(let i=0;i<2;i++){
      await tape("record");
      await page.waitForSelector("[data-ct=finish]");
      await page.waitForTimeout(1050);
      await tape("finish");
      await page.waitForSelector("[data-ct=clip]");
      await tape("next");
    }
    await page.waitForSelector(".ct-download");
    const action=finishCity?"finale":"station";
    if(!finishCity)assert.match(await page.innerText("[data-ct=station]"),/搭錯的那班電車/);
    page.once("dialog",dialog=>dialog.dismiss());
    await tape(action);
    assert.ok(await page.isVisible(".ct-download"));
    await snap(finishCity?"album":"detour");
    page.once("dialog",dialog=>dialog.accept());
    await tape(action);
    await page.waitForURL(url+(finishCity?"city-prague":"prague"));
    await page.waitForSelector(finishCity?".pr-end":".lesson-head");
    assert.equal((await state()).done.length,finishCity?4:2);
  }
}
