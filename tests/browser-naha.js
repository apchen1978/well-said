import assert from "node:assert/strict";
// Use a fresh test browser. Never import a learner's actual progress.
export default async function naha(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["naha","tsuboya","naminoue","ninthbowl"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 const played=name=>page.waitForFunction(n=>historyPlays.some(a=>a.src.includes(n+".mp3")&&a.currentTime>.18),name);
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["vancouver","granvillemarket","seawallwalk","gastowntrial"],last:"gastowntrial"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-naha"]');
 await page.waitForSelector(".city-start");await snap("start");await click(".city-start");
 const finish=async()=>{
   await click("[data-do=next]");await click("#check summary");await click("[data-do=finish]");
   await page.waitForSelector(".celebrate");
 };
 for(const id of ids){
   if(id!==ids[0])await page.goto(url+id);
   await page.waitForSelector('[data-place="'+id+'"]');
   await page.locator(".city-scene img").evaluate(el=>el.decode());
   await snap(id);
   if(id==="naha"){
     await click(".naha-note summary");
     assert.match(await page.innerText(".naha-note"),/鸚哥魚/);
   }
   if(id==="tsuboya"){
     await click(".naha-note summary");
     for(const i of [2,0,1])await click("[data-glaze='"+i+"']");
     assert.match(await page.innerText("[data-bowl]"),/green/);
     await page.locator(".naha-note").evaluate(n=>n.scrollIntoView({block:"center"}));
     await snap("glaze");
     await click("[data-island=glaze1]");await played("naha-glaze1");await click("[data-island=glaze1]");
   }
   if(id==="naminoue"){
     await click("[data-island=sea]");await played("naha-sea");await click("[data-island=sea]");
   }
   await click(".sound-scene");await played(id+"-scene");await click(".sound-scene");
   await click('[data-play="all"]');await played(id+"-all");await click('[data-play="all"]');
   await click("[data-do=next]");
   if(id==="tsuboya"){
     await page.reload();await page.waitForSelector("#talk");
     assert.equal((await state()).step,1);
   }
   if(id==="ninthbowl"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("[data-island=supper]").count(),0);
     for(const branch of ["quote","glaze","date"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="ninthbowl-'+branch+'"]');
       await page.waitForSelector('[data-script="ninthbowl-'+branch+'"]');
     }
     await snap("decision");
   }
   await finish();
 }
 await click("[data-island=supper]");await played("naha-supper");await click("[data-island=supper]");
 await page.locator(".naha-supper").evaluate(el=>el.scrollIntoView());
 await snap("supper");
 assert.deepEqual((await state()).done.slice(-4),ids);
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-naha"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-naha"]');await page.waitForSelector(".town-places");
 await page.goto(url+"ninthbowl");await click("[data-do=next]");if(await page.locator("[data-script]").count())await click('[data-reply=""]');await click('[data-reply="ninthbowl-glaze"]');await finish();
 assert.equal((await state()).done.length,8);
 await page.goto(url+"city-naha");await page.waitForSelector("[data-island=supper]");
 await page.context().setOffline(true);
 await page.reload();await page.waitForSelector("[data-island=supper]");
 await click("[data-island=supper]");await played("naha-supper");await click("[data-island=supper]");
 await page.context().setOffline(false);
 await page.goto(home);await page.waitForSelector(".day-tabs");
}
