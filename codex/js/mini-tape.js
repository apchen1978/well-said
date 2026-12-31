// Learner speech stays in this page's memory; no account, API or speech recognition.
export const MAX_TAKE_SECONDS = 20;
export const canRecordTape = () => Boolean(globalThis.navigator?.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
export const canMixTape = () => Boolean(globalThis.AudioContext || globalThis.webkitAudioContext);

// PCM16 mono WAV. Decoding below gives every clip the same sample rate even if
// MediaRecorder returns a different format on Safari (MP4) or Chrome (WebM).
export function tapeWav(clips, sampleRate, gapSeconds = .22, timeline) {
  if (!clips.length || !Number.isInteger(sampleRate) || sampleRate <= 0) throw Error("No audio");
  const gap = Math.round(sampleRate * gapSeconds);
  const samples = clips.reduce((sum, clip) => sum + clip.length, gap * (clips.length - 1));
  const out = new ArrayBuffer(44 + samples * 2), view = new DataView(out);
  const ascii = (offset, text) => [...text].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  ascii(0, "RIFF"); view.setUint32(4, out.byteLength - 8, true); ascii(8, "WAVE");
  ascii(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ascii(36, "data"); view.setUint32(40, samples * 2, true);
  let cursor = 44;
  clips.forEach((clip, i) => {
    const frame=(cursor-44)/2;
    timeline?.push({start:frame/sampleRate, end:(frame+clip.length)/sampleRate});
    for (const value of clip) {
      const v = Math.max(-1, Math.min(1, Number.isFinite(value) ? value : 0));
      view.setInt16(cursor, Math.round(v < 0 ? v * 32768 : v * 32767), true);
      cursor += 2;
    }
    if (i + 1 < clips.length) cursor += gap * 2;
  });
  return new Blob([out], { type: "audio/wav" });
}
function mono(buffer) {
  const samples = new Float32Array(buffer.length);
  for (let n = 0; n < buffer.numberOfChannels; n++) {
    const channel = buffer.getChannelData(n);
    for (let i = 0; i < samples.length; i++) samples[i] += channel[i] / buffer.numberOfChannels;
  }
  return samples;
}
// A MediaRecorder container can hold only headers, or silence. Do not replace
// a working take with an unusable one. This is a signal check, not speech/AI scoring.
export async function inspectTake(blob) {
  if (!blob.size) return "empty";
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Context) return "unverified";
  let context;
  try { context = new Context(); } catch { return "unverified"; }
  try {
    const clip = await context.decodeAudioData(await blob.arrayBuffer());
    if (!clip.length || clip.duration < .08) return "empty";
    for (let n = 0; n < clip.numberOfChannels; n++) {
      const data = clip.getChannelData(n);
      if (data.some(value => Math.abs(value) > .00001)) return "usable";
    }
    return "silent";
  } catch { return "undecodable"; }
  finally { await context.close().catch(() => {}); }
}
// A small envelope for the two voices on a postcard, computed from the
// same decoded samples as the WAV. Never persist it or infer a score.
export function tapePeaks(samples, bars=56) {
  const peaks=new Float32Array(bars);
  for(let i=0;i<samples.length;i++){
    const bin=Math.floor(i*bars/samples.length);
    peaks[bin]=Math.max(peaks[bin],Math.abs(samples[i]));
  }
  return peaks;
}

export async function mixTape(sources, timeline, withPeaks=false) {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Context) throw Error("Audio decoding unavailable");
  const context = new Context();
  try {
    const clips = [];
    for (const source of sources) {
      const blob = source instanceof Blob ? source : await fetch(source).then(r => {
        if (!r.ok) throw Error("Partner recording unavailable");
        return r.blob();
      });
      const clip = await context.decodeAudioData(await blob.arrayBuffer());
      if (!clip.length) throw Error("Empty clip");
      clips.push(mono(clip));
    }
    const wav=tapeWav(clips, context.sampleRate, undefined, timeline);
    if(withPeaks && timeline) clips.forEach((clip,i)=>{timeline[i].peaks=tapePeaks(clip);});
    return wav;
  } finally { await context.close().catch(() => {}); }
}

