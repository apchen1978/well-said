// Use a fresh, disposable browser context. No microphone or external AI.
import assert from "node:assert/strict";
export default async function seamless(page,base,snap=async()=>{}){
  const home=base+"/codex/",errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const click=selector=>page.locator(selector).first().click();
  const enter=async(hash="")=>{
    await page.goto(home+hash);
    await page.waitForSelector(".day-tabs");
  };
  await enter();
  await click('[data-action=short-lesson]');
  await page.waitForSelector('#daily-expression .short-instructions');
  assert.ok(await page.locator('#daily-expression').evaluate(el=>el.getBoundingClientRect().top>=0&&el.getBoundingClientRect().top<innerHeight/2));
  await snap("short");
  await click('[data-action=daily-recall]');
  assert.ok(await page.locator("#daily-en").isHidden());
  await click('[data-action=short-done]');
  await click('[data-action=short-return]');
  assert.ok(await page.locator('[data-action=short-lesson]').evaluate(e=>document.activeElement===e));
  await enter("#business-path");
  await page.waitForSelector("#business-path");
  await enter("#work");
  await click('[data-action=tone-open]');
  await page.waitForSelector('.ws-backbar');
  await page.reload();
  await page.waitForSelector('[data-action=tone-pick]');
  await page.goBack();
  await page.waitForSelector('[data-space=work][aria-current]');
  for(const [ep,id] of ["david","rahul","thandiwe","charlotte"].entries()){
    await click('.work-choices a[href*="ep='+(ep+1)+'"]');
    await click('#practice-menu > summary');
    await page.waitForSelector('#nt-open small');
    assert.equal(await page.locator("#scenes button").nth(ep).getAttribute("aria-pressed"),"true");
    await click('.call-in');
    await page.waitForSelector('[data-do=answer]');
    assert.equal(new URL(page.url()).hash,"#"+id);
    await click('[data-return-studio]');
    await click('#practice-menu > summary');
    await page.waitForSelector('#nt-open small');
    assert.equal(await page.locator("#scenes button").nth(ep).getAttribute("aria-pressed"),"true");
    await click(".brand");
    await page.waitForSelector('[data-space=work][aria-current]');
    assert.ok(await page.isVisible("#business-path"));
  }
  await snap("work");
  await page.goto(home+"negotiation.html?ep=4&from=quote");
  await click("#practice-menu > summary");
  await page.waitForSelector("#nt-open small");
  await page.locator("#buyers button").nth(2).click();
  const buyer=await page.innerText("#name");
  await click(".mia-link");
  await page.waitForSelector("#draft");
  await click("#lang");
  await click("#more");
  await click("#practice-menu > summary");
  await page.waitForSelector("#nt-open small");
  assert.equal(await page.innerText("#name"),buyer);
  await click(".brand");
  await page.waitForSelector(".cx-lesson-page");
  assert.equal(new URL(page.url()).hash,"#learn/biz/biz.intermediate.quote");
  await enter("#speak");
  await click('a[href*="practice=ride"]');
  await click(".is-off");
  await page.waitForSelector('[data-space=speak][aria-current]');
  await page.goto(home+"voice-diary.html");
  await click(".vd-empty a");
  await page.waitForSelector('dialog.ct-quick[open]');
  await page.keyboard.press("Escape");
  for(const id of ["g-rdnew-030","g-form-p7-05","g-long-p7-02","g-rdnew-025","g-not-p7-23","p7f-s02-03","p7f-triple-tickets"]){
    await page.goto(home+"#learn/reading/reading."+id);
    await page.waitForSelector(".cx-lesson-page");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id);
    if(id==="g-form-p7-05")await snap("reading");
  }
  await page.goto(home+"#learn/vocab");
  await page.locator(".cx-tab").nth(2).click();
  const last=page.locator("a.cx-lesson").last();
  await last.evaluate(el=>{el.closest("details").open=true});
  await last.click();
  await click('[data-action="course-exit"]');
  await page.waitForFunction(()=>document.activeElement===Array.from(document.querySelectorAll("a.cx-lesson")).at(-1));
  assert.ok(await last.isVisible());

  await enter();
  await click(".day-rail [data-target=toeic]");
  await click("#toeic-mocks>summary");
  await click('[data-form="read-full-1"]');
  await click('[data-action=leave-test]');
  await page.waitForSelector(".exam-resume-hint");
  await page.reload();
  await page.waitForSelector(".exam-resume-hint");
  await click(".day-rail [data-target=toeic]");
  await click('[data-action=resume]');
  await page.waitForSelector("[data-action=leave-test]");
  assert.deepEqual(errors,[]);
}
