// Daily goal and streak for the course. Minutes are real time spent in finished lessons and reviews,
// capped per lesson so a tab left open does not count. Stored only in this browser.
export const DAILY_KEY = "wellsaid.course.daily.v1";
export const GOAL_CHOICES = [3, 5, 10, 15, 20];
export const DEFAULT_GOAL = 10;
const KEEP_DAYS = 60;
const WEEKDAY = ["日", "一", "二", "三", "四", "五", "六"];

export function dayKey(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const shift = (now, days) => { const d = new Date(now); d.setDate(d.getDate() + days); return d; };

export function loadDaily(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage?.getItem(DAILY_KEY) ?? "null");
    if (raw && typeof raw === "object" && raw.days && typeof raw.days === "object") {
      return { goal: GOAL_CHOICES.includes(raw.goal) ? raw.goal : DEFAULT_GOAL, days: raw.days };
    }
  } catch { /* unreadable: start fresh */ }
  return { goal: DEFAULT_GOAL, days: {} };
}
export const DAY_ARCHIVE="wellsaid.journey.days.v1";
export function saveDaily(daily, storage = globalThis.localStorage) {
  try {
    storage?.setItem(DAILY_KEY,JSON.stringify(daily));
    const days=Object.keys(daily.days).filter(k=>daily.days[k]>0&&/^\d{4}-\d\d-\d\d$/.test(k));
    if(days.length){
      const old=JSON.parse(storage.getItem(DAY_ARCHIVE)||"[]");
      storage.setItem(DAY_ARCHIVE,JSON.stringify([...new Set([...(Array.isArray(old)?old:[]),...days])]));
    }
  }catch{ /* storage full or blocked */ }
}

// Elapsed lesson time in minutes: at most twice the lesson's estimate (and never more than 30).
export function lessonMinutes(startedAt, now, estimate = 5) {
  const elapsed = Math.max(0, (now - startedAt) / 60000);
  return Math.min(elapsed, Math.min(30, Math.max(2, estimate * 2)));
}

export function addMinutes(daily, minutes, now = Date.now()) {
  if (!(minutes > 0)) return daily;
  const key = dayKey(now);
  // A finished lesson always marks the day, even a very quick one.
  daily.days[key] = Math.max(0.1, Math.round(((daily.days[key] ?? 0) + minutes) * 10) / 10);
  const cutoff = dayKey(shift(now, -KEEP_DAYS));
  for (const k of Object.keys(daily.days)) if (k < cutoff) delete daily.days[k];
  return daily;
}

export const minutesOn = (daily, date) => daily.days[dayKey(date)] ?? 0;
export const shownMinutes = (m) => (m > 0 && m < 1 ? "不到 1" : Math.floor(m));

// Consecutive days with any finished lesson, counted back from today (or from yesterday if today is still empty).
export function streak(daily, now = Date.now()) {
  const today = minutesOn(daily, now) > 0;
  let count = 0;
  for (let i = today ? 0 : 1; i < KEEP_DAYS; i++) {
    if (minutesOn(daily, shift(now, -i)) > 0) count++;
    else break;
  }
  return { count, today };
}

export function weekDays(daily, now = Date.now()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = shift(now, i - 6);
    const minutes = minutesOn(daily, date);
    return { key: dayKey(date), label: i === 6 ? "今" : WEEKDAY[date.getDay()], minutes, met: minutes >= daily.goal };
  });
}

export const nextGoal = (goal) => GOAL_CHOICES[(GOAL_CHOICES.indexOf(goal) + 1) % GOAL_CHOICES.length];

function ring(value, max) {
  const r = 20, c = 2 * Math.PI * r, f = Math.min(1, max ? value / max : 0);
  return `<svg class="cx-goal-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${r}" class="cx-goal-track"/><circle cx="24" cy="24" r="${r}" class="cx-goal-fill" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 24 24)"/></svg>`;
}

export function goalHtml(daily = loadDaily(), now = Date.now()) {
  const today = minutesOn(daily, now);
  const shown = shownMinutes(today);
  const met = today >= daily.goal;
  const s = streak(daily, now);
  const streakText = s.count
    ? (s.today ? `連續 ${s.count} 天` : `連續 ${s.count} 天 · 今天學一課就接上`)
    : "完成一課就開始累計";
  const days = weekDays(daily, now).map((d) => `<li class="${d.met ? "is-met" : d.minutes > 0 ? "is-some" : ""}" title="${d.key} · ${shownMinutes(d.minutes)} 分鐘"><span aria-hidden="true"></span><small>${d.label}</small></li>`).join("");
  return `<div class="cx-goal${met ? " is-met" : ""}" data-goal>
    <div class="cx-goal-now">${ring(today, daily.goal)}<span class="cx-goal-text"><b>${met ? "今日目標達成" : `今天 ${shown} / ${daily.goal} 分鐘`}</b><small>${met ? `已學 ${shown} 分鐘 · ` : ""}${streakText}</small></span></div>
    <ol class="cx-goal-week" aria-label="最近 7 天：實心是達成目標，半實心是有學">${days}</ol>
    <a class="cx-goal-recap" href="#learn/recap" data-action="course-go" data-hash="#learn/recap">本週回顧 →</a>
    <button type="button" class="cx-goal-set" data-action="course-goal" aria-label="每日目標 ${daily.goal} 分鐘，點一下換成 ${nextGoal(daily.goal)} 分鐘">目標 ${daily.goal} 分 ↻</button>
  </div>`;
}

// The conversation finish screen: seven days at a glance, then what today adds up to.
export function weekStripHtml(daily = loadDaily(), now = Date.now()) {
  const today = minutesOn(daily, now);
  const s = streak(daily, now);
  const days = weekDays(daily, now).map((d) => `<li class="${d.minutes > 0 ? "is-on" : ""}${d.key === dayKey(now) ? " is-today" : ""}"><i aria-hidden="true">${d.minutes > 0 ? "✓" : ""}</i><small>${d.label}</small><span class="sr">${d.minutes > 0 ? "有練習" : "沒有紀錄"}</span></li>`).join("");
  return `<div class="week-strip"><ol aria-label="最近 7 天">${days}</ol><p><b>${s.count > 1 ? `連續 ${s.count} 天` : "今天開始累積"}</b>　今天 ${shownMinutes(today)} 分鐘${today >= daily.goal ? "，目標達成" : ` / 目標 ${daily.goal} 分鐘`}</p></div>`;
}

// One line for the lesson-done screen.
export function goalNoteHtml(daily = loadDaily(), now = Date.now()) {
  const today = minutesOn(daily, now);
  const s = streak(daily, now);
  const left = Math.max(0, Math.ceil(daily.goal - today));
  return `<p class="cx-goal-note">今天已學 <b>${shownMinutes(today)}</b> 分鐘${today >= daily.goal ? " · 今日目標達成 ✓" : ` · 離目標還差 ${left} 分鐘`}${s.count > 1 ? ` · 連續 ${s.count} 天` : ""}</p>`;
}
