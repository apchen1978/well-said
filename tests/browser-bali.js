import assert from "node:assert/strict";
export default async function bali(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["bali","paddybridge","boatphoto","oldprint"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 async function listen(sel,name){
   await click(sel);
   await page.waitForFunction(n=>historyPlays.at(-1)?.src.endsWith(n+".mp3")&&historyPlays.at(-1).currentTime>.18,name);
   await click(sel);
 }
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["cusco","sanpedroweave","valleytrain","cloudridge"],last:"cloudridge"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-bali"]');
 await page.waitForSelector(".city-start");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("start");
 await click("details.bali-print summary");
 await listen("[data-nt=bali-air]","bali-air");
 await click("details.bali-print summary");
 await click(".city-start");
 const next=()=>click("[data-do=next]");
 const finish=async()=>{
   await next();await click("#check summary");await click("[data-do=finish]");
   await page.waitForSelector(".celebrate");
 };
 for(const id of ids){
   if(id!==ids[0])await page.goto(url+id);
   const view=page.locator('[data-place="'+id+'"]');
   await view.waitFor();
   await view.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(im=>im.decode())));
   await snap(id);
   if(id==="oldprint"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("section.bali-print").count(),0);
   }
   await listen(".sound-scene",id+"-scene");await listen('[data-play="all"]',id+"-all");
   await next();
   if(id==="oldprint"){
     for(const key of ["each","home","private"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="oldprint-'+key+'"]');
       await page.waitForSelector('[data-script="oldprint-'+key+'"]');
       await snap(key);
     }
   }
   await finish();
 }
 assert.deepEqual((await state()).done.slice(4),ids);
 const end="[data-nt=bali-sunset]";
 await listen(end,"bali-sunset");assert.match(await page.innerText("section.bali-print"),/不展出/);
 await page.locator("section.bali-print").evaluate(el=>el.scrollIntoView());await snap("ending");
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-bali"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-bali"]');await page.waitForSelector(end);
 await page.context().setOffline(true);await page.reload();await page.waitForSelector(end);
 await listen(end,"bali-sunset");
 await page.context().setOffline(false);
}
