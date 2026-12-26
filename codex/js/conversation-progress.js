import { chapters, lessons, cities, cityImage } from "./conversations.js";

export const KEY = "wellsaid.conversations.v1";
export function inChapter(index) {
  const start = lessons.findIndex(item => item.id === chapters[index].first);
  const end = lessons.findIndex(item => item.id === chapters[index + 1]?.first);
  return lessons.slice(start, end < 0 ? lessons.length : end);
}
export const chapterOf = item => chapters.find((_,i) => inChapter(i).includes(item));

export function progress() {
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch { /* Private browsing */ }
  const known = id => lessons.some(item => item.id === id);
  const done = Array.isArray(data?.done) ? [...new Set(data.done.filter(known))] : [];
  const current = known(data?.current) ? data.current : null;
  const step = current && [1, 2].includes(data?.step) ? data.step : 0;
  const revisit = Array.isArray(data?.revisit) ? [...new Set(data.revisit.filter(known))] : [];
  const last = known(data?.last) ? data.last : null;
  return { done, current, step, revisit, last };
}

export function remember(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}

export function nextLesson({ done, current, last }) {
  const offset = lessons.findIndex(item => item.id === last) + 1;
  return lessons.find(item => item.id === current) ||
    [...lessons.slice(offset), ...lessons.slice(0,offset)].find(item => !done.includes(item.id));
}

export function homeConversation(selected) {
  const state = progress();
  const next = lessons.find(item => item.id === selected) || nextLesson(state);
  const action = !next ? "回顧全部會話" : state.current === next.id ? "繼續練習" : selected ? (state.done.includes(selected) ? "再練一次" : "開始學習") : state.done.length ? "開始下一課" : "開始學習";
  return `<div class="cover-start">
    <a href="conversation.html${next ? "#" + next.id : "#all"}" class="cover-go">${action}<span aria-hidden="true">→</span></a>
    ${next ? '<a href="conversation.html#all" class="cover-index">選一堂會話</a>' : ""}
  </div>
  <p class="cover-note">${next ? `第 ${lessons.indexOf(next)+1} 課 · ${next.title}　約 3 分鐘` : "全部都練過了，挑一段再說一次。"} </p>`;
}

export function homeChapters() {
  const {done,revisit} = progress();
  return `<section class="life-shelf" aria-labelledby="life-heading">
    <div class="shelf-title"><h2 id="life-heading">生活會話 <i lang="en">Everyday English</i></h2><a href="conversation.html#all">全部 ${lessons.length} 課 →</a></div>
    <p>已完成 ${done.length} / ${lessons.length} 課　·　聽對話，接話，再換情境說。</p>
    ${revisit.length ? '<a class="revisit" href="conversation.html#review">再練一次 · '+revisit.length+' 課 →</a>' : ""}
    <div class="life-volumes">${chapters.map((c,i)=>{
      const group = inChapter(i);
      return `<a href="conversation.html#${c.id}" class="volume">
        <span aria-hidden="true" class="scene scene-${i}"></span>
        <strong>${c.title}</strong><span lang="en">${c.en}</span>
        <small>${group.filter(l=>done.includes(l.id)).length} / ${group.length} 課 <span aria-hidden="true">→</span></small></a>`;
    }).join("")}</div></section>`;
}

export function refreshCover(slot, selected) {
  if (!slot) return;
  const next = nextLesson(progress());
  const activeCity = cities.find(c => c.lesson === (selected || next?.id));
  const city = activeCity || cities[0];
  const cover = slot.closest(".cover-page");
  const image = cover.querySelector("img");
  image.srcset = cityImage(city);
  image.src = "images/" + city.art + "-480.webp";
  image.alt = city.alt;
  for (const button of cover.querySelectorAll("[data-city]")) {
    button.setAttribute("aria-pressed", String(button.dataset.city === activeCity?.lesson));
  }
  if (activeCity) cover.querySelector(".home-intro").textContent = city.intro;
  slot.innerHTML = homeConversation(selected);
}
