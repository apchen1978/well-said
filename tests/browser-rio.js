import assert from "node:assert/strict";
export default async function rio(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["rio","bondinho","ipanemalive","sugarloaf"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 async function listen(sel,name){
   await click(sel);
   await page.waitForFunction(n=>historyPlays.at(-1)?.src.endsWith(n+".mp3")&&historyPlays.at(-1).currentTime>.18,name);
   await click(sel);
 }
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["kyoto","nishikiegg","plumrib","kamoreturn"],last:"kamoreturn"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-rio"]');
 await page.waitForSelector(".city-start");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("start");
 const next=()=>click('[data-do="next"]');
 const finish=async()=>{
   await next();await click("#check summary");await click("[data-do=finish]");
   await page.waitForSelector(".celebrate");
 };
 await click(".city-start");
 for(const id of ids){
   if(id!==ids[0])await page.goto(url+id);
   const view=page.locator('[data-place="'+id+'"]');
   await view.waitFor();
   await view.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(im=>im.decode())));
   await snap(id);
   if(id==="ipanemalive"){
     await click("[data-radio]");
     await listen("[data-r=air]","rio-air");
     await click("[data-r=reveal]");
     await listen("[data-r=demo]","rio-demo");
     await click("[data-r=goal]");
     await snap("goal");
     await page.keyboard.press("Escape");
   }
   await listen(".sound-scene",id+"-scene");await listen('[data-play="all"]',id+"-all");
   if(id==="sugarloaf")break;
   await next();await finish();
 }
 assert.equal((await state()).done.length,7);
 assert.equal(await page.locator(".rio-end").count(),0);
 for(const ending of ["mic","coach","sand"]){
   await next();
   if(await page.locator("[data-script]").count())await click('[data-reply=""]');
   await click('[data-reply="sugarloaf-'+ending+'"]');
   await page.waitForSelector('[data-script="sugarloaf-'+ending+'"]');
   await finish();
   assert.deepEqual((await state()).done.slice(4),ids);
   await listen("[data-nt=rio-common]","rio-common");
   const el=page.locator('[data-rio-ending="'+ending+'"]');
   await el.locator("img").evaluate(img=>img.decode());
   await el.evaluate(x=>x.scrollIntoView());
   await snap(ending);
   await listen("[data-nt=rio-"+ending+"]","rio-"+ending);
   if(ending!=="sand"){await click("[data-rio-again]");await page.waitForSelector("[data-place=sugarloaf]")}
 }
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-rio"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-rio"]');await page.waitForSelector("[data-rio-ending=sand]");
 await page.context().setOffline(true);await page.reload();await page.waitForSelector("[data-rio-ending=sand]");
 await listen("[data-nt=rio-sand]","rio-sand");
 await page.context().setOffline(false);
}
