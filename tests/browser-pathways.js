// Disposable browser only. Exercises the actual entry points without using a microphone.
import assert from "node:assert/strict";
export default async function pathways(page,base,snapshot=async()=>{}){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.heard=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){heard.push([this.src,this.playbackRate]);return play.call(this)};
    window.micCalls=0;
    navigator.mediaDevices.getUserMedia=async()=>{micCalls++;throw new DOMException("not requested","NotAllowedError")};
  });
  const home=base+"/codex/";
  const click=selector=>page.locator(selector).first().click();
  const choose=(key,id)=>click('[data-pref="'+key+'"][data-value="'+id+'"]');
  const fit=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label);
  const saved=()=>page.evaluate(()=>localStorage.getItem("wellsaid.pathways.v1"));
  await page.goto(home);
  await click(".today-more");
  await page.waitForSelector(".pw-invite");
  assert.equal(await saved(),null);
  await page.evaluate(()=>{
    localStorage.setItem("wellsaid.course.daily.v1",JSON.stringify({goal:15,days:{"2026-12-31":7}}));
    localStorage.setItem("wellsaid.conversations.v1",JSON.stringify({done:["taipei"],last:"taipei",current:"stonebird",step:1}));
    localStorage.setItem("toeic950.codex.listen-rate.v1","1.1");
  });
  await click(".pw-invite");
  await page.waitForSelector(".pw");
  assert.equal(await page.locator("[data-pref=main]").count(),6);
  assert.ok(await page.isVisible('[data-pref=goal][data-value="15"][aria-pressed=true]'));
  for(const id of ["basics","travel","culture","work","trade","exam"]){
    await choose("main",id);
    for(const level of [0,1,2]){
      await choose("level",level);
      assert.ok(await page.getAttribute(".pw-try","href"));
      assert.equal(await page.locator(".pw-list a").count(),7);
      await fit(id+" "+level);
    }
  }
  assert.equal(await saved(),null);
  await choose("main","travel");
  await choose("level",1);
  await click(".pw-more summary");
  await choose("extra","culture");
  assert.equal(await page.locator(".pw-list a").count(),7);
  assert.ok(await page.locator(".wk-extra a").count()>0);
  await click("[data-to-settings]");
  await choose("preset",0);
  await choose("size","xl");
  await choose("goal",3);
  await choose("translation","tap");
  await click("[data-preview]");
  assert.equal(await page.evaluate(()=>heard.at(-1)[1]),.75);
  // A pending play() can reject after saving has already removed the settings.
  await choose("size","xl");
  await page.evaluate(()=>{
    HTMLMediaElement.prototype.play=()=>new Promise((_,reject)=>{window.rejectPreview=reject});
  });
  await click("[data-preview]");
  await click("[data-save]");
  await page.waitForSelector(".pw-shortcut");
  await page.evaluate(()=>window.rejectPreview(new DOMException("Stopped","AbortError")));
  await page.waitForTimeout(50);
  assert.deepEqual(errors,[]);
  await page.reload();
  await page.waitForSelector(".pw-shortcut");
  const prefs=JSON.parse(await saved());
  assert.deepEqual(prefs.routes,["travel","culture"]);
  assert.equal(prefs.mode,"listen");
  assert.equal(prefs.size,"xl");
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize),"20px");
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("wellsaid.course.daily.v1"))),{goal:3,days:{"2026-12-31":7}});
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("wellsaid.conversations.v1")).current),"stonebird");
  await fit("xl");
  await snapshot("xl");
  await click(".quick-voice");
  await page.waitForSelector('.ct-controls [data-ct=done]');
  assert.equal(await page.evaluate(()=>heard.at(-1)[1]),.75);
  assert.equal(await page.evaluate(()=>micCalls),0);
  await click("[data-ct=done]");
  await click("[data-space=me]");
  await click(".pw-settings-link");
  await choose("preset",1);
  await choose("translation","english");
  await click("[data-save]");
  await click(".quick-voice");
  await page.waitForSelector(".ct-main-button[data-ct=read]");
  assert.equal(await page.evaluate(()=>heard.at(-1)[1]),.88);
  assert.equal(await page.evaluate(()=>micCalls),0);
  await page.keyboard.press("Escape");
  await click(".pw-edit");
  await choose("main","trade");
  await choose("level",1);
  await click("[data-begin]");
  await page.waitForSelector(".cx-lesson-page");
  assert.equal(new URL(page.url()).hash,"#learn/biz/biz.intermediate.quote");
  assert.equal(await page.evaluate(()=>localStorage.getItem("toeic950.codex.listen-rate.v1")),"1.1");
  await page.goBack();
  await page.waitForSelector(".pw");
  await choose("main","exam");
  await click("[data-exam]");
  await page.waitForSelector("#toeic-mocks");
  assert.equal(JSON.parse(await saved()).routes[0],"trade");
  assert.deepEqual(errors,[]);
}
