// 商務說與寫的畫面與互動（計時、錄音、草稿）。資料在 speak-write.js。錄音只存在記憶體，離開頁面就消失。
import { SW_WRITING, SW_SPEAKING } from "./speak-write.js";

const esc = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lines = (list) => list.map((line) => (line === "" ? "<br>" : `<span>${esc(line)}</span><br>`)).join("");
export const findSwItem = (id) => [...SW_WRITING, ...SW_SPEAKING].find((item) => item.id === id);
const wordCount = (text) => (String(text).trim().match(/\S+/g) ?? []).length;

let timerHandle = 0;
let recorder = null;
let stream = null;
let recordingSession = 0;
let lastUrl = "";

export function stopAll() {
  recordingSession += 1;
  if (timerHandle) clearInterval(timerHandle);
  timerHandle = 0;
  try { if (recorder && recorder.state !== "inactive") recorder.stop(); } catch { /* already stopped */ }
  recorder = null;
  if (stream) { stream.getTracks().forEach((track) => track.stop()); stream = null; }
}

const TRADE_HEAD = '<li class="sw-group"><h3>Trade English 貿易英文 <span class="muted">· 詢價、報價、付款、出貨、客訴</span></h3></li>';
const GENERAL_HEAD = '<li class="sw-group sw-group-secondary"><h3>General Workplace <span class="muted">· 一般職場寫作與口說</span></h3></li>';
function withTradeHead(items, render) {
  const general = items.filter((item) => item.group !== "trade").map(render).join("");
  const trade = items.filter((item) => item.group === "trade").map(render).join("");
  return trade ? `${TRADE_HEAD}${trade}${GENERAL_HEAD}${general}` : general;
}

export function swListHtml(drafts) {
  const writing = withTradeHead(SW_WRITING, (item) => {
    const draft = drafts?.[item.id];
    const badge = draft ? ` <span class="muted">· 已有草稿（${wordCount(draft)} 字）</span>` : "";
    return `<li><button type="button" class="btn sw-item-btn" data-action="sw-item" data-id="${esc(item.id)}"><b>${esc(item.title)}</b><span class="zh-opt" lang="zh-Hant">${esc(item.titleZh)} · ${item.kind === "essay" ? "短文" : "email"} · 約 ${item.minutes} 分${badge}</span></button></li>`;
  });
  const speaking = withTradeHead(SW_SPEAKING, (item) => `<li><button type="button" class="btn sw-item-btn" data-action="sw-item" data-id="${esc(item.id)}"><b>${esc(item.title)}</b><span class="zh-opt" lang="zh-Hant">${esc(item.titleZh)} · 準備 ${item.prepSec} 秒、說 ${item.speakSec} 秒</span></button></li>`);
  return `<div class="page-head-row"><button type="button" class="btn small" data-action="home">← 回首頁</button></div>
    <section class="card sw-header-card"><header class="lesson-cover lc-studio"><p class="section-kicker">02 · SPEAK &amp; WRITE</p><h1>商務說與寫</h1></header>
      <p class="practice-cue">選一道題，先試著回答，再對照範例自評。</p>
      <div class="lesson-paths"><button class="btn" data-action="practice-jump" data-target="sw-writing">寫回信或短文 ↓</button><button class="btn" data-action="practice-jump" data-target="sw-speaking">練口說錄音 ↓</button></div>
      <p class="muted local-note">草稿存在這台裝置，錄音只留在本頁。兩者都不上傳。</p></section>
    <section class="card" id="sw-writing"><h2>Writing 寫作 <span class="muted">· email 與意見短文</span></h2><ul class="sw-list">${writing}</ul></section>
    <section class="card" id="sw-speaking"><h2>Speaking 口說 <span class="muted">· 計時與錄音</span></h2><ul class="sw-list">${speaking}</ul></section>`;
}

