// Use a new browser context with a synthetic microphone, never a learner profile.
import assert from "node:assert/strict";
export default async function reunion(page,base,n,shot=async()=>{}){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{
    if(!["GET","HEAD"].includes(r.method()) || r.postData() || ![base+"/","blob:","data:"].some(prefix=>r.url().startsWith(prefix)))errors.push(r.method()+" "+r.url());
  });
  const home=base+"/codex/";
  const click=s=>page.locator(s).first().click();
  const act=k=>click('[data-action="'+k+'"]');
  const stored=()=>page.evaluate(()=>localStorage.getItem("wellsaid.conversations.v1"));
  await page.goto(home+"#me");
  await page.waitForSelector(".mail-go");
  assert.equal(await stored(),null);
  await page.evaluate(async days=>{
    const {saveClip}=await import("./js/diary-store.js");
    const blob=await fetch("audio/conversations-v1/prague-2.mp3").then(r=>r.blob());
    const time=new Date();
    time.setDate(time.getDate()-days);
    await saveClip({kind:"city",slot:"prague:2",title:"布拉格 · 搭錯的那班電車",model:"So I should cross the street?",prompt:"Right stop. Wrong direction.",art:"life-prague-480",version:""},{blob,recordedAt:+time});
  },n);
  await page.goto(home);
  await page.waitForSelector(".return-letter a");
  assert.equal(await page.locator(".return-letter a").count(),1);
  await click(".return-letter a");
  await page.waitForSelector(".vd-memory");
  assert.equal(await page.innerText(".vd-day b"),String(n));
  assert.equal(await page.locator(".vd-days [aria-current]").count(),1);
  assert.equal(await page.locator(".vd-track[aria-pressed=true]").count(),0);
  await shot("recall");
  const old=await page.getAttribute(".vd-track","data-id");
  await act("recall");
  await page.waitForSelector('.vd-track[aria-pressed=true]');
  await page.waitForSelector('.vd-ready');
  await act("record");
  await act("mic");
  await page.waitForSelector('[data-action=finish]');
  await page.waitForTimeout(1500);
  await act("finish");
  await act("keep");
  await page.waitForSelector('[data-action=pair]');
  assert.equal(await page.getAttribute(".vd-track","data-id"),old);
  await shot("pair");
  await act("pair");
  await page.waitForFunction(()=>document.querySelector(".vd-feedback").textContent.includes("播放 B"));
  await act("stop");
  await click(".vd-homeward a:last-child");
  await page.waitForSelector(".mail canvas");
  assert.equal(await page.inputValue("[data-cover]"),"prague");
  assert.equal(await stored(),null,"a recording cannot become lesson credit");
  assert.equal(await page.locator(".mail-copy li").count(),0);
  await shot("post");
  for(const side of ["front","letter"]){
    const [file]=await Promise.all([page.waitForEvent("download"),click("[data-print]")]);
    const data=(await import("node:fs")).readFileSync(await file.path());
    assert.equal(data.readUInt32BE(16),1440);
    assert.equal(data.readUInt32BE(20),1800);
    assert.equal(file.suggestedFilename().includes("letter"),side==="letter");
    if(side==="front")await click("[data-flip]");
    else {
      const visible=await page.locator(".mail canvas").evaluate(canvas=>{
        const pixels=canvas.getContext("2d").getImageData(130,90,800,175).data;
        let ink=0;
        for(let i=0;i<pixels.length;i+=4)if(pixels[i]<100)ink++;
        return ink;
      });
      assert.ok(visible>500,"back of postcard must have a visible greeting");
    }
  }
  await click(".mail-audio");
  await page.waitForSelector('[data-filter=month][aria-pressed=true]');
  assert.equal(await page.locator(".vd-memory").count(),0);
  await page.goto(home);
  await page.waitForSelector(".day-tabs");
  assert.equal(await page.locator(".return-letter a").count(),0);
  assert.deepEqual(errors,[]);
}
