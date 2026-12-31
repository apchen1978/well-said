import {chooseVoice,keepButton} from "./diary-keep.js";
import {liveMeter} from "./voice-meter.js";
import {voiceActions as words,markVoice,todayText} from "./voice-day.js";
import { CALLS, callFor, markAnswered, phoneIcon } from "./daily-call.js";
import { conversationRecording, conversationRole } from "./conversations.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes, weekStripHtml } from "./course-goal.js";
import { MiniTape, canRecordTape, canMixTape, MAX_TAKE_SECONDS } from "./mini-tape.js";
import { driverPractice } from "./driver-practice.js";
import * as audio from "./audio.js";

const root = document.getElementById("call");
// A permanent practice link must not replace or mark the rotating daily call.
const fixed = new URLSearchParams(location.search).get("practice") === "ride";
const call = fixed ? CALLS.find(item => item.id === "ride") : callFor();
const { from, brief } = call;
const lesson = fixed ? driverPractice(call.lesson) : call.lesson;
const mine = i => conversationRole(lesson, i) === "M";
const replyIndices = lesson.lines.map((_, i) => i).filter(mine);
const asks = { again: [words.hear, "Sorry, could you say that again?"], slow: ["說慢一點", "Could you slow down a little?"] };
let at = 0, began = 0, clock = null, run = 0, helped = 0, seconds = 0, tapePlaying = false;
const tape = new MiniTape(paintTape);
tape.onSaved=i=>markVoice("call:"+lesson.id+":"+i);
let editing = null;

const time = () => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const face = `<div class="call-face scene scene-${{ meeting: 3, priority: 3, clarify: 3, pushback: 3, ride: 1, shanghai: 1, late: 0, weekend: 0 }[call.id] ?? 2}" aria-hidden="true"></div>`;
const title = text => { document.title = text + " · Well Said"; const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };
const count = () => replyIndices.filter(i => tape.takes.has(i)).length;
const allRecorded = () => count() === replyIndices.length;
const roundNumber = n => String(n).padStart(2, "0");
const situation = fixed ? "AIRPORT PICKUP" : "DAILY CALL";
const sceneName = fixed ? "機場接送" : from + "來電";
const sourceList = () => lesson.lines.map((_, i) => mine(i) ? tape.takes.get(i).blob : conversationRecording(lesson, i));

function recordingControls(i) {
  if (!canRecordTape()) return '<p class="tape-note">此瀏覽器不支援錄音；仍可開口練習。</p>';
  if (tape.target === i) {
    if (tape.phase === "asking") return '<span>等待麥克風權限…</span><button data-tape="cancel">取消 · Cancel</button>';
    if (tape.phase === "recording") return `<button class="tape-primary tape-live" data-tape="finish"><i class="rec-dot" aria-hidden="true"></i>■ ${words.finish} · Stop <span><span data-elapsed>${tape.elapsed}</span>/${MAX_TAKE_SECONDS} 秒</span></button><canvas class="voice-meter" aria-label="即時收音波形" width="512" height="64"></canvas><button data-tape="cancel">取消 · Cancel</button>`;
    if (tape.phase === "finishing") return '<span>正在儲存錄音…</span>';
  }
  const disabled = tape.busy ? " disabled" : "";
  return tape.takes.has(i)
    ? `<button data-tape="listen" data-index="${i}"${disabled}>▶ ${words.play} · Play</button><button data-tape="record" data-index="${i}"${disabled}>${words.redo} · Redo</button>`
    : `<button class="tape-primary" data-tape="record" data-index="${i}"${disabled}><i class="rec-dot" aria-hidden="true"></i>${words.record} · Record</button>`;
}
function tracks() {
  return replyIndices.map((i, n) => {
    const caller = fixed ? "司機" : "對方";
    const empty = !tape.takes.has(i);
    return `<div class="tape-round"><span class="tape-round-number">ROUND ${roundNumber(n + 1)}</span>
      <button class="tape-beat caller" data-line="${i - 1}" aria-label="播放${caller}第 ${n + 1} 句"><span>${caller}</span><b aria-hidden="true">▶</b></button>
      <button class="tape-beat learner${empty ? " missing" : " recorded"}" data-tape="${empty ? "locate" : "listen"}" data-index="${i}" aria-label="${empty ? "前往補錄" : "播放"}我第 ${n + 1} 句"><span>我</span><b aria-hidden="true">${empty ? "+" : "▶"}</b></button>
    </div>`;
  }).join("");
}

