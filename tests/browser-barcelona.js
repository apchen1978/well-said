import assert from "node:assert/strict";
// Use a fresh test browser. Never import a learner's actual progress.
export default async function barcelona(page,base,snap=async()=>{}){
 const home=base+"/codex/",url=home+"conversation.html#",key="wellsaid.conversations.v1";
 const click=s=>page.locator(s).first().click();
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ids=["barcelona","gothiclane","mosaicseat","rosebooks"];
 await page.addInitScript(()=>{window.historyPlays=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){historyPlays.push(this);return play.call(this)}});
 const played=name=>page.waitForFunction(n=>historyPlays.some(a=>a.src.includes(n+".mp3")&&a.currentTime>.18),name);
 await page.goto(home);
 await page.waitForSelector(".day-tabs");
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({done:["naha","tsuboya","naminoue","ninthbowl"],last:"ninthbowl"})),key);
 await click("[data-space=explore]");
 await click('.day-atlas a[href$="#city-barcelona"]');
 await page.waitForSelector("[data-plate]");
 await snap("start");

 for(const i of [0,1,2]){
   await click("[data-plate='"+i+"']");
   await page.locator("[data-art] img").evaluate(el=>el.decode());
   const key="barcelona-page"+(3+i);
   await click("[data-nt="+key+"]");await played(key);await click("[data-nt="+key+"]");
   await page.locator("[data-art]").evaluate(el=>el.scrollIntoView({block:"start"}));
   await snap("plate"+i);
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
   await click(".sound-scene");await played(id+"-scene");await click(".sound-scene");
   await click('[data-play="all"]');await played(id+"-all");await click('[data-play="all"]');
   await click("[data-do=next]");
   if(id==="gothiclane"){
     await page.reload();await page.waitForSelector("#talk");
     assert.equal((await state()).step,1);
   }
   if(id==="rosebooks"){
     assert.equal((await state()).done.length,7);
     assert.equal(await page.locator("[data-nt=barcelona-letter]").count(),0);
     for(const branch of ["split","returns","trial"]){
       if(await page.locator("[data-script]").count())await click('[data-reply=""]');
       await click('[data-reply="rosebooks-'+branch+'"]');
       await page.waitForSelector('[data-script="rosebooks-'+branch+'"]');
     }
     await snap("decision");
   }
   await finish();
 }
 await click("[data-nt=barcelona-letter]");await played("barcelona-letter");await click("[data-nt=barcelona-letter]");
 await page.locator(".bcn-letter").evaluate(el=>el.scrollIntoView());
 await snap("ending");
 const reply=k=>click("[data-rose="+k+"]");
 const stored=()=>page.evaluate(()=>localStorage.getItem("wellsaid.barcelona.last-line.v1"));
 for(let i=0;i<3;i++){
   await click('[data-line="'+i+'"]');
   await click('[data-nt="barcelona-page'+i+'"]');await played("barcelona-page"+i);
   await reply("finish");
   assert.equal(await page.innerText(".bcn-ending blockquote"),await page.inputValue(".bcn-letter textarea"));
   if(i===1)await snap("invitation");
 }
 await reply("quiet");
 assert.equal(await page.innerText(".bcn-ending blockquote"),"今晚先不回");
 assert.equal(await stored(),null);
 const mine="What did you see that I missed? <test>";
 await page.fill(".bcn-letter textarea",mine);await reply("finish");
 assert.equal(await page.locator(".bcn-ending test").count(),0);
 assert.equal(await stored(),null);
 await reply("save");
 assert.equal(JSON.parse(await stored()).text,mine);

 assert.deepEqual((await state()).done.slice(-4),ids);
 await click('[data-guide="passport"]');
 await page.waitForSelector('.stamp-slot.collected[href$="#city-barcelona"]');
 assert.equal(await page.locator(".stamp-slot.collected").count(),2);
 await click('.stamp-slot[href$="#city-barcelona"]');await page.waitForSelector("[data-plate]");
 await page.goto(url+"rosebooks");await click("[data-do=next]");if(await page.locator("[data-script]").count())await click('[data-reply=""]');await click('[data-reply="rosebooks-returns"]');await finish();
 assert.equal((await state()).done.length,8);
 await page.goto(url+"city-barcelona");await page.waitForSelector("[data-nt=barcelona-letter]");
 await page.context().setOffline(true);
 await page.reload();await page.waitForSelector("[data-nt=barcelona-letter]");
 await click("[data-nt=barcelona-letter]");await played("barcelona-letter");await click("[data-nt=barcelona-letter]");
 await reply("read");
 assert.equal(await page.inputValue(".bcn-letter textarea"),mine);
 page.once("dialog",d=>d.accept());await reply("delete");assert.equal(await stored(),null);
 await page.context().setOffline(false);
 await page.goto(home);await page.waitForSelector(".day-tabs");
}
