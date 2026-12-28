import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cities, cityLessons, conversationRole, conversationRecording} from "../codex/js/conversations.js";
import {cityScript} from "../codex/js/city-tape.js";
import {encores, encoreRecording} from "../codex/js/city-encores.js";
import {cuts} from "../codex/js/city-cuts.js";
import {MiniTape,tapeWav} from "../codex/js/mini-tape.js";
import {isAllowedPath} from "../codex/serve.mjs";

const read = path => readFileSync(new URL("../codex/"+path,import.meta.url));

test("each city tape follows its cast and chosen branch, then just one optional pair",()=>{
  const keys=[];
  for (const city of cities) for(const lesson of cityLessons(city)){
    const original=JSON.stringify(lesson);
    for(const branch of lesson.branches ?? [null]) {
      const script=cityScript(lesson,branch);
      const parts=branch?[lesson,branch]:[lesson];
      const voices=parts.flatMap(p=>p.lines.map((_,i)=>conversationRole(p,i)));
      const urls=parts.flatMap(p=>p.lines.map((_,i)=>conversationRecording(p,i)));
      if(branch) {
        voices.push("M");
        urls.push(conversationRecording(branch,"example"));
        assert.equal(script.at(-1).en,branch.example);
      }
      assert.deepEqual(script.map(l=>l.role),voices);
      assert.deepEqual(script.map(l=>l.url),urls);
      for (const line of script) {
        assert.ok(isAllowedPath("/"+line.url));
        assert.ok(read(line.url).length>1000);
      }
      const id=branch?.id ?? lesson.id;
      for(const [i,pair] of encores[id].entries()){
        const lines=cityScript(lesson,branch,i);
        assert.deepEqual(lines.slice(0,-2),script);
        const key=id+"-"+i;
        keys.push(key);
        const file=encoreRecording(id,i);
        // Existing paired clips are 48 kbps constant bitrate.
        assert.ok(cuts[key]>300 && cuts[key]<read(file).length/6-300,key);
        assert.deepEqual(lines.slice(-2).map(l=>[l.en,l.zh,l.role]),pair.lines);
        assert.deepEqual(lines.slice(-2).map(l=>l.part),[0,1]);
        assert.ok(lines.slice(-2).every(l=>l.url===file&&l.cut===cuts[key]));
      }
    }
    assert.equal(JSON.stringify(lesson),original);
  }
  assert.deepEqual(keys.sort(),Object.keys(cuts).sort());
});

test("Mini Tape positions use exact audio frames and reset on invalidation",()=>{
  const timeline=[];
  tapeWav([new Float32Array(50),new Float32Array(250)],1000,.22,timeline);
  assert.deepEqual(timeline,[{start:0,end:.05},{start:.27,end:.52}]);
  const tape=new MiniTape(()=>{});
  tape.timeline=timeline;
  tape.clear();
  assert.deepEqual(tape.timeline,[]);
  assert.equal(tape.maxSeconds,20);
  assert.equal(new MiniTape(()=>{},30).maxSeconds,30);
});

test("the City Mini Tape shell loads on desktop and is available for offline practice",()=>{
  const sw=read("sw.js").toString();
  for (const path of ["js/city-tape.js","js/city-cuts.js","city-tape.css"]) {
    assert.ok(sw.includes('"'+path+'"'));
    assert.ok(isAllowedPath("/"+path));
  }
  assert.match(read("conversation.html").toString(),/href="city-tape.css"/);
});
