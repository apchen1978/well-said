import {driverPractice} from "../codex/js/driver-practice.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {MiniTape,tapeWav,inspectTake} from "../codex/js/mini-tape.js";
import {CALLS,callFor,callCardHtml} from "../codex/js/daily-call.js";

test("Mini Tape interleaves decoded clips as a single PCM WAV with explicit gaps", async () => {
  const clips = [Float32Array.of(.25,-.25),Float32Array.of(.5),Float32Array.of(-.5,.75),Float32Array.of(-1,1)];
  const blob = tapeWav(clips, 1000, .002);
  assert.equal(blob.type,"audio/wav");
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(bytes.toString("ascii",0,4),"RIFF");
  assert.equal(bytes.toString("ascii",8,12),"WAVE");
  assert.equal(bytes.readUInt32LE(4),bytes.length-8);
  assert.equal(bytes.readUInt16LE(20),1);
  assert.equal(bytes.readUInt16LE(22),1);
  assert.equal(bytes.readUInt32LE(24),1000);
  assert.equal(bytes.readUInt16LE(34),16);
  assert.equal(bytes.readUInt32LE(40),26);
  const values = Array.from({length:13},(_,i)=>bytes.readInt16LE(44+2*i));
  assert.deepEqual(values,[8192,-8192,0,0,16384,0,0,-16384,24575,0,0,-32768,32767]);
});
test("stable driver entry coexists with date rotation and uses existing caller clips", () => {
  const id=CALLS.find(item=>item.id==="ride");
  const fixed = driverPractice(id.lesson);
  assert.equal(id.lesson.lines.length,4);
  assert.deepEqual(fixed.lines.slice(0,4),id.lesson.lines);
  assert.equal(fixed.lines.length,10);
  fixed.lines.forEach(([en,zh],i)=>{
    assert.ok(en && zh);
    assert.ok(readFileSync(new URL("../codex/audio/conversations-v1/ride-"+i+".mp3",import.meta.url)).length > 1000);
  });
  assert.notEqual(callFor(new Date(2026,11,27,12)).id,callFor(new Date(2026,11,28,12)).id);
  assert.match(callCardHtml(),/href="call\.html"/);
  assert.match(callCardHtml(),/href="call\.html\?practice=ride"/);
  const view=readFileSync(new URL("../codex/js/call-view.js",import.meta.url),"utf8");
  assert.match(view,/if \(!fixed\) \{\s+markAnswered/);
  const sw=readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  assert.match(sw,/"js\/mini-tape\.js"/);
});

test("a late microphone grant after cancel immediately releases its tracks",async()=>{
  const oldNav=Object.getOwnPropertyDescriptor(globalThis,"navigator");
  const oldRecorder=Object.getOwnPropertyDescriptor(globalThis,"MediaRecorder");
  const oldDoc=Object.getOwnPropertyDescriptor(globalThis,"document");
  let grant, stops=0;
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{mediaDevices:{getUserMedia:()=>new Promise(resolve=>grant=resolve)}}});
  Object.defineProperty(globalThis,"MediaRecorder",{configurable:true,value:class {}});
  Object.defineProperty(globalThis,"document",{configurable:true,value:{hidden:false}});
  try{
    const tape=new MiniTape(()=>{});
    const pending=tape.record(1);
    assert.equal(tape.phase,"asking");
    tape.cancel();
    grant({getTracks:()=>[{stop:()=>stops++}]});
    await pending;
    assert.equal(stops,1);
    assert.equal(tape.phase,"idle");
    assert.equal(tape.takes.size,0);
    assert.equal(tape.stream,null);
  }finally{
    for(const [key,descriptor] of [["navigator",oldNav],["MediaRecorder",oldRecorder],["document",oldDoc]]){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
    }
  }
});
test("stale recorder stop cannot release a newer attempt; silent replacement preserves old take",async()=>{
  const keys=["navigator","MediaRecorder","document","AudioContext"];
  const originals=Object.fromEntries(keys.map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const streams=[], recorders=[];
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{mediaDevices:{getUserMedia:async()=>{
    const track={readyState:"live",stop(){this.readyState="ended";}};
    const stream={getTracks:()=>[track]};streams.push(track);return stream;
  }}}});
  Object.defineProperty(globalThis,"MediaRecorder",{configurable:true,value:class {
    constructor(){this.state="inactive";this.mimeType="audio/webm";recorders.push(this);}
    start(){this.state="recording";}
    stop(){this.state="inactive";}
  }});
  Object.defineProperty(globalThis,"document",{configurable:true,value:{hidden:false}});
  class FakeAudio {
    async decodeAudioData(){return {length:8000,duration:1,numberOfChannels:1,getChannelData:()=>new Float32Array(8000)};}
    async close(){}
  }
  Object.defineProperty(globalThis,"AudioContext",{configurable:true,value:FakeAudio});
  const tape=new MiniTape(()=>{});
  try{
    await tape.record(1);
    const stale=recorders[0].onstop;
    tape.cancel();
    await tape.record(3);
    const currentTimer=tape.timer;
    await stale();
    assert.equal(streams[1].readyState,"live");
    assert.equal(tape.timer,currentTimer);
    assert.equal(tape.phase,"recording");
    tape.cancel();
    const prior={blob:new Blob(["prior"]),url:URL.createObjectURL(new Blob(["prior"]))};
    tape.takes.set(3,prior);
    await tape.record(3);
    const recorder=recorders[2];
    recorder.ondataavailable({data:new Blob(["container with only silence"])});
    recorder.stop();
    await recorder.onstop();
    assert.equal(await inspectTake(new Blob(["silence"])),"silent");
    assert.equal(tape.takes.get(3),prior);
    assert.match(tape.message,/之前的錄音仍保留/);
    assert.equal(streams[2].readyState,"ended");
  }finally{
    tape.clear();
    for(const key of keys){const descriptor=originals[key];if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
  }
});
test("voice studio paper text and accent colors meet AA contrast; buyer calls remain out of scope",()=>{
  const css=readFileSync(new URL("../codex/call.css",import.meta.url),"utf8");
  const page=readFileSync(new URL("../codex/call.html",import.meta.url),"utf8");
  const buyer=readFileSync(new URL("../codex/buyer-call.html",import.meta.url),"utf8");
  assert.match(page,/class="call-page"/);
  assert.doesNotMatch(page,/voice-studio/);
  const view=readFileSync(new URL("../codex/js/call-view.js",import.meta.url),"utf8");
  assert.match(view,/classList\.toggle\("voice-studio", active\)/);
  assert.match(view,/function ringing\(\) \{\s+setStudio\(false\)/);
  assert.match(view,/function answer\(\) \{\s+setStudio\(true\)/);
  assert.match(view,/class="call-ring"\>\$\{face\}/);
  assert.match(view,/class="call-key is-off" href="\.\/#speak"/);
  assert.match(view,/class="call-key is-on" data-do="answer"/);
  assert.doesNotMatch(buyer,/voice-studio/);
  const palette=css.match(/\.voice-studio\s*\{([\s\S]*?)\}/)[1];
  const rgb=key=>palette.match(new RegExp("--"+key+":#([0-9a-f]{6})"))[1];
  const lum=hex=>hex.match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  for(const bg of ["paper","card"])for(const fg of ["ink","mute","gold","teal","terracotta"]){
    const a=lum(rgb(bg)),b=lum(rgb(fg)),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    assert.ok(contrast>=4.5,fg+" on "+bg+": "+contrast);
  }
});