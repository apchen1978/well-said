import { HOME_LISTENING_MINUTES } from "../codex/js/listening-times.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flatten } from "../codex/js/scoring.js";
import { getListenRate, setListenRate } from "../codex/js/audio.js";
import { createRng } from "../codex/js/quick-form.js";
import {
  OFFICIAL_PAUSES,
  allowsReplay,
  buildOfficialSequence,
  isOfficialForm,
  listenProgressLabel,
  meanListeningMinutes,
  normalizeListenRate,
  playbackRateFor,
  progressForStep,
  remainingSeconds,
  sequenceSeconds
} from "../codex/js/official-listening.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));

function group(part, id, questions, extra = {}) {
  return {
    id,
    section: "listening",
    part,
    questions: questions.map((qid) => ({ id: qid, prompt: qid })),
    ...extra
  };
}

const manifest = {
  groups: {
    p1: { file: "audio/p1.mp3", durationSec: 12, questionClips: [] },
    p2: { file: "audio/p2.mp3", durationSec: 8 },
    talk: {
      file: "audio/talk.mp3",
      durationSec: 30,
      questionClips: [
        { id: "q1", file: "audio/q-q1.mp3", durationSec: 3, graphic: false },
        { id: "q2", file: "audio/q-q2.mp3", durationSec: 4, graphic: false }
      ]
    },
    map: {
      file: "audio/map.mp3",
      durationSec: 20,
      questionClips: [
        { id: "m1", file: "audio/q-m1.mp3", durationSec: 3, graphic: true }
      ]
    }
  }
};

test("official sequence uses 5s, 8s, and 12s pauses and does not split groups", () => {
  const groups = [
    group(1, "p1", ["photo"]),
    group(2, "p2", ["response"]),
    group(3, "talk", ["q1", "q2"]),
    group(4, "map", ["m1"], { image: "images/campus-route.svg" })
  ];
  const steps = buildOfficialSequence(groups, manifest);
  assert.deepEqual(steps.map((step) => [step.type, step.durationSec, step.groupId]), [
    ["audio", 12, "p1"],
    ["pause", OFFICIAL_PAUSES.item, "p1"],
    ["audio", 8, "p2"],
    ["pause", OFFICIAL_PAUSES.item, "p2"],
    ["audio", 30, "talk"],
    ["question", 3, "talk"],
    ["pause", OFFICIAL_PAUSES.question, "talk"],
    ["question", 4, "talk"],
    ["pause", OFFICIAL_PAUSES.question, "talk"],
    ["audio", 20, "map"],
    ["question", 3, "map"],
    ["pause", OFFICIAL_PAUSES.graphic, "map"]
  ]);
  assert.equal(OFFICIAL_PAUSES.item, 5);
  assert.equal(OFFICIAL_PAUSES.question, 12);
  assert.equal(OFFICIAL_PAUSES.graphic, 18);
  assert.equal(sequenceSeconds(steps), 12 + 5 + 8 + 5 + 30 + 3 + 12 + 4 + 12 + 20 + 3 + 18);
  assert.equal(remainingSeconds(steps, 4, 10), sequenceSeconds(steps) - (12 + 5 + 8 + 5) - 10);
  assert.equal(steps.filter((step) => step.groupId === "talk" && step.type === "question").length, 2);
});

