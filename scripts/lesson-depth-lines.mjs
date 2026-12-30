// The lines generate-lesson-depth-audio.py records, as { lesson: [[role, text], ...] }.
// Role M is the learner; the other person, and a lesson's own words and examples, use W.
import { fileURLToPath } from "node:url";
import { DEPTH, spokenLines } from "../codex/js/lesson-depth.js";
import { trackLevels, findLesson } from "../codex/js/course.js";

export function depthLines() {
  return Object.fromEntries(Object.entries(DEPTH).map(([id, depth]) => {
    const own = [];
    const track = id.split(".")[0];
    if (["vocab", "phrase", "grammar"].includes(track)) {
      const lesson = findLesson(trackLevels(track), id);
      for (const item of lesson.items ?? []) own.push(item.term, item.example);
      for (const [en] of lesson.topic?.examples ?? []) own.push(en);
    }
    return [id, [...spokenLines(depth).map(([who, text]) => [who === "你" ? "M" : "W", text]), ...own.map((text) => ["W", text])]];
  }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(Object.entries(depthLines())));
