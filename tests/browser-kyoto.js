import assert from "node:assert/strict";
export default async function kyoto(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["kyoto","nishikiegg","plumrib","kamoreturn"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 async function listen(sel,name){
   await click(sel);
   await page.waitForFunction(n=>historyPlays.at(-1)?.src.endsWith(n+".mp3")&&historyPlays.at(-1).currentTime>.18,name);
   await click(sel);
 }
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["bali","paddybridge","boatphoto","oldprint"],last:"oldprint"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-kyoto"]');
 await page.waitForSelector(".city-start");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("start");
 await click("details.winter-note summary");
 await listen("[data-nt=kyoto-air]","kyoto-air");
 await click("details.winter-note summary");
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
   if(id==="kamoreturn"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("section.winter-note").count(),0);
   }
   await listen(".sound-scene",id+"-scene");await listen('[data-play="all"]',id+"-all");
   await next();
   if(id==="kamoreturn"){
     for(const key of ["shop","bridge","later"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="kamoreturn-'+key+'"]');
       await page.waitForSelector('[data-script="kamoreturn-'+key+'"]');
       await snap(key);
     }
   }
   await finish();
 }
 assert.deepEqual((await state()).done.slice(4),ids);
 const end="[data-nt=kyoto-last]";
 await listen(end,"kyoto-last");assert.match(await page.textContent("[data-plan]"),/下個月/);
 await page.locator("section.winter-note").evaluate(el=>el.scrollIntoView());await snap("ending");
 await click("details:has([data-kamo-again]) summary");
 await click("[data-kamo-again]");
 await page.waitForSelector("[data-place=kamoreturn]");
 await next();
 if(await page.locator("[data-script]").count())await click('[data-reply=""]');
 await click('[data-reply="kamoreturn-shop"]');await finish();
 assert.match(await page.textContent("[data-plan]"),/九點/);
 assert.deepEqual((await state()).done.slice(4),ids);
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-kyoto"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-kyoto"]');await page.waitForSelector(end);
 await page.context().setOffline(true);await page.reload();await page.waitForSelector(end);
 await listen(end,"kyoto-last");
 await page.context().setOffline(false);
}
