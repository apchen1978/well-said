// Level guide: tells a first-time visitor what Beginner / Intermediate / Advanced mean and where to start.
// It lives in its own file so it does not touch entry-levels.js or business-view.js; app.js inserts it into the home page.

export const LEVEL_GUIDE_KEY = "toeic950.codex.level-guide.v1";

export const LEVEL_GUIDE = [
  {
    id: "beginner",
    zh: "初級",
    en: "Beginner",
    descZh: "剛開始或很久沒碰英文。從生活單字、簡單句子開始，看得懂「Hello, I'm Chen.」這樣的句子就可以。",
    descEn: "New to English or returning after a long break. Start with everyday words and short sentences.",
  },
  {
    id: "intermediate",
    zh: "中級",
    en: "Intermediate",
    descZh: "看得懂簡單的英文 email 或訊息，想開始用在工作上。練習常用商務片語和短對話。",
    descEn: "You can read a simple email or message and want to use English at work. Practise common business phrases and short dialogues.",
  },
  {
    id: "advanced",
    zh: "進階",
    en: "Advanced",
    descZh: "已有多益約 700 分以上的程度，或常需要用英文處理商務信件、會議。直接練商務聽力、閱讀、說與寫。",
    descEn: "Around TOEIC 700 or above, or you often handle business emails and meetings in English. Go straight to business listening, reading, speaking and writing.",
  },
];

// A shorter line for the Business Everyday page, shown under the level buttons.
export const LEVEL_SHORT = {
  beginner: { zh: "剛開始或很久沒碰英文：從生活單字、簡單句子開始。", en: "New or returning: start with everyday words and short sentences." },
  intermediate: { zh: "看得懂簡單的英文 email，想用在工作上：練常用商務片語與短對話。", en: "You can read a simple email and want to use English at work: business phrases and short dialogues." },
  advanced: { zh: "多益約 700 分以上，或常用英文處理信件、會議：直接練商務聽、讀、說、寫。", en: "Around TOEIC 700 or above, or English is part of your job: go straight to business listening, reading, speaking and writing." },
};

export function levelGuideHtml(open = true) {
  return `<details class="card level-guide" id="level-guide"${open ? " open" : ""}>
    <summary class="level-guide-summary"><span class="level-guide-open-label"><b>選擇你的程度</b> <span lang="en">· Choose your level</span></span><span class="level-guide-closed-label">程度引導 · 初級／中級／進階</span></summary>
    <ul class="level-guide-list">${LEVEL_GUIDE.map((item) => `<li class="level-guide-item"><b>${item.zh} <span lang="en">${item.en}</span></b><p>${item.descZh}</p><p class="muted level-guide-en" lang="en">${item.descEn}</p></li>`).join("")}</ul>
    <button type="button" class="btn primary level-guide-start" data-action="level-start">不確定？從這裡開始：初級 <span lang="en">Not sure? Start here: Beginner</span></button>
  </details>`;
}

export function levelDividerHtml() {
  return `<p class="level-divider" role="separator">以下是進階的商務英文內容 <span lang="en">· Advanced business English below</span></p>`;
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
