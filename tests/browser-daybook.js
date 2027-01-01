// Run in a new Playwright page; progress for these checks stays in the test browser.
export default async function daybookFlow(page, base) {
  const check = (value, what) => { if (!value) throw Error(what); };
  const tab = async id => {
    await page.locator('[data-space="' + id + '"]').click();
    check(await page.locator('.day-tabs [aria-current=page]').getAttribute('data-space') === id, id);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + " overflow");
  };
  await page.goto(base + "/codex/");
  await page.waitForSelector(".day-tabs");
  check(await page.locator(".day-tabs a").count() === 5, "five tabs");
  check(await page.locator(".day-today .day-install").count() === 0, "no first visit prompt");
  await tab("explore");
  const {cities,cityHash}=await import("../codex/js/conversations.js");
  const atlas=await page.locator(".day-atlas a").evaluateAll(list=>list.map(a=>a.getAttribute("href")));
  check(atlas.length===cities.length && cities.every(c=>atlas.includes("conversation.html"+cityHash(c))), "complete atlas");
  await page.evaluate(()=>scrollTo(0,630));
  await tab("speak");
  await page.click("[data-say-today]");
  await page.waitForSelector(".ct-quick [data-ct=record]");
  await page.click(".ct-quick [data-ct=exit]");
  await tab("explore");
  check(await page.evaluate(()=>Math.abs(scrollY-630)<4), "atlas position");
  await tab("work");
  await page.click("[data-action=business-open]");
  await page.click("[data-action=ws-up]");
  await page.waitForSelector('.day-tabs [data-space=work][aria-current=page]');
  await tab("me");
  await page.click(".day-install summary");
  await page.click("[data-passport]");
  await page.waitForSelector(".passport-tally");
  await page.keyboard.press("Escape");
  await tab("today");
  await page.click(".day-rail [data-target=toeic]");
  await page.click("#toeic-mocks>summary");
  await page.waitForSelector("#nav-mock");
  await page.waitForSelector("#nav-listening-mock");
}