test("official listening plays once at 1.0x and practice keeps the stored rate", () => {
  assert.equal(allowsReplay({ official: true, phase: "listening" }), false);
  assert.equal(allowsReplay({ official: true, phase: "reading" }), true);
  assert.equal(allowsReplay({ phase: "listening" }), true);
  assert.equal(playbackRateFor({ official: true }, 0.9), 1);
  assert.equal(playbackRateFor({ official: false }, 0.9), 0.9);
  assert.equal(normalizeListenRate(undefined), 1);
  assert.equal(normalizeListenRate(0.85), 1);
  assert.equal(normalizeListenRate(1.1), 1.1);
  for (const formId of ["quick-40", "quick-60", "form-a", "form-b", "form-c"]) assert.equal(isOfficialForm(formId), true);
  assert.equal(isOfficialForm("photo-pilot"), false);
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  assert.match(app, /真實節奏：每題只播一次，依真實節奏停頓/);
  assert.match(app, /id="listen-progress"/);
  assert.match(app, /依音檔/);
  assert.match(app, /if \(session\?\.official && session\.phase === "listening"\) return;/);
  assert.match(app, /allowsReplay\(session\)/);
  assert.match(app, /preservesPitch|player\.preservesPitch/);
  const player = readFileSync(new URL("../codex/js/audio.js", import.meta.url), "utf8");
  assert.match(player, /preservesPitch = true/);
  assert.match(player, /listen-rate\.v1/);
});

test("listen-rate key defaults to 1.0 and ignores the older speech-rate key", () => {
  const saved = new Map();
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, String(value))
  };
  assert.equal(getListenRate(), 1);
  setListenRate(0.9);
  assert.equal(getListenRate(), 0.9);
  setListenRate(0.85);
  assert.equal(getListenRate(), 0.9);
  saved.set("toeic950.voice.v1", JSON.stringify({ rate: 0.85 }));
  assert.equal(getListenRate(), 0.9);
});

test("official listening progress counts questions and does not use a countdown", () => {
  const groups = [
    group(1, "p1", ["photo"]),
    group(3, "talk", ["q1", "q2"]),
    group(4, "map", ["m1"], { image: "images/campus-route.svg" })
  ];
  assert.deepEqual(progressForStep(groups, { type: "audio", groupId: "talk" }), { current: 2, total: 4 });
  assert.deepEqual(progressForStep(groups, { type: "question", groupId: "talk", questionId: "q2" }), { current: 3, total: 4 });
  assert.deepEqual(progressForStep(groups, { type: "pause", groupId: "map", questionId: "m1" }), { current: 4, total: 4 });
  assert.equal(listenProgressLabel({ current: 12, total: 20 }), "聽力 第 12 / 20 題");
  const manifestFile = JSON.parse(readFileSync(new URL("../codex/audio/manifest.json", import.meta.url), "utf8"));
  const quick40 = meanListeningMinutes(bank, manifestFile, "quick-40", [1, 2, 3, 4, 5].map(createRng));
  const formA = meanListeningMinutes(bank, manifestFile, "form-a", [createRng(1)]);
  assert.ok(quick40 > 7 && quick40 < 10, quick40);
  assert.ok(formA > 35 && formA < 45, formA);
});

test("legacy quick sessions and history still open from their saved group ids", () => {
  for (const formId of ["quick-40", "quick-60"]) {
    const set = bank.meta.sets.find((item) => item.id === formId);
    const entry = { formId, groupIds: set.groupIds, answers: {}, phase: "listening" };
    const questions = flatten(bank, entry.groupIds);
    assert.equal(questions.length, formId === "quick-40" ? 40 : 60);
    assert.equal(allowsReplay(entry), true);
    assert.equal(entry.official, undefined);
  }
});

test("homepage listening estimates match the original seeded draws and recorded audio", () => {
  const manifest = JSON.parse(readFileSync(new URL("../codex/audio/manifest.json", import.meta.url), "utf8"));
  const samples = {
    "mini-core-1": 3, "mini-graphic-24": 3, "mini-listen-15": 5, "quick-40": 5, "quick-60": 5,
    "form-a": 1, "form-b": 1, "form-c": 1, "form-d": 1, "listen-full-1": 1, "listen-full-2": 1
  };
  const expected = {};
  for (const [id, count] of Object.entries(samples)) {
    const randomFns = Array.from({ length: count }, (_, index) => createRng(index + 1));
    expected[id] = Math.max(1, Math.round(meanListeningMinutes(bank, manifest, id, randomFns)));
  }
  assert.deepEqual(HOME_LISTENING_MINUTES, expected);
});
