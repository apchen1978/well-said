import { callFor, markAnswered, phoneIcon } from "./daily-call.js";
import { conversationRecording, conversationRole } from "./conversations.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes, weekStripHtml } from "./course-goal.js";
import * as audio from "./audio.js";

const root = document.getElementById("call");
const call = callFor();
const { lesson, from, brief } = call;
const mine = i => conversationRole(lesson, i) === "M";
const asks = { again: ["再說一次", "Sorry, could you say that again?"], slow: ["說慢一點", "Could you slow down a little?"] };
let at = 0, began = 0, clock = null, run = 0, helped = 0, seconds = 0;

const time = () => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const face = `<div class="call-face scene scene-${{ meeting: 3, priority: 3, clarify: 3, pushback: 3, ride: 1, shanghai: 1, late: 0, weekend: 0 }[call.id] ?? 2}" aria-hidden="true"></div>`;
const title = text => { document.title = text + " · Well Said"; const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };

function ringing() {
  root.className = "is-ringing";
  root.innerHTML = `<p class="call-kicker">英文來電</p><div class="call-ring">${face}</div><h1>${from}</h1>
    <p class="call-brief">${brief}</p>
    <div class="call-keys"><a class="call-key is-off" href="./"><span>${phoneIcon}</span>晚點再接</a>
    <button class="call-key is-on" data-do="answer"><span>${phoneIcon}</span>接聽</button></div>
    <p class="call-note">接起來沒有字幕，用聽的就好。聽不懂可以請對方再說一次。</p>`;
  title(from + "來電");
}

function answer() {
  began = Date.now(); seconds = 0; at = 0; helped = 0;
  clearInterval(clock);
  clock = setInterval(() => { seconds = Math.floor((Date.now() - began) / 1000); const el = document.getElementById("call-time"); if (el) el.textContent = time(); }, 500);
  root.className = "is-live";
  root.innerHTML = `<p class="call-kicker" id="call-time">0:00</p><div class="call-ring">${face}</div><h1>${from}</h1>
    <p class="call-state" id="state" role="status"></p><div id="turn"></div>
    <button class="call-key is-off call-hang" data-do="hang"><span>${phoneIcon}</span>掛斷</button>`;
  title("通話中");
  hear(1);
}

// The caller speaks. If a recording cannot play, show the line so the call can go on.
async function hear(rate) {
  const mark = ++run;
  const state = document.getElementById("state"), turn = document.getElementById("turn");
  root.classList.add("is-speaking");
  state.textContent = "對方在說話…";
  turn.innerHTML = "";
  let ok = false;
  try { ok = await audio.playFile(conversationRecording(lesson, at), rate); } catch { /* shown as text below */ }
  if (mark !== run) return;
  root.classList.remove("is-speaking");
  state.textContent = "換你說";
  const last = at + 2 >= lesson.lines.length;
  turn.innerHTML = `${ok ? "" : `<p class="call-fallback">語音沒有播出來，先看文字：<b lang="en">${lesson.lines[at][0]}</b></p>`}
    <button class="call-say" data-do="said">${last ? "我說完了，結束通話" : "我說完了"}</button>
    <div class="call-asks">${Object.entries(asks).map(([key, [zh, en]]) => `<button data-ask="${key}">${zh}<small lang="en">${en}</small></button>`).join("")}</div>
    <details><summary>不知道怎麼回？</summary><p>${lesson.lines[at + 1][1]}</p></details>`;
}

function hangUp(finished) {
  run++;
  audio.stop();
  clearInterval(clock);
  if (!finished) { ringing(); return; }
  const now = Date.now();
  markAnswered(now);
  saveDaily(addMinutes(loadDaily(), lessonMinutes(began, now, 1)));
  root.className = "is-over";
  root.innerHTML = `<p class="call-kicker">通話結束 · ${time()}</p>
    <h1>${helped ? "聽不懂就問，你做得很對" : "一次就聽完，漂亮"}</h1>
    <p class="call-brief">這是剛才的對話。你的說法和下面不同也沒關係，對方聽得懂就好。</p>
    <div class="call-log">${lesson.lines.map(([en, zh], i) => `<div class="${mine(i) ? "is-mine" : ""}"><b>${mine(i) ? "你可以這樣說" : from}</b><p lang="en">${en}</p><p>${zh}</p><button data-line="${i}">▶ 聽這句</button></div>`).join("")}</div>
    ${weekStripHtml()}
    <a class="call-say is-home" href="./">回首頁</a>
    <div class="call-asks"><button data-do="answer">再接一次</button><a href="conversation.html#${lesson.id}">細練這段對話</a></div>`;
  title("通話結束");
}

root.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.line) {
    const mark = ++run, label = "▶ 聽這句";
    root.querySelectorAll("[data-line]").forEach(b => { b.textContent = label; });
    button.textContent = "播放中…";
    const ok = await audio.playFile(conversationRecording(lesson, button.dataset.line), 1);
    if (mark === run) button.textContent = ok ? label : "無法播放，再試一次";
    return;
  }
  if (button.dataset.ask) { helped++; hear(button.dataset.ask === "slow" ? 0.78 : 1); return; }
  switch (button.dataset.do) {
    case "answer": answer(); break;
    case "hang": hangUp(false); break;
    case "said": at += 2; if (at >= lesson.lines.length) hangUp(true); else hear(1); break;
  }
});
addEventListener("pagehide", () => { run++; audio.stop(); });
ringing();
