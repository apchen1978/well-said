// Run with a fresh Playwright page in Asia/Taipei. "Say it again" over several days, with another
// course left unfinished: the review must not take its place or come round again.
export default async function lessonAgain(page, base, snapshot = async () => {}) {
  const home = base + "/codex/";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const visit = async time => {
    await page.clock.setFixedTime(new Date(time + "+08:00"));
    await page.goto(home);
    await page.waitForSelector("#nav-course");
  };
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("wellsaid.course.v1")));
  const again = page.locator(".return-plan [data-hash$='again.biz.intermediate.quote']");
  async function finishQuote() {
    await page.goto(home + "#learn/biz/biz.intermediate.quote");
    await page.locator("[data-action=course-quiz]").first().click();
    for (const right of [1, 2]) {
      await page.click(`[data-action=course-answer][data-index="${right}"]`);
      await page.click("[data-action=course-next-q]");
    }
    await page.waitForSelector(".cx-done");
  }

  await visit("2027-03-01T20:00:00");
  const promise = page.locator(".depth-next", { hasText: "明天首頁會出現" });
  await finishQuote();
  check(await promise.count() === 1, "first finish: tomorrow not mentioned");
  const first = (await stored())["biz.intermediate.quote"].first;
  check(Boolean(first), "first completion not kept");
  // Another course, opened and left unfinished.
  await page.goto(home + "#learn/vocab/vocab.beginner.1.2");
  await page.waitForSelector(".cx-word-card");
  const place = JSON.stringify((await stored()).last);

  await visit("2027-03-02T20:00:00");
  check(await again.count() === 1, "day 2: no review offered");
  await snapshot("day2-home");
  await again.click();
  await page.waitForSelector(".depth-recall");
  check(await page.locator(".depth details[open]").count() === 0, "answer shown before recall");
  check(JSON.stringify((await stored()).last) === place, "opening the review moved the continue place");
  await snapshot("day2-review");
  await page.click("[data-action=course-again-done]");
  await page.click(".cx-done [data-action=course-home]");
  await page.waitForSelector("#nav-course");
  check(await again.count() === 0, "review offered again the same day");
  check(JSON.stringify((await stored()).last) === place, "finishing the review moved the continue place");
  check(await page.locator(".return-plan [data-hash$='vocab.beginner.1.2']").count() === 1, "unfinished lesson no longer offered");
  await snapshot("day2-after");
  await finishQuote();
  check(await promise.count() === 0, "reviewed, yet tomorrow is still promised");
  await visit("2027-03-02T21:00:00");

  for (const day of ["03", "04"]) {
    await visit(`2027-03-${day}T20:00:00`);
    check(await again.count() === 0, `day ${day}: review came back`);
  }
  // A full redo later must not start a new week.
  await finishQuote();
  check(await promise.count() === 0, "later redo promises a reminder");
  check((await stored())["biz.intermediate.quote"].first === first, "redo moved the first date");
  await visit("2027-03-05T20:00:00");
  check(await again.count() === 0, "redo restarted the reminder");
  // The coffee line's review is promised only when it really arrives by tomorrow.
  const coffee = page.locator(".depth-next", { hasText: "明天這個時間以後" });
  async function finishCoffee() {
    await page.goto(home + "conversation.html#coffee");
    await page.reload();
    await page.waitForSelector(".steps");
    while (await page.locator("[data-do=next]").count()) await page.click("[data-do=next]");
    await page.click("#check summary");
    await page.click("[data-do=finish]");
    await page.waitForSelector(".depth-next");
  }
  await finishCoffee();
  check(await coffee.count() === 1, "coffee: first finish does not mention tomorrow");
  await page.clock.setFixedTime(new Date("2027-03-07T21:00:00+08:00"));
  await page.goto(home + "conversation.html#recall");
  await page.click("#check summary");
  await page.click("[data-do=good]");
  await finishCoffee();
  check(await coffee.count() === 0, "coffee: rated for days later, yet tomorrow is promised");

  // A learner whose record predates `first`: redoing it must not open a new week.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("wellsaid.course.v1"));
    data["biz.intermediate.quote"] = { done: true, score: 1, at: "2027-02-01T12:00:00.000Z" };
    localStorage.setItem("wellsaid.course.v1", JSON.stringify(data));
  });
  await finishQuote();
  check(await promise.count() === 0, "old learner is promised a reminder");
  await visit("2027-03-09T20:00:00");
  check(await again.count() === 0, "old learner's week restarted");
  check(!errors.length, errors.join(", "));
}
