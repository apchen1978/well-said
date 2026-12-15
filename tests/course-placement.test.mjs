import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { trackLevels } from "../codex/js/course.js";
import { buildPlacement, placementResult, spread, savePlacement, loadPlacement, PLACEMENT_KEY } from "../codex/js/course-placement.js";

const seeded = (seed = 7) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test("vocabulary check: 12 questions, 4 per level from easy to hard, each with one right meaning", () => {
  const levels = trackLevels("vocab");
  const qs = buildPlacement("vocab", levels, seeded());
  assert.equal(qs.length, 12);
  assert.deepEqual(qs.map((q) => q.level), [...Array(4).fill("beginner"), ...Array(4).fill("intermediate"), ...Array(4).fill("advanced")]);
  for (const q of qs) {
    assert.equal(q.options.length, 4, q.prompt);
    assert.equal(new Set(q.options).size, 4, q.prompt);
    assert.ok(q.answer >= 0 && q.answer < 4, q.prompt);
    const item = levels.flatMap((l) => l.units.flatMap((u) => u.lessons.flatMap((x) => x.items))).find((w) => w.term === q.prompt);
    assert.equal(q.options[q.answer], item.meaning, q.prompt);
  }
});

test("grammar check: 9 questions, 3 per level, the answer still points at the original right option", () => {
  const levels = trackLevels("grammar");
  const qs = buildPlacement("grammar", levels, seeded(11));
  assert.equal(qs.length, 9);
  const pool = levels.flatMap((l) => l.units.flatMap((u) => u.lessons.flatMap((x) => x.topic.quiz)));
  for (const q of qs) {
    const src = pool.find((p) => p.q === q.prompt);
    assert.equal(q.options[q.answer], src.options[src.answer], q.prompt);
  }
  assert.deepEqual(buildPlacement("reading", levels), []);
});

test("spread samples the whole list, not just the start", () => {
  const picks = spread([...Array(100).keys()], 4, () => 0);
  assert.deepEqual(picks, [0, 25, 50, 75]);
  assert.deepEqual(spread([1, 2], 4), [1, 2]);
});

test("suggestion = first level that is not yet comfortable; 'not sure' counts as not known", () => {
  const levels = trackLevels("vocab");
  const qs = buildPlacement("vocab", levels, seeded());
  const answer = (rightPerBand) => qs.map((q, i) => (i % 4) < rightPerBand[["beginner", "intermediate", "advanced"].indexOf(q.level)] ? q.answer : -1);
  assert.equal(placementResult(qs, answer([1, 0, 0]), levels).level, "beginner");
  assert.equal(placementResult(qs, answer([4, 2, 0]), levels).level, "intermediate");
  assert.equal(placementResult(qs, answer([3, 3, 1]), levels).level, "advanced");
  const top = placementResult(qs, answer([4, 4, 4]), levels);
  assert.equal(top.level, "advanced");
  assert.equal(top.allPassed, true);
  assert.deepEqual(top.bands.map((b) => [b.label, b.right, b.total]), [["初級", 4, 4], ["中級", 4, 4], ["進階", 4, 4]]);
});

test("the result is stored per track and survives bad data", () => {
  const s = memory();
  assert.deepEqual(loadPlacement(s), {});
  s.setItem(PLACEMENT_KEY, "{oops");
  assert.deepEqual(loadPlacement(s), {});
  savePlacement("vocab", { level: "intermediate", allPassed: false, bands: [{ id: "beginner", label: "初級", right: 4, total: 4, pass: true }] }, s, 1000);
  assert.deepEqual(loadPlacement(s).vocab, { level: "intermediate", allPassed: false, bands: [{ id: "beginner", right: 4, total: 4 }], at: 1000 });
});

test("placement is routed, offered on the track page and on a new visitor's home, and cached offline", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /lessonId === "placement" && PLACEMENT_TRACKS\.has\(trackId\)/);
  assert.match(view, /\$\{placementCard\(track, levels, progress\)\}/);
  assert.match(view, /data-hash="#learn\/vocab\/placement"/);
  assert.match(view, /data-index="-1">不知道，下一題/);
  assert.match(view, /case "course-place-start":\s*rememberLevel\(d\.track, d\.level\);/);
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  assert.match(sw, /"js\/course-placement\.js"/);
});
