// Isolated context with a synthetic microphone. No learner data or real device input.
import assert from "node:assert/strict";

export default async function prague(page,base){
  const url=base+"/codex/conversation.html#", key="wellsaid.conversations.v1";
  const requests=[];
  page.on("request",r=>{if(r.method()!=="GET")requests.push(r.method())});
  await page.goto(url+"stonebird");
  const slider=page.locator(".pr-slide input");
  await slider.press("Home");
  assert.equal(await slider.inputValue(),"0");
  await slider.press("End");
  assert.equal(await slider.inputValue(),"100");
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({
    done:["prague","twocoffees","stonebird"],last:"stonebird"
  })),key);
  await page.goto(url+"city-prague");
  await page.waitForSelector(".town-places");
  assert.equal(await page.locator(".pr-end").count(),0);
  await page.click('.town-places a[href="#lastframe"]');
  await page.click("[data-do=next]");
  await page.click('[data-reply="lastframe-portrait"]');
  await page.click("[data-do=next]");
  await page.click("#check summary");
  await page.click("[data-do=finish]");
  await page.waitForSelector('[data-film=portrait]');
  for(const id of ["portrait","river","together"]){
    await page.click("[data-ending="+id+"]");
    await page.locator(".pr-end img").evaluate(img=>img.decode());
    await page.click("[data-film="+id+"]");
    await page.waitForFunction(()=>document.querySelector(".pr-end progress").value>2);
    await page.click("[data-dawn]");
    const [file]=await Promise.all([page.waitForEvent("download"),page.click("[data-card]")]);
    assert.equal(file.suggestedFilename(),"Well-Said-Prague-27-"+id+".png");
    assert.equal(await file.failure(),null);
  }
  await page.click("[data-letter=record]");
  await page.waitForSelector("[data-letter=finish]");
  await page.waitForTimeout(1800);
  await page.click("[data-letter=finish]");
  const [wav]=await Promise.all([page.waitForEvent("download"),page.click('.pr-review a[download$=".wav"]')]);
  const bytes=await import("node:fs").then(async fs=>fs.readFileSync(await wav.path()));
  assert.equal(bytes.toString("ascii",0,4),"RIFF");
  assert.equal(bytes.readUInt32LE(40),bytes.length-44);
  assert.ok(bytes.length>20000);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click("[data-letter=record]");
  await page.waitForSelector("[data-letter=finish]");
  await page.goto(url+"city-prague");
  await page.waitForSelector(".town-places");
  assert.equal(await page.locator(".pr-review audio").count(),0);
  assert.deepEqual(requests,[]);
}
