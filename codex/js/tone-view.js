// Interactive view for Tone Calibration ("Say It Better").
// Pure client-side, offline-ready, zero external dependencies.

import { TONE_LABELS, TONE_SCENARIOS } from "./tone-calibration.js";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

let state = {
  index: 0,
  answers: {}, // { [scenarioId]: optionIndex }
  done: false,
};

// startIndex lets "continue" open the practice at the scenario the learner stopped on (clamped to what exists).
export const toneIndex = () => state.index;
export function renderToneCalibration(app, reset = false, startIndex = 0) {
  if (reset) {
    const start = Number.isInteger(startIndex) ? Math.max(0, Math.min(startIndex, TONE_SCENARIOS.length - 1)) : 0;
    state = { index: start, answers: {}, done: false };
  }
  if (state.done) {
    app.innerHTML = renderSummary();
    window.scrollTo(0, 0);
    return;
  }
  const item = TONE_SCENARIOS[state.index];
  const picked = state.answers[item.id];
  const answered = picked !== undefined;
  const total = TONE_SCENARIOS.length;
  const pct = Math.round(((state.index + (answered ? 1 : 0)) / total) * 100);
  const letters = ["A", "B", "C"];

  const optionsHtml = item.options
    .map((opt, idx) => {
      const isPicked = picked === idx;
      const isBest = opt.tone === "wellSaid";
      let cls = "opt tone-opt";
      if (answered) {
        if (isBest) cls += " correct tone-best";
        else if (isPicked) cls += " wrong tone-miss";
        else cls += " tone-dim";
      } else if (isPicked) {
        cls += " selected";
      }

      const badge = answered
        ? `<span class="tone-badge tone-badge-${opt.tone}">${esc(TONE_LABELS[opt.tone].zh)} · ${esc(TONE_LABELS[opt.tone].en)}</span>`
        : "";
      const feedback = answered
        ? `<p class="tone-verdict"><strong>${esc(opt.zh)}</strong><br><span class="muted">${esc(opt.verdictZh)}</span><br><span class="tone-verdict-en">${esc(opt.verdictEn)}</span></p>`
        : "";

      return `<button type="button" class="${cls}" data-action="tone-pick" data-idx="${idx}" ${answered ? "disabled" : ""}>
        <span class="letter">${letters[idx]}</span>
        <span class="tone-opt-body">
          ${badge}
          <span class="tone-en">${esc(opt.text)}</span>
          ${feedback}
        </span>
      </button>`;
    })
    .join("");

  const insightHtml = answered
    ? `<div class="tone-insight">
        <p class="section-kicker">KEY PHRASE · 高情商關鍵句型</p>
        <div class="tone-phrase-row">
          <p class="tone-key-phrase">${esc(item.keyPhrase)}</p>
          <button type="button" class="btn small" data-action="tone-copy" data-phrase="${esc(item.keyPhrase)}">複製句型</button>
        </div>
        <p class="tone-takeaway">${esc(item.takeawayZh)}</p>
        <p class="tone-takeaway-en muted">${esc(item.takeawayEn)}</p>
      </div>`
    : `<p class="muted tone-hint">先選一句你會實際發給外商主管或客戶的說法，選完立刻展開三種語氣對照解析。</p>`;

  const nextLabel = state.index === total - 1 ? "看 8 句總結與句型表 →" : "下一情境 →";

  app.innerHTML = `
    <div class="topbar">
      <div class="row">
        <button type="button" class="btn small" data-action="home">← 回首頁</button>
        <span class="tag">${esc(item.tag)}</span>
      </div>
      <span class="muted"><strong>${state.index + 1}</strong> / ${total}</span>
    </div>

    <section class="card tone-stage">
      <div class="bar tone-progress" aria-label="進度"><i style="width:${pct}%"></i></div>
      <header class="lesson-cover lc-tone"><p class="section-kicker">04 · TONE CALIBRATION</p>
      <h1>${esc(item.titleZh)}</h1></header>
      <p class="tone-subtitle">${esc(item.titleEn)}</p>

      <div class="tone-brief">
        <p class="tone-brief-zh">${esc(item.situationZh)}</p>
        <p class="tone-brief-en muted">${esc(item.situationEn)}</p>
      </div>

      <div class="tone-spectrum" aria-label="語氣光譜：太直白、剛好、過度客套">
        <div class="tone-spectrum-band" aria-hidden="true"></div>
        <div class="tone-spectrum-labels"><span>太直白</span><span>剛好</span><span>過度客套</span></div>
      </div>
      <p class="practice-cue">${answered ? "對照三句的語氣，再讀一次最合適的說法。" : "哪一句既清楚又得體？選一句，看看對方可能怎麼理解。"}</p>
      <div class="opts tone-opts" role="group" aria-label="語氣選項">
        ${optionsHtml}
      </div>

      ${insightHtml}

      <div class="row tone-actions">
        <button type="button" class="btn" data-action="tone-prev" ${state.index === 0 ? "disabled" : ""}>← 上一情境</button>
        <button type="button" class="btn primary" data-action="tone-next" ${!answered ? "disabled" : ""}>${nextLabel}</button>
      </div>
    </section>
  `;
  window.scrollTo(0, 0);
}

