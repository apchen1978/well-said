// Fresh context, synthetic permission denial. Never request a device microphone.
import assert from "node:assert/strict";

export default async function dailyJourney(page,base,shot=async()=>{}){
  const home=base+"/codex/";
  const visit=async time=>{
    await page.clock.setFixedTime(new Date(time));
    await page.goto(home);
    await page.waitForSelector(".day-tabs");
  };
  const cue=page.locator("#cover-lesson .quick-voice");
  const checkButton=async()=>{
    assert.ok(await cue.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector(".day-tabs").getBoundingClientRect().top+1));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await visit("2027-01-02T20:00:00");
  await checkButton();
  await shot("first");
  assert.equal(await page.locator(".life-shelf").isVisible(),false);
  await page.click(".today-more");
  assert.ok(await page.isVisible(".life-shelf"));
  await page.click(".today-more");
  await page.click("[data-space=speak]");
  await page.click("[data-say-today]");
  await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException("Denied","NotAllowedError"))});
  await page.click("[data-ct=record]");
  await page.waitForSelector(".ct-main-button[data-ct=read]");
  await shot("permission");
  await page.click("[data-ct=remind]");
  await page.click("[data-ct=read]");
  await page.waitForSelector(".daily-gain");
  await shot("read");
  assert.match(await page.innerText(".daily-gain"),/已跟讀.*台北/s);
  assert.ok(!await page.evaluate(()=>localStorage.getItem("wellsaid.conversations.v1")));
  await visit("2027-01-03T09:00:00");
  await page.waitForSelector("[data-voice-due]");
  const plan=await page.innerText(".return-plan");
  assert.doesNotMatch(plan,/沒有到期|咖啡/);
  assert.match(plan,/蛋餅/);
  assert.equal(await cue.getAttribute("data-quick"),"taipei");
  await checkButton();
  await shot("return");
  await cue.click();
  await page.click("[data-ct=read]");
  await page.waitForSelector(".daily-gain");
  assert.equal(await page.locator("[data-voice-due]").count(),0);
  assert.ok(await page.evaluate(()=>{
    const voice=JSON.parse(localStorage.getItem("wellsaid.voice-day.v1"));
    return !voice.again.taipei && !voice.done.length;
  }));
}
