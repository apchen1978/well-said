import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
const read=f=>readFileSync(new URL("../codex/"+f,import.meta.url),"utf8");
const css=read("course.css");
const light=css.slice(0,css.indexOf("@media (prefers-color-scheme: dark)"));
const lum=hex=>{const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};

test("each track has its own readable colour and a picture that exists",()=>{
  const seen=new Set();
  for(const name of ["sky","teal","violet","amber","rose"]){
    const rule=light.match(new RegExp(`^\\.cx-${name} \\{([^}]*)\\}`,"m"))[1];
    const v=k=>rule.match(new RegExp(`--cx-${k}: ([^;]+);`))[1];
    assert.ok(contrast(v("accent"),"#ffffff")>=4.5,name+" white on accent");
    assert.ok(contrast(v("deep"),"#ffffff")>=4.5,name+" white on deep");
    assert.ok(contrast(v("deep"),v("pop"))>=4.5,name+" pop on deep");
    assert.ok(contrast(v("accent"),v("soft"))>=4.5,name+" accent on soft");
    assert.ok(existsSync(new URL("../codex/"+v("art").match(/url\((.+)\)/)[1],import.meta.url)),name);
    seen.add(v("accent"));
  }
  assert.equal(seen.size,5);
});
test("the colourways load last and work offline",()=>{
  const html=read("index.html");
  assert.ok(html.indexOf('href="course.css"')>html.indexOf('href="buttons.css"'));
  assert.ok(read("sw.js").includes('"course.css"'));
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length);
});
