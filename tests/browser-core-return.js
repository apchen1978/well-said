// Run with a fresh Playwright page (Asia/Taipei, fake microphone, service workers allowed).
// The core lessons on later days, sound that fails and recovers, the optional recording, and offline use.
export default async function coreReturn(page, base, snapshot = async () => {}) {
  const home = base + "/codex/";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("wellsaid.course.v1")));
  const open = async id => { await page.goto(home + "#learn/" + id.split(".")[0] + "/" + id); await page.waitForSelector(".depth"); };
  const visit = async time => {
    await page.clock.setFixedTime(new Date(time + "+08:00"));
    await page.goto(home + "?d=" + time.slice(5, 13));
    await page.waitForSelector("#nav-course");
  };
  const again = id => page.locator(`.return-plan [data-hash$="again.${id}"]`);
  const finish = async (id, picks) => {
    await open(id);
    if (!id.startsWith("reading")) await page.locator("[data-action=course-quiz]").first().click();
    for (const n of picks) { await page.locator(".cx-option").nth(n).click(); await page.locator("[data-action=course-next-q]").first().click(); }
    await page.waitForSelector(".cx-done");
  };
  const be = "grammar.beginner.1.1", mail = "reading.g-not-p7-12", third = "grammar.intermediate.1.1";
  await visit("2027-03-01T20:00:00");
  const later = minutes => page.clock.setFixedTime(new Date(`2027-03-01T20:${minutes}:00+08:00`));
  await finish(be, [0, 1, 2]);
  check(await page.locator(".depth-next", { hasText: "從明天起" }).count() === 1, "tomorrow not mentioned");
  await later("10"); await finish(mail, [3, 0]);
  await later("20"); await finish(third, [1, 0, 0, 0]);
  // A word lesson left unfinished keeps its place through every review below.
  await open("vocab.beginner.1.2").catch(() => {});
  await page.waitForSelector(".cx-word-card");
  const place = JSON.stringify((await stored()).last);

  await visit("2027-03-02T20:00:00");
  check(await again(be).count() === 1 && await again(mail).count() === 1, "day 2: reviews missing");
  check(await again(third).count() === 0, "day 2: more than two at once");
  await snapshot("day2-home");
  await again(mail).click();
  await page.waitForSelector(".depth-recall");
  check(await page.locator("details[open]").count() === 0, "review: answer or letter already open");
  check(await page.locator("details .cx-doc").count() === 1, "review: the letter is not there to check");
  await snapshot("day2-review");
  await page.click("[data-action=course-again-done]");
  await page.click(".cx-done [data-action=course-home]");
  await page.waitForSelector("#nav-course");
  check(await again(mail).count() === 0 && await again(be).count() === 1, "finished review still offered");
  check(await again(third).count() === 1, "the third lesson did not move up");
  check(JSON.stringify((await stored()).last) === place, "a review moved the place to continue");
  await visit("2027-03-08T20:00:00");
  check(await again(be).count() === 1, "day 8 is still inside the week");
  await visit("2027-03-09T20:00:00");
  check(await again(be).count() === 0, "the reminder outlived its week");
  await finish(be, [0, 1, 2]);
  await visit("2027-03-10T20:00:00");
  check(await again(be).count() === 0, "a redo started a new week");
  check(JSON.stringify(Object.keys((await stored())[be])) === '["done","score","at","first"]', "record shape changed");

  // Word cards come back through the existing queue, missed ones first.
  await open("vocab.beginner.1.1");
  await page.locator("[data-action=course-quiz]").click();
  await page.locator(".cx-option").evaluateAll(list => { const b = list.find(x => !/媽媽/.test(x.textContent)); b.click(); });
  await visit("2027-03-11T21:00:00");
  check(await page.locator(".return-plan", { hasText: "mother" }).count() === 1, "a missed word is not back the next day");

  // Sound: the file fails and there is no device voice, then the connection returns.
  await open("vocab.intermediate.3.2");
  await page.locator(".depth summary").nth(1).click();
  const say = page.locator(".depth-recall .depth-say");
  await page.evaluate(() => { window.realAudio = window.Audio; window.Audio = function () { const a = new window.realAudio("audio/missing.mp3"); return a; }; speechSynthesis.speak = u => setTimeout(() => u.onerror?.({ error: "synthesis-failed" })); });
  await say.click();
  await page.waitForSelector(".depth-fail");
  check(!/停止/.test(await say.innerText()), "a failed line still looks like it is playing");
  await page.evaluate(() => { window.Audio = window.realAudio; });
  await say.click();
  check(await page.locator(".depth-fail").count() === 0 && /停止/.test(await say.innerText()), "sound does not recover");
  await page.waitForFunction(() => !document.querySelector(".depth-say[aria-pressed=true]"), null, { timeout: 9000 });

  // Optional recording: nothing is asked for until the learner taps, and leaving clears it.
  await page.evaluate(() => { const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.mics = []; navigator.mediaDevices.getUserMedia = async o => { const s = await get(o); window.mics.push(s); return s; }; });
  await page.evaluate(id => { location.hash = "#learn/grammar/" + id; }, be);
  await page.waitForSelector("[data-action=course-quiz]");
  await page.locator("[data-action=course-quiz]").first().click();
  for (const n of [0, 1, 2]) { await page.locator(".cx-option").nth(n).click(); await page.locator("[data-action=course-next-q]").click(); }
  check(await page.evaluate(() => window.mics.length) === 0, "microphone opened by itself");
  await page.click("[data-action=course-take]");
  await page.click("[data-take=record]");
  await page.waitForSelector("[data-take=stop]");
  await page.waitForTimeout(900);
  await page.click("[data-take=stop]");
  await page.waitForSelector("[data-take=compare]");
  await snapshot("recorded");
  await page.click("[data-take=record]");
  await page.waitForSelector("[data-take=stop]");
  await page.locator(".cx-done-actions .cx-primary").click();
  await page.waitForFunction(() => window.mics.every(s => s.getTracks().every(t => t.readyState === "ended")));

  check(!errors.length, errors.join(", "));
}

export async function coreOffline(page, base) {
  const check = (ok, message) => { if (!ok) throw Error(message); };
  await page.goto(base + "/codex/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const line = "audio/depth-v1/";
  await page.goto(base + "/codex/#learn/vocab/vocab.beginner.1.1");
  await page.locator(".depth-recall summary").nth(1).click();
  const say = page.locator(".depth-recall .depth-say");
  await say.click();
  await page.waitForFunction(() => !document.querySelector(".depth-say[aria-pressed=true]"), null, { timeout: 9000 });
  await page.waitForTimeout(500);
  await page.context().setOffline(true);
  await page.reload();
  await page.locator(".depth-recall summary").nth(1).click();
  await say.click();
  await page.waitForTimeout(600);
  check(/停止/.test(await say.innerText()), "a line heard before is silent offline " + line);
  for (const hash of ["phrase/phrase.intermediate.1.2", "grammar/grammar.intermediate.1.1", "reading/reading.g-biz-d07"]) {
    await page.goto(base + "/codex/#learn/" + hash);
    await page.waitForSelector(".depth");
  }
  await page.context().setOffline(false);
}