function modelBlock(item) {
  const phrases = item.phrases.map(([en, zh]) => `<li><b lang="en">${esc(en)}</b> · <span lang="zh-Hant">${esc(zh)}</span></li>`).join("");
  const check = item.checklist.map((en, i) => `<li><label><input type="checkbox"> ${esc(en)}<span class="zh-opt" lang="zh-Hant">${esc(item.checklistZh[i])}</span></label></li>`).join("");
  return `<details class="sw-model"><summary>看參考範例（先自己做完再看）</summary>
      <div class="eve-script"><b>Model</b><p lang="en">${lines(item.model)}</p></div>
      <div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p><div class="passage zh-doc">${lines(item.modelZh)}</div></div>
      <h3>常用句型 Useful phrases</h3><ul>${phrases}</ul></details>
    <section class="card sw-check"><p class="section-kicker">SELF-CHECK · 自我檢查</p><h3>自評清單 Self-check</h3>
      <p class="muted">對照自己的${item.incoming ? "草稿" : "回答"}，勾選已做到的項目。這是自評，不計分。</p>
      <ul class="sw-checklist">${check}</ul>
      <p class="practice-cue" role="status" id="sw-reflect">先挑一項，找出你用來回應它的那句英文。</p>
      <div class="lesson-paths"><button type="button" class="btn" data-action="practice-jump" data-target="${item.incoming ? "sw-text" : "sw-record"}">${item.incoming ? "回到草稿修改" : "回到錄音練習"} ↑</button><button type="button" class="btn" data-action="sw-open">換一道題 →</button></div>
      ${item.incoming ? "" : '<p class="local-note">換題後，本次錄音會清除。</p>'}</section>`;
}

