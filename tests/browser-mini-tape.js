// Browser QA, intentionally driven through visible controls and real MediaRecorder.
// Use a Chromium context with --use-fake-device-for-media-stream and microphone permission.
export default async function miniTape(page, baseURL, width, capture = async () => {}) {
  page.setDefaultTimeout(90000); // loaded-device tolerance; assertions remain unchanged.
  const check=(test,message)=>{if(!test) throw Error(message);};
  await page.setViewportSize({width,height:width===390?844:900});
  await page.addInitScript(() => {
    window.__tapeQA={streams:[],blobs:new Map(),played:[]};
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async options=>{
      if(window.__denyMic) throw new DOMException("Denied","NotAllowedError");
      const s=await get(options); window.__tapeQA.streams.push(s); return s;
    };
    const make=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{const u=make(blob);window.__tapeQA.blobs.set(u,blob);return u;};
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){window.__tapeQA.played.push(this.currentSrc||this.src);return play.call(this);};
  });
  const requests=[], errors=[];
  page.on("request",r=>requests.push([r.method(),r.url()]));
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(baseURL+"/codex/");
  await page.click('[data-action="toggle-calls"]');
  await page.getByRole("link",{name:/接機司機來電 · Mini Tape/}).click();
  await page.waitForURL("**/call.html?practice=ride");
  await page.getByRole("heading",{name:"接機司機"}).waitFor();
  check(await page.locator("body.call-page:not(.voice-studio)").count()===1,"incoming ring lost authentic phone scope");
  check(await page.locator(".call-ring .call-face").count()===1,"old circular caller face missing");
  check(await page.locator(".call-keys .call-key.is-off, .call-keys .call-key.is-on").count()===2,"old separated answer/decline controls missing");
  check(await page.locator('meta[name="theme-color"]').getAttribute("content")==="#102b40","old incoming-call theme missing");
  await capture("ringing");
  const prior=await page.evaluate(()=>localStorage.getItem("wellsaid.call.v1"));
  await page.getByRole("button",{name:"接聽"}).click();
  await page.getByText("對方在說話… · Listen",{exact:true}).waitFor();
  check(await page.locator("body.voice-studio").count()===1,"answer did not transition to voice studio");
  check(await page.locator('meta[name="theme-color"]').getAttribute("content")==="#f6f0e6","studio theme missing on answer");
  await capture("listening");
  const record=page.getByRole("button",{name:/錄下我的回答/});
  await record.waitFor({timeout:60000});
  await capture("your-turn");
  const first=page.locator('[data-tape-controls="1"]');
  await record.click();
  await page.getByRole("button",{name:/停止錄音/}).waitFor();
  await capture("recording");
  // A timer tick must not replace the control between pointerdown and pointerup.
  const box=await page.locator('[data-tape="finish"]').boundingBox();
  await page.mouse.move(box.x+18,box.y+18);
  await page.mouse.down();
  await page.waitForTimeout(1250);
  await page.mouse.up();
  await first.getByRole("button",{name:/回聽/}).waitFor();
  check(await page.evaluate(()=>window.__tapeQA.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))),"first take mic left open");
  await first.getByRole("button",{name:/回聽/}).click();
  await page.waitForFunction(()=>document.querySelector("#tape-status")?.textContent==="播放完畢。");
  await page.getByRole("button",{name:/Next/}).click();
  await record.waitFor({timeout:60000});
  const second=page.locator('[data-tape-controls="3"]');
  await record.click();
  await page.getByRole("button",{name:/停止錄音/}).waitFor();
  await page.waitForTimeout(1100);
  await page.getByRole("button",{name:/停止錄音/}).click();
  await second.getByRole("button",{name:/回聽/}).waitFor();
  const later=[];
  for(const i of [5,7,9]){
    await page.getByRole("button",{name:/Next/}).click();
    await record.click();
    await page.locator('[data-tape="finish"]').waitFor();
    await page.waitForTimeout(250+i*80);
    await page.locator('[data-tape="finish"]').click();
    await page.locator('[data-tape="listen"]').waitFor();
    later.push(await page.evaluate(()=>[...window.__tapeQA.blobs.keys()].at(-1)));
  }
  await page.getByRole("button",{name:/我說完了，結束通話/}).click();
  check(await page.locator("#tape-tracks button").count()===10,"missing timeline slots");
  check(await page.locator("#tape-tracks .tape-round").count()===5,"timeline no longer pairs caller/learner by round");
  for(const round of await page.locator("#tape-tracks .tape-round").all()){
    const beats=await round.locator("button").evaluateAll(bs=>bs.map(b=>[b.dataset.line!==undefined,b.dataset.tape]));
    check(beats[0][0]&&beats[1][1]==="listen","timeline beats not in caller/learner order");
  }
  check(await page.locator(".tape-example[open]").count()===0,"example transcripts should be collapsed by default");
  await page.locator(".tape-example summary").first().click();
  check(await page.locator(".tape-example[open]").count()===1,"example is not accessible");
  await page.locator(".tape-example summary").first().click();
  check(await page.locator("body.voice-studio").count()===1,"recap lost voice studio");
  check(await page.locator(".tape-summary .tape-reels").count()===1,"cassette recap styling missing");
  await capture("recap");
  check((await page.locator("#tape-info").innerText())==="已錄 5 / 5 句","must show five takes");
  await first.getByRole("button",{name:/回聽/}).click();
  await page.waitForFunction(()=>document.querySelector("#tape-status")?.textContent==="播放完畢。");
  const oldFirst=await page.evaluate(()=>window.__tapeQA.played.filter(u=>u.startsWith("blob:")).at(-1));
  await second.getByRole("button",{name:"重錄"}).click();
  await page.getByRole("button",{name:/停止錄音/}).waitFor();
  await page.waitForTimeout(1500);
  await page.getByRole("button",{name:/停止錄音/}).click();
  await second.getByRole("button",{name:/回聽/}).waitFor();
  await first.getByRole("button",{name:/回聽/}).click();
  await page.waitForFunction(()=>document.querySelector("#tape-status")?.textContent==="播放完畢。");
  const currentFirst=await page.evaluate(()=>window.__tapeQA.played.filter(u=>u.startsWith("blob:")).at(-1));
  check(oldFirst===currentFirst,"re-recording second erased or replaced the first");
  await second.getByRole("button",{name:/回聽/}).click();
  await page.waitForFunction(()=>document.querySelector("#tape-status")?.textContent==="播放完畢。");
  const currentSecond=await page.evaluate(()=>window.__tapeQA.played.filter(u=>u.startsWith("blob:")).at(-1));
  await page.getByRole("button",{name:/播放完整對話/}).click();
  const download=page.getByRole("link",{name:/下載 WAV/});
  await download.waitFor({timeout:60000});
  await capture("wav-ready");
  // Compare the real combined WAV with independently decoded actual partner + mic clips.
  const result=await page.evaluate(async ({currentFirst,currentSecond,later})=>{
    const href=document.querySelector("a[download]").href;
    const combined=await (await fetch(href)).arrayBuffer(), v=new DataView(combined);
    const rate=v.getUint32(24,true), c=new AudioContext({sampleRate:rate});
    const blobs=window.__tapeQA.blobs;
    const sources=[];
    for(const [n,url] of [currentFirst,currentSecond,...later].entries()){
      sources.push(await fetch("audio/conversations-v1/ride-"+2*n+".mp3").then(r=>r.blob()),blobs.get(url));
    }
    const clips=[];
    for(const b of sources) clips.push(await c.decodeAudioData(await b.arrayBuffer()));
    const gap=Math.round(rate*.22);
    let offset=44, errors=0, maxDiff=0;
    const rms=[];
    for(let k=0;k<clips.length;k++){
      const b=clips[k]; let sum=0;
      for(let i=0;i<b.length;i++){
        let x=0;
        for(let ch=0;ch<b.numberOfChannels;ch++) x+=b.getChannelData(ch)[i]/b.numberOfChannels;
        sum+=x*x;
        const expected=Math.round(Math.min(1,Math.max(-1,x))*(x<0?32768:32767)), got=v.getInt16(offset,true);
        const diff=Math.abs(expected-got); maxDiff=Math.max(maxDiff,diff); if(diff>2)errors++;
        offset+=2;
      }
      rms.push(Math.sqrt(sum/b.length));
      if(k+1<clips.length)for(let i=0;i<gap;i++,offset+=2) if(v.getInt16(offset,true)!==0)errors++;
    }
    await c.close();
    return {header:String.fromCharCode(...new Uint8Array(combined.slice(0,4))),rate,format:v.getUint16(20,true),channels:v.getUint16(22,true),size:combined.byteLength,offset,errors,maxDiff,rms,lengths:clips.map(b=>b.length),allPlayed:window.__tapeQA.played.includes(href)};
  },{currentFirst,currentSecond,later});
  check(result.header==="RIFF"&&result.format===1&&result.channels===1&&result.offset===result.size&&result.errors===0&&result.allPlayed,"invalid/out-of-order WAV: "+JSON.stringify(result));
  check(result.rms.every(x=>x>.0001),"missing audio: "+JSON.stringify(result));
  const [downloaded]=await Promise.all([page.waitForEvent("download",{timeout:60000}),download.click()]);
  check(downloaded.suggestedFilename()==="well-said-ride-mini-tape.wav","wrong WAV download filename");
  // Verify denied permission does not remove previous recording and visibility releases an in-progress mic.
  if(await page.getByRole("button",{name:"■ 停止回播"}).count()) await page.getByRole("button",{name:"■ 停止回播"}).click();
  await page.evaluate(()=>window.__denyMic=true);
  await second.getByRole("button",{name:"重錄"}).click();
  await page.waitForFunction(()=>document.querySelector("#tape-status")?.textContent.includes("沒有麥克風權限"));
  check((await page.locator("#tape-info").innerText())==="已錄 5 / 5 句","denial lost previous take");
  await page.evaluate(()=>window.__denyMic=false);
  await second.getByRole("button",{name:"重錄"}).click();
  await page.getByRole("button",{name:/停止錄音/}).waitFor();
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));});
  check(await page.evaluate(()=>window.__tapeQA.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))),"background mic left open");
  check((await page.locator("#tape-info").innerText())==="已錄 5 / 5 句","cancel lost valid takes");
  check(await page.evaluate(key=>localStorage.getItem("wellsaid.call.v1")===key,prior),"fixed practice marked daily call");
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
  check(requests.every(([method,url])=>["GET","HEAD"].includes(method) && (url.startsWith(baseURL)||url.startsWith("blob:")||url.startsWith("data:"))),"unexpected request: "+JSON.stringify(requests.filter(([method,url])=>!["GET","HEAD"].includes(method)||(!url.startsWith(baseURL)&&!url.startsWith("blob:")&&!url.startsWith("data:")))));
  check(errors.length===0,"page error: "+errors.join("; "));
  await page.evaluate(()=>{
    delete document.hidden;
    window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}));
  });
  await page.locator('[data-do="answer"]').click();
  await page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}));
  });
  await page.locator('[data-do="answer"]').waitFor();
  check(await page.locator("body.call-page:not(.voice-studio)").count()===1,"restored ring scope missing after page return");
  return result;
}
