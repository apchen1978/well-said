// Record yourself, then hear the model and your own take back to back.
// The take lives in memory for the current sentence only: nothing is uploaded or saved.
export const MAX_SECONDS = 20;
let take = null, session = 0, recorder = null, stream = null, timer = null, player = null, mode = "idle", message = "";
let model = null; // () => ({ url, rate })

const box = () => document.getElementById("take");
export const canRecord = () => Boolean(globalThis.navigator?.mediaDevices?.getUserMedia) && typeof globalThis.MediaRecorder !== "undefined";

export function takeHtml() {
  return canRecord() ? `<div class="take" id="take">${inner()}</div>` : "";
}
function inner() {
  const status = `<p class="take-status" role="status">${message}</p>`;
  if (mode === "asking") return `<button class="key-voice" disabled>等待麥克風允許…</button>${status}`;
  if (mode === "recording") return `<button class="key-voice is-live" data-take="stop"><i class="take-dot" aria-hidden="true"></i>說完了<small id="take-time">0 秒</small></button>${status}`;
  if (!take) return `<button class="key-voice" data-take="record"><span aria-hidden="true">🎙</span> 錄下你的說法</button>${status}`;
  return `<div class="take-row">
      <button class="key-voice" data-take="compare">${mode === "compare" ? "■ 停止" : "⇄ 示範和我，對照聽"}</button>
      <button class="key-soft" data-take="mine">${mode === "mine" ? "■ 停止" : "▶ 只聽我的"}</button>
      <button class="key-soft" data-take="record">重錄</button>
    </div>${status}`;
}
function paint(focus = "") {
  const el = box();
  if (!el) return;
  el.innerHTML = inner();
  if (focus) el.querySelector(`[data-take="${focus}"]`)?.focus({ preventScroll: true });
}
function closeMic() {
  clearInterval(timer);
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
}
function quiet() {
  if (!player) return;
  player.onended = player.onerror = null;
  player.pause();
  player = null;
}

// Called whenever another voice plays, so two voices never overlap.
export function pauseTake() {
  if (mode === "mine" || mode === "compare") { quiet(); mode = "idle"; message = ""; paint(); }
}
// Called when the sentence changes or the page is left.
export function dropTake() {
  session++;
  quiet();
  if (recorder && recorder.state !== "inactive") { recorder.onstop = null; recorder.stop(); }
  recorder = null;
  closeMic();
  if (take) URL.revokeObjectURL(take);
  take = null; mode = "idle"; message = "";
}

async function record() {
  quiet();
  const mine = ++session;
  mode = "asking"; message = ""; paint();
  let granted;
  try { granted = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (error) {
    if (mine !== session) return;
    mode = "idle";
    message = error?.name === "NotAllowedError" ? "沒有麥克風權限。可以到瀏覽器設定開啟，或直接開口說。" : "找不到可用的麥克風，直接開口說也可以。";
    paint(take ? "compare" : "record");
    return;
  }
  if (mine !== session || !box()) { granted.getTracks().forEach(track => track.stop()); return; }
  stream = granted;
  const chunks = [];
  try {
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = () => {
      const type = recorder?.mimeType || chunks[0]?.type || "audio/mp4";
      recorder = null;
      closeMic(); // Release the microphone first: phones play louder once it is off.
      if (mine !== session) return;
      if (chunks.length) {
        if (take) URL.revokeObjectURL(take);
        take = URL.createObjectURL(new Blob(chunks, { type }));
        message = "錄好了。聽聽哪個字和示範不一樣。";
      } else message = "這次沒有錄到聲音，再試一次。";
      mode = "idle";
      paint(take ? "compare" : "record");
    };
    recorder.start();
  } catch {
    recorder = null; closeMic(); mode = "idle"; message = "這個瀏覽器無法錄音，直接開口說也可以。"; paint("record");
    return;
  }
  mode = "recording"; paint("stop");
  const began = Date.now();
  timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - began) / 1000);
    const label = document.getElementById("take-time");
    if (label) label.textContent = `${seconds} 秒`;
    if (seconds >= MAX_SECONDS) finishTake();
  }, 250);
}
// Also called when the learner switches apps, so the microphone never stays open.
export function finishTake() {
  clearInterval(timer);
  if (recorder && recorder.state !== "inactive") recorder.stop();
}

// One audio element for the whole sequence: phones only allow follow-up sound on an element the learner started.
function play(next) {
  if (mode === next) { pauseTake(); return; }
  quiet();
  mode = next;
  const demo = model?.();
  const queue = next === "compare" && demo ? [{ ...demo, text: "先聽示範…" }, { url: take, rate: 1, text: "換你的聲音…" }] : [{ url: take, rate: 1, text: "你的聲音…" }];
  const audio = player = new Audio();
  const step = () => {
    if (player !== audio) return;
    const part = queue.shift();
    if (!part) { player = null; mode = "idle"; message = "再錄一次，試著更接近示範。"; paint(next); return; }
    message = part.text;
    paint(next);
    audio.src = part.url;
    audio.playbackRate = part.rate;
    audio.play().catch(fail);
  };
  const fail = () => {
    if (player !== audio) return;
    player = null; mode = "idle"; message = "目前無法播放，請再按一次。"; paint(next);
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
    case "mine": play("mine"); break;
    case "compare": play("compare"); break;
  }
}
