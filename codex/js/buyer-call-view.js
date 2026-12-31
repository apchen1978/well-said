import { tapeEntry, openNegotiationTape } from "./negotiation-tape.js";
import { BUYER_CALLS, buyerLine, result, best, remember } from "./buyer-call.js";
import { phoneIcon } from "./daily-call.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes } from "./course-goal.js";
import * as audio from "./audio.js";

const root = document.getElementById("call");
root.addEventListener("error",event=>{
  const image=event.target;
  if(!image.matches?.(".buyer-list img,.buyer-face"))return;
  const initials=document.createElement("span");
  initials.className="buyer-initials";
  initials.textContent=(image.alt || image.nextElementSibling?.querySelector("b")?.textContent || "Well Said")
    .split("，")[0].split(" ").map(word=>word[0]).join("").slice(0,2);
  image.replaceWith(initials);
},true);
let id = null, call = null;
const first = () => call.name.split(" ")[0];
const mood = { give: "open", hold: "open", stall: "skeptical" };
const tag = { hold: "守住", give: "讓步", stall: "卡住" };
let picks = [], began = 0, seconds = 0, clock = null, run = 0;

const time = () => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const face = (feeling = "") => `<div class="call-ring"><img class="call-face buyer-face" src="images/call-${id}${feeling ? "-" + feeling : ""}.webp" width="360" height="360" alt="${call.name}，示意肖像"></div>`;
const heading = text => { document.title = text + " · Well Said"; const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };
// What he last said: the opening, or his answer to the latest choice.
const heard = () => {
  if (!picks.length) return { key: "open", en: call.opening[0] };
  const r = picks.length - 1, option = call.rounds[r].find(o => o[0] === picks[r]);
  return { key: `${r}-${picks[r]}`, en: option[3] };
};

// The address bar carries the buyer, so a call can be shared and the back button returns to the list.
function list() {
  const done = best();
  id = null; call = null;
  root.className = "is-list";
  root.innerHTML = `<p class="call-kicker">買家來電 · 模擬練習</p><h1>今天要接誰的電話？</h1>
    <p class="call-brief">先聽買家的要求，用英文說出你的回應，再選最接近的意思。一般來電不錄音，買家依選項追問。</p>
    <div class="buyer-list">${Object.entries(BUYER_CALLS).map(([key, c]) => `<a href="#${key}"><img src="images/call-${key}.webp" width="360" height="360" alt=""><span><b lang="en">${c.name}</b><small>${c.role}</small><em>${c.topic}</em></span><i>${key in done ? `守住 ${done[key]} / 3` : "接聽"}</i></a>`).join("")}</div>
    <div class="call-asks">${studioReturn()||'<a href="negotiation.html">談判室文字版</a>'}<a href="./">回首頁</a></div>
    <p class="call-note">人物、公司與報價都是虛構的練習情境，肖像與語音為合成。</p>`;
  heading("買家來電");
}
function studioReturn(){
  const query=new URLSearchParams(location.search);
  const n=query.get("studio");
  if(!/^[1-4]$/.test(n))return "";
  const buyer=query.get("person");
  const from=query.get("from");
  const link="negotiation.html?ep="+n+(/^[0-5]$/.test(buyer)?"&person="+buyer:"")+
    (["quote","writing"].includes(from)?"&from="+from:"");
  return `<a class="call-link" data-return-studio href="${link}">← 回第 ${n} 場文字談判</a>`;
}
function route() {
  run++; audio.stop(); clearInterval(clock);
  const key = location.hash.slice(1);
  if (!Object.hasOwn(BUYER_CALLS, key)) { list(); return; }
  id = key; call = BUYER_CALLS[key];
  for (const feeling of ["open", "skeptical"]) new Image().src = `images/call-${id}-${feeling}.webp`;
  ringing();
}

