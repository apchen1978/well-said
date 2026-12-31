// Run with a fresh Playwright page. Walks the deeper core lessons from the home page:
// try first, hints, sound, wrong answers, retry, all correct, next lesson, leaving half way.
export const LESSONS = [
  ["vocab", "beginner", "vocab.beginner.1.1"], ["vocab", "intermediate", "vocab.intermediate.3.2"],
  ["phrase", "beginner", "phrase.beginner.1.1"], ["phrase", "intermediate", "phrase.intermediate.1.2"],
  ["grammar", "beginner", "grammar.beginner.1.1"], ["grammar", "intermediate", "grammar.intermediate.1.1"],
  ["reading", "single", "reading.g-not-p7-12"], ["reading", "double", "reading.g-biz-d07"],
  ["vocab", "intermediate", "vocab.intermediate.4.3"], ["phrase", "beginner", "phrase.beginner.2.1"],
  ["grammar", "intermediate", "grammar.intermediate.1.2"], ["grammar", "intermediate", "grammar.intermediate.2.1"],
  ["reading", "trade", "reading.g-trade-r07"],
];
export default async function coreLessons(page, base, only = LESSONS, snapshot = async () => {}) {
  const home = base + "/codex/";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const act = name => page.locator(`#app [data-action=${name}]`);
  const fit = async label => check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ": sideways scroll");
  const closed = async label => check(await page.locator(".depth details[open], .depth-front details[open]").count() === 0, label + ": a hint or answer is already open");
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("wellsaid.course.v1") ?? "{}"));

  // Answer the quiz on screen from the app's own data; `wrong` answers get missed.
  async function quiz(id, wrong = 0) {
    for (let n = 0; await page.locator(".cx-done").count() === 0; n++) {
      check(n < 12, id + ": quiz never ends");
      const answer = await page.evaluate(async ({ id, n }) => {
        const c = await import("./js/course.js");
        const track = id.split(".")[0];
        const groups = track === "reading" ? (await (await fetch("data/questions.json")).json()).groups : null;
        const lesson = c.findLesson(c.trackLevels(track, groups), id);
        if (groups) { const q = groups.find(g => "reading." + g.id === id).questions[n]; return q.options[q.answer]; }
        if (lesson.topic) { const q = lesson.topic.quiz[n]; return q.options[q.answer]; }
        const item = lesson.items[n];
        return [item.term, item.meaning, item.key?.toLowerCase()].filter(Boolean);
      }, { id, n });
      const want = [answer].flat();
      const input = page.locator("#cx-spell-input");
      if (await input.count()) {
        await input.fill(n < wrong ? "wrong" : want[0]);
        await page.keyboard.press("Enter");
      } else {
        const options = page.locator(".cx-option");
        const texts = await options.evaluateAll(list => list.map(b => b.children[1].textContent.trim()));
        const right = texts.findIndex(t => want.includes(t));
        check(right >= 0, `${id}: no right option in ${texts}`);
        await options.nth(n < wrong ? (right + 1) % texts.length : right).click();
      }
      await page.waitForSelector(".cx-feedback");
      check(await page.locator(n < wrong ? ".cx-feedback.is-wrong" : ".cx-feedback.is-right").count() === 1, `${id}: wrong feedback on ${n + 1}`);
      await page.locator("#app .cx-qpanel [data-action=course-next-q], #app .cx-nav [data-action=course-next-q]").first().click();
    }
  }
  for (const [track, level, id] of only) {
    const cards = /^(vocab|phrase)/.test(id), reading = track === "reading";
    await page.goto(home);
    await page.waitForSelector("#nav-course");
    await page.locator(`#nav-course [data-action=course-open][data-track=${track}]`).first().click();
    await page.waitForSelector(".cx-tabs");
    await page.click(`.cx-tab[data-level=${level}]`);
    const link = page.locator(`.cx-lesson[data-hash$="/${id}"]`);
    await link.evaluate(el => { el.closest("details").open = true; });
    await link.click();
    await page.waitForSelector(".depth");
    await closed(id); await fit(id);
    const first = await page.locator(".depth .depth-goal").first().boundingBox();
    check(first.y < page.viewportSize().height, id + ": the goal is off the first screen");
    await snapshot(id, "1-start");

    if (cards) {
      check(await page.locator(".cx-term").count() === 0, id + ": word shown before trying");
      await act("course-cards").click();
      for (let i = 0; i < 5; i++) {
        check(await page.locator(".cx-term").count() === 0, id + ": card " + (i + 1) + " starts open");
        await page.locator(".depth-front summary").click();
        if (i === 0) await snapshot(id, "2-front");
        await act("course-open-card").press("Enter");
        await page.waitForSelector(".depth-use");
        check(await page.evaluate(() => document.activeElement?.classList.contains("cx-term")), id + ": focus not on the word");
        await fit(id + " card");
        if (i === 0) await snapshot(id, "3-card");
        if (i === 1) { await act("course-prev").click(); check(await page.locator(".depth-use").count() === 1, id + ": an opened card closed again"); await act("course-next").click(); }
        await act(i < 4 ? "course-next" : "course-compare").click();
      }
      await closed(id + " compare"); await fit(id + " compare"); await snapshot(id, "4-compare");
      // Sound: play, switch, stop.
      const says = page.locator(".depth-say:visible");
      await says.nth(0).click();
      check(/停止/.test(await says.nth(0).innerText()), id + ": no stop while playing");
      await says.nth(1).click();
      check(!/停止/.test(await says.nth(0).innerText()) && /停止/.test(await says.nth(1).innerText()), id + ": two lines at once");
      await says.nth(1).click();
      check(await page.locator(".depth-say[aria-pressed=true]").count() === 0, id + ": did not stop");
      await act("course-quiz").click();
    } else if (!reading) await act("course-quiz").first().click();
    if (reading) check(await page.locator(".depth-recall, .depth-rows").count() === 0, id + ": answers before the questions");

    // Leave half way: the place to continue stays, nothing is marked done.
    await page.goto(home); await page.waitForSelector("#nav-course");
    check((await stored()).last.lesson === id && !(await stored())[id], id + ": leaving changed the record");
    await page.locator(`[data-action=course-go][data-hash$="/${id}"]`).first().click();
    await page.waitForSelector(".depth");
    if (!reading) await act("course-quiz").first().click();
    await quiz(id, 1);
    check(await page.locator(".cx-done .cx-primary[data-action=course-retry]").count() === 1, id + ": a miss should offer another round first");
    await closed(id + " done"); await fit(id + " done");
    await act("course-retry").click();
    if (!reading) await act("course-quiz").first().click();
    await quiz(id);
    check(await page.locator(".cx-done .cx-primary[data-action=course-go]").count() === 1, id + ": all correct should lead to the next lesson");
    await snapshot(id, "5-done");
    const box = page.locator(".depth-write textarea");
    if (await box.count()) {
      await box.fill("my private words");
      check(!await page.evaluate(() => JSON.stringify(localStorage).includes("private words")), id + ": typing was stored");
    }
    for (const s of await page.locator(".cx-done .depth summary").all()) if (await s.isVisible()) await s.click();
    await fit(id + " open"); await snapshot(id, "6-open");
    const small = await page.evaluate(() => [...document.querySelectorAll(".depth button, .depth summary, .cx-nav button, .cx-done-actions button")].filter(b => b.offsetParent && b.getBoundingClientRect().height < 43.5).map(b => b.textContent.trim().slice(0, 20)));
    check(!small.length, id + ": small targets " + small);
    await page.locator(".cx-done-actions [data-action=course-go].cx-primary").click();
    await page.waitForSelector(".cx-lesson-page");
    check((await stored()).last.lesson !== id && (await stored())[id].done, id + ": next lesson");
  }
  check(!errors.length, errors.join(", "));
}
