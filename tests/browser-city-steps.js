import assert from "node:assert/strict";
import {cities,cityHash,cityLessons} from "../codex/js/conversations.js";

export default async function citySteps(page,base,snap=async()=>{}){
  const key="wellsaid.conversations.v1",home=base+"/codex/",talk=home+"conversation.html";
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const click=s=>page.locator(s).first().click();
  const press=async s=>{await page.locator(s).first().focus();await page.keyboard.press("Enter")};
  const hitImage=async sel=>{
    const img=page.locator(sel).first();
    await img.evaluate(async i=>{await i.decode();i.scrollIntoView({block:"center"})});
    const box=await img.boundingBox();
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  };
  await page.goto(home+"#explore");
  await page.waitForSelector(".day-atlas");
  await hitImage(".day-cover img");
  await page.waitForURL(talk+"#city-prague");
  await click(".city-opening img");
  await page.waitForURL(talk+"#prague");
  await click(".directory");
  await click(".city-stops a:nth-child(3)");
  await page.waitForSelector('[data-place=stonebird]');
  await click('.city-scene img');
  await page.waitForSelector('.journey-view[open]');
  await click('.journey-view [data-zoom]');
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog[open]").count(),0);
  await press('[data-step="2"]');
  await page.waitForSelector('#check');
  assert.equal((await state()).step,2);
  assert.deepEqual((await state()).done,[]);
  assert.ok(await page.isDisabled('[data-do=finish]'));
  await page.reload();await page.waitForSelector('#check');
  await click('[data-step="0"] span');
  await click('[data-step="1"]');
  await page.waitForSelector('#talk');
  await page.goto(home+"#explore");
  await hitImage(".day-cover img");
  await page.waitForSelector("#talk");
  await click('[data-step="2"]');await click('#check summary');await click('[data-do=finish]');
  await page.waitForSelector('.next-print');
  await hitImage(".next-print img");
  await page.waitForURL(talk+"#prague");
  assert.deepEqual((await state()).done,["stonebird"]);
  await page.goto(talk+"#city-kyoto");
  await click(".story-stop");await page.waitForURL(talk+"#kyoto");
  await page.goto(talk+"#city-rio");
  await click(".city-stops a:nth-child(4)");
  await click('[data-step="2"]');
  await page.waitForSelector(".reply-picker");
  assert.equal((await state()).step,1);
  await click('[data-reply="sugarloaf-coach"]');
  await click('[data-step="2"]');
  await page.waitForSelector('.branch-note');
  await click('[data-step="1"]');
  await page.waitForSelector('[data-script="sugarloaf-coach"]');
  await click('[data-reply=""]');
  await click('[data-step="2"]');
  await page.waitForSelector('.reply-picker');
  assert.deepEqual((await state()).done,["stonebird"]);
  await page.goto(talk+"#cloudridge");
  await click(".andes-frame");
  assert.equal(await page.inputValue(".andes-view input"),"100");
  await press(".andes-frame");
  assert.equal(await page.inputValue(".andes-view input"),"0");
  for(const city of cities){
    await page.goto(talk+cityHash(city));await page.waitForSelector(".city-stops");
    const expected=cityLessons(city).map(l=>"#"+l.id);
    for(const selector of [".city-stops a",".town-places a"]){
      assert.deepEqual(await page.locator(selector).evaluateAll(list=>list.map(a=>a.hash)),expected);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),city.lesson);
  }
}
