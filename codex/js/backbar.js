// backbar.js: one way back on every page below the home page: "← 回上一層" and "⌂ Well Said 首頁".
// Course pages build it from their breadcrumb; other pages get it from app.js (backbarFor), which reuses
// the page's own "← …" button when it has one, or returns to the course page or home section the visitor came from.
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const attr = (key) => `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// parent: { label, action, data } or null (then only the home button shows).
export function backbarHtml(parent) {
  const data = parent ? Object.entries(parent.data ?? {}).filter(([k]) => k !== "action").map(([k, v]) => ` ${attr(k)}="${esc(v)}"`).join("") : "";
  return `<nav class="ws-backbar" aria-label="返回">${parent ? `<button type="button" class="ws-back" data-action="${esc(parent.action)}"${data}>← 回${esc(parent.label)}</button>` : ""}<button type="button" class="ws-home" data-action="ws-home">⌂ Well Said 首頁</button></nav>`;
}

// The label of a page's own back button, without the arrow and "回／回到「…」".
export function backLabel(text) {
  const t = String(text ?? "").replace(/^\s*←\s*/, "").replace(/^回到?/, "").replace(/^「(.*)」$/, "$1").trim();
  return t || "上一層";
}

// Decide the bar for a non-course page. root: the #app element; spot: { target, label } of the home section
// the visitor left from. Returns { html, remove } or null when the page needs no bar.
export function backbarFor(root, spot) {
  if (root.querySelector(".home-header, .ws-backbar, .cx-page, [data-action=\"leave-test\"], .peek-bar")) return null;
  if (!root.firstElementChild) return null;
  const buttons = [...root.querySelectorAll("button[data-action], a[data-action]")];
  const own = buttons.find((b) => /^\s*←\s*回/.test(b.textContent) && b.dataset.action !== "home");
  const remove = buttons.filter((b) => b.dataset.action === "home" && (/^\s*←/.test(b.textContent) || b.closest(".page-head-row, .ref-top")));
  let parent = null;
  if (own) {
    parent = { label: backLabel(own.textContent), action: own.dataset.action, data: { ...own.dataset } };
    // The bar replaces the page's own back button and a home button sitting next to it.
    remove.push(own, ...[...(own.parentElement?.children ?? [])].filter((s) => s !== own && s.dataset?.action === "home"));
  } else if (spot?.hash) {
    parent = { label: spot.label, action: "course-go", data: { hash: spot.hash } };
  } else if (spot?.target) {
    parent = { label: spot.label || "上一層", action: "ws-up", data: { target: spot.target } };
  }
  return { html: backbarHtml(parent), remove };
}
