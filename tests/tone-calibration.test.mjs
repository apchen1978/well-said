import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TONE_LABELS, TONE_SCENARIOS } from "../codex/js/tone-calibration.js";

test("tone calibration has 8 bilingual scenarios, each with blunt/hedgy/wellSaid options", () => {
  assert.equal(TONE_SCENARIOS.length, 8);
  const wellSaidPositions = new Set();
  for (const s of TONE_SCENARIOS) {
    assert.ok(s.id && s.tag && s.titleEn && s.titleZh && s.situationEn && s.situationZh);
    assert.ok(s.keyPhrase && s.takeawayZh && s.takeawayEn);
    assert.equal(s.options.length, 3);
    const tones = new Set(s.options.map((o) => o.tone));
    assert.deepEqual(tones, new Set(["blunt", "hedgy", "wellSaid"]));
    wellSaidPositions.add(s.options.findIndex((o) => o.tone === "wellSaid"));
    for (const o of s.options) {
      assert.ok(TONE_LABELS[o.tone]);
      assert.ok(o.text && o.zh && o.verdictZh && o.verdictEn);
    }
  }
  // Ensure the Well Said option is distributed across all 3 positions (not guessable)
  assert.equal(wellSaidPositions.size, 3);
});

test("home page links to Tone Calibration and offline shell caches its modules", () => {
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  assert.match(app, /data-action="tone-open"/);
  assert.match(sw, /"js\/tone-calibration\.js"/);
  assert.match(sw, /"js\/tone-view\.js"/);
});

test("resuming at the last scenario counts only this round and keeps the answer when filling gaps", async () => {
  const {renderToneCalibration, toneAction, toneIndex} = await import("../codex/js/tone-view.js");
  const previous = globalThis.window;
  const app = {querySelector: () => null};
  globalThis.window = {scrollTo() {}};
  try {
    renderToneCalibration(app, true, 7);
    for (const index of [7,0,1,2,3,4,5,6]) {
      assert.equal(toneIndex(), index);
      const idx = TONE_SCENARIOS[index].options.findIndex(o => o.tone === "wellSaid");
      toneAction(app, "tone-pick", {idx});
      toneAction(app, "tone-next", {});
      if (index === 7) {
        assert.match(app.innerHTML, /語氣合適 1 \/ 1 題/);
        assert.match(app.innerHTML, /還有 7 題未作答/);
        toneAction(app, "tone-resume", {});
      }
    }
    toneAction(app, "tone-next", {});
    assert.match(app.innerHTML, /語氣合適 8 \/ 8 題/);
    assert.doesNotMatch(app.innerHTML, /tone-resume/);
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
