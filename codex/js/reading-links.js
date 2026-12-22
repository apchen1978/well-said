// reading-links.js: short workplace articles and the business track point at each other,
// so reading about a skill leads to practising it, and practising leads to a short read.
// Each link: { label, hash } (a course route) or { label, action } (an app tool such as the tone page).
export const ARTICLE_PRACTICE = {
  "g-biz-a01": { label: "會前暖身：內部週會", hash: "#learn/biz/warmup.internal" },
  "g-biz-a02": { label: "商務情境：商務 Email", hash: "#learn/biz/biz.beginner.email" },
  "g-biz-a03": { label: "會前暖身：跨國視訊會議", hash: "#learn/biz/warmup.video" },
  "g-biz-a04": { label: "語氣光譜：同一句話的三種說法", action: "tone-open" },
  "g-biz-a05": { label: "自我介紹範本（含展場攤位）", hash: "#learn/biz/intro" },
  "g-biz-a06": { label: "商務情境：客訴與異常處理", hash: "#learn/biz/biz.beginner.complaint" },
  "g-biz-a07": { label: "會前暖身：報價與議價", hash: "#learn/biz/warmup.price" },
  "g-biz-a08": { label: "語氣光譜：委婉又清楚", action: "tone-open" },
  "g-biz-a09": { label: "自我介紹範本（含新團隊第一天）", hash: "#learn/biz/intro" },
  "g-biz-a10": { label: "商務情境：訂單與交期跟進", hash: "#learn/biz/biz.beginner.order" },
  "g-biz-a11": { label: "會前暖身：內部週會", hash: "#learn/biz/warmup.internal" },
  "g-biz-a12": { label: "商務情境：客戶寒暄", hash: "#learn/biz/biz.beginner.greeting" },
};
// Business scenario (by scene id, either level) and warm-up (by id) → a short article to read.
const read = (id, label) => ({ label: `短文：${label}`, hash: `#learn/reading/reading.${id}` });
export const SCENE_READING = {
  greeting: read("g-biz-a12", "商務閒聊怎麼聊"),
  email: read("g-biz-a02", "寫出會被讀的 Email"),
  meeting: read("g-biz-a01", "開會更有效率"),
  quote: read("g-biz-a08", "委婉拒絕，不把門關上"),
  order: read("g-biz-a10", "帳上賺錢卻缺現金"),
  complaint: read("g-biz-a06", "處理客訴"),
};
export const WARMUP_READING = {
  client: read("g-biz-a12", "商務閒聊怎麼聊"),
  internal: read("g-biz-a01", "開會更有效率"),
  price: read("g-biz-a08", "委婉拒絕，不把門關上"),
  delay: read("g-biz-a06", "處理客訴"),
  video: read("g-biz-a03", "跨時區合作"),
};

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export function linkHtml(link, lead) {
  if (!link) return "";
  const target = link.hash ? `data-action="course-go" data-hash="${esc(link.hash)}"` : `data-action="${esc(link.action)}"`;
  return `<p class="cx-next-link"><span>${esc(lead)}</span><button type="button" class="cx-link" ${target}>${esc(link.label)} →</button></p>`;
}
