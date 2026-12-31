import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dayKey, loadDaily, saveDaily, addMinutes, lessonMinutes, streak, weekDays, nextGoal, goalHtml, goalNoteHtml, DAILY_KEY, DEFAULT_GOAL } from "../codex/js/course-goal.js";

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const at = (y, mo, d, h = 12) => new Date(y, mo - 1, d, h).getTime();

test("lesson time is real elapsed time, capped so an idle tab does not count", () => {
  const start = at(2026, 12, 16, 9);
  assert.equal(lessonMinutes(start, start + 4 * 60000, 5), 4);
  assert.equal(lessonMinutes(start, start + 90 * 60000, 5), 10);
  assert.equal(lessonMinutes(start, start + 90 * 60000, 40), 30);
  assert.equal(lessonMinutes(start, start - 1000, 5), 0);
});

test("minutes add up per local day and old days are pruned", () => {
  const daily = { goal: 10, days: { "2026-09-01": 5 } };
  addMinutes(daily, 3.25, at(2026, 12, 16));
  addMinutes(daily, 4, at(2026, 12, 16, 22));
  assert.equal(daily.days["2026-12-16"], 7.3);
  assert.equal(daily.days["2026-09-01"], undefined);
  addMinutes(daily, 0.01, at(2026, 12, 18));
  assert.equal(daily.days["2026-12-18"], 0.1);
  addMinutes(daily, 0, at(2026, 12, 17));
  assert.equal(daily.days["2026-12-17"], undefined);
});

test("streak counts back from today, or from yesterday while today is still empty", () => {
  const daily = { goal: 10, days: { "2026-12-13": 2, "2026-12-14": 12, "2026-12-15": 6 } };
  assert.deepEqual(streak(daily, at(2026, 12, 16)), { count: 3, today: false });
  daily.days["2026-12-16"] = 1;
  assert.deepEqual(streak(daily, at(2026, 12, 16)), { count: 4, today: true });
  assert.deepEqual(streak(daily, at(2026, 12, 18)), { count: 0, today: false });
});

test("the week strip marks met and partial days, ending with today", () => {
  const daily = { goal: 10, days: { "2026-12-14": 12, "2026-12-15": 3 } };
  const week = weekDays(daily, at(2026, 12, 16));
  assert.equal(week.length, 7);
  assert.equal(week[6].key, "2026-12-16");
  assert.equal(week[6].label, "今");
  assert.equal(week.find((d) => d.key === "2026-12-14").met, true);
  assert.equal(week.find((d) => d.key === "2026-12-15").met, false);
  assert.match(goalHtml(daily, at(2026, 12, 16)), /今天 0 \/ 10 分鐘[\s\S]*連續 2 天 · 今天學一課就接上/);
});

test("goal cycles 3 → 5 → 10 → 15 → 20 → 3 and storage survives bad data", () => {
  assert.deepEqual([3, 5, 10, 15, 20].map(nextGoal), [5, 10, 15, 20, 3]);
  const s = memory();
  assert.deepEqual(loadDaily(s), { goal: DEFAULT_GOAL, days: {} });
  s.setItem(DAILY_KEY, "{bad json");
  assert.deepEqual(loadDaily(s), { goal: DEFAULT_GOAL, days: {} });
  saveDaily({ goal: 15, days: { [dayKey(at(2026, 12, 16))]: 16 } }, s);
  const back = loadDaily(s);
  assert.equal(back.goal, 15);
  assert.match(goalHtml(back, at(2026, 12, 16)), /今日目標達成/);
  assert.match(goalNoteHtml(back, at(2026, 12, 16)), /今日目標達成 ✓/);
  assert.match(goalNoteHtml({ goal: 10, days: { "2026-12-16": 6.4 } }, at(2026, 12, 16)), /已學 <b>6<\/b> 分鐘 · 離目標還差 4 分鐘/);
  assert.match(goalNoteHtml({ goal: 10, days: { "2026-12-16": 0.1 } }, at(2026, 12, 16)), /不到 1/);
});

test("lessons record time once, the home today row shows the strip, and the module is cached offline", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /startedAt: Date\.now\(\), timed: false/);
  assert.match(view, /if \(!st\.timed\) \{\s*st\.timed = true;/);
  assert.match(view, /\$\{goalHtml\(\)\}/);
  assert.match(view, /case "course-goal":/);
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  assert.match(sw, /"js\/course-goal\.js"/);
});

test("the conversation finish screen shows seven days and today's total", async () => {
  const { weekStripHtml, dayKey } = await import("../codex/js/course-goal.js");
  const now = new Date(2026, 11, 27, 12).getTime(), day = 86400000;
  const daily = { goal: 10, days: { [dayKey(now)]: 4, [dayKey(now - day)]: 12 } };
  const html = weekStripHtml(daily, now);
  assert.equal(html.match(/<li /g).length, 7);
  assert.equal(html.match(/is-on/g).length, 2);
  assert.match(html, /連續 2 天/);
  assert.match(html, /今天 4 分鐘 \/ 目標 10 分鐘/);
  assert.match(weekStripHtml({ goal: 5, days: { [dayKey(now)]: 6 } }, now), /今天開始累積.*目標達成/);
});
