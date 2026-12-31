import {noteMonth} from "./journey-months.js";
// Finished conversations come back on the same spaced schedule as words and phrases:
// tomorrow first, then 3, 7, 14 and 30 days. The learner judges how the line came out.
import { lessons } from "./conversations.js";
import { progress } from "./conversation-progress.js";
import { loadSrs, saveSrs, recordAnswer, INTERVAL_DAYS, MAX_BOX } from "./course-srs.js";

export const TALK_SIZE = 5;
export const talkKey = id => "talk:" + id;

// Lessons finished before this feature have no entry yet, so they are ready to review now.
export function dueTalks(srs = loadSrs(), done = progress().done, now = Date.now()) {
  const entry = item => srs[talkKey(item.id)] ?? { box: 0, due: 0 };
  return lessons.filter(item => done.includes(item.id) && entry(item).due <= now)
    .sort((a, b) => entry(a).box - entry(b).box || entry(a).due - entry(b).due);
}

// Finishing a lesson schedules it once. Repeating the lesson does not skip a review.
export function enrolTalk(id, now = Date.now()) {
  const srs = loadSrs();
  noteMonth(id,now,srs[talkKey(id)]?.last);
  if (srs[talkKey(id)]) return;
  recordAnswer(srs, talkKey(id), true, now);
  saveSrs(srs);
}

export function rateTalk(id, good, now = Date.now()) {
  const srs = loadSrs();
  noteMonth(id,now,srs[talkKey(id)]?.last);
  recordAnswer(srs, talkKey(id), good, now);
  saveSrs(srs);
}

export function daysIfGood(id, srs = loadSrs()) {
  return INTERVAL_DAYS[Math.min(MAX_BOX, (srs[talkKey(id)]?.box ?? 0) + 1)];
}

export function talkCardHtml(count) {
  const now = Math.min(count, TALK_SIZE);
  return `<a class="cx-today-card cx-today-review" href="conversation.html#recall"><span class="cx-eyebrow">今日複習 · 生活會話</span><b>${now} 句，還說得出來嗎？</b><small>${count > now ? `共 ${count} 句到期，先練 ${now} 句` : "看情境，直接開口說"}</small><span class="cx-today-arrow" aria-hidden="true">↻</span></a>`;
}

// A quiet line on the cover, only on days when something is due.
export function coverReviewHtml(count = dueTalks().length) {
  return count ? `<a class="cover-review" href="conversation.html#recall">↻ 今日複習 ${Math.min(count, TALK_SIZE)} 句會話 <span aria-hidden="true">→</span></a>` : "";
}
