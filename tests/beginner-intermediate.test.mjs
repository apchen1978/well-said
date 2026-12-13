import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUSINESS_SCENARIOS } from "../codex/js/business-scenarios.js";
import { ENTRY_GRAMMAR } from "../codex/js/entry-grammar.js";
import { ENTRY_VOCABULARY } from "../codex/js/entry-vocab.js";
import { entryContentHtml } from "../codex/js/entry-levels.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../codex/js/app.js");
const css = read("../codex/styles.css");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

test("every Business Everyday task has one right answer and two believable mistakes, each explained", () => {
  let tasks = 0;
  for (const scene of BUSINESS_SCENARIOS) for (const task of scene.tasks) {
    tasks += 1;
    const label = `${scene.level}/${scene.id}: ${task.q}`;
    assert.equal(task.options.length, 3, label);
    assert.equal(new Set(task.options).size, 3, `${label}: options are different`);
    assert.equal(task.wrong.length, 3, label);
    assert.equal(task.wrong[task.answer], null, `${label}: the right answer has no mistake reason`);
    task.wrong.forEach((reason, i) => { if (i !== task.answer) assert.ok(/[一-鿿]/.test(reason ?? "") && String(reason).length >= 8, `${label}: option ${i} needs a reason`); });
    assert.match(task.why, /[一-鿿]/, label);
  }
  assert.equal(tasks, 28);
});

test("no wrong option is off-topic filler any more", () => {
  const filler = /floor is wet|floor is made|curtains are green|curtains are ready|curtain samples are ready|sample is in the car|phone is on the table|call the driver|wall color is light gray|meeting room is upstairs|meeting at three|bring coffee|invoice is due|invoice was sent|flooring quote ends|new wallpaper colors|blue curtain is on the left|sample photos are attached|curtain colors look nice|sample leaves on Tuesday|like blue curtains|meeting starts at ten/i;
  for (const scene of BUSINESS_SCENARIOS) for (const task of scene.tasks) for (const option of task.options) assert.doesNotMatch(option, filler, `${scene.id}: ${option}`);
});

test("grammar practice explains each wrong option, in the order of the options", () => {
  let questions = 0;
  for (const level of ["beginner", "intermediate"]) for (const topic of ENTRY_GRAMMAR[level]) topic.quiz.forEach((item, index) => {
    questions += 1;
    const label = `${level}/${topic.id} Q${index + 1}`;
    assert.equal(item.wrong?.length, item.options.length, label);
    assert.equal(item.wrong[item.answer], null, label);
    item.wrong.forEach((reason, i) => { if (i !== item.answer) assert.ok(/[一-鿿]/.test(reason ?? "") && String(reason).length >= 8, `${label}: option ${i}`); });
  });
  assert.equal(questions, 37);
});

test("the grammar buttons carry the reason, and a wrong pick shows it without giving the whole rule away", () => {
  const html = entryContentHtml("beginner", "grammar", esc);
  assert.match(html, /data-reason="[^"]*am 只跟 I 一起用/);
  assert.match(app, /再試一次。\$\{d\.reason \|\| d\.why\}/);
  assert.match(app, /再想想。\$\{reason \|\| task\.why\}/);
  assert.match(app, /correct \? `答對了。\$\{task\.why\}`/);
});

test("every beginner and intermediate word example has a Chinese line shown under the English sentence", () => {
  for (const level of ["beginner", "intermediate"]) {
    const words = ENTRY_VOCABULARY[level].flatMap((group) => group.words);
    assert.equal(words.length, 120, level);
    for (const [word, , example, , exampleZh] of words) {
      assert.match(exampleZh ?? "", /[一-鿿].*[。？！]$/, `${level}: ${word}`);
      assert.notEqual(exampleZh, example, `${level}: ${word}`);
    }
  }
  const beginner = entryContentHtml("beginner", "words", esc);
  assert.match(beginner, /My mother is at home\.<\/span><br><span class="muted">我媽媽在家。<\/span>/);
  const intermediate = entryContentHtml("intermediate", "words", esc);
  assert.match(intermediate, /We booked a homestay near the station\.<\/span><br><span class="muted">我們在車站附近訂了一個寄宿家庭。<\/span>/);
});

test("a marked wrong option is styled only inside the practice option groups", () => {
  assert.match(css, /\.entry-options \.btn\.is-wrong, \.business-options \.btn\.is-wrong/);
  assert.doesNotMatch(css, /^\.btn\.is-wrong/m);
});

test("new wording keeps to the site rules", () => {
  const all = [...BUSINESS_SCENARIOS.flatMap((s) => s.tasks.flatMap((t) => [...t.options, ...t.wrong.filter(Boolean), t.why]))].join(" ");
  assert.doesNotMatch(all, /虛構|中間層|A2A|CDD|聯絡 Paul|接案/);
  assert.doesNotMatch(all, /955(?!（2019）)/);
});
