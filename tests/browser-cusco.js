import assert from "node:assert/strict";
export default async function cusco(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["cusco","sanpedroweave","valleytrain","cloudridge"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 async function listen(sel,name){
   await click(sel);
   await page.waitForFunction(n=>historyPlays.at(-1)?.src.endsWith(n+".mp3")&&historyPlays.at(-1).currentTime>.18,name);
   await click(sel);
 }
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["makati","greenbelt","makatimeeting","poblacion"],last:"poblacion"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-cusco"]');
 await page.waitForSelector(".city-start");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("start");
 await click(".andes-pages summary");
 for(let i=0;i<3;i++)await listen("[data-nt=cusco-note"+i+"]","cusco-note"+i);
 await click(".andes-pages summary");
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
   if(id==="cloudridge"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator(".andes-end").count(),0);
     await listen("[data-nt=cusco-air]","cusco-air");
     const control=view.locator("input");
     await control.press("End");
     assert.equal(await view.locator("img").last().evaluate(el=>getComputedStyle(el).opacity),"0");
     await view.evaluate(el=>el.scrollIntoView());await snap("clear");
     await click("[data-mist]");assert.equal(await control.inputValue(),"0");
     await click("[data-mist]");assert.equal(await control.inputValue(),"100");
   }
   await listen(".sound-scene",id+"-scene");await listen('[data-play="all"]',id+"-all");
   await next();
   if(id==="sanpedroweave"){
     for(const key of ["fiber","size","rights"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="sanpedroweave-'+key+'"]');
       await page.waitForSelector('[data-script="sanpedroweave-'+key+'"]');
       await snap(key);
     }
   }
   await finish();
 }
 assert.deepEqual((await state()).done.slice(4),ids);
 const end="[data-nt=cusco-now]";
 await listen(end,"cusco-now");await listen("[data-nt=cusco-note3]","cusco-note3");
 await page.locator(".andes-end").evaluate(el=>el.scrollIntoView());await snap("ending");
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-cusco"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-cusco"]');await page.waitForSelector(end);
 await page.context().setOffline(true);await page.reload();await page.waitForSelector(end);
 await listen(end,"cusco-now");
 await page.context().setOffline(false);
}
