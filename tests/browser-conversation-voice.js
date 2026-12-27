// Actual browser acceptance for optional per-turn conversation rehearsal.
// Requires Chromium fake microphone with local synthesized test signal, not a physical mic.
export default async function conversationVoice(page, baseURL, width, capture=async()=>{}) {
  page.setDefaultTimeout(60000);
  const check=(ok,label)=>{if(!ok)throw Error(label);};
  await page.setViewportSize({width,height:width===390?844:900});
  await page.addInitScript(()=>{
    window.__voiceQA={streams:[],blobs:new Map(),revoked:[],plays:[],audio:[],deny:false};
    const original=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async options=>{
      if(window.__voiceQA.deny)throw new DOMException("Denied","NotAllowedError");
      const s=await original(options); window.__voiceQA.streams.push(s); return s;
    };
    const make=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
    URL.createObjectURL=b=>{const u=make(b);window.__voiceQA.blobs.set(u,b);return u;};
    URL.revokeObjectURL=u=>{window.__voiceQA.revoked.push(u);revoke(u);};
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){window.__voiceQA.plays.push(this.src);window.__voiceQA.audio.push(this);return play.call(this);};
  });
  const requests=[],errors=[];
  page.on("request",r=>requests.push([r.method(),r.url()]));
  page.on("pageerror",e=>errors.push(e.message));
  const rec=()=>page.locator('#take [data-take="record"]');
  const mine=()=>page.locator('#take [data-take="mine"]');
  const compare=()=>page.locator('#take [data-take="compare"]');
  const status=()=>page.locator("#take .take-status");
  const ready=()=>page.locator('#take [data-take="stop"]');
  const record=async(ms=850)=>{
    await rec().click();await ready().waitFor();
    await page.waitForTimeout(ms);await ready().click();await mine().waitFor();
    return page.evaluate(()=>[...window.__voiceQA.blobs.keys()].at(-1));
  };
  const rms=async url=>page.evaluate(async u=>{
    const b=window.__voiceQA.blobs.get(u),ctx=new AudioContext();
    const d=await ctx.decodeAudioData(await b.arrayBuffer());const a=d.getChannelData(0);
    const energy=Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
    await ctx.close();return {rms:energy,duration:d.duration};
  },url);
  const ended=()=>page.evaluate(()=>window.__voiceQA.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended")));
  const revoked=url=>page.evaluate(u=>window.__voiceQA.revoked.includes(u),url);
  await page.goto(baseURL+"/codex/conversation.html#ride");
  await page.locator('[data-do="next"]').click();
  await rec().waitFor();
  check(await page.locator('#talk .mine details[open]').count()===0,"model shown before learner speaks");
  await capture("turn-ready");
  const first=await record();
  check(await ended(),"mic open after recording");
  const firstData=await rms(first);check(firstData.rms>.0001&&firstData.duration>.08,"first take has no actual audio");
  await capture("turn-recorded");
  await compare().click();
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent==="先聽示範…");
  check(await page.evaluate(()=>window.__voiceQA.plays.at(-1).endsWith("/ride-1.mp3")),"current learner model wrong");
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent==="換你的聲音…");
  check(await page.evaluate(u=>window.__voiceQA.plays.at(-1)===u,first),"actual learner audio not played");
  await capture("compare-own");
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent.includes("回聽完畢"));
  // Re-record successfully revokes the previous object URL; model/own stay independent.
  const changed=await record(1250);check(first!==changed&&await revoked(first),"old take URL not cleared on re-record");
  const changedData=await rms(changed);check(changedData.rms>.0001,"re-record has no signal");
  await page.locator('[data-do="turn"]').click();
  await rec().waitFor();
  check(await revoked(changed) && await mine().count()===0,"next learner turn retained previous recording");
  await page.evaluate(()=>window.__voiceQA.deny=true);
  await rec().click();
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent.includes("沒有麥克風權限"));
  await capture("denied");
  check(await rec().isEnabled(),"permission failure blocks retry");
  await page.evaluate(()=>window.__voiceQA.deny=false);
  const second=await record(850);
  await mine().click();
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent==="你的聲音…");
  // A model button pressed during learner playback must stop learner audio first.
  await page.locator("#talk .exchange:not(.mine) .listen").last().click();
  check(await page.evaluate(()=>window.__voiceQA.audio.filter(a=>!a.paused&&!a.ended).length<=1),"two voices play simultaneously");
  await page.locator('[data-do="turn"]').click(); // reveal English; final answer opens original next step
  await page.locator('[data-do="next"]').click();
  await rec().waitFor();
  check(await revoked(second),"step change retained prior recording");
  await capture("context-ready");
  const contextTake=await record(900);
  await compare().click();
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent==="先聽示範…");
  check(await page.evaluate(()=>window.__voiceQA.plays.at(-1).endsWith("/ride-example.mp3")),"context model mismatch");
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent.includes("回聽完畢"));
  await page.locator('[data-do="finish"]').click();
  check(await revoked(contextTake),"finish retained recording");
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem("wellsaid.conversations.v1")));
  check(persisted.done.includes("ride"),"completion progress lost");
  // Existing branch follow-up also supports optional local cue practice; change branch cleans it.
  await page.goto(baseURL+"/codex/conversation.html#smartsuite");
  await page.locator('[data-do="next"]').click();
  await page.locator('[data-reply="smartsuite-call"]').first().click();
  await rec().waitFor();
  const branchTake=await record(850);
  await compare().click();
  await page.waitForFunction(()=>document.querySelector("#take .take-status")?.textContent==="先聽示範…");
  check(await page.evaluate(()=>window.__voiceQA.plays.at(-1).endsWith("/smartsuite-call-example.mp3")),"branch model mismatch");
  await page.locator('[data-reply="smartsuite-sleep"]').click();
  await rec().waitFor(); check(await revoked(branchTake)&&await mine().count()===0,"branch change retained recording");
  await rec().click();await ready().waitFor();
  await capture("branch-recording");
  await page.evaluate(()=>location.hash="all");
  await page.getByRole("heading",{name:"生活會話",exact:true}).waitFor();
  check(await ended(),"leaving prompt left mic open");
  // None of the learner's audio may be sent or stored; all requests are same-site GET/HEAD or blob.
  check(requests.every(([m,u])=>["GET","HEAD"].includes(m)&&(u.startsWith(baseURL)||u.startsWith("blob:")||u.startsWith("data:"))),"unexpected network write or external request");
  check(errors.length===0,"page errors: "+errors.join("; "));
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
  return {firstData,changedData,progressSaved:true,requests:requests.length};
}
