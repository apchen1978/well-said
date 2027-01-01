import assert from "node:assert/strict";
// Use a fresh test browser. Never import a learner's actual progress.
export default async function beijing(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["beijing","paperlight","paperbird","inkedition"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 const played=name=>page.waitForFunction(n=>historyPlays.some(a=>a.src.includes(n+".mp3")&&a.currentTime>.18),name);
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["vancouver","granvillemarket","seawallwalk","gastowntrial"],last:"gastowntrial"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-beijing"]');
 await page.waitForSelector("[data-wall]");
 await snap("start");
 await click("[data-wall]");await click("[data-ridge]");await played("beijing-ridge");
 await snap("wall");
 await click("[data-zoom]");
 assert.ok(await page.locator(".bj-scroll").evaluate(n=>n.scrollWidth>n.clientWidth));
 await page.keyboard.press("Escape");
 assert.ok(await page.locator("[data-wall]").evaluate(n=>n===document.activeElement));
 await click(".city-start");
 const finish=async()=>{
   await click("[data-do=next]");await click("#check summary");await click("[data-do=finish]");
   await page.waitForSelector(".celebrate");
 };
 for(const id of ids){
   if(id!==ids[0])await page.goto(url+id);
   await page.waitForSelector('[data-place="'+id+'"]');
   await page.locator(".city-scene img").evaluate(el=>el.decode());
   await snap(id);
   await click(".sound-scene");await played(id+"-scene");await click(".sound-scene");
   await click('[data-play="all"]');await played(id+"-all");await click('[data-play="all"]');
   await click("[data-do=next]");
   if(id==="paperlight"){
     await page.reload();await page.waitForSelector("#talk");
     assert.equal((await state()).step,1);
   }
   if(id==="inkedition"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("[data-phone]").count(),0);
     for(const branch of ["permission","proof","date"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="inkedition-'+branch+'"]');
       await page.waitForSelector('[data-script="inkedition-'+branch+'"]');
     }
     await snap("decision");
   }
   await finish();
 }
 await click("[data-phone]");await played("beijing-phone");await click("[data-phone]");
 await page.locator(".bj-phone").evaluate(el=>el.scrollIntoView());
 await snap("phone");
 assert.deepEqual((await state()).done.slice(-4),ids);
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-beijing"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-beijing"]');await page.waitForSelector("[data-wall]");
 await page.goto(url+"inkedition");await click("[data-do=next]");if(await page.locator("[data-script]").count())await click('[data-reply=""]');await click('[data-reply="inkedition-proof"]');await finish();
 assert.equal((await state()).done.length,8);
 await page.goto(url+"city-beijing");await page.waitForSelector("[data-phone]");
 await page.context().setOffline(true);
 await page.reload();await page.waitForSelector("[data-phone]");
 await click("[data-phone]");await played("beijing-phone");await click("[data-phone]");
 await page.context().setOffline(false);
 await page.goto(home);await page.waitForSelector(".day-tabs");
}
