import assert from "node:assert/strict";
export default async function vancouver(page,base,width,snap=async()=>{}){
 const home=base+"/codex/",root=home+"conversation.html#", key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||"null"),key);
 const ids=["vancouver","granvillemarket","seawallwalk","gastowntrial"];
 const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 const images=()=>page.locator(".film-opening img,.town-places img").evaluateAll(async es=>{
   await Promise.all(es.map(e=>e.decode().catch(()=>null)));return es.every(e=>e.naturalWidth>0);
 });
 await page.addInitScript(()=>{
   if(Array.isArray(window.__vAudio))return;
   window.__vAudio=[];window.__vTTS=0;
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
     this.addEventListener("ended",()=>window.__vAudio.push(new URL(this.currentSrc).pathname),{once:true});
     return play.call(this);
   };
   if(window.speechSynthesis){const speak=window.speechSynthesis.speak.bind(window.speechSynthesis);
     window.speechSynthesis.speak=(...args)=>{window.__vTTS++;return speak(...args)};}
 });
 await page.setViewportSize({width,height:width===1440?940:844});
 await page.goto(root+"city-vancouver");
 await page.waitForSelector(".town-places");
 assert.equal(await page.locator(".town-places a").count(),4);
 assert.ok(await images()); assert.ok(await fit());
 assert.match(await page.innerText(".film-opening figcaption"),/CITY 28/);
 assert.ok(await page.locator(".film-opening figcaption").evaluate(fig=>{
   const small=fig.querySelector("small"),range=document.createRange();range.selectNode(fig.lastChild);
   return getComputedStyle(fig).display==="grid" && small.getBoundingClientRect().bottom<=range.getBoundingClientRect().top+1;
 }));
 assert.equal(await page.getAttribute(".city-start","href"),"#vancouver");
 assert.match(await page.innerText(".town-intro"),/0 \/ 4/);
 await snap("city");
 await click('[data-guide="cities"]');
 assert.equal(await page.locator(".atlas-card").count(),28);
 await click('.atlas-card[data-city="vancouver"]');
 await page.waitForSelector(".town-places");
 await click('[data-guide="passport"]');
 assert.equal(await page.locator(".stamp-slot").count(),28);
 assert.match(await page.innerText(".passport-tally"),/0 \/ 28/);
 await page.keyboard.press("Escape");
 if(width===320)return;
 for(const id of ids.slice(0,3)){
   await page.goto(root+"city-vancouver");
   await click('.town-places [href="#'+id+'"]');
   await page.waitForSelector(".city-scene");
   assert.ok(await page.locator(".city-scene img").evaluate(async e=>{await e.decode();return e.naturalWidth>0}));
   assert.ok(await fit());
   assert.equal(await page.locator(".encore [data-path]").count(),2);
   if(id==="vancouver"){
     await snap("lesson");
     // Test the actual fixed English recording via the visible app control.
     await click('[data-play="all"]');
     await page.waitForFunction(()=>window.__vAudio?.some(x=>x.endsWith("/vancouver-all.mp3")),null,{timeout:45000});
     assert.equal(await page.evaluate(()=>window.__vTTS||0),0);
   }
   await click('[data-do="next"]'); await click('[data-do="next"]');
   await click("#check summary");await click('[data-do="finish"]');
   await page.waitForSelector(".celebrate");
   assert.ok((await state()).done.includes(id));
 }
 await page.goto(root+"city-vancouver");
 await click('.town-places [href="#gastowntrial"]');
 await click('[data-do="next"]');
 const branches=["gastowntrial-pack","gastowntrial-quote","gastowntrial-restock"];
 for(const b of branches){
   if(await page.locator("[data-script]").count())await click('[data-reply=""]');
   await click('[data-reply="'+b+'"]');
   await page.waitForSelector('[data-script="'+b+'"]');
   assert.ok(await fit());
   if(b==="gastowntrial-quote")await snap("branch");
   await click('[data-do="next"]');
   if(b!==branches.at(-1)){
      await click('[data-do="back"]');
      await page.waitForSelector('[data-script="'+b+'"]');
   }
 }
 assert.equal((await state()).done.length,3);
 await page.reload(); await click("#check summary"); await click('[data-do="finish"]');
 await page.waitForSelector(".celebrate");
 assert.deepEqual((await state()).done,ids);
 await page.goto(root+"city-vancouver");
 assert.match(await page.innerText(".town-intro"),/4 \/ 4/);
 assert.match(await page.innerText(".story-note"),/No rush/);
 assert.ok(await page.locator(".curtain-call").count());
 await click('[data-guide="passport"]');
 assert.match(await page.innerText(".passport-tally"),/1 \/ 28/);
 await page.keyboard.press("Escape");
 await snap("ending");
 await page.goto(home+"#moment");
 await page.waitForSelector(".rl");
 await click('[data-rl="new:travel"]');
 await page.selectOption('[name="city"]',"vancouver");
 const future=new Date();future.setDate(future.getDate()+14);
 const date=future.getFullYear()+"-"+String(future.getMonth()+1).padStart(2,"0")+"-"+String(future.getDate()).padStart(2,"0");
 await page.fill('[name="date"]',date);
 await click(".rl-form button"); await page.waitForSelector(".rl-photo .rl-progress");
 assert.match(await page.innerText(".rl-photo"),/溫哥華/);
 assert.match(await page.locator(".rl-photo img").getAttribute("src"),/life-vancouver-480/);
 assert.equal(await page.locator(".rl-more").getAttribute("href"),"conversation.html#vancouver");
 await snap("travel");
 await click(".rl-more");
 await page.waitForSelector(".lesson-head");
 assert.match(await page.innerText(".lesson-head"),/白帆下等你/);
 assert.ok(await fit());
}
