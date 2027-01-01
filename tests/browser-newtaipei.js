import assert from "node:assert/strict";
// Use a fresh test browser. Never import a learner's actual progress.
export default async function newtaipei(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["newtaipei","linwindow","sanchong","jiufentape"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 const played=name=>page.waitForFunction(n=>historyPlays.some(a=>a.src.includes(n+".mp3")&&a.currentTime>.18),name);
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["naha","tsuboya","naminoue","ninthbowl"],last:"ninthbowl"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-new-taipei"]');
 await page.waitForSelector("[data-enlarge]");
 await snap("start");
 await click("[data-night=dusk]");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("skyline");
 await click("[data-night=lights]");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await click("[data-enlarge]");
 await snap("wall");
 await click("[data-zoom]");
 assert.ok(await page.locator(".bj-scroll").evaluate(n=>n.scrollWidth>n.clientWidth));
 await page.keyboard.press("Escape");
 assert.ok(await page.locator("[data-enlarge]").evaluate(n=>n===document.activeElement));
 await click(".nt-night summary");
 for(let i=0;i<3;i++){
   const key="newtaipei-night"+i;
   await click("[data-nt="+key+"]");await played(key);await click("[data-nt="+key+"]");
 }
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
   await click(".nt-field summary");await click("[data-nt="+id+"-air]");await played(id+"-air");await click("[data-nt="+id+"-air]");
   await click(".nt-field summary");
   await click(".sound-scene");await played(id+"-scene");await click(".sound-scene");
   await click('[data-play="all"]');await played(id+"-all");await click('[data-play="all"]');
   await click("[data-do=next]");
   if(id==="linwindow"){
     await page.reload();await page.waitForSelector("#talk");
     assert.equal((await state()).step,1);
   }
   if(id==="jiufentape"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("[data-nt=newtaipei-home]").count(),0);
     for(const branch of ["private","room","cut"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="jiufentape-'+branch+'"]');
       await page.waitForSelector('[data-script="jiufentape-'+branch+'"]');
     }
     await snap("decision");
   }
   await finish();
 }
 await click("[data-nt=newtaipei-home]");await played("newtaipei-home");await click("[data-nt=newtaipei-home]");
 await page.locator(".bj-phone").evaluate(el=>el.scrollIntoView());
 await snap("ending");
 assert.deepEqual((await state()).done.slice(-4),ids);
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-new-taipei"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-new-taipei"]');await page.waitForSelector("[data-enlarge]");
 await page.goto(url+"jiufentape");await click("[data-do=next]");if(await page.locator("[data-script]").count())await click('[data-reply=""]');await click('[data-reply="jiufentape-room"]');await finish();
 assert.equal((await state()).done.length,8);
 await page.goto(url+"city-new-taipei");await page.waitForSelector("[data-nt=newtaipei-home]");
 await page.context().setOffline(true);
 await page.reload();await page.waitForSelector("[data-nt=newtaipei-home]");
 await click("[data-nt=newtaipei-home]");await played("newtaipei-home");await click("[data-nt=newtaipei-home]");
 await page.context().setOffline(false);
 await page.goto(home);await page.waitForSelector(".day-tabs");
}