export function swItemHtml(id, drafts) {
  const item = findSwItem(id);
  if (!item) return swListHtml(drafts);
  const tasks = item.tasks ? `<h3>Your points 要回應的重點</h3><ol>${item.tasks.map((en, i) => `<li>${esc(en)}<span class="zh-opt" lang="zh-Hant">${esc(item.tasksZh[i])}</span></li>`).join("")}</ol>` : "";
  const header = `<div class="page-head-row"><button type="button" class="btn small" data-action="sw-open">← 回列表</button><button type="button" class="btn small" data-action="home">回首頁</button></div>
    <section class="card sw-task"><p class="section-kicker">${esc(item.kind === "email" ? "WRITING · EMAIL" : item.kind === "essay" ? "WRITING · OPINION" : "SPEAKING")}</p><h1>${esc(item.title)}</h1><p class="zh-line" lang="zh-Hant">${esc(item.titleZh)}</p><p class="practice-cue">${item.incoming ? "讀完題目，按下方要點寫一版，再對照範例。" : "先想好第一句。按開始後會先倒數，再錄下回答。"}</p></section>`;
  const body = item.incoming
    ? `<section class="card"><div class="passage">${lines(item.incoming)}</div><div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p><div class="passage zh-doc">${lines(item.incomingZh)}</div></div>${tasks}
      ${item.id==="tw-price-negotiation"?'<a class="btn primary" href="./negotiation.html?from=writing">換你上場：和買家談 10% 折扣 ↗</a>':""}</section>
      <section class="card"><h3>Your answer 你的作答 <span class="muted" id="sw-count">0 字 · 目標 ${esc(item.words)} 字</span></h3>
        <textarea id="sw-text" class="sw-text" rows="12" data-id="${esc(item.id)}" placeholder="Write here… 在這裡寫（只存在這台裝置）"></textarea>
        <div class="row"><button type="button" class="btn" data-action="sw-timer" data-minutes="${item.minutes}">開始 ${item.minutes} 分鐘計時</button><span class="timer" id="sw-clock">--:--</span></div></section>`
    : `<section class="card">${item.image ? `<img class="question-image" src="${esc(item.image)}" alt="練習照片">` : ""}${item.table ? `<div class="passage"><b>${esc(item.table.caption)}</b><table><thead><tr>${item.table.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${item.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}<div class="passage">${lines(item.prompt)}</div><div class="zh-passage" lang="zh-Hant"><p class="zh-label">中文翻譯</p><div class="passage zh-doc">${lines(item.promptZh)}</div></div></section>
      <section class="card" id="sw-record"><h3>Record 錄音練習</h3><p class="muted">按下開始：先倒數準備 ${item.prepSec} 秒，然後自動錄音 ${item.speakSec} 秒。錄音只留在這個畫面，不上傳。</p>
        <div class="row"><button type="button" class="btn primary" data-action="sw-speak" data-prep="${item.prepSec}" data-speak="${item.speakSec}">開始（準備 ${item.prepSec} 秒 → 錄音 ${item.speakSec} 秒）</button><button type="button" class="btn" data-action="sw-stop">停止</button><span class="timer" id="sw-clock">--:--</span></div>
        <p class="muted" id="sw-status" role="status"></p><div id="sw-playback"></div></section>`;
  return `${header}${body}${modelBlock(item)}`;
}

export function renderSpeakWrite(app, store, key) {
  stopAll();
  app.innerHTML = swListHtml(store.get(key, {}));
  window.scrollTo(0, 0);
}

export function renderSwItem(app, store, key, id) {
  stopAll();
  const drafts = store.get(key, {});
  app.innerHTML = swItemHtml(id, drafts);
  window.scrollTo(0, 0);
  const checks = app.querySelector(".sw-checklist");
  checks?.addEventListener("change", () => {
    const total = checks.querySelectorAll("input").length;
    const n = checks.querySelectorAll("input:checked").length;
    app.querySelector("#sw-reflect").textContent = `已勾選 ${n} / ${total} 項 · ` +
      (n === total ? "再挑一句，試著說得更簡短。" : "找一項還沒勾選的重點，試著補一句。");
  });
  const area = document.getElementById("sw-text");
  if (area) {
    area.value = drafts[id] ?? "";
    const item = findSwItem(id);
    const update = () => { const counter = document.getElementById("sw-count"); if (counter) counter.textContent = `${wordCount(area.value)} 字 · 目標 ${item.words} 字`; };
    update();
    area.addEventListener("input", () => { const next = store.get(key, {}); next[id] = area.value; store.set(key, next); update(); });
  }
}

const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
function countdown(seconds, onTick, onDone) {
  if (timerHandle) clearInterval(timerHandle);
  let left = seconds;
  onTick(left);
  timerHandle = setInterval(() => {
    left -= 1;
    if (!document.getElementById("sw-clock")) { clearInterval(timerHandle); timerHandle = 0; return; }
    onTick(left);
    if (left <= 0) { clearInterval(timerHandle); timerHandle = 0; onDone(); }
  }, 1000);
}

export function swAction(action, d) {
  const clock = document.getElementById("sw-clock");
  const status = document.getElementById("sw-status");
  const setClock = (sec) => { if (clock) clock.textContent = mmss(Math.max(0, sec)); };
  if (action === "sw-timer") {
    countdown(Number(d.minutes) * 60, setClock, () => { if (clock) clock.textContent = "時間到 Time"; });
    return;
  }
  if (action === "sw-stop") {
    const wasRecording = recorder && recorder.state === "recording";
    stopAll();
    if (status && !wasRecording) status.textContent = "已停止。";
    return;
  }
  if (action === "sw-speak") {
    stopAll();
    const session = recordingSession;
    const prep = Number(d.prep), speak = Number(d.speak);
    const playback = document.getElementById("sw-playback");
    if (playback) playback.innerHTML = "";
    if (status) status.textContent = `準備中 Prepare…（${prep} 秒）`;
    const start = async () => {
      let canRecord = Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== "undefined";
      if (canRecord) {
        // The permission prompt can outlive the lesson or a stop/restart.
        let capture;
        try { capture = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { canRecord = false; }
        if (session !== recordingSession || !playback?.isConnected) {
          capture?.getTracks().forEach(track => track.stop());
          return;
        }
        if (capture) stream = capture;
      }
      if (canRecord) {
        const chunks = [];
        recorder = new MediaRecorder(stream);
        const mime = recorder.mimeType || "audio/webm";
        recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
        recorder.onstop = () => {
          if (!chunks.length || !playback?.isConnected || recorder) return;
          if (lastUrl) URL.revokeObjectURL(lastUrl);
          lastUrl = URL.createObjectURL(new Blob(chunks, { type: mime }));
          playback.innerHTML = `<p class="muted">Play back and compare with the model 回放，和範例比一比：</p><audio controls src="${lastUrl}"></audio>`;
          if (status) status.textContent = "錄好了。聽一遍，再看下面的範例與自評清單。";
        };
        recorder.start();
        if (status) status.textContent = "錄音中 Recording…";
      } else if (status) {
        status.textContent = "這個瀏覽器無法錄音，改成計時練習：請出聲說，不錄音。";
      }
      countdown(speak, setClock, () => { stopAll(); if (clock) clock.textContent = "時間到 Time"; });
    };
    countdown(prep, setClock, start);
  }
}
