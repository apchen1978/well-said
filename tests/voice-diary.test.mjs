import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {samePrompt,validEntry,errorText} from "../codex/js/diary-store.js";
import {archive} from "../codex/js/diary-backup.js";
import {tapeWav} from "../codex/js/mini-tape.js";
import {isAllowedPath} from "../codex/serve.mjs";
const base={kind:"business",slot:"david:1",prompt:"When?",model:"",version:"A",title:"Delivery",
  art:"call-david",time:1700000000000,id:"00112233-0000-0000-0000-123456789abc",seconds:1,bytes:48044,peaks:Array(56).fill(.3)};

test("Then & Now matches the actual cue, exercise and reference, independent of take",()=>{
  assert.ok(samePrompt(base,{...base,version:"B",time:Date.now()}));
  for(const key of ["prompt","model","slot","kind"])assert.ok(!samePrompt(base,{...base,[key]:"other"}));
  assert.ok(validEntry(base));
  for(const item of [null,{id:"x"},{...base,peaks:[1]},{...base,time:NaN},{...base,seconds:-3}])assert.ok(!validEntry(item));
  assert.match(errorText({name:"QuotaExceededError"}),/空間不足/);
});
test("backup ZIP has separate unmodified mono WAVs, index and central directory",async()=>{
  const wav=tapeWav([new Float32Array(24000).fill(.125)],24000);
  const cards=[base,{...base,id:"ba443322-1111-1111-1111-123456789abc",version:"B"}];
  const zip=await archive(cards,async()=>wav);
  const bytes=Buffer.from(await zip.arrayBuffer()),end=bytes.length-22;
  assert.equal(bytes.readUInt32LE(end),0x06054b50);
  assert.equal(bytes.readUInt16LE(end+10),3);
  let cursor=bytes.readUInt32LE(end+16);
  for(let i=0;i<3;i++){
    assert.equal(bytes.readUInt32LE(cursor),0x02014b50);
    const start=bytes.readUInt32LE(cursor+42),nameLength=bytes.readUInt16LE(cursor+28);
    const pos=start+30+nameLength;
    const data=bytes.subarray(pos,pos+bytes.readUInt32LE(start+18));
    if(i<2)assert.deepEqual(data,Buffer.from(await wav.arrayBuffer()));
    else assert.deepEqual(JSON.parse(data.toString()).map(c=>c.version),["A","B"]);
    cursor+=46+nameLength;
  }
  assert.equal(cursor,end);
  await assert.rejects(archive([base],async()=>new Blob()),/Missing/);
});
test("diary works in the offline shell and has no speech analysis or upload API",()=>{
  const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url),"utf8");
  for(const f of ["voice-diary.html","voice-diary.css","js/diary-store.js","js/diary-keep.js","js/diary-backup.js","js/voice-diary.js"]){
    assert.ok(isAllowedPath("/"+f),f);
    assert.ok(read("sw.js").includes('"'+f+'"'));
    assert.doesNotMatch(read(f),/SpeechRecognition|sendBeacon|fetch\(|localStorage|XMLHttpRequest/);
  }
  assert.match(read("voice-diary.html"),/media-src blob:/);
});
