import assert from "node:assert/strict";

// Isolated browser context; never run on a learner's profile.
export default async function week(page,base,snapshot=async()=>{}){
  const home=base+"/codex/",click=s=>page.locator(s).first().click();
  const visit=async(day)=>{
    await page.clock.setFixedTime(new Date("2027-03-"+day+"T09:00:00+08:00"));
    await page.goto(home);
    await page.waitForSelector(".pw-next");
  };
  const finish=async()=>{
    await click("[data-do=next]");
    await click("#check summary");
    await click("[data-do=finish]");
    await page.waitForSelector(".wk-go");
  };
  await page.goto(home);
  await click(".today-more");
  await click(".pw-invite");
  await click("[data-value=travel]");
  await click('[data-pref=level][data-value="1"]');
  await click('[data-pref=goal][data-value="3"]');
  await click("[data-save]");
  await visit("01");
  await snapshot("today");
  await click(".pw-shortcut>details:not(.ae-return)>summary");
  await click("[data-scaffold='0']");
  assert.ok(await page.isVisible(".wk-mini details p"));
  await click("[data-scaffold='2']");
  assert.ok(!(await page.isVisible(".wk-mini details p")));
  await click("[data-small-done]");
  await visit("01");
  assert.match(await page.innerText(".pw-shortcut"),/0 .*7/);
  assert.match(await page.innerText(".pw-shortcut"),/短練已完成/);
  await click(".pw-next");
  await click("[data-do=next]");
  await finish();
  await snapshot("card");
  const expected=await page.getAttribute(".wk-go","href");
  assert.match(expected,/#taipei101$/);
  for(const day of ["02","08"]){
    await visit(day);
    assert.equal(await page.getAttribute(".pw-next","href"),expected);
    assert.match(await page.innerText(".pw-shortcut"),day==="02"?/昨天練過/:/歡迎回來/);
    assert.equal(await page.locator("[data-other-next]:visible").count(),0);
    await snapshot("return"+day);
  }
  await page.evaluate(()=>{
    localStorage.setItem("wellsaid.pathways.v1",JSON.stringify({routes:["culture"],level:2}));
    localStorage.setItem("wellsaid.conversations.v1",JSON.stringify({done:["prague","twocoffees","stonebird"],last:"stonebird"}));
  });
  await visit("09");
  await click(".pw-next");
  await click("[data-do=next]");
  await click('[data-reply="lastframe-portrait"]');
  await finish();
  await page.waitForSelector("[data-film=portrait]");
  assert.match(await page.getAttribute(".wk-go","href"),/#venice$/);
  for(const ending of ["river","together","portrait"]){
    await click("[data-ending="+ending+"]");
    await page.waitForSelector("[data-film="+ending+"]");
  }
  await page.evaluate(()=>localStorage.setItem("wellsaid.conversations.v1",JSON.stringify({done:["prague","twocoffees","stonebird","lastframe","venice","cicchetti","squero"]})));
  await visit("10");
  assert.equal(await page.getAttribute(".pw-next","href"),"#paths");
  await click(".pw-next");
  await click("[data-next-week]");
  assert.equal(await page.getAttribute("[data-pref=main][aria-pressed=true]","data-value"),"work");
  await click("[data-pref=main][data-value=trade]");
  await click('[data-pref=level][data-value="1"]');
  await click("[data-begin]");
  await click("[data-action=course-quiz]");
  for(const right of [1,2]){
    await click('[data-action=course-answer][data-index="'+right+'"]');
    await click("[data-action=course-next-q]");
  }
  await page.waitForSelector(".wk-go");
  assert.match(await page.getAttribute(".wk-go","href"),/#ginza$/);
  await snapshot("trade");
  await click(".wk-go");
  await page.waitForSelector(".lesson-head");
  assert.equal(new URL(page.url()).hash,"#ginza");
}
