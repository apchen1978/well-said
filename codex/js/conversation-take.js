// Optional local rehearsal for one current sentence/cue. No audio upload or saved recordings.
// Share the already-audited capture lifecycle; never use Mini Tape's file-export path here.
import {MiniTape, canRecordTape, MAX_TAKE_SECONDS} from "./mini-tape.js";
export const MAX_SECONDS = MAX_TAKE_SECONDS;
export const canRecord = canRecordTape;
let player = null, mode = "idle", playMessage = "", model = null;
const tape = new MiniTape(() => paint());
const box = () => document.getElementById("take");
const own = () => tape.takes.get(0)?.url;
export function takeHtml() {
  return `<section class="take voice-rehearsal" id="take" aria-label="我的錄音練習">${inner()}</section>`;
}
function inner() {
  const status = `<p class="take-status" role="status">${playMessage || tape.message}</p>`;
  const title = '<div class="rehearsal-head"><b>VOICE PRACTICE · 我的說法</b><span>選填 · 本機錄音</span></div>';
  const note = '<p class="rehearsal-note">每次最多 20 秒。只在這一題回聽，不上傳、不評分。換題或離開就清除。</p>';
  let controls;
  if (!canRecord()) controls = '<p class="rehearsal-note">此瀏覽器不支援錄音，直接開口說，再看英文也可以。</p>';
  else if (tape.phase === "asking") controls = '<div class="rehearsal-row"><span>等待麥克風權限…</span><button class="key-soft" data-take="cancel">取消</button></div>';
  else if (tape.phase === "recording") controls = `<div class="rehearsal-row"><button class="key-voice is-live" data-take="stop"><i class="take-dot" aria-hidden="true"></i>說完了 <small data-elapsed>${tape.elapsed} 秒</small></button><button class="key-soft" data-take="cancel">取消</button></div>`;
  else if (tape.phase === "finishing") controls = '<div class="rehearsal-row"><span>正在讀取錄音…</span><button class="key-soft" data-take="cancel">取消</button></div>';
  else if (!own()) controls = '<button class="key-voice" data-take="record"><span aria-hidden="true">●</span> 錄下你的說法</button>';
  else controls = `<div class="take-row">
      <button class="key-voice" data-take="compare">${mode === "compare" ? "■ 停止" : "⇄ 示範和我，對照聽"}</button>
      <button class="key-soft" data-take="mine">${mode === "mine" ? "■ 停止" : "▶ 只聽我的"}</button>
      <button class="key-soft" data-take="record">重錄</button>
    </div>`;
  return title + controls + status + note;
}
function paint(focus = "") {
  const el = box();
  if (!el) return;
  // Keep the Stop button identity stable over timer ticks (including mobile pointer hold).
  const counter = el.querySelector("[data-elapsed]");
  if (counter && tape.phase === "recording") { counter.textContent = tape.elapsed + " 秒"; return; }
  const active = document.activeElement;
  const previous = active?.dataset?.take;
  el.innerHTML = inner();
  const target = focus || (previous && !active.isConnected ? previous : "");
  if (target) (el.querySelector(`[data-take="${target}"]`) || el.querySelector("[data-take]"))?.focus({ preventScroll: true });
}
function quiet() {
  if (!player) return;
  player.onended = player.onerror = null;
  player.pause();
  player = null;
}
// Before another voice plays, close any pending/active microphone and stop replay.
export function pauseTake() {
  if (mode !== "idle") { quiet(); mode = "idle"; playMessage = ""; paint(); }
  if (tape.busy) tape.cancel("錄音已取消，可以重試或直接繼續。");
}
export function dropTake() {
  quiet(); mode = "idle"; playMessage = ""; model = null;
  tape.clear();
}
export function finishTake() { tape.finish(); }
function record() {
  quiet(); mode = "idle"; playMessage = "";
  tape.record(0);
}
// One audio element for the whole sequence: phones only allow follow-up sound on the element started by the learner.
function play(next) {
  if (!own() || tape.busy) return;
  if (mode === next) { pauseTake(); return; }
  quiet(); mode = next;
  const demo = model?.();
  const queue = next === "compare" && demo ? [{ ...demo, text: "先聽示範…" }, { url: own(), rate: 1, text: "換你的聲音…" }] : [{ url: own(), rate: 1, text: "你的聲音…" }];
  const audio = player = new Audio();
  const step = () => {
    if (player !== audio) return;
    const part = queue.shift();
    if (!part) { player = null; mode = "idle"; playMessage = "回聽完畢。可以重錄，試試另一種說法。"; paint(next); return; }
    playMessage = part.text; paint(next);
    audio.src = part.url;
    audio.playbackRate = part.rate;
    audio.play().catch(fail);
  };
  const fail = () => {
    if (player !== audio) return;
    player = null; mode = "idle"; playMessage = "目前無法播放，請再按一次或直接繼續。"; paint(next);
  };
  audio.onended = step;
  audio.onerror = fail;
  step();
}
export function onTakeClick(button, getModel) {
  model = getModel;
  switch (button.dataset.take) {
    case "record": record(); break;
    case "stop": finishTake(); break;
    case "cancel": tape.cancel("已取消，之前的錄音仍保留。"); break;
    case "mine": play("mine"); break;
    case "compare": play("compare"); break;
  }
}
