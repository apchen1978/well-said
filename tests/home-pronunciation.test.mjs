import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {ALL_MEETING_PHRASES, meetingSpokenText} from "../codex/js/meeting-kit.js";
import {MEETING_AUDIO, MEETING_VOICE} from "../codex/js/meeting-audio.js";
import {VOCABULARY} from "../codex/js/vocabulary.js";
import {flashSpokenText, playFlashPronunciation} from "../codex/js/audio.js";
import {playMeetingPhrase} from "../codex/js/meeting-view.js";

test("all 24 rotating phrases have fixed versioned English audio matching their unchanged display text", () => {
  assert.equal(Object.keys(MEETING_AUDIO).length,24);
  assert.equal(MEETING_VOICE[0],"en-US-AriaNeural");
  const paths = new Set();
  for(const phrase of ALL_MEETING_PHRASES) {
    const clip=MEETING_AUDIO[phrase.id];
    assert.equal(clip.text,phrase.en);
    assert.equal(clip.spoken,meetingSpokenText(phrase.en));
    const hash=createHash("sha256").update(JSON.stringify([clip.spoken,...MEETING_VOICE])).digest("hex").slice(0,10);
    assert.equal(clip.url,"audio/meeting-v1/"+phrase.id+"-"+hash+".mp3");
    const data=readFileSync(new URL("../codex/"+clip.url,import.meta.url));
    assert.equal(data.length,clip.bytes);
    assert.ok(data.length>1000);
    assert.equal(data[0],0xff);
    assert.ok((data[1]&0xe0)===0xe0);
    paths.add(clip.url.split("/").at(-1));
  }
  assert.deepEqual(new Set(readdirSync(new URL("../codex/audio/meeting-v1/",import.meta.url))),paths);
});

test("the six risky phrases use English-only spoken spellings without changing the text for copying", () => {
  const expected={"mk-open-1":["Q3","cue three"],"mk-bridge-4":["APAC","AY-pack"],
    "mk-clarify-3":["Q4","cue four"],"mk-time-2":["4 PM","four P M"],
    "mk-time-4":["12 days","twelve days"],"mk-push-1":["QA","cue ay"]};
  const risky=ALL_MEETING_PHRASES.filter(p=>/\d|\b[A-Z]{2,}\b/.test(p.en));
  assert.equal(risky.length,6);
  for(const p of risky) {
    const [old,spoken]=expected[p.id];
    assert.ok(p.en.includes(old));
    assert.ok(MEETING_AUDIO[p.id].spoken.includes(spoken));
    assert.ok(!MEETING_AUDIO[p.id].spoken.includes(old));
  }
  assert.equal(meetingSpokenText("Q1, Q2, Q3 and Q4; not Q42."),"cue one, cue two, cue three and cue four; not Q42.");
});

test("meeting playback is fixed English MP3 even on a phone with no English synthesis", async () => {
  const calls=[];
  globalThis.Audio=class {constructor(url){calls.push(url)} play(){queueMicrotask(()=>this.onended());return Promise.resolve()} pause(){}};
  globalThis.window={};
  const phrase=ALL_MEETING_PHRASES.find(p=>p.id==="mk-clarify-3");
  assert.equal(await playMeetingPhrase(phrase),true);
  assert.deepEqual(calls,[MEETING_AUDIO[phrase.id].url]);
  assert.equal(await playMeetingPhrase({...phrase,en:"Changed"}),false);
  assert.equal(calls.length,1);
  globalThis.Audio=class {play(){return Promise.reject(new Error("offline"))}pause(){}};
  assert.equal(await playMeetingPhrase(phrase),false);
  delete globalThis.Audio;
});

test("all 29 risky flashcard labels have explicit spoken spellings", ()=>{
  const terms=VOCABULARY.flatMap(g=>g.words.map(x=>x[0])).filter(x=>/\d|\b[A-Z]{2,}\b/.test(x));
  assert.equal(terms.length,29);
  for(const term of terms) {
    const spoken=flashSpokenText(term);
    assert.notEqual(spoken,term);
    assert.doesNotMatch(spoken,/\d|\b[A-Z]{2,}\b/);
  }
  assert.equal(flashSpokenText("net 30"),"net thirty");
  assert.equal(flashSpokenText("SKU"),"skew");
  assert.equal(flashSpokenText("VAT"),"vat");
  assert.equal(flashSpokenText("arrival"),"arrival");
});

test("flashcard pronunciation selects a real English voice even when US is unavailable; refuses Chinese-only",async()=>{
  const uk={name:"Sonia",lang:"en-GB"},zh={name:"Chinese",lang:"zh-TW"},spoken=[];
  let voices=[zh,uk];
  const synth={getVoices:()=>voices,cancel(){},speak(u){spoken.push(u);queueMicrotask(()=>u.onend())}};
  globalThis.window={speechSynthesis:synth,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}};
  globalThis.speechSynthesis=synth;
  globalThis.SpeechSynthesisUtterance=window.SpeechSynthesisUtterance;
  assert.equal(await playFlashPronunciation("net 30"),true);
  assert.equal(spoken[0].voice,uk);
  assert.equal(spoken[0].lang,"en-GB");
  assert.equal(spoken[0].text,"net thirty");
  voices=[zh];
  assert.equal(await playFlashPronunciation("ETA"),false);
  assert.equal(spoken.length,1);
  voices=[];
  assert.equal(await playFlashPronunciation("ETA"),false);
  assert.equal(spoken.length,1);
});
