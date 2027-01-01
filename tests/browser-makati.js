import assert from "node:assert/strict";
export default async function makati(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["makati","greenbelt","makatimeeting","poblacion"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 async function listen(sel,name){
   await click(sel);
   await page.waitForFunction(n=>historyPlays.at(-1)?.src.endsWith(n+".mp3")&&historyPlays.at(-1).currentTime>.18,name);
   await click(sel);
 }
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["barcelona","gothiclane","mosaicseat","rosebooks"],last:"rosebooks"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-makati"]');
 await page.waitForSelector(".city-start");
 await page.locator(".film-opening img").evaluate(el=>el.decode());
 await snap("start");
 await click(".mk-notes summary");
 for(const i of [0,1,2]){
   await click('[data-mk-note="'+i+'"]');
   await page.locator("[data-leaf] img").evaluate(el=>el.decode());
   await page.locator(".mk-buttons").evaluate(el=>el.scrollIntoView());
   await snap("plate"+i);
   await listen("[data-leaf] button","makati-note"+i);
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
   await listen(".sound-scene",id+"-scene");
   await listen('[data-play="all"]',id+"-all");
   await click("[data-do=next]");
   if(id==="greenbelt"){
     await page.reload();await page.waitForSelector("#talk");
     assert.equal((await state()).step,1);
   }
   if(id==="poblacion")break;
   await finish();
 }
 assert.equal((await state()).done.length,7);
 assert.equal(await page.locator("[data-mk-end]").count(),0);
 for(const branch of ["warning","split","update"]){
   if(branch!=="warning"){await click("[data-table-again]");await click("[data-do=next]")}
   if(await page.locator("[data-script]").count())await click('[data-reply=""]');
   await click('[data-reply="poblacion-'+branch+'"]');
   await page.waitForSelector('[data-script="poblacion-'+branch+'"]');
   await finish();
   await page.waitForSelector(".mk-night");
   const mail=await page.textContent(".mk-mail");
   assert.equal(mail.includes("by noon"),branch==="update");
   assert.equal(mail.includes("two working days"),branch==="warning");
   assert.equal(mail.includes("possible first phase"),branch==="split");
   assert.deepEqual((await state()).done.slice(4),ids);
 }
 await listen("[data-mk-end]","makati-taxi");
 await page.locator(".mk-night").evaluate(el=>el.scrollIntoView());await snap("taxi");
 for(const [i,n] of [1,0,1].entries()){
   const pick=j=>click('[data-mk-check="'+i+'"][data-option="'+j+'"]');
   const tip=page.locator(".mk-check [role=status]").nth(i);
   await pick(1-n);assert.match(await tip.innerText(),/誤會/);
   await pick(n);assert.match(await tip.innerText(),/符合對話/);
 }
 await page.locator(".story-note .mk-notes").evaluate(el=>el.scrollIntoView());await snap("check");
 await click(".story-note .mk-notes summary");
 await page.locator(".mk-mail").evaluate(el=>el.scrollIntoView());await snap("mail");
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-makati"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-makati"]');await page.waitForSelector("[data-mk-end]");
 await page.context().setOffline(true);await page.reload();await page.waitForSelector("[data-mk-end]");
 assert.match(await page.textContent(".mk-mail"),/by noon/);
 await listen("[data-mk-end]","makati-taxi");
 await page.context().setOffline(false);await page.goto(home);await page.waitForSelector(".day-tabs");
}