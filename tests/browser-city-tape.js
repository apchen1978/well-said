// Run in an isolated Chromium context with a synthetic microphone (no real user audio).
export default async function cityTape(page, baseURL, id, width, snapshot=async()=>{}) {
  const check=(ok,msg)=>{ if(!ok)throw Error(id+": "+msg); };
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{
    if (!["GET","HEAD"].includes(r.method()) || r.postData() || ![baseURL,"blob:","data:"].some(prefix=>r.url().startsWith(prefix))) errors.push(r.method()+" "+r.url());
  });
  await page.addInitScript(()=>{
    const qa=window.cityQA={streams:[],takes:[],urls:new Map(),denied:false};
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async options=>{
      if(qa.denied)throw new DOMException("Denied","NotAllowedError");
      const s=await get(options);
      qa.streams.push(s);
      return s;
    };
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{
      const url=create(blob);
      qa.urls.set(url,blob);
      if(!blob.type.includes("wav"))qa.takes.push(blob);
      return url;
    };
    // Accelerate partner speech in QA only. Leave the exported audio untouched.
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(!this.src.startsWith("blob:"))this.playbackRate=4;
      return play.call(this);
    };
  });
  await page.setViewportSize({width,height:width===1440?940:844});
  await page.goto(baseURL+"/codex/conversation.html#"+id);
  const btn=key=>page.locator('[data-ct="'+key+'"]').first();
  const click=key=>btn(key).click();
  const released=()=>page.evaluate(()=>cityQA.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended")));
  const progress=()=>page.evaluate(()=>localStorage.getItem("wellsaid.conversations.v1"));
  const layout=()=>page.evaluate(()=>document.querySelector(".ct").scrollWidth<=document.querySelector(".ct").clientWidth+1);
  await page.click('[data-do="next"]');
  const previous=await progress();
  await page.click("[data-city-tape]");
  await page.click('[data-ct="extra"][data-index="0"]');
  const expected=await page.evaluate(async id=>{
    const {lessons}=await import("./js/conversations.js");
    const {cityScript}=await import("./js/city-tape.js");
    const lesson=lessons.find(l=>l.id===id);
    return cityScript(lesson,lesson.branches?.[0],0);
  },id);
  const own=expected.flatMap((line,i)=>line.role==="M"?[i]:[]);
  await snapshot("setup");
  await click("start");
  const record=async ms=>{
    await click("record");
    await btn("finish").waitFor();
    await page.waitForTimeout(ms);
    await click("finish");
    await btn("clip").waitFor();
    check(await released(),"mic still active");
  };
  for(let i=0;i<own.length;i++){
    await btn("record").waitFor({timeout:35000});
    check(await layout(),"record overflow");
    if(i===0){
      check(await page.evaluate(()=>!cityQA.streams.length),"mic opened automatically");
      await snapshot("turn");
    }
    await record(670+i*160);
    const core=own.filter(n=>expected[n].part===undefined);
    if (i+1<core.length)check(await progress()===previous,"partial recording must not count");
    if (i+1===core.length)check(JSON.parse(await progress()).done.includes(id),"credit before optional encore");
    await click("next");
  }
  const download=page.locator(".ct-download");
  await download.waitFor({timeout:35000});
  check(await layout(),"album overflow");
  await snapshot("album");
  const priorURL=await download.getAttribute("href");
  await click("edit");
  await page.evaluate(()=>cityQA.denied=true);
  await click("record");
  await page.waitForFunction(()=>document.querySelector(".ct-status").textContent.includes("沒有麥克風權限"));
  await page.evaluate(()=>cityQA.denied=false);
  await click("next");
  check(await download.getAttribute("href")===priorURL,"denial replaced the tape");
  await click("edit");
  await record(1250);
  await click("next");
  await download.waitFor();
  check(await download.getAttribute("href")!==priorURL,"stale audio after recording");
  await click("all");
  await page.waitForSelector(".ct-playing");
  await page.waitForFunction(()=>document.querySelector(".ct-ruler progress").value>0);
  const duration=await page.locator(".ct-ruler progress").evaluate(el=>el.max);
  await click("stop");
  const [file]=await Promise.all([page.waitForEvent("download"),download.click()]);
  const info=await page.evaluate(async expected=>{
    const wav=cityQA.urls.get(document.querySelector(".ct-download").href);
    const bytes=await wav.arrayBuffer();
    const view=new DataView(bytes),rate=view.getUint32(24,true);
    const c=new AudioContext({sampleRate:rate});
    const takes=cityQA.takes.slice(0,-1);
    takes[0]=cityQA.takes.at(-1);
    let offset=44,diffs=0;
    const lengths=[];
    for(const line of expected){
      const own=line.role==="M";
      const blob=own?takes.shift():await fetch(line.url).then(r=>r.blob());
      const decoded=await c.decodeAudioData(await blob.arrayBuffer());
      const data=decoded.getChannelData(0);
      const from=!own&&line.part===1?Math.round((line.cut+200)*rate/1000):0;
      const to=!own&&line.part===0?Math.round((line.cut-200)*rate/1000):data.length;
      let sum=0;
      for(let i=from;i<to;i++){
        const v=Math.min(1,Math.max(-1,data[i]));
        if(Math.abs(Math.round(v*(v<0?32768:32767))-view.getInt16(offset,true))>3)diffs++;
        offset+=2;
        sum+=v*v;
      }
      if(sum/(to-from)<1e-8)throw Error("silent clip");
      lengths.push(to-from);
      if(lengths.length<expected.length)for(let j=0;j<Math.round(.22*rate);j++,offset+=2)if(view.getInt16(offset,true))diffs++;
    }
    await c.close();
    return {diffs,offset,size:bytes.byteLength,rate,lengths};
  },expected);
  check(Math.abs((info.size-44)/(2*info.rate)-duration)<.0001,"playback timeline disagrees with WAV");
  check(!info.diffs&&info.offset===info.size,"WAV sequence mismatch "+JSON.stringify(info));
  check((await file.failure())===null,"download failed");
  await click("exit");
  await click("stay");
  await click("edit");
  await click("record");
  await btn("finish").waitFor();
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden;});
  check(await released(),"mic on in background");
  await click("exit");
  await click("leave");
  const done=JSON.parse(await progress()).done;
  const expectedDone=new Set([...(JSON.parse(previous)?.done||[]),id]);
  check(done.length===expectedDone.size && done.every(key=>expectedDone.has(key)),"complete tape credits one lesson");
  check(!errors.length,errors.join(", "));
  return info;
}
