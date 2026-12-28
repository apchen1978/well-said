import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {isAllowedPath} from "../codex/serve.mjs";

const read=file=>readFileSync(new URL("../codex/"+file,import.meta.url),"utf8");

test("all six Well Said entry pages load the shared visual system after their component styles",()=>{
  const shared="well-said.css";
  for (const name of ["index","conversation","call","buyer-call","negotiation","mia"]) {
    const links=Array.from(read(name+".html").matchAll(/<link rel="stylesheet" href="([^"]+)"/g),m=>m[1]);
    assert.equal(links.at(-1),shared,name);
    assert.equal(links.filter(link=>link===shared).length,1,name);
  }
  assert.ok(isAllowedPath("/"+shared));
  assert.ok(read("sw.js").includes('"'+shared+'"'));
});

test("shared styles are self-contained and their mobile rules close cleanly",()=>{
  const css=read("well-said.css").replace(/\/\*[\s\S]*?\*\//g,"");
  assert.doesNotMatch(css,/@import|url\(\s*['"]?https?:/i);
  let depth=0;
  for(const c of css) {
    if(c==="{")depth++;
    if(c==="}")depth--;
    assert.ok(depth>=0);
  }
  assert.equal(depth,0);
});
