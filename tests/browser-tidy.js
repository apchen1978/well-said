// Run with a fresh Playwright page. Today leads with one line to say; My page keeps everything in three groups.
export default async function tidy(page, base, snapshot = async () => {}) {
  const home = base + "/codex/";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const shown = s => page.locator(s).first().isVisible();
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".today-more");
  check(await shown(".cover-start"), "today's line is missing");
  for (const s of [".ev-paths", ".pw-invite", ".learning-paths"]) check(!await shown(s), s + " is back on the first screen");
  const more = page.locator(".today-more");
  await more.press("Enter");
  check(await more.getAttribute("aria-expanded") === "true", "more does not say it is open");
  for (const s of [".ev-paths", ".pw-invite", ".rl-door", ".learning-paths", ".today-doors .ev-door"]) check(await shown(s), s + " cannot be reached");
  await snapshot("more");
  await page.click(".learning-paths [data-action=toggle-calls]");
  check(await shown("#home-speaking"), "calls do not open");

  // A chosen route returns to the top of the day.
  await page.click(".pw-invite");
  await page.click("[data-value=travel]");
  await page.click("[data-save]");
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".cover-copy .pw-shortcut");

  await page.locator('a[href="#me"]').last().click();
  await page.waitForSelector(".me-shelf");
  check(await page.locator(".me-shelf h2").count() === 3, "three groups expected");
  for (const s of [".vd-door", ".folio-door", ".ev-door", "[data-action=mk-saved]", ".pw-settings-link", "[data-to-strengths]", 'a[href="conversation.html#review"]', "[data-passport]"]) check(await page.locator(".journey " + s).count() === 1, s + " lost or doubled");
  const faint = await page.evaluate(() => {
    const light = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const rgb = s => s.match(/[\d.]+/g).map(Number);
    return [...document.querySelectorAll(".me-shelf :is(strong,span,h2)")].filter(e => {
      let box = e; while (box && !(rgb(getComputedStyle(box).backgroundColor)[3] ?? 1)) box = box.parentElement;
      const a = light(rgb(getComputedStyle(e).color).slice(0, 3)), b = light(rgb(getComputedStyle(box ?? document.body).backgroundColor).slice(0, 3));
      return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5;
    }).map(e => e.textContent);
  });
  check(!faint.length, "hard to read: " + faint);
  check(await page.evaluate(() => [...document.querySelectorAll(".me-shelf :is(a,button)")].every(e => e.getBoundingClientRect().height >= 44)), "small target");
  await page.click("[data-to-strengths]");
  check(await page.evaluate(() => document.querySelector(".me-strengths").getBoundingClientRect().top < innerHeight / 2), "strengths not reached");
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways scroll");
  await page.evaluate(() => scrollTo(0, 0));
  await page.click(".folio-door");
  await page.waitForSelector(".fp");
  check(!errors.length, errors.join(", "));
}
