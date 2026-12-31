// Run with a fresh Playwright page in Asia/Taipei. Keep the same browser storage across visits.
export default async function returnVisit(page, base, snapshot = async () => {}) {
  const home = base + "/codex/";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const plan = page.locator(".return-plan");
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const visit = async time => {
    await page.clock.setFixedTime(new Date(time + "+08:00"));
    await page.goto(home);
    await page.waitForSelector("#nav-course");
  };
  async function finishRound() {
    for (let i = 0; i < 40; i++) {
      if (await page.locator(".cx-done").count()) return;
      await page.locator(".cx-lesson-page").locator(
        '[data-action=course-next], [data-action=course-quiz], [data-action=course-next-q], [data-action=course-answer]:enabled, [data-action=course-spell-skip]'
      ).first().click();
    }
    throw Error("lesson did not finish");
  }
  await visit("2026-12-31T20:00:00");
  check(await plan.count() === 0, "invented a first-visit record");
  await page.locator('[data-action=course-open][data-track=vocab]').first().click();
  await page.click(".cx-continue");
  await page.waitForSelector(".cx-lesson-page");
  await page.clock.setFixedTime(new Date("2026-12-31T20:04:00+08:00"));
  await finishRound();
  const next = await page.locator(".cx-done-actions [data-hash]").first().getAttribute("data-hash");
  const history = () => page.evaluate(() => localStorage.getItem("wellsaid.course.srs.v1"));
  const before = await history();
  await visit("2027-01-01T08:00:00");
  check((await plan.innerText()).includes("昨天練過"), "lost yesterday");
  check(!(await plan.innerText()).includes("20:04"), "should not wait until evening");
  check(await plan.locator('[data-hash$="/review"]').count() === 1, "missing morning review");
  check(before === await history(), "visit changed due dates");
  await snapshot("morning");
  await plan.locator('[data-hash="'+next+'"]').click();
  check(page.url().endsWith(next), "wrong next lesson");
  await page.waitForSelector(".cx-lesson-page");
  await visit("2027-01-01T20:05:00");
  check((await plan.innerText()).includes("繼續上次"), "lost unfinished lesson");
  await snapshot("evening");
  await plan.locator('[data-hash$="/review"]').click();
  await page.waitForSelector(".cx-question");
  await finishRound();
  await page.goto(home);
  await plan.waitFor();
  check((await plan.innerText()).includes("已複習 5 項"), "wrong review count");
  check(await plan.locator("[data-hash]").getAttribute("data-hash") === next, "review displaced the lesson");
  await snapshot("complete");
  check(!errors.length, errors.join(", "));
}
