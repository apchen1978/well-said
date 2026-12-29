// Level guide: tells a first-time visitor what Beginner / Intermediate / Advanced mean and where to start.
// It lives in its own file so it does not touch entry-levels.js or business-view.js; app.js inserts it into the home page.

export const LEVEL_GUIDE_KEY = "toeic950.codex.level-guide.v1";

export const LEVEL_GUIDE = [
  {
    id: "beginner",
    zh: "初級",
    en: "Beginner",
    descZh: "適合剛起步，或很多年沒碰英文的人。從生活單字和簡單句子開始。",
    descEn: "For anyone just starting out or coming back after years away. Start with everyday words and short sentences.",
  },
  {
    id: "intermediate",
    zh: "中級",
    en: "Intermediate",
    descZh: "適合看得懂、但還說不太出口的人。練習常用商務片語和短對話，慢慢說得出口。",
    descEn: "For learners who understand more than they can say. Practise common business phrases and short dialogues.",
  },
  {
    id: "advanced",
    zh: "進階",
    en: "Advanced",
    descZh: "Well Said 的商務英文，給需要在會議、郵件和客戶往來中真正用得上英文的上班族。",
    descEn: "Well Said's business English, for professionals who need practical English in real meetings, emails and client conversations.",
  },
];

// A shorter line for the Business Everyday page, shown under the level buttons.
export const LEVEL_SHORT = {
  beginner: { zh: "適合剛起步，或很多年沒碰英文的人。", en: "For anyone just starting out or coming back after years away." },
  intermediate: { zh: "適合看得懂、但還說不太出口的人。", en: "For learners who understand more than they can say." },
  advanced: { zh: "商務英文：給需要在會議、郵件和客戶往來中真正用得上英文的上班族。", en: "Business English for professionals who need practical English in real work situations." },
};

export function levelGuideHtml(open = true) {
  return `<details class="card level-guide" id="level-guide"${open ? " open" : ""}>
    <summary class="level-guide-summary"><span class="level-guide-open-label"><b>選擇你的程度</b> <span lang="en">· Choose your level</span></span><span class="level-guide-closed-label">程度引導 · 初級／中級／進階</span></summary>
    <ul class="level-guide-list">${LEVEL_GUIDE.map((item) => `<li class="level-guide-item"><b>${item.zh} <span lang="en">${item.en}</span></b><p>${item.descZh}</p><p class="muted level-guide-en" lang="en">${item.descEn}</p></li>`).join("")}</ul>
    <button type="button" class="btn primary level-guide-start" data-action="level-start">不確定？從這裡開始：初級 <span lang="en">Not sure? Start here: Beginner</span></button>
  </details>`;
}

export function levelDividerHtml() {
  return `<header class="learning-group" id="daily-path"><h2>按時間選練習 <span lang="en">Practice Menu</span></h2><p>從一句會議英文到一封信，選一個你用得上的練習。</p></header>`;
}

export function levelNoteHtml(level) {
  const item = LEVEL_SHORT[level];
  return item ? `<p class="level-note">${item.zh} <span class="muted" lang="en">${item.en}</span></p>` : "";
}

// Cards that are Advanced content, and the two entry cards that serve every level.
const ADVANCED_IDS = ["nav-ult", "nav-sw", "nav-tone", "nav-meeting", "nav-industry", "nav-phrases", "nav-grammar", "nav-listen-top", "nav-parts", "nav-mini", "nav-practice", "nav-mock", "nav-listening-mock"];
const ALL_LEVEL_IDS = ["nav-entry-levels", "nav-business"];

function addBadge(root, id, className, label) {
  const card = root.querySelector(`#${id}`);
  if (!card || card.querySelector(":scope .level-badge")) return;
  const host = card.querySelector(".section-kicker") || card.querySelector("h2");
  if (!host) return;
  host.insertAdjacentHTML("beforeend", ` <span class="level-badge ${className}">${label}</span>`);
}

// Idempotent: safe to call after every re-render of a card.
export function applyLevelBadges(root = document) {
  for (const id of ADVANCED_IDS) addBadge(root, id, "level-badge-advanced", "進階 Advanced");
  for (const id of ALL_LEVEL_IDS) addBadge(root, id, "level-badge-all", "初級–進階 All levels");
}
