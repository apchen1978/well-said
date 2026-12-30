import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {clips} from "../codex/js/studio-clips.js";
import {buyerRole,recording} from "../codex/js/studio-voice.js";
import {respond} from "../codex/js/negotiation-judge.js";

test("studio audio only matches exact text and a matching role",()=>{
  const sw = readFileSync(new URL("../codex/sw.js",import.meta.url),"utf8");
  for (const file of ["studio-clips","studio-voice"]) assert.ok(sw.includes("js/"+file+".js"));
  for (const [i,[role,text]] of clips.entries()) {
    const data=readFileSync(new URL("../codex/audio/studio-v1/"+i+".mp3",import.meta.url));
    assert.ok(data.length>2000 && data[0]===255 && (data[1]&224)===224);
    assert.equal(recording(role,text+"?"),null);
  }
});
test("all 24 buyer openings and the four guided five-turn routes have matching audio",async()=>{
  const ids=["rules","ep2","ep3","ep4"];
  for (const [i,id] of ids.entries()) {
    const s=await import("../codex/js/negotiation-"+id+".js");
    for(const [k,buyer] of s.buyers.entries())assert.ok(recording(buyerRole(i,k),buyer[4]),buyer[0]);
    const demo=[s.firstDraft??"I think our quality is better than them, so we cannot give you 10% discount.",...s.samples.slice(1)];
    for(const [turn,text] of demo.entries()){
      const r=respond(i+1,s,text,turn,0,"no");
      assert.ok(recording(buyerRole(i,0),r.next[0]),r.next[0]);
      assert.ok(recording("coach",r.feedback[1]),r.feedback[1]);
    }
  }
});
