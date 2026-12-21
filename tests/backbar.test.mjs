import test from "node:test";
import assert from "node:assert/strict";
import { backbarHtml, backLabel } from "../codex/js/backbar.js";

test("back bar: one level up plus Well Said home; labels drop the arrow and 回", () => {
  const html = backbarHtml({ label: "列表", action: "sw-open", data: { action: "x", target: "a" } });
  assert.match(html, /data-action="sw-open" data-target="a">← 回列表</);
  assert.match(html, /data-action="ws-home">⌂ Well Said 首頁/);
  assert.doesNotMatch(backbarHtml(null), /class="ws-back"/);
  assert.equal(backLabel("← 回到「客戶寒暄」"), "客戶寒暄");
  assert.equal(backLabel("← 回行業字彙包"), "行業字彙包");
});
