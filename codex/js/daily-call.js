// "Someone is calling": one short phone call a day, by ear only. The words appear after you hang up.
// It reuses the recorded conversation lessons that would really happen on the phone.
import { lessons } from "./conversations.js";
import { dayKey } from "./course-goal.js";

export const CALL_KEY = "wellsaid.call.v1";
// [lesson, who is calling, what you already know before picking up]
export const CALLS = [
  ["late", "朋友", "你們約好一起吃飯，你還在路上，大概會晚十分鐘。"],
  ["meeting", "同事", "你明天下午兩點已經有安排，三點以後有空。"],
  ["ride", "接機司機", "你剛下飛機，站在三號出口旁等車。"],
  ["invite", "朋友", "你這週五晚上有事，星期天有空。"],
  ["priority", "主管", "你正在趕一份今天要交的報告。"],
  ["repeat", "朋友", "你們在約見面的地點，收訊不太好。"],
  ["shanghai", "客戶", "你和同事在外灘江邊的步道上，鐘樓就在對面。"],
  ["thanks", "朋友", "你剛搬完家，對方那天開車來幫了大忙。"],
  ["clarify", "同事", "對方人在倫敦，等一下會跟你要一份資料。"],
  ["weekend", "朋友", "你週末去了公園附近新開的麵包店。"],
  ["pushback", "同事", "你們在準備一份提案，你擔心成本有變動。"],
].map(([id, from, brief]) => ({ id, from, brief, lesson: lessons.find(item => item.id === id) }));

// The same call all day, a different one tomorrow.
export function callFor(now = Date.now()) {
  const d = new Date(now);
  const day = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return CALLS[day % CALLS.length];
}
export function answeredToday(now = Date.now()) {
  try { return JSON.parse(localStorage.getItem(CALL_KEY))?.day === dayKey(now); } catch { return false; }
}
export function markAnswered(now = Date.now()) {
  try { localStorage.setItem(CALL_KEY, JSON.stringify({ day: dayKey(now) })); } catch { /* the call still works */ }
}

export function callCardHtml(now = Date.now()) {
  const done = answeredToday(now);
  return `<a class="call-card${done ? " is-done" : ""}" href="call.html">
    <span class="call-card-icon" aria-hidden="true">${phoneIcon}</span>
    <span><strong>${done ? "今天的電話接完了" : `${callFor(now).from}打電話給你`}</strong><small>${done ? "明天會有另一通，也可以再接一次" : "不看字幕，練聽懂來意並回答 · 可選錄音"}</small></span>
    <b>${done ? "再接一次" : "接聽"}</b></a><a class="call-practice-link" href="call.html?practice=ride"><b>接機司機來電 · Mini Tape</b><small>說清楚你在哪個出口，錄下回答再回聽。</small></a>`;
}
export const phoneIcon = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z"/></svg>';
