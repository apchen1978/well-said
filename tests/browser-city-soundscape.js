// Use an isolated Playwright context with touch support. No microphone required.
import assert from "node:assert/strict";

export default async function checkSoundscapes(page, baseURL) {
  const url=baseURL+"/codex/conversation.html#";
  const mixes=[];
  page.on("request",r=>{if(r.url().includes("-scene.mp3"))mixes.push(r.url());});
  await page.addInitScript(()=>{
    window.played=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(...args) {
      window.played.push(this);
      return play.apply(this,args);
    };
  });
  await page.goto(url+"istanbul");
  await page.waitForSelector(".sound-scene");
  assert.equal(mixes.length,0,"no preload of a scene or automatic playback");
  for(const id of ["istanbul","lokum","mosaic","lanterns","nola","beignets","linocut","rainplan","venice","cicchetti","squero","soundrights","marrakech","madder","woollight","rugorder","prague","twocoffees","stonebird","lastframe"]) {
    await page.goto(url+id);
    await page.waitForSelector('[data-place="'+id+'"]');
    await page.tap(".sound-scene");
    await page.waitForFunction(name=>played.at(-1)?.src.endsWith(name+"-scene.mp3") && played.at(-1).currentTime>2.5,id);
    await page.tap("[data-play=all]");
    assert.ok(await page.evaluate(()=>played.at(-2).paused && played.at(-1).src.endsWith("-all.mp3")));
    await page.tap(".sound-scene");
    await page.tap("[data-city-tape]");
    assert.ok(await page.evaluate(()=>played.every(a=>a.paused)),"tape starts with a quiet room");
    await page.keyboard.press("Escape");
    await page.tap(".sound-scene");
    await page.evaluate(()=>{
      Object.defineProperty(document,"hidden",{value:true,configurable:true});
      document.dispatchEvent(new Event("visibilitychange"));
      delete document.hidden;
    });
    assert.ok(await page.evaluate(()=>played.every(a=>a.paused)),"background releases playback");
  }
  await page.goto(url+"baires");
  await page.waitForSelector("[data-place=baires]");
  assert.equal(await page.locator(".sound-scene").count(),0);
}
