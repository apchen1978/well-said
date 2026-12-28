import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { cities, cityLessons, conversationLocale, conversationRole } from "../codex/js/conversations.js";
import { encores, encoreRecording } from "../codex/js/city-encores.js";
import { isAllowedPath } from "../codex/serve.mjs";

const read = path => readFileSync(new URL("../codex/" + path, import.meta.url));
const hash = value => createHash("sha256").update(value).digest("hex");

test("each city lesson continues in character, with two paths or a follow-up per branch", () => {
  const ids = [];
  for (const city of cities) for (const lesson of cityLessons(city)) {
    for (const {id} of lesson.branches ?? [lesson]) {
      ids.push(id);
      const paths = encores[id];
      assert.equal(paths?.length, lesson.branches ? 1 : 2, id);
      assert.equal(new Set(paths.map(p=>p.label)).size, paths.length);
      for (const i of [0,1]) assert.equal(new Set(paths.map(p=>p.lines[i][0])).size, paths.length);
      for (const {lines, label} of paths) {
        assert.ok(label);
        assert.equal(lines.length, 2);
        const previous = lesson.branches ? "M" : conversationRole(lesson, lesson.lines.length-1);
        assert.equal(lines[0][2]==="M", previous!=="M", id);
        assert.equal(lines.filter(line=>line[2]==="M").length,1);
        for (const [en,zh,role] of lines) {
          assert.ok(lesson.cast ? lesson.cast[role] : ["M","W"].includes(role), id);
          assert.match(en, /[a-z]/i);
          assert.match(zh, /\p{Script=Han}/u);
        }
      }
    }
  }
  assert.deepEqual(Object.keys(encores).sort(),ids.sort());
});

test("city audio matches both speakers, text and locale and can be served locally", () => {
  const manifest=JSON.parse(read("audio/conversations-v1/encores/manifest.json"));
  const keys=[];
  for (const city of cities) for (const lesson of cityLessons(city)) {
    for (const {id} of lesson.branches ?? [lesson]) {
      encores[id].forEach(({lines}, index)=>{
        const key=id+"-"+index;
        keys.push(key);
        const script=[conversationLocale(lesson),lines.map(([en,,role])=>[en,role])];
        const file=encoreRecording(id,index);
        assert.ok(isAllowedPath("/"+file));
        assert.equal(manifest[key].script,hash(JSON.stringify(script)),key);
        assert.equal(manifest[key].audio,hash(read(file)),key);
      });
    }
  }
  assert.deepEqual(Object.keys(manifest).sort(),keys.sort());
  assert.ok(isAllowedPath("/js/city-encores.js"));
  assert.ok(!isAllowedPath("/audio/conversations-v1/encores/manifest.json"));
  assert.match(read("sw.js").toString(),/"js\/city-encores\.js"/);
});
