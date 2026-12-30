// Interactive view for the 5-Minute Meeting Survival Kit + My Phrasebook (localStorage).
// Supports fixed English recordings, 1-click copy, and personal star bookmarking.

import { ALL_MEETING_PHRASES, MEETING_GROUPS, PHRASEBOOK_KEY } from "./meeting-kit.js";
import { MEETING_AUDIO } from "./meeting-audio.js";
import * as audio from "./audio.js";

// Use a fixed English recording on every device. A missing file must not
// silently fall back to a phone's non-English TTS engine.
export function playMeetingPhrase(phrase, rate = audio.getRate()) {
  const clip = MEETING_AUDIO[phrase?.id];
  if (!clip || clip.text !== phrase.en) return Promise.resolve(false);
  return audio.playFile(clip.url, rate);
}

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

let activeTab = "all"; // "all" | "saved" | groupId

export function loadSavedPhraseIds(store) {
  try {
    const raw = store?.getItem ? store.getItem(PHRASEBOOK_KEY) : localStorage.getItem(PHRASEBOOK_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function savePhraseIds(store, set) {
  const json = JSON.stringify([...set]);
  try {
    if (store?.setItem) store.setItem(PHRASEBOOK_KEY, json);
    else localStorage.setItem(PHRASEBOOK_KEY, json);
  } catch {
    // ignore storage quota errors
  }
}

export function renderMeetingKit(app, store, tab) {
  if (tab) activeTab = tab;
  const saved = loadSavedPhraseIds(store);
  const savedCount = saved.size;

  const tabs = [
    { id: "all", label: `全部 (${ALL_MEETING_PHRASES.length})` },
    { id: "saved", label: `★ 我的句庫 (${savedCount})` },
    ...MEETING_GROUPS.map((g) => ({ id: g.id, label: g.labelZh })),
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="mk-tab${activeTab === t.id ? " is-active" : ""}" data-action="mk-tab" data-tab="${esc(t.id)}">${esc(t.label)}</button>`
    )
    .join("");

  let list = ALL_MEETING_PHRASES;
  let subtitle = "選一個開會情境，按「朗讀」跟說一次。常用的句子按星號收藏。";
  if (activeTab === "saved") {
    list = ALL_MEETING_PHRASES.filter((p) => saved.has(p.id));
    subtitle = "這裡只保留你按星號收藏的愛用句型（儲存在本機裝置，離線也能隨時打開查）。";
  } else if (activeTab !== "all") {
    const g = MEETING_GROUPS.find((x) => x.id === activeTab);
    if (g) {
      list = ALL_MEETING_PHRASES.filter((p) => p.groupId === g.id);
      subtitle = `${g.labelEn} — ${g.descZh}`;
    }
  }

  const cardsHtml =
    list.length === 0
      ? `<div class="mk-empty">
          <p><strong>你的常用句庫還是空的。</strong></p>
          <p class="muted">切換到「全部」或任一會議情境，點擊句子右上角的「☆ 收藏」，就能建立你的開會急救清單。</p>
          <button type="button" class="btn primary" data-action="mk-tab" data-tab="all">瀏覽全部 24 句</button>
        </div>`
      : `<ul class="mk-list">${list
          .map((p) => {
            const isStar = saved.has(p.id);
            return `<li class="mk-item${isStar ? " is-saved" : ""}">
              <div class="mk-item-head">
                <span class="tag">${esc(p.groupZh)} · ${esc(p.cue)}</span>
                <button type="button" class="btn small mk-star${isStar ? " is-on" : ""}" data-action="mk-star" data-id="${esc(p.id)}" aria-pressed="${isStar}">
                  ${isStar ? "★ 已收藏" : "☆ 收藏"}
                </button>
              </div>
              <p class="mk-en">${esc(p.en)}</p>
              <p class="mk-zh muted">${esc(p.zh)}</p>
              <div class="row mk-item-actions">
                <button type="button" class="btn small" data-action="mk-speak" data-id="${esc(p.id)}">🔊 朗讀</button>
                <button type="button" class="btn small" data-action="mk-copy" data-phrase="${esc(p.en)}">複製句型</button>
              </div>
            </li>`;
          })
          .join("")}</ul>`;

  app.innerHTML = `
    <div class="topbar">
      <div class="row">
        <button type="button" class="btn small" data-action="home">← 回首頁</button>
        <span class="tag">Meeting Kit · 24 Phrases</span>
      </div>
      <span class="muted">★ 已收藏 <strong>${savedCount}</strong> 句</span>
    </div>

    <section class="card mk-stage">
      <header class="lesson-cover lc-meeting"><p class="section-kicker">03 · MEETING KIT</p>
      <h1>跨國會議即時句庫</h1></header>
      <p class="practice-cue mk-lead">${esc(subtitle)}</p>

      <div class="mk-tabs" role="tablist" aria-label="會議情境分類">
        ${tabsHtml}
      </div>

      ${cardsHtml}
    </section>
  `;
  window.scrollTo(0, 0);
}

export function toggleSavedPhrase(store, id) {
  const saved = loadSavedPhraseIds(store);
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  savePhraseIds(store, saved);
  return loadSavedPhraseIds(store);
}

export function meetingAction(app, store, action, data, btn) {
  if (action === "mk-tab") {
    renderMeetingKit(app, store, data.tab || "all");
    return;
  }
  if (action === "mk-star" && data.id) {
    const top = window.scrollY;
    toggleSavedPhrase(store, data.id);
    renderMeetingKit(app, store);
    const star = [...app.querySelectorAll(".mk-star")].find(el => el.dataset.id === data.id);
    window.scrollTo(0, top);
    (star ?? app.querySelector(".mk-tab.is-active"))?.focus({ preventScroll: !!star });
    return;
  }

  if (action === "mk-speak" && data.id) {
    const phrase = ALL_MEETING_PHRASES.find(p => p.id === data.id);
    if (!phrase) return;
    if (btn) btn.textContent = "🔊 播放中…";
    playMeetingPhrase(phrase).then(ok => {
      if (btn) btn.textContent = ok ? "🔊 朗讀" : "無法播放，點此重試";
    });
  }
}
