// course-mg.js: MG, the desk pet from Paul's Tradecraft, drops by to congratulate on the done screen
// when a lesson completes today's goal or makes a 7-day streak. Pictures come from the portfolio;
// offline or blocked, MG simply does not appear.
const MG_BASE = "https://paulstradecraft.com/mg-mini-demo/";
const FRAMES = (pose) => [0, 1, 2, 3].map((i) => `${MG_BASE}assets/${pose}/0${i}.webp`);

// What happened with this lesson: minutes before and after it, against the goal and the streak.
export function mgReason({ before, after, goal, streakCount }) {
  if (before === 0 && after > 0 && streakCount > 0 && streakCount % 7 === 0) return { kind: "streak", text: `連續 ${streakCount} 天！MG 幫你蓋一個章` };
  if (before < goal && after >= goal) return { kind: "goal", text: "今日目標達成！MG 來跟你擊個掌" };
  return null;
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function mgHtml(reason) {
  if (!reason) return "";
  const pose = reason.kind === "streak" ? "heart" : "waving";
  return `<div class="cx-mg is-${reason.kind}" data-mg-pose="${pose}" role="status">
    <img class="cx-mg-img" src="${FRAMES(pose)[0]}" alt="" width="96" height="104" decoding="async" onerror="this.closest('.cx-mg').remove()">
    <p class="cx-mg-bubble"><b>${esc(reason.text)}</b><a href="${MG_BASE}" target="_blank" rel="noopener">去找 MG 玩 ↗</a></p>
  </div>`;
}

// MG appears once the picture has loaded (it comes from the portfolio site), then flips through
// the pose's frames a few times and rests on the first one.
export function animateMg(root) {
  const el = root?.querySelector(".cx-mg");
  if (!el) return;
  const img = el.querySelector("img");
  const frames = FRAMES(el.dataset.mgPose);
  const still = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const ready = () => el.classList.add("is-ready");
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener("load", ready, { once: true });
  if (still) return;
  Promise.all(frames.map((src) => { const pre = new Image(); pre.src = src; return pre.decode().catch(() => null); })).then(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (!img.isConnected) return clearInterval(timer);
      i += 1;
      img.src = frames[i % frames.length];
      if (i >= frames.length * 4) { clearInterval(timer); img.src = frames[0]; }
    }, 180);
  });
}