function ringing() {
  root.className = "is-ringing";
  root.innerHTML = `<p class="call-kicker">買家來電 · 模擬練習</p>${face()}<h1 lang="en">${call.name}</h1><p>${call.role}</p>
    <p class="call-brief">${call.brief}</p>
    ${studioReturn()}
    <div class="call-keys"><a class="call-key is-off" href="#list"><span>${phoneIcon}</span>換買家</a>
    <button class="call-key is-on" data-do="answer"><span>${phoneIcon}</span>接聽</button></div>
    <p class="call-note">一般來電不錄音、沒有字幕。說完選策略，買家依選項回應。</p>
    <button class="nt-open" data-do="tape" aria-haspopup="dialog">${tapeEntry(id)}</button>`;
  heading("買家來電");
}
function answer() {
  picks = []; began = Date.now(); seconds = 0;
  clearInterval(clock);
  clock = setInterval(() => { seconds = Math.floor((Date.now() - began) / 1000); const el = document.getElementById("call-time"); if (el) el.textContent = time(); }, 500);
  root.className = "is-live";
  root.innerHTML = `<p class="call-kicker" id="call-time">0:00</p>${face()}<h1 lang="en">${call.name}</h1>
    <p class="call-state" id="state" role="status"></p><div id="turn"></div>
    <button class="call-key is-off call-hang" data-do="hang"><span>${phoneIcon}</span>掛斷</button>`;
  heading("通話中");
  hear(1);
}
async function hear(rate) {
  const mark = ++run, state = document.getElementById("state"), turn = document.getElementById("turn"), line = heard();
  root.classList.add("is-speaking");
  state.textContent = `${first()} 在說話…`;
  turn.innerHTML = "";
  let ok = false;
  try { ok = await audio.playFile(buyerLine(id, line.key), rate); } catch { /* shown as text below */ }
  if (mark !== run) return;
  root.classList.remove("is-speaking");
  const text = ok ? "" : `<p class="call-fallback">語音沒有播出來，先看文字：<b lang="en">${line.en}</b></p>`;
  const asks = `<div class="call-asks"><button data-ask="1">再說一次<small lang="en">Sorry, could you say that again?</small></button><button data-ask="0.8">說慢一點<small lang="en">Could you slow down a little?</small></button></div>`;
  if (picks.length === call.rounds.length) {
    state.textContent = `${call.they}說完了`;
    turn.innerHTML = `${text}<button class="call-say is-home" data-do="end">結束通話，看結果</button>${asks}`;
    return;
  }
  state.textContent = "換你說";
  turn.innerHTML = `${text}<button class="call-say" data-do="said">我用英文回答了</button>${asks}`;
}
// Speak first, then say which line was closest: the choices would give the answer away.
function choose() {
  document.getElementById("state").textContent = "你剛才的意思，最接近哪一句？";
  const turn = document.getElementById("turn");
  turn.innerHTML = `<div class="call-choices">${call.rounds[picks.length].map(o => `<button data-pick="${o[0]}">${o[1]}</button>`).join("")}</div>`;
  turn.querySelector("button").focus({ preventScroll: true });
}
function pick(kind) {
  picks.push(kind);
  const photo = root.querySelector(".buyer-face");
  photo.src = `images/call-${id}-${mood[kind]}.webp`;
  hear(1);
}
function over() {
  run++; audio.stop(); clearInterval(clock);
  const now = Date.now(), [title, text] = result(picks, call.ends);
  remember(id, picks);
  const others = Object.keys(BUYER_CALLS), next = others[(others.indexOf(id) + 1) % others.length];
  saveDaily(addMinutes(loadDaily(), lessonMinutes(began, now, 2)));
  const listen = (key, label) => `<button data-line="${key}" data-label="▶ ${label}">▶ ${label}</button>`;
  root.className = "is-over";
  root.innerHTML = `<p class="call-kicker">通話結束 · ${time()}</p>${face(mood[picks.at(-1)])}<h1>${title}</h1><p class="call-brief">${text}</p>
    <p class="call-review-tip">${picks.every(pick => pick === "hold") ? "試著不看示範，說一次你會怎麼回應買家。" : `先看第 ${picks.findIndex(pick => pick !== "hold")+1} 輪的「可以改說」，再用自己的話回應一次。`}</p><p class="call-note">本次沒有錄音。下方英文是選項對應的示範句，並非你的逐字稿。</p><div class="call-log"><div><b>${first()}</b><p lang="en">${call.opening[0]}</p><p>${call.opening[1]}</p>${listen("open", "聽這句")}</div>
    ${call.rounds.map((round, r) => {
      const chosen = round.find(o => o[0] === picks[r]), best = round.find(o => o[0] === "hold"), held = chosen === best;
      return `<div class="is-mine"><b>策略示範句 · ${tag[picks[r]]}</b><p lang="en">${chosen[2]}</p><p>${chosen[5]}</p>
        ${held ? listen(`${r}-say`, "聽示範") : `<div class="call-better"><b>可以改說</b><p lang="en">${best[2]}</p><p>${best[1]}。</p>${listen(`${r}-say`, "聽示範")}</div>`}</div>
        <div><b>${first()}</b><p lang="en">${chosen[3]}</p><p>${chosen[4]}</p>${listen(`${r}-${picks[r]}`, "聽這句")}</div>`;
    }).join("")}</div>
    <button class="call-say is-home" data-do="answer">再接一次，換個說法</button>
    <div class="call-asks"><a href="#${next}">下一通：${BUYER_CALLS[next].name.split(" ")[0]}</a><a href="#list">全部買家</a></div>
    ${studioReturn()}
    ${new URLSearchParams(location.search).get("studio")===String(call.scene)?"":`<p><a class="call-link" href="negotiation.html?ep=${call.scene}">用文字練這通電話的主題 →</a></p>`}
    <p class="call-note">人物、報價與對話都是虛構的練習情境，語音為合成配音。</p>`;
  heading("通話結束");
}

root.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { line, ask } = button.dataset;
  if (line) {
    const mark = ++run;
    root.querySelectorAll("[data-line]").forEach(b => { b.textContent = b.dataset.label; });
    button.textContent = "播放中…";
    const ok = await audio.playFile(buyerLine(id, line), 1);
    if (mark === run) button.textContent = ok ? button.dataset.label : "無法播放，再試一次";
    return;
  }
  if (ask) { hear(Number(ask)); return; }
  if (button.dataset.pick) { pick(button.dataset.pick); return; }
  switch (button.dataset.do) {
    case "tape": openNegotiationTape(id); break;
    case "answer": answer(); break;
    case "said": choose(); break;
    case "end": over(); break;
    case "hang": run++; audio.stop(); clearInterval(clock); ringing(); break;
  }
});
addEventListener("pagehide", () => { run++; audio.stop(); });
addEventListener("hashchange", route);
route();
