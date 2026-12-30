import * as audio from "./audio.js";
import {clips} from "./studio-clips.js";

const roles = ["MWMWMW","WMMWMW","WMWMWW","MWMWMW"];
export const buyerRole = (scene, buyer) => roles[scene][buyer];
export function recording(role, text) {
  const n = clips.findIndex(([who,line]) => who === role && line === text);
  return n < 0 ? null : "audio/studio-v1/" + n + ".mp3";
}

let active;
export function stopVoice() {
  if (!active) return;
  audio.stop();
  active.reset();
  active = null;
}

// Start synchronously from a tap. A cancelled playback must never restart the
// old line or change the state of a newer button.
export function voiceControls(container, text, role, privateLine = false) {
  const file = recording(role,text);
  const status = document.createElement("small");
  status.setAttribute("role","status");
  status.className = "voice-status";
  const label = role === "coach" ? "聽示範" : "聽買家";
  for (const slow of [false,true]) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = slow ? "voice-slow" : "voice-play";
    const reset = () => {
      b.textContent = slow ? "慢速" : "▶ " + label;
      b.setAttribute("aria-label", (slow ? "慢速" : "") + label);
      b.setAttribute("aria-pressed","false");
    };
    reset();
    b.onclick = async () => {
      const cancel = active?.button === b;
      stopVoice();
      status.textContent = "";
      if (cancel) return;
      const current = active = {button:b, reset};
      b.textContent = "■ 停止";
      b.setAttribute("aria-label","停止朗讀");
      b.setAttribute("aria-pressed","true");
      try {
        let played = file && await audio.playFile(file,slow ? 0.8 : 1);
        if (current !== active) return;
        if (!played) {
          played = await audio.playScript([{text,speaker:role === "coach" ? "W" : role,gap:0}],
            {rate:slow ? 0.72 : 0.92,locale:"en-US",localOnly:privateLine});
        }
        if (current === active && !played) status.textContent = audio.errorMessage();
      } catch {
        if (current === active) status.textContent = "無法播放，請確認裝置的英文語音後重試。";
      } finally {
        if (current === active) { active = null; reset(); }
      }
    };
    container.append(b);
  }
  container.append(status);
}