function renderSummary() {
  const total = TONE_SCENARIOS.length;
  const correct = TONE_SCENARIOS.filter((s) => {
    const idx = state.answers[s.id];
    return idx !== undefined && s.options[idx]?.tone === "wellSaid";
  }).length;

  const answered = TONE_SCENARIOS.filter(s => state.answers[s.id] !== undefined).length;
  const pending = total - answered;
  const rows = TONE_SCENARIOS.map(
    (s, i) => `
    <li class="tone-summary-item">
      <div class="tone-summary-head">
        <span class="tag">${String(i + 1).padStart(2, "0")} · ${esc(s.tag)}</span>
        <button type="button" class="btn small" data-action="tone-copy" data-phrase="${esc(s.keyPhrase)}">複製</button>
      </div>
      <h3>${esc(s.titleZh)}</h3>
      <p class="tone-pick-note">${state.answers[s.id] === undefined ? "這輪未作答" : "你選的語氣 · " + esc(TONE_LABELS[s.options[state.answers[s.id]].tone].zh)}</p>
      <p class="tone-key-phrase">${esc(s.keyPhrase)}</p>
      <p class="muted">${esc(s.takeawayZh)}</p>
    </li>`
  ).join("");

  return `
    <div class="topbar">
      <button type="button" class="btn small" data-action="home">← 回首頁</button>
      <button type="button" class="btn small" data-action="tone-reset">重新練習</button>
    </div>

    <section class="card tone-stage">
      <header class="lesson-cover lc-tone"><p class="section-kicker">TONE · 本輪回顧</p>
        <h1>語氣合適 ${correct} / ${answered} 題</h1></header>
      <p class="practice-cue">${pending ? `還有 ${pending} 題未作答，未列入本輪結果。` : correct === total ? "挑一句最常用的說法，換成自己的工作情境。" : "找一句太直接或太客套的回覆，對照下面的建議再說一次。"}</p>
      ${pending ? '<button class="btn primary" data-action="tone-resume">接著練未答題 →</button>' : ""}
      <ol class="tone-summary-list">${rows}</ol>
      <div class="row tone-actions">
        <button type="button" class="btn" data-action="home">回首頁</button>
        <button type="button" class="btn primary" data-action="tone-reset">再練一次</button>
      </div>
    </section>
  `;
}

export function toneAction(app, action, data, btn) {
  const item = TONE_SCENARIOS[state.index];
  if (action === "tone-resume") {
    const pending = TONE_SCENARIOS.findIndex(s => state.answers[s.id] === undefined);
    if (pending < 0) return;
    state.done = false;
    state.index = pending;
    renderToneCalibration(app);
    return;
  }
  if (action === "tone-pick" && item && state.answers[item.id] === undefined) {
    const idx = Number(data.idx);
    if (!Number.isNaN(idx) && item.options[idx]) {
      state.answers[item.id] = idx;
      renderToneCalibration(app);
      const verdict = app.querySelector(".tone-opts")?.children[idx];
      const note = verdict?.querySelector(".tone-verdict");
      if (note) {
        note.tabIndex = -1;
        note.focus({ preventScroll: true });
        verdict.scrollIntoView({ block: "center" });
      }
    }
    return;
  }
  if (action === "tone-next") {
    if (state.index < TONE_SCENARIOS.length - 1) {
      state.index += 1;
    } else {
      state.done = true;
    }
    renderToneCalibration(app);
    return;
  }
  if (action === "tone-prev" && state.index > 0) {
    state.index -= 1;
    renderToneCalibration(app);
    return;
  }
  if (action === "tone-reset") {
    renderToneCalibration(app, true);
    return;
  }

}
