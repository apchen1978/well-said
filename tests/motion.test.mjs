import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = read("../codex/styles.css");
const motionCss = css.slice(css.indexOf("/* motion:"));
const motionJs = read("../codex/js/motion.js");
const app = read("../codex/js/app.js");
const sw = read("../codex/sw.js");
const html = read("../codex/index.html");

test("the motion block exists and covers reveal, hover and the correct-answer pop under reduced motion", () => {
  assert.ok(css.includes("/* motion:"));
  const reduced = motionCss.slice(motionCss.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(reduced.length > 0, "a reduced-motion block follows the motion rules");
  assert.match(reduced, /\.m-wait\.is-in/, "reveal is switched off");
  assert.match(reduced, /m-pop[^}]*animation: none/, "the pop is switched off");
  assert.match(reduced, /:hover[^}]*transform: none/, "the hover lift is switched off");
});

test("content is visible by default: hiding only happens under html.motion-ready", () => {
  const hidden = [...motionCss.matchAll(/([^{}]+)\{[^}]*opacity: 0[;\s}]/g)].map((m) => m[1].trim());
  assert.ok(hidden.length > 0);
  for (const selector of hidden) assert.match(selector, /^\.motion-ready /, `${selector} needs .motion-ready`);
  assert.match(motionJs, /classList\.add\("motion-ready"\)/);
  assert.match(motionJs, /typeof IntersectionObserver !== "function"/);
  assert.match(motionJs, /reduced\.matches\) return/);
});

test("hover lift is only for a real mouse and a tap leaves no hover behind", () => {
  assert.match(motionCss, /@media \(hover: hover\) and \(pointer: fine\)/);
  assert.match(motionCss, /@media \(hover: none\)[^}]*\.btn:hover:not\(:disabled\) \{ transform: none/);
});

test("reveal and pop use only opacity and transform, one ease and short times", () => {
  const body = motionCss.slice(0, motionCss.indexOf("/* Only a real mouse"));
  assert.doesNotMatch(body, /(height|margin|padding|top|left)\s*:/);
  assert.match(body, /cubic-bezier\(\.2, \.8, \.2, 1\)/);
  assert.match(body, /transition: opacity \.5s/);
  assert.match(body, /animation: m-pop \.4s/);
});

test("no external animation library or CDN, and the new file is wired in and cached", () => {
  assert.doesNotMatch(motionJs + motionCss, /https?:\/\/|@import|url\(/i, "the motion files load nothing from outside");
  assert.doesNotMatch(motionJs + app + html, /gsap|animejs|anime\.min|lottie|unpkg|jsdelivr|cdnjs/i);
  assert.match(app, /import \{ initMotion \} from "\.\/motion\.js"/);
  assert.match(app, /initMotion\(app\)/);
  assert.match(sw, /"js\/motion\.js"/);
  assert.match(sw, /toeic950-codex-v285\.1/);
  assert.match(html, /styles\.css\?v=285\.1/);
  assert.match(html, /js\/app\.js\?v=285\.1/);
});

test("a wrong answer gets no animation", () => {
  assert.match(motionJs, /is-correct/);
  assert.doesNotMatch(motionJs, /is-incorrect/);
  assert.doesNotMatch(motionCss, /is-incorrect/);
});
