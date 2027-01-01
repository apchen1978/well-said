// Fresh context only. Uses synthetic progress. Does not start the microphone.
import assert from "node:assert/strict";
export default async function journey(page,base){
  const key="wellsaid.conversations.v1";
  const home=base+"/codex/";
  const read=()=>page.evaluate(k=>localStorage.getItem(k),key);
  const open=selector=>page.locator(selector).first().click();
  const close=async()=>{await page.keyboard.press("Escape");await page.waitForSelector(".j-dialog[open]",{state:"detached"})};
  const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
    [...document.querySelectorAll(".j-dialog[open]")].every(el=>el.scrollWidth<=el.clientWidth+1));
  await page.goto(home);
  await open("[data-space=me]");
  await page.waitForSelector(".j-pins button");
  assert.equal(await read(),null);
  assert.equal(await page.locator(".j-badge.is-gold").count(),0);
  assert.equal(await page.getAttribute(".j-go","href"),"conversation.html#taipei");
  assert.ok(await fit());
  const cityIDs=await page.locator(".j-pins button").evaluateAll(es=>es.flatMap(el=>el.dataset.place.split(",")));
  assert.equal(new Set(cityIDs).size,32);
  for(const id of cityIDs){
    const pin=page.locator('.j-pins [data-place*="'+id+'"]').filter({visible:true});
    // Identify by a complete token, not a substring such as kl in another key.
    const list=await pin.evaluateAll((es,id)=>es.find(el=>el.dataset.place.split(",").includes(id)).dataset.place,id);
    await open('.j-pins [data-place="'+list+'"]');
    if(list.includes(","))await open('.j-dialog [data-place="'+id+'"]');
    assert.equal(await page.locator(".j-dialog .j-list a").count(),4);
    assert.equal(await page.getAttribute(".j-dialog .j-list a","href"),"conversation.html#"+id);
    assert.ok(await fit(),id);
    await close();
  }
  const menu=page.locator("[data-place-list]");
  // Reopen within the same frame, then let the queued close event fire.
  await menu.evaluate(async button=>{
    button.click();
    document.querySelector(".j-dialog").close();
    button.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  assert.equal(await page.locator(".j-dialog [data-prior]").count(),0);
  await open('.j-dialog [data-place="shenzhen"]');
  await open("[data-prior]");
  assert.equal(await page.locator(".j-dialog .j-list button").count(),32);
  await close();
  await menu.press("Enter");
  assert.equal(await page.locator(".j-dialog .j-list button").count(),32);
  await open('.j-dialog [data-place="shenzhen"]');
  await open("[data-prior]");
  assert.equal(await page.locator(".j-dialog .j-list button").count(),32);
  await close();
  assert.ok(await menu.evaluate(el=>el===document.activeElement));
  for(const badge of await page.locator(".j-badge").all()){
    await badge.press("Enter");
    await page.waitForSelector(".j-dialog[open]");
    assert.ok(await fit());
    assert.ok(await page.locator(".j-dialog .j-list :is(a,button)").count());
    await close();
  }
  assert.equal(await read(),null);
  const partial=JSON.stringify({done:["taipei","taipei101","raohe"],current:"dihua",step:2,last:"raohe",revisit:["raohe"]});
  await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,partial]);
  await page.reload();
  await page.waitForSelector(".j-stops");
  assert.equal(await read(),partial);
  assert.equal(await page.locator(".j-stops .is-done").count(),3);
  assert.equal(await page.locator('[data-badge=stamp].is-gold').count(),0);
  await open(".j-go");
  await open("#check summary");
  await open("[data-do=finish]");
  await page.waitForSelector(".j-earned");
  assert.match(await page.innerText(".j-earned"),/第一枚城市章/);
  await open(".j-earned");
  await page.waitForSelector(".j-stats");
  assert.equal(await page.locator('[data-badge=stamp].is-gold').count(),1);
  assert.equal(await page.locator(".j-index .j-collected").count(),1);
  await open("[data-passport]");
  assert.match(await page.innerText(".passport-tally"),/1 \/ 32/);
  await open('.stamp-slot[href$="#city-taipei"]');
  await page.waitForSelector(".town-places");
  assert.equal(await page.locator("[data-up-next]").count(),0);
  await open('.town-places [href="#dihua"]');
  await open("[data-do=next]");
  await open("[data-do=next]");
  await open("#check summary");
  await open("[data-do=finish]");
  await page.waitForSelector(".celebrate");
  assert.equal(await page.locator(".j-earned").count(),0);
  assert.deepEqual(JSON.parse(await read()).done,["taipei","taipei101","raohe","dihua"]);
}
