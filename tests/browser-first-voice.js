// Run with a fresh context, a fake mic and a speech-like test waveform.
// Durations are automated regression measurements, never a human usability result.
export default async function firstVoice(page,baseURL,width) {
  const check=(ok,label)=>{if(!ok)throw Error(label);};
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{
    if(!["GET","HEAD"].includes(r.method()) || r.postData())errors.push(r.method());
  });
  await page.setViewportSize({width,height:width===1440?940:844});
  await page.addInitScript(()=>{
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const play=HTMLMediaElement.prototype.play;
    const qa=window.firstVoice={starts:[],streams:[]};
    navigator.mediaDevices.getUserMedia=async options=>{
      const stream=await get(options);
      qa.streams.push(stream);
      return stream;
    };
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener("playing",()=>qa.starts.push([this.src,performance.now()]),{once:true});
      return play.call(this);
    };
  });
  const key="wellsaid.voice-day.v1";
  const data=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const click=k=>page.click('[data-ct="'+k+'"]');
  const record=async()=>{
    await click(await page.locator(".ct-complete").count()?"edit":"record");
    await page.waitForSelector("[data-ct=finish]");
    await page.waitForTimeout(1400);
    await click("finish");
    await page.waitForSelector(".ct-complete [data-ct=clip]");
    check(await page.evaluate(()=>firstVoice.streams.every(s=>!s.active)),"microphone left open");
  };
  await page.goto(baseURL+"/codex/",{waitUntil:"domcontentloaded"});
  await page.click(".quick-voice");
  await page.waitForSelector("[data-ct=record]");
  check(await page.evaluate(()=>!firstVoice.streams.length),"implicit recording");
  const reply=page.locator('.ct-prompt [lang=en]');
  check(await reply.innerText()==="It’s called dan bing.","short opening");
  await click("length");
  check((await reply.innerText()).includes("pancake"),"optional second sentence");
  await click("length");
  await record();
  const [prompt,firstSound,firstTake]=await page.evaluate(()=>[...firstVoice.starts[0],performance.now()]);
  check(firstSound<30000&&firstTake<180000,"slow first action");
  await click("compare");
  await page.waitForFunction(()=>firstVoice.starts.some(([url])=>url.startsWith("blob:")));
  const sequence=await page.evaluate(()=>firstVoice.starts.map(([url])=>url));
  check(sequence.at(-2).includes("/taipei-first-reply.mp3"),"matching model before learner playback");
  check(await page.locator(".ct-checks input").count()===3,"three self checks");
  // The self checks sit in a folded section; a learner opens it first.
  check(!await page.locator(".ct-checks input").first().isVisible(),"self checks start folded");
  await page.locator(".ct-reflect>summary").click();
  await page.locator(".ct-checks input").first().check();
  await click("clip");
  await page.waitForFunction(()=>firstVoice.starts.some(([url])=>url.startsWith("blob:")));
  await record();
  check((await data()).done.length===1,"redo inflated count");
  await click("remind");
  await page.waitForSelector(".ct-practice >> text=已排明天");
  check(await page.locator(".ct-player .ct-track").count()===2,"both recorded tracks stay");
  await page.waitForSelector(".ct-download");
  check(await page.evaluate(()=>document.querySelector(".ct").scrollWidth<=document.querySelector(".ct").clientWidth+1),"overflow");
  await click("done");
  await page.waitForSelector(".voice-journal summary span");
  check(await page.evaluate(()=>!localStorage.getItem("wellsaid.conversations.v1")),"unexpected passport credit");
  // Advance the calendar to the next day in this isolated profile.
  const day=(await data()).again.taipei;
  check(!!day,"missing reminder");
  await page.clock.setFixedTime(new Date(day+"T12:00:00").getTime());
  await page.reload();
  await page.getByRole("button",{name:/複習上次那句/}).click();
  await page.waitForSelector("[data-ct=record]");
  check(await page.evaluate(()=>firstVoice.starts[0][0])===prompt,"wrong reminder audio");
  await record();
  const next=await data();
  check(next.day===day&&!next.again.taipei&&next.done.length===1,"day rollover");
  check(!errors.length,errors.join(", "));
  return {firstSound,firstTake};
}
