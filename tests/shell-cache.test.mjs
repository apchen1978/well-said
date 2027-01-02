import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
const shell = [...worker.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);

test("install precache is the app shell and data, not photos or speech files", () => {
  assert.match(worker, /const CACHE = "toeic950-codex-v309"/);
  for (const file of ["ai-guide.css","js/ai-guide.js","triangle.html","triangle.css","js/triangle.js","js/two-tables.js","js/triangle-model.js","js/back-to-table.js","js/counter-room.js","js/counter-wire.js"]) assert.ok(shell.includes(file), file);
  for (const file of ["london.css","deal-guide.css","js/coach-evidence.js","js/deal-guide.js","js/deal-progress.js","js/review-brief.js","js/market-fx.js","js/ohio-coach.js","js/order-coach.js","js/mia-funding.js","js/alternatives.js","alternatives.css","js/deal-ticket.js","js/london.js","js/radar-terms.js","js/radar-briefs.js","js/buyers.js","js/buyer-table.js","mia.html","mia.css","js/mia.js","js/table-session.js","js/table-model.js","js/mia-bridge.js","js/mia-engine.js","negotiation.html","negotiation.css","js/negotiation.js","js/negotiation-rules.js"]) assert.ok(shell.includes(file), file);
  assert.match(worker, /const files = SHELL\.map\(.*cache: "no-cache"/);
  assert.match(worker, /cache\.addAll\(files\)/);
  assert.doesNotMatch(worker, /manifest\.groups/);
  for (const file of [
    "index.html", "styles.css", "manifest.webmanifest",
    "js/app.js", "js/site-share.js", "js/business-scenarios.js", "js/business-view.js", "js/entry-levels.js", "js/entry-vocab.js", "js/entry-phrases.js", "js/entry-grammar.js", "js/vocabulary.js", "js/grammar.js", "js/vocab-picks.js", "js/preexam.js", "js/srs.js", "js/listening-lessons.js", "js/audio.js", "js/scoring.js", "js/skills.js", "js/timer.js", "js/quick-form.js", "js/official-listening.js", "js/listening-times.js", "js/mock-section.js", "js/graphic.js", "js/tips.js", "js/pace.js", "js/abilities.js", "js/choice-legacy.js",
    "js/reading-rotation.js", "js/industry-packs.js", "js/level-guide.js", "js/motion.js", "js/resume.js", "data/questions.json", "audio/manifest.json"
  ]) assert.ok(shell.includes(file), file);
  assert.equal(shell.some((item) => item.startsWith("images/")), false);
  assert.equal(shell.some((item) => item.endsWith(".mp3")), false);
});

test("images and audio are cached on demand, including mobile byte ranges", () => {
  assert.match(worker, /function cacheFirstMedia/);
  assert.match(worker, /status: 206/);
  assert.match(worker, /png\|jpe\?g\|webp\|gif\|svg\|mp3/);
  assert.match(worker, /request\.mode === "navigate"/);
});

test("site root redirects to codex without registering a service worker", () => {
  const root = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(root, /url=codex\//);
  assert.match(root, /location\.replace\("codex\/"\)/);
  assert.doesNotMatch(root, /serviceWorker/);
  assert.doesNotMatch(root, /questions\.json/);
  assert.doesNotMatch(root, /googleapis|gstatic|youtube|fonts\.google/i);
});

test("vocabulary lists vacancy once and the home page has no internal asset note", () => {
  const vocabulary = readFileSync(new URL("../codex/js/vocabulary.js", import.meta.url), "utf8");
  const heads = [...vocabulary.matchAll(/^\s*\[(?:'([^']+)'|"([^"]+)")\s*,/gm)].map((match) => match[1] || match[2]);
  assert.equal(heads.filter((word) => word === "vacancy").length, 1);
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  assert.doesNotMatch(app, /官方題庫到貨/);
  assert.doesNotMatch(app, /素材核對/);
});

test("the first paint shows the home illustration and updates do not interrupt a lesson", () => {
  const page = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  assert.match(page, /class="brand-gold">Well Said/);
  assert.match(page, /life-taipei-480\.webp[^>]*fetchpriority="high"/);
  assert.match(page, /href="conversation\.html#city-taipei" class="postcard-link"/);
  assert.match(page, /life-taipei\.webp 960w[^>]*alt="[^"]*台北 101[^"]*蛋餅/);
  assert.match(page, /<b>台北<\/b><i lang="en">Taipei/);
  assert.doesNotMatch(page, /載入中|location\.reload|confirm\(/);
  assert.match(page, /registration\.update\(/);
  assert.match(worker, /await cache\.addAll\(files\);\s+await self\.skipWaiting\(\)/);
});

test("the first paint keeps the same three routes and business links reach all negotiation scenes", () => {
  const page = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  assert.match(page, /class="learning-paths"/);
  assert.match(page, /<template id="studio-entry">\s*<a class="negotiation-feature" href="\.\/negotiation\.html"/);
  assert.match(page, /商務談判實戰室/);
  assert.ok(app.includes("${studioLink}"));
  const css = readFileSync(new URL("../codex/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.negotiation-feature:focus-visible/);
  assert.match(page, /href="#business"/);
  assert.match(app, /id="business"/);
  assert.match(app, /class="btn primary small negotiation-shortcut" href="\.\/negotiation\.html"/);
  assert.ok(app.includes("${homePaths}"));
  for(const ep of [1,2,3,4])assert.ok(app.includes("negotiation.html?ep="+ep));
  assert.equal((app.match(/data-action="work-scene"/g)||[]).length,2);
  for (const suffix of ["", "-480"]) {
    const bytes = readFileSync(new URL(`../codex/images/life-london-cafe${suffix}.webp`, import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    assert.ok(bytes.length < 120_000, "cover image budget");
  }
});

test("the first visit guide links to today's practice, the business picker and the existing passport", () => {
  const html = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  assert.match(html, /class="start-tag"[^>]+aria-controls="start-guide"/);
  const guide = html.match(/<dialog id="start-guide"[^>]*>([\s\S]*?)<\/dialog>/)[1];
  assert.deepEqual([...guide.matchAll(/data-start="([a-z]+)"/g)].map(m=>m[1]),["close","speak","work","passport"]);
  assert.match(guide, /href="#business"/);
  assert.match(guide, /新手導讀|今天想怎麼練/);
  assert.ok(shell.includes("js/city-cover.js") && shell.includes("city.css"));
});
