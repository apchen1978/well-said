// course-recap.js: "本週回顧" - the last 7 days in one card (minutes, days, lessons, words practised),
// plus a picture of the card to save or share. Built only from data this browser already keeps.
import { weekDays, streak, shownMinutes } from "./course-goal.js";

const DAY = 24 * 60 * 60 * 1000;

export function weekRecap(daily, progress, srs, now = Date.now()) {
  const days = weekDays(daily, now);
  const minutes = days.reduce((sum, d) => sum + d.minutes, 0);
  const since = now - 7 * DAY;
  const lessons = Object.entries(progress).filter(([id, p]) => id !== "last" && p?.done && Date.parse(p.at) >= since).length;
  const practised = (prefixes) => Object.entries(srs).filter(([key, e]) => prefixes.some((p) => key.startsWith(p)) && e.last >= since).length;
  return {
    days,
    minutes,
    activeDays: days.filter((d) => d.minutes > 0).length,
    metDays: days.filter((d) => d.met).length,
    lessons,
    words: practised(["vocab:"]),
    phrases: practised(["phrase:"]),
    grammar: practised(["grammar:"]),
    learned: Object.entries(srs).filter(([key, e]) => !/^(?:grammar|talk):/.test(key) && e.box >= 3).length,
    streak: streak(daily, now).count,
    goal: daily.goal,
  };
}

// One short, honest line about the week (no praise for an empty week).
export function recapLine(r) {
  if (!r.activeDays) return "這週還沒開始。今天上一課，回顧卡就會亮起來。";
  if (r.activeDays === 7) return "七天都有學，節奏已經養成了。";
  if (r.metDays >= 4) return `有 ${r.metDays} 天達成目標，很穩定。`;
  if (r.activeDays >= 3) return `這週學了 ${r.activeDays} 天，再多一兩天就更穩。`;
  return "有開始就好，下週試著多學一天。";
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function stats(r) {
  return [
    [shownMinutes(r.minutes), "分鐘"],
    [r.activeDays, "天有學"],
    [r.lessons, "課完成"],
    [r.words + r.phrases, "個字與片語練過"],
  ];
}

export function recapHtml(r, { label = "" } = {}) {
  const max = Math.max(r.goal, ...r.days.map((d) => d.minutes));
  const bars = r.days.map((d) => `<li class="${d.met ? "is-met" : d.minutes > 0 ? "is-some" : ""}"><span class="cx-recap-bar"><i style="height:${Math.round((d.minutes / max) * 100)}%"></i></span><small>${esc(d.label)}</small></li>`).join("");
  return `<article class="cx-recap" aria-label="本週回顧">
    <p class="cx-eyebrow">WEEKLY RECAP · 本週回顧</p>
    <p class="cx-recap-range">${esc(label)}</p>
    <ul class="cx-recap-stats">${stats(r).map(([n, t]) => `<li><b>${esc(n)}</b><small>${esc(t)}</small></li>`).join("")}</ul>
    <ol class="cx-recap-week" aria-label="每天的學習分鐘">${bars}</ol>
    <p class="cx-recap-line">${esc(recapLine(r))}</p>
    <p class="cx-muted cx-recap-foot">${r.streak ? `連續 ${r.streak} 天 · ` : ""}已熟記 ${r.learned} 個字與片語${r.grammar ? ` · 文法複習 ${r.grammar} 題` : ""}</p>
  </article>`;
}

export function rangeLabel(r) {
  const fmt = (key) => key.slice(5).replace("-", "/");
  return `${fmt(r.days[0].key)} – ${fmt(r.days[6].key)}`;
}

// The card as a 1080x1350 picture (portrait, fits phone galleries and chats).
export function recapCanvas(r, doc = document) {
  const W = 1080, H = 1350;
  const c = doc.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const font = (w, size) => `${w} ${size}px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif`;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#f4f1ff"); bg.addColorStop(1, "#e8f1ff");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffffff";
  roundRect(g, 60, 60, W - 120, H - 120, 48); g.fill();
  g.fillStyle = "#6447cc"; g.font = font(700, 30); g.fillText("WELL SAID · WEEKLY RECAP", 120, 160);
  g.fillStyle = "#121a2f"; g.font = font(800, 76); g.fillText("本週回顧", 120, 260);
  g.fillStyle = "#5b6475"; g.font = font(500, 34); g.fillText(rangeLabel(r), 120, 316);
  stats(r).forEach(([n, t], i) => {
    const x = 120 + (i % 2) * 430, y = 400 + Math.floor(i / 2) * 190;
    g.fillStyle = "#f4f1ff"; roundRect(g, x, y, 400, 160, 28); g.fill();
    g.fillStyle = "#121a2f"; g.font = font(800, 72); g.fillText(String(n), x + 32, y + 92);
    g.fillStyle = "#5b6475"; g.font = font(500, 30); g.fillText(t, x + 32, y + 138);
  });
  const max = Math.max(r.goal, ...r.days.map((d) => d.minutes));
  r.days.forEach((d, i) => {
    const x = 140 + i * 118, base = 1000, h = Math.round((d.minutes / max) * 180);
    g.fillStyle = "#eceaf5"; roundRect(g, x, base - 180, 64, 180, 16); g.fill();
    if (h) { g.fillStyle = d.met ? "#6447cc" : "#b9aaf0"; roundRect(g, x, base - h, 64, h, 16); g.fill(); }
    g.fillStyle = "#5b6475"; g.font = font(600, 28); g.textAlign = "center"; g.fillText(d.label, x + 32, base + 44); g.textAlign = "left";
  });
  g.fillStyle = "#121a2f"; g.font = font(700, 38); g.fillText(recapLine(r), 120, 1150);
  g.fillStyle = "#8a92a3"; g.font = font(500, 26); g.fillText("Well Said · Biz English", 120, 1230);
  return c;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Share the picture where the browser can (phones), otherwise download it.
export async function saveRecapImage(r) {
  const canvas = recapCanvas(r);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return "failed";
  const name = `well-said-week-${r.days[6].key}.png`;
  const file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
  if (file && matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Well Said 本週回顧" }); return "shared"; } catch (e) { if (e?.name === "AbortError") return "cancelled"; }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