export class MiniTape {
  constructor(onChange, maxSeconds = MAX_TAKE_SECONDS) {
    this.maxSeconds = maxSeconds;
    Object.assign(this, { onChange, takes: new Map(), phase: "idle", target: null, message: "", epoch: 0, elapsed: 0 });
  }
  update() { this.onChange?.(); }
  get busy() { return ["asking", "recording", "finishing", "mixing"].includes(this.phase); }
  invalidate() {
    if (this.wavUrl) URL.revokeObjectURL(this.wavUrl);
    this.timeline = [];
    this.wavUrl = null;
  }
  releaseMic() {
    clearInterval(this.timer);
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
  }
  cancel(message = "") {
    clearTimeout(this.deadline);
    ++this.epoch;
    if (this.recorder) {
      this.recorder.onstop = this.recorder.ondataavailable = this.recorder.onerror = null;
      if (this.recorder.state !== "inactive") { try { this.recorder.stop(); } catch {} }
    }
    this.recorder = null; this.releaseMic();
    this.phase = "idle"; this.target = null; this.message = message; this.update();
  }
  clear() {
    this.cancel();
    for (const take of this.takes.values()) URL.revokeObjectURL(take.url);
    this.takes.clear(); this.invalidate(); this.update();
  }
  async record(index) {
    if (this.busy || !canRecordTape()) return;
    this.micUnavailable=false;
    const epoch = ++this.epoch;
    this.phase = "asking"; this.target = index; this.message = ""; this.update();
    this.deadline = setTimeout(() => this.cancel("等候權限逾時，請重試或直接繼續。"), 20000);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (error) {
      if(epoch!==this.epoch)return;
      this.micUnavailable=true;
      this.cancel(error?.name === "NotAllowedError"
        ? "沒有麥克風權限。可在瀏覽器設定允許，或不用錄音繼續。"
        : "無法使用麥克風，可以不錄音繼續。");
      return;
    }
    if (epoch !== this.epoch || document.hidden) {
      stream.getTracks().forEach(track => track.stop());
      if (epoch === this.epoch) this.cancel("頁面已切到背景，錄音取消。");
      return;
    }
    clearTimeout(this.deadline);
    this.stream = stream;
    const chunks = [];
    try {
      const recorder = this.recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onerror = () => { if (epoch === this.epoch) this.cancel("錄音失敗，保留之前的錄音。"); };
      recorder.onstop = async () => {
        // Cancellation already released the old attempt. Never touch a newer
        // attempt's stream/timer if a delayed stop event arrives.
        if (epoch !== this.epoch) return;
        this.releaseMic();
        this.recorder = null;
        this.phase = "finishing"; this.update();
        clearTimeout(this.deadline);
        this.deadline = setTimeout(() => this.cancel("讀取錄音逾時，請重試。"), 10000);
        const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || "" });
        const quality = await inspectTake(blob);
        if (epoch !== this.epoch) return;
        clearTimeout(this.deadline);
        if (quality === "usable" || (quality === "unverified" && !this.takes.has(index))) {
          const previous = this.takes.get(index);
          if (previous) URL.revokeObjectURL(previous.url);
          this.takes.set(index, { blob, recordedAt:Date.now(), url: URL.createObjectURL(blob) });
          this.invalidate();
          this.message = quality === "usable"
            ? (this.onSaved?.(index) || "已錄好，請回聽確認。")
            : "已錄好，無法檢查音訊；請回聽確認。";
        } else this.message = "這次錄音太短、沒有有效聲音或無法解碼，之前的錄音仍保留。";
        this.phase = "idle"; this.target = null; this.update();
      };
      recorder.start();
      this.phase = "recording"; this.elapsed = 0; this.update();
      const began = Date.now();
      this.timer = setInterval(() => {
        this.elapsed = Math.floor((Date.now() - began) / 1000);
        if (this.elapsed >= this.maxSeconds) this.finish(); else this.update();
      }, 250);
    } catch { this.cancel("瀏覽器無法錄音，可以不錄音繼續。"); }
  }
  finish() {
    if (this.phase !== "recording" || !this.recorder) return;
    clearInterval(this.timer);
    this.phase = "finishing"; this.update();
    this.deadline = setTimeout(() => this.cancel("錄音未完成，請重試。"), 10000);
    try { this.recorder.stop(); } catch { this.cancel("錄音未完成，請再試一次。"); }
    // Mic release cannot be postponed by a blocked event queue.
    this.releaseMic();
  }
  async prepare(sources,{withPeaks=false}={}) {
    if (this.wavUrl) return this.wavUrl;
    if (this.busy || !canMixTape()) return null;
    const epoch = ++this.epoch;
    this.phase = "mixing"; this.message = "正在組合音檔…"; this.update();
    try {
      this.deadline = setTimeout(() => this.cancel("合成逾時，請檢查連線後重試。"), 40000);
      const timeline = [];
      const wav = await mixTape(sources, timeline, withPeaks);
      if (epoch !== this.epoch) return null;
      this.timeline = timeline;
      this.wavUrl = URL.createObjectURL(wav);
      this.message = "完整錄音已準備好，可播放或下載 WAV。";
    } catch {
      if (epoch !== this.epoch) return null;
      this.message = "目前無法合成 WAV。仍可逐句聽自己的錄音，請確認對方音檔已載入。";
    }
    clearTimeout(this.deadline);
    this.phase = "idle"; this.update();
    return this.wavUrl;
  }
}
