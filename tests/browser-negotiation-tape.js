// Use one fresh Chromium page per case with a synthetic WAV as its microphone.
export default async function negotiationTape(page,baseURL,id,width,mode,shot=async()=>{}) {
  const assert=(test,msg)=>{if(!test)throw Error(id+" "+msg)};
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{
    if(!["GET","HEAD"].includes(r.method())||r.postData()||![baseURL,"blob:","data:"].some(s=>r.url().startsWith(s)))errors.push(r.method()+" "+r.url());
  });
  await page.setViewportSize({width,height:width===1440?940:844});
  await page.addInitScript(()=>{
    const qa=window.tapeCheck={streams:[],takes:[],urls:new Map(),played:[],deny:false};
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async options=>{
      if(qa.deny)throw new DOMException("Denied","NotAllowedError");
      const s=await get(options);
      qa.streams.push(s);
      return s;
    };
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{
      const url=create(blob);
      if(!blob.type.includes("wav"))qa.takes.push(blob);
      qa.urls.set(url,blob);
      return url;
    };
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      qa.played.push(this.src);
      return play.call(this);
    };
  });
  await page.goto(baseURL+"/codex/negotiation.html");
  const scene=await page.evaluate(async id=>(await import("./js/buyer-call.js")).BUYER_CALLS[id].scene,id);
  await page.click("#practice-menu > summary");
  await page.locator("#scenes button").nth(scene-1).click();
  await page.fill("#reply","Can we check the details?");
  await page.click("#nt-open");
  const button=k=>page.locator('[data-nt="'+k+'"]');
  const click=k=>button(k).click();
  const layout=async()=>assert(await page.evaluate(()=>[".nt",".nt-body",".nt-main"].every(s=>{
    const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1;
  })),"horizontal overflow");
  const released=async()=>assert(await page.evaluate(()=>tapeCheck.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))),"microphone still active");
  const choice=async(ms,kind,recordShot=false)=>{
    await click("record");
    await button("finish").waitFor();
    assert(await page.locator("[data-count]").innerText()===(mode===2?"15":"30"),"wrong timer");
    await page.waitForTimeout(ms);
    if(recordShot)await shot("mic");
    await click("finish");
    await button("pick-"+kind).waitFor();
    await released();
    await layout();
    await click("pick-"+kind);
  };
  await click("mode-"+mode);
  await layout();
  await shot("setup");
  await click("start");
  await layout();
  assert(await page.evaluate(()=>tapeCheck.streams.length===0),"automatic mic");
  assert(await page.locator(".nt-question .nt-en").count()===(mode===0?1:0),"wrong subtitles");
  await choice(720,"give",true);
  await choice(850,"stall");
  await choice(930,"hold");
  await click("review");
  await layout();
  await shot("review");
  const storage=()=>page.evaluate(()=>JSON.stringify([localStorage.getItem("wellsaid.buyer-calls.v1"),localStorage.getItem("wellsaid.course.daily.v1")]));
  const before=await storage();
  await click("sample");
  await click("retry");
  await choice(1650,"hold");
  await click("stop");
  await layout();
  await click("rate-0-B");
  await click("rate-1-A");
  await click("duo");
  await page.waitForSelector('[data-version="A"].is-current');
  await shot("compare");
  await page.waitForSelector('[data-version="B"].is-current');
  await click("stop");
  await click("whole");
  await page.waitForSelector('.nt-files a');
  await click("stop");
  await layout();

  const download=async(selector)=>{
    const [file]=await Promise.all([page.waitForEvent("download"),page.click(selector)]);
    const bytes=await (await import("node:fs/promises")).readFile(await file.path());
    assert(bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WAVE","bad WAV");
    assert(bytes.readUInt32LE(40)===bytes.length-44,"multiple containers or truncated");
    const digest=await page.evaluate(async sel=>{
      const data=await tapeCheck.urls.get(document.querySelector(sel).href).arrayBuffer();
      return [...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(b=>b.toString(16).padStart(2,"0")).join("");
    },selector);
    assert((await import("node:crypto")).createHash("sha256").update(bytes).digest("hex")===digest,"download differs from replay");
    return digest;
  };
  const original=await download(".nt-files a");
  const pair=await download(".nt-actions a");
  const audio=await page.evaluate(async id=>{
    const q=window.tapeCheck;
    const file=async key=>await (await fetch("audio/buyer-calls-v1/"+id+"-"+key+".mp3")).blob();
    const check=async(sel,sources)=>{
      const data=await q.urls.get(document.querySelector(sel).href).arrayBuffer();
      const view=new DataView(data),rate=view.getUint32(24,true);
      const ctx=new AudioContext({sampleRate:rate});
      let offset=44,errors=0;
      for(const [i,blob] of sources.entries()){
        const clip=await ctx.decodeAudioData(await blob.arrayBuffer());
        const samples=clip.getChannelData(0);
        if(!samples.some(s=>Math.abs(s)>.01))throw Error("silent");
        for(const sample of samples){
          const v=Math.max(-1,Math.min(1,sample));
          if(Math.abs(Math.round(v*(v<0?32768:32767))-view.getInt16(offset,true))>2)errors++;
          offset+=2;
        }
        if(i+1<sources.length)for(let j=0;j<Math.round(.22*rate);j++,offset+=2)if(view.getInt16(offset,true)!==0)errors++;
      }
      await ctx.close();
      return {errors,sizeOK:offset===data.byteLength,clips:sources.length};
    };
    const [a,b,c,retry]=q.takes;
    return [await check(".nt-files a",[await file("open"),a,await file("0-give"),b,await file("1-stall"),c,await file("2-hold")]),await check(".nt-actions a",[a,retry])];
  },id);
  assert(audio.every(c=>c.errors===0&&c.sizeOK),JSON.stringify(audio));
  await click("retry");
  await page.evaluate(()=>tapeCheck.deny=true);
  await click("record");
  await page.waitForFunction(()=>document.querySelector(".nt-player").textContent.includes("權限"));
  await page.evaluate(()=>tapeCheck.deny=false);
  await click("record");
  await button("finish").waitFor();
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden});
  await released();
  await click("back");await click("compare");
  assert(await download(".nt-actions a")===pair,"interrupted B lost");
  await click("round-1");await click("retry");await choice(950,"give");
  await click("round-0");await click("compare");await click("save-pair");
  assert(await download(".nt-actions a")===pair,"different round changed first comparison");
  assert(await download(".nt-files a")===original,"original call changed");
  assert(await storage()===before,"retry changed result or daily minutes");
  await click("close");await click("stay");await click("close");await click("exit");
  assert(await page.inputValue("#reply")==="Can we check the details?","lost draft");
  assert(!errors.length,errors.join(", "));
  return audio;
}
