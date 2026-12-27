import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url),"utf8");

// A tiny stand-in for the browser: one button box, a microphone and a recorder.
let stopped=0, allow=true, urls=[], revoked=[], plays=[];
const el={innerHTML:"",querySelector:()=>null};
globalThis.document={getElementById:id=>id==="take"?el:null};
Object.defineProperty(globalThis,"navigator",{configurable:true,value:{mediaDevices:{getUserMedia:async()=>{
  if(!allow)throw Object.assign(new Error(),{name:"NotAllowedError"});
  return {getTracks:()=>[{stop(){stopped++;}}]};
}}}});
globalThis.MediaRecorder=class{state="inactive";mimeType="audio/mp4";start(){this.state="recording";}
  stop(){this.state="inactive";this.ondataavailable?.({data:new Blob(["x"])});this.onstop?.();}};
URL.createObjectURL=()=>{const u="blob:"+urls.length;urls.push(u);return u;};
URL.revokeObjectURL=u=>revoked.push(u);
globalThis.Audio=class{play(){plays.push(this);return Promise.resolve();}pause(){this.paused=true;}};
const take=await import("../codex/js/conversation-take.js");
const wait=()=>new Promise(r=>setTimeout(r,5));
const press=what=>take.onTakeClick({dataset:{take:what}},()=>({url:"model.mp3",rate:.86}));

test("record, then the model and your own take play in turn on one element",async()=>{
  press("record");await wait();
  assert.match(el.innerHTML,/說完了/);
  press("stop");await wait();
  assert.equal(stopped,1,"the microphone is released");
  assert.match(el.innerHTML,/對照聽/);
  press("compare");
  assert.equal(plays.at(-1).src,"model.mp3");
  assert.equal(plays.at(-1).playbackRate,.86);
  const first=plays.at(-1);first.onended();
  assert.equal(plays.at(-1),first,"phones only allow the follow-up on the same element");
  assert.equal(first.src,"blob:0");
  assert.equal(first.playbackRate,1);
  take.pauseTake();
  assert.equal(first.paused,true);
});
test("changing sentence clears the take; leaving mid-recording closes the microphone",async()=>{
  take.dropTake();
  assert.deepEqual(revoked,["blob:0"]);
  assert.match(take.takeHtml(),/錄下你的說法/);
  const before=stopped;
  press("record");await wait();
  take.dropTake();
  assert.equal(stopped,before+1);
  press("record");take.dropTake();await wait();
  assert.equal(stopped,before+2,"permission granted after leaving does not start recording");
  assert.match(take.takeHtml(),/錄下你的說法/);
});
test("a refused microphone explains itself and practice goes on",async()=>{
  allow=false;press("record");await wait();
  assert.match(el.innerHTML,/沒有麥克風權限/);
  assert.match(el.innerHTML,/data-take="record"/);
});
test("nothing is uploaded or stored, and the new files work offline",()=>{
  const js=read("js/conversation-take.js");
  assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|indexedDB/);
  for(const f of ["js/conversation-take.js","buttons.css"])assert.ok(read("sw.js").includes(`"${f}"`),f);
  for(const f of ["index.html","conversation.html"])assert.match(read(f),/href="buttons\.css"/);
  assert.match(read("buttons.css"),/prefers-reduced-motion/);
});

test("capture can be cancelled, or interrupted by other voice playback without opening a second mic",async()=>{
  allow=true;take.dropTake();
  const before=stopped;
  press("record");await wait();
  assert.match(el.innerHTML,/data-take="cancel"/);
  press("cancel");await wait();
  assert.equal(stopped,before+1);
  assert.match(el.innerHTML,/已取消/);
  press("record");await wait();
  take.pauseTake();await wait();
  assert.equal(stopped,before+2);
  assert.match(el.innerHTML,/錄音已取消/);
  assert.match(el.innerHTML,/data-take="record"/);
});
test("unsupported recording stays explicit and does not block speech or examples",()=>{
  const old=globalThis.MediaRecorder;
  try { globalThis.MediaRecorder=undefined;assert.match(take.takeHtml(),/此瀏覽器不支援錄音/);assert.doesNotMatch(take.takeHtml(),/data-take="record"/); }
  finally { globalThis.MediaRecorder=old; }
});