let stopMeter;
function paintTape() {
  if(tape.phase!=="recording"){stopMeter?.();stopMeter=null;}
  root.dataset.tapePhase = tape.phase;
  root.querySelectorAll("[data-take-status]").forEach(el => {
    const has = tape.takes.has(Number(el.dataset.takeStatus));
    el.textContent = has ? "已錄音 · Recorded" : "尚未錄音 · To record";
    el.dataset.recorded = String(has);
  });
  const focus = document.activeElement?.closest?.("[data-tape]");
  const key = focus?.dataset.tape, index = focus?.dataset.index;
  root.querySelectorAll("[data-tape-controls]").forEach(el => {
    // Preserve the pressed button across timer ticks, including touch events.
    const counter = el.querySelector("[data-elapsed]");
    if (counter && tape.phase === "recording" && Number(el.dataset.tapeControls) === tape.target) {
      counter.textContent = tape.elapsed;
      return;
    }
    const html = recordingControls(Number(el.dataset.tapeControls));
    if (el.innerHTML !== html) el.innerHTML = html;
    const meter=el.querySelector(".voice-meter");
    if(meter && !stopMeter)stopMeter=liveMeter(tape.stream,meter);
    const feedback = el.nextElementSibling;
    if (feedback?.classList.contains("take-feedback")) {
      feedback.textContent = editing === Number(el.dataset.tapeControls) ? tape.message : "";
    }
  });
  const live = root.querySelector("#turn");
  const state=root.querySelector("#state");
  if(state && live?.querySelector("[data-tape-controls]"))state.textContent=tape.phase==="recording"?"錄音中 · Recording":tape.takes.has(at+1)?"已錄好 · Ready to play":"換你說 · Your turn";
  live?.querySelectorAll("[data-do=said], [data-ask]").forEach(b => { b.disabled = tape.busy; });
  root.querySelectorAll("[data-line]").forEach(b => { b.disabled = tape.busy; });
  const info = root.querySelector("#tape-info");
  if (info) info.textContent = `已錄 ${count()} / ${replyIndices.length} 句`;
  const status = root.querySelector("#tape-status");
  if (status) status.textContent = tape.message || "";
  const lanes = root.querySelector("#tape-tracks");
  if (lanes) {
    if (lanes.dataset.count !== String(count())) {
      lanes.innerHTML = tracks();
      lanes.dataset.count = count();
    }
    lanes.querySelectorAll("button").forEach(b => { b.disabled = tape.busy; });
  }
  const actions = root.querySelector("#tape-actions");
  if (actions) {
    const disabled = tape.busy || !allRecorded() || !canMixTape() ? " disabled" : "";
    const html = `<button class="tape-primary" data-tape="all"${disabled}>${tapePlaying ? "■ 停止回播 · Stop" : "▶ 播放完整對話 · Play all"}</button>
      ${tape.wavUrl && !tape.busy ? `<a class="tape-download" href="${tape.wavUrl}" download="well-said-${lesson.id}-mini-tape.wav">↓ 下載 WAV · Download</a>` : `<button data-tape="prepare"${disabled}>↓ 準備 WAV · Prepare</button>`}`;
    const controls=html+(count() && !tape.busy?keepButton:"");
    if (actions.innerHTML !== controls) actions.innerHTML = controls;
  }
  if (key && !focus.isConnected) {
    const candidates = [...root.querySelectorAll("[data-tape]")];
    const same = candidates.find(b => b.dataset.tape === key && b.dataset.index === index && !b.disabled);
    const local = root.querySelector('[data-tape-controls="' + editing + '"] button:not(:disabled)');
    (same || local || candidates.find(b => b.dataset.tape === (tape.phase === "recording" ? "finish" : "record") && !b.disabled))?.focus({ preventScroll: true });
  }
}
function stopPlayback() {
  run++; tapePlaying = false; audio.stop(); paintTape();
}
// Incoming call retains the exact phone UI from before Voice Studio. Only
// presentation changes when the learner answers; all audio/data stays untouched.
function setStudio(active) {
  document.body.classList.toggle("voice-studio", active);
  document.querySelector("header").innerHTML = active ? "<a href=\"./\" aria-label=\"Well Said 首頁\">Well <em>Said</em><i aria-hidden=\"true\"></i></a><span>VOICE STUDIO <small>英語聲音練習</small></span>" : "<a href=\"./\" aria-label=\"Well Said 首頁\">Well Said</a>";
  document.querySelector('meta[name="theme-color"]').content = active ? "#f6f0e6" : "#102b40";
}
function ringing() {
  setStudio(false);
  root.className = "is-ringing";
  root.innerHTML = `<p class="call-kicker">${fixed ? "MINI TAPE · AIRPORT PICKUP" : "英文來電"}</p><div class="call-ring">${face}</div><h1>${from}</h1>
    <p class="call-brief">${brief}</p>
    <div class="call-keys"><a class="call-key is-off" href="./#speak"><span>${phoneIcon}</span>回開口練習</a>
    <button class="call-key is-on" data-do="answer"><span>${phoneIcon}</span>接聽 · Answer</button></div>
    <p class="call-note">${fixed ? "五輪固定對話，不分析你的回答。未收藏的錄音離開就清除。" : "接起來沒有字幕，用聽的就好。"}聽不懂可以請對方再說一次。你也可以錄下自己的回答，通話後組成一段 Mini Tape。</p>
    ${fixed ? '<a class="tape-practice-link" href="call.html">回到每日來電</a>' : '<a class="tape-practice-link" href="call.html?practice=ride">隨時練習接機司機來電 · Mini Tape</a>'}`;
  title(from + "來電");
}
function answer() {
  setStudio(true);
  editing = null; stopPlayback(); tape.clear();
  began = Date.now(); seconds = 0; at = 0; helped = 0;
  clearInterval(clock);
  clock = setInterval(() => { seconds = Math.floor((Date.now() - began) / 1000); const el = document.getElementById("call-time"); if (el) el.textContent = time(); }, 500);
  root.className = "is-live";
  root.innerHTML = `<section class="call-live-shell">
    <div class="call-live-top"><span class="studio-eyebrow">MINI TAPE / ${situation}</span><span id="call-time" class="call-kicker">0:00</span></div>
    <div class="call-live-head"><div class="call-ring">${face}</div><div><h1>${from}</h1><p class="call-live-context">${fixed ? "機場接送情境" : "每日英文來電"}</p></div><span id="round-counter" class="round-counter"></span></div>
    <div class="call-live-status"><i class="live-dot" aria-hidden="true"></i><p class="call-state" id="state" role="status"></p></div>
    <div id="turn"></div>
    <button class="call-key is-off call-hang" data-do="hang"><span>${phoneIcon}</span>掛斷 · End</button>
  </section>`;
  title("通話中");
  hear(1);
}
async function hear(rate) {
  const mark = ++run;
  const state = document.getElementById("state"), turn = document.getElementById("turn");
  root.classList.add("is-speaking"); state.textContent = "對方在說話… · Listen";
  document.getElementById("round-counter").textContent = "ROUND " + roundNumber(at / 2 + 1) + " / " + roundNumber(replyIndices.length);
  turn.innerHTML = '<div class="listen-cue"><span aria-hidden="true">◉</span><p>先聽對方說完，再輪到你回答。</p><small lang="en">Listen first. Then reply in your own words.</small></div>';
  let ok = false;
  try { ok = await audio.playFile(conversationRecording(lesson, at), rate); } catch {}
  if (mark !== run) return;
  root.classList.remove("is-speaking"); state.textContent = "換你說 · Your turn";
  const last = at + 2 >= lesson.lines.length;
  turn.innerHTML = `${ok ? "" : `<p class="call-fallback">語音沒有播出來，先看文字：<b lang="en">${lesson.lines[at][0]}</b></p>`}
    <section class="tape-panel tape-inline"><div class="tape-heading"><b>YOUR TAKE · 回覆 ${roundNumber(at / 2 + 1)}</b><span id="tape-info"></span></div>
      <div class="tape-controls" data-tape-controls="${at + 1}"></div><p class="tape-note">自願錄音，每句最多 20 秒。未收藏的片段離開即清除，不上傳。</p><p id="tape-status" role="status"></p></section>
    <button class="call-say" data-do="said">${last ? "我說完了，結束通話 · Finish" : "我說完了 · Next"}</button>
    <div class="call-asks">${Object.entries(asks).map(([key, [zh, en]]) => `<button data-ask="${key}">${zh}<small lang="en">${en}</small></button>`).join("")}</div>
    <details><summary>不知道怎麼回？</summary><p>${lesson.lines[at + 1][1]}</p></details>`;
  paintTape();
}
function hangUp(finished) {
  editing = null; stopPlayback(); tape.cancel();
  clearInterval(clock);
  if (!finished) { tape.clear(); ringing(); return; }
  const now = Date.now();
  if (!fixed) {
    markAnswered(now);
    saveDaily(addMinutes(loadDaily(), lessonMinutes(began, now, 1)));
  }
  root.className = "is-over";
  root.innerHTML = `<div class="recap-head"><p class="call-kicker">CALL COMPLETE · 通話結束 · ${time()}</p>
    <h1>你的英文通話</h1><p class="studio-subtitle">Your Mini Tape</p></div>
    <section class="tape-panel tape-summary">
      <div class="tape-face"><div><p class="studio-eyebrow">MINI TAPE / SIDE A</p><h2>${sceneName}</h2><p class="tape-note">${roundNumber(replyIndices.length)} ROUNDS · ${roundNumber(lesson.lines.length)} BEATS</p></div><div class="tape-reels" aria-hidden="true"><i></i><i></i></div></div>
      <div class="tape-heading"><b>對話順序 · ${fixed ? "司機" : "對方"} → 我</b><span id="tape-info"></span></div>
      <div id="tape-tracks"></div>
      <p class="tape-note tape-legend">▶ 回聽 · ＋ 補錄。先補錄空白的回合。錄齊後，挑一句試著換個說法。</p>
      <div id="tape-actions" class="tape-controls"></div><p id="tape-status" role="status"></p>
      ${canMixTape() ? "" : '<p class="tape-note">此瀏覽器不支援合成 WAV，仍可逐句回聽。</p>'}
      <p class="tape-note tape-save">離開前請先收藏或下載。 Save before leaving.</p></section>
    <section class="recap-transcript"><div class="transcript-heading"><span class="studio-eyebrow">01 / LISTEN & REFINE</span><h2>逐輪回聽</h2>
      <p>${helped ? "聽不懂就問，你做得很對。" : "做得好。"} ${count()?todayText():""} 這是預先錄製的情境，不評分、不分析你的回答。你可以重錄單句或展開示範。</p></div>
      <div class="call-log">${lesson.lines.map(([en, zh], i) => {
        const own = mine(i);
        return `<div class="${own ? "is-mine" : ""}"><div class="log-meta"><b><span>${roundNumber(Math.floor(i / 2) + 1)}</span> ${own ? "你的回覆" : from}</b>${own ? `<span data-take-status="${i}" class="take-state"></span>` : '<span class="take-state">預錄原音</span>'}</div>
        ${own ? `<div class="tape-controls tape-row" data-tape-controls="${i}"></div><small class="take-feedback"></small>
          <details class="tape-example"><summary>查看示範 · Example</summary><p lang="en">${en}</p><p>${zh}</p><button data-line="${i}">▶ 聽示範</button></details>` : `<p lang="en">${en}</p><p>${zh}</p><button data-line="${i}">▶ 聽對方</button>`}</div>`;
      }).join("")}</div></section>
    ${fixed ? '<p class="call-note">固定情境練習，不影響每日來電紀錄。</p>' : weekStripHtml()}
    <div class="recap-footer"><a class="call-say is-home" href="./">回首頁</a>
    <div class="call-asks"><button data-do="answer">${fixed?"重練完整五輪":"再接一次"}<br><small>清除本次暫存錄音</small></button><a href="conversation.html#${lesson.id}">${fixed?"複習前兩輪基礎句":"細練這段對話"}</a><a href="voice-diary.html">查看聲音日記</a></div></div>`;
  paintTape(); title("通話結束");
}
async function playTake(url, isAll = false) {
  editing = null; stopPlayback();
  const mark = run;
  tapePlaying = isAll; tape.message = isAll ? "正在播放完整對話…" : "正在播放你的聲音…"; paintTape();
  const ok = await audio.playFile(url, 1);
  if (mark !== run) return;
  tapePlaying = false; tape.message = ok ? "播放完畢。" : "目前無法播放，請再按一次。";
  paintTape();
}
root.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if(button.hasAttribute("data-keep-voice") && !tape.busy){
    stopPlayback();
    return chooseVoice(replyIndices.map((i,n)=>({kind:"call",slot:lesson.id+":"+i,title:sceneName,
      label:"第 "+(n+1)+" 輪 · "+lesson.lines[i][0],prompt:lesson.lines[i-1]?.[0]||"",
      model:lesson.lines[i][0],art:"home-studio",take:tape.takes.get(i),version:""})));
  }
  if (button.dataset.tape) {
    const index = Number(button.dataset.index);
    switch (button.dataset.tape) {
      case "locate": root.querySelector('[data-tape-controls="' + index + '"] button[data-tape="record"]')?.focus(); break;
      case "record": editing = index; stopPlayback(); tape.record(index); break;
      case "finish": tape.finish(); break;
      case "cancel": tape.cancel("已取消，之前的錄音仍保留。"); break;
      case "listen": if (tape.takes.has(index)) playTake(tape.takes.get(index).url); break;
      case "prepare": case "all": {
        const all = button.dataset.tape === "all";
        if (all && tapePlaying) { stopPlayback(); tape.message = "已停止。"; paintTape(); break; }
        if (!allRecorded() || tape.busy) break;
        editing = null; stopPlayback();
        const mark = run, url = await tape.prepare(sourceList());
        if (url && all && mark === run) playTake(url, true);
        break;
      }
    }
    return;
  }
  if (button.dataset.line) {
    if (tape.busy) return;
    editing = null; stopPlayback();
    tape.message = ""; paintTape();
    const mark = run, label = mine(Number(button.dataset.line)) ? "▶ 聽示範" : "▶ 聽對方";
    const ok = await audio.playFile(conversationRecording(lesson, button.dataset.line), 1);
    if (mark === run) { tape.message = ok ? label + " · 播放完畢" : "無法播放，再試一次"; paintTape(); }
    return;
  }
  if (button.dataset.ask) { if (!tape.busy) { stopPlayback(); helped++; hear(button.dataset.ask === "slow" ? .78 : 1); } return; }
  switch (button.dataset.do) {
    case "answer":
      if(!tape.takes.size || confirm("重練會清除這一輪未收藏的錄音。確定重新開始？"))answer();
      break;
    case "hang":
      if(!tape.takes.size || confirm("掛斷會清除本次錄音。確定要掛斷嗎？"))hangUp(false);
      break;
    case "said": if (!tape.busy) { stopPlayback(); at += 2; if (at >= lesson.lines.length) hangUp(true); else hear(1); } break;
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  if (!root.classList.contains("is-speaking")) run++;
  if (tape.busy) tape.cancel("頁面已切到背景，未完成的錄音已取消。");
  tapePlaying = false; audio.stop("background"); paintTape();
});
addEventListener("pageshow", event => { if (event.persisted) ringing(); });
addEventListener("pagehide", () => { run++; tapePlaying = false; audio.stop(); clearInterval(clock); tape.clear(); });
ringing();
