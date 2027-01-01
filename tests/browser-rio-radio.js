import assert from "node:assert/strict";

// Run only in an isolated context. A real MediaRecorder encodes a synthetic 733 Hz mic track.
export default async function radio(page,base,snap=async()=>{}){
  const uploads=[];
  page.on("request",r=>{if(!["GET","HEAD"].includes(r.method()))uploads.push(r.method())});
  await page.addInitScript(()=>{
    const streams=window.testStreams=[];
    window.micMode="deny";
    navigator.mediaDevices.getUserMedia=async()=>{
      if(window.micMode==="deny")throw new DOMException("denied","NotAllowedError");
      const ctx=new AudioContext(),source=ctx.createOscillator(),gain=ctx.createGain(),sink=ctx.createMediaStreamDestination();
      source.frequency.value=733;gain.gain.value=window.micMode==="quiet"?0:.26;
      source.connect(gain).connect(sink);source.start();await ctx.resume();
      streams.push(sink.stream);return sink.stream;
    };
  });
  await page.goto(base+"/codex/conversation.html#city-rio");
  await page.click("[data-radio]");
  const click=name=>page.click('[data-r="'+name+'"]');
  const mode=name=>page.evaluate(x=>window.micMode=x,name);
  const released=async()=>assert.ok(await page.evaluate(()=>testStreams.every(s=>!s.active)));
  assert.equal(await page.evaluate(()=>testStreams.length),0);
  await click("record");await page.getByText(/沒有麥克風權限/).waitFor();
  await mode("quiet");await click("record");await page.waitForSelector("[data-counter]");
  await page.waitForTimeout(800);await click("finish");await page.waitForSelector("[data-r=record]");
  assert.equal(await page.locator("[data-r=mixed]").count(),0);await released();
  await mode("tone");await click("record");await page.waitForSelector("[data-counter]");
  assert.ok(await page.locator("[data-r=finish]").evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight));
  await snap("recording");await page.waitForTimeout(1550);await click("finish");
  await page.waitForSelector("[data-r=mixed]");await released();
  await snap("mix");const a=page.locator(".rio-radio a[download]");
  const url=await a.getAttribute("href");
  const wave=await page.evaluate(async src=>{
    const bytes=await (await fetch(src)).arrayBuffer();
    const header=new DataView(bytes),rate=header.getUint32(24,true);
    const data=new Int16Array(bytes,44);
    function measure(offset){
      let x=0,y=0,energy=0;
      for(let i=0;i<rate;i++){
        const sample=data[offset*rate+i]/32768;
        x+=sample*Math.cos(2*Math.PI*733*i/rate);y+=sample*Math.sin(2*Math.PI*733*i/rate);
        energy+=sample*sample;
      }
      return [Math.hypot(x,y)*2/rate,Math.sqrt(energy/rate)];
    }
    return [new TextDecoder().decode(bytes.slice(0,4)),data.length/rate,header.getUint32(40,true)===bytes.byteLength-44,measure(0),measure(10)];
  },url);
  assert.equal(wave[0],"RIFF");assert.ok(wave[1]>=11.9&&wave[1]<12.2);assert.ok(wave[2]);
  assert.ok(wave[3][0]>.12&&wave[4][0]<.04&&wave[4][1]>.002,JSON.stringify(wave));
  const [download]=await Promise.all([page.waitForEvent("download"),a.click()]);
  assert.equal(await download.failure(),null);
  await click("mixed");await page.waitForSelector(".radio-cue:visible");await click("mixed");
  await click("dry");await click("dry");
  assert.equal(await page.evaluate(async()=>(await (await import("./js/diary-store.js")).library()).length),0);
  await click("record");await page.waitForSelector("[data-counter]");await click("cancel");
  await released();assert.equal(await a.getAttribute("href"),url);
  await click("record");await page.waitForSelector("[data-counter]");await page.waitForTimeout(900);
  await click("finish");await page.waitForSelector("[data-r=mixed]");await released();
  assert.notEqual(await a.getAttribute("href"),url);
  await click("save");await page.click("[data-save-keep]");await page.waitForSelector(".vd-open:visible");await page.click("[data-close-keep]");
  assert.equal(await page.evaluate(async()=>(await (await import("./js/diary-store.js")).library())[0].slot),"rio:radio");
  await click("record");await page.waitForSelector("[data-counter]");await page.evaluate(()=>location.hash="all");
  await page.waitForSelector(".rio-radio",{state:"detached"});await released();assert.deepEqual(uploads,[]);
  return wave;
}
