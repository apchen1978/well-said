import { cities, cityHash, cityLessons } from "./conversations.js";
import { cityStamp } from "./city-stamps.js";

const inks = {
  rio:"#086074", kyoto:"#983639", bali:"#116861", cusco:"#926025", makati:"#14615d", barcelona:"#993347", newtaipei:"#833e50", naha:"#116b70", beijing:"#973f2d", vancouver:"#28666b", prague:"#854333", marrakech:"#9e412d", venice:"#674569", cdmx:"#9f3c40", nola:"#63375e",
  istanbul:"#00656c",
  lisbon:"#264d9a",
  baires:"#882948",
  coffee:"#ab4432", taipei:"#107368", shanghai:"#974368", singapore:"#236a87",
  seoul:"#ad4d2a", sf:"#ad3927", dubai:"#925520", tokyo:"#a84063", hk:"#006b64",
  frankfurt:"#37588c", milan:"#8d4c31", shenzhen:"#3956a1", sydney:"#117183",
  saopaulo:"#386939", capetown:"#a33c2c", paris:"#932844", nyc:"#194d86", rovaniemi:"#374c87", kl:"#0a6961",
};
const svg = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const icons = {
  book: svg('<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="4.5"/><path d="M7.5 10h9M12 5.5q-4 4.5 0 9 4-4.5 0-9ZM9 18h6"/>'),
  grid: svg('<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'),
  close: svg('<path d="M6 6l12 12M6 18 18 6"/>'),
};

export function cityName(city) {
  return ({sf:"San Francisco", hk:"Hong Kong"})[city.lesson] ?? city.en;
}

// Stamps are a view of lesson progress. Nothing to migrate or keep in sync.
export function cityRecord(city, state) {
  const group = cityLessons(city);
  const count = group.filter(l => state.done.includes(l.id)).length;
  const next = group.find(l => l.id === state.current) ?? group.find(l => !state.done.includes(l.id));
  return {count, total:group.length, earned:count===group.length, next};
}

export const stamp = city => `<span aria-hidden="true" class="stamp-ink" style="--city-ink:${inks[city.lesson] || "#196459"}">${cityStamp(city)}</span>`;

export function guideButton(page, label = page==="cities" ? "換城市" : "會話護照", opener=true) {
  return `<button type="button" class="guide-open guide-${page}" data-guide="${page}"${opener?' aria-haspopup="dialog"':""}>
    ${page==="cities"?icons.grid:icons.book}<span>${label}</span></button>`;
}

export function cityCards(state, current, onCover) {
  return cities.map(city=>{
    const {count,total,earned} = cityRecord(city,state);
    const tag = onCover ? "button" : "a";
    const attrs = onCover ? 'type="button"' : `href="${cityHash(city)}"`;
    return `<${tag} ${attrs} class="atlas-card" data-city="${city.lesson}" ${current===city?'aria-current="true"':""}>
      <img src="images/${city.art}-480.webp" width="480" height="320" decoding="async" loading="lazy" alt="">
      <strong>${city.name}</strong><i lang="en">${cityName(city)}</i>
      ${count?`<small>${earned?"已集章":count+" / "+total+" 課"}</small>`:""}
    </${tag}>`;
  }).join("");
}

export function passport(state, onCover) {
  const records = cities.map(city=>cityRecord(city,state));
  const earned = records.filter(x=>x.earned).length;
  return `<div class="passport-tally"><span>每座城市完成 ${records[0].total} 堂，收集一枚紀念章。</span>
    <strong>${earned} / ${cities.length} 枚</strong></div>
    <div class="stamp-album">${cities.map((city,i)=>{
      const {count,total,earned}=records[i];
      return `<a class="stamp-slot ${earned?"collected":""}" href="${onCover?"conversation.html":""}${cityHash(city)}">
        ${stamp(city)}
        <strong>${city.name}</strong>
        <small>${earned?"✓ 已集章":count+" / "+total+" 課"}</small>
      </a>`;
    }).join("")}</div>`;
}

// The same native dialog serves the cover, the lesson index and the city pages.
export function openGuide(page, state, current, onSelect) {
  const dialog=document.createElement("dialog");
  dialog.className="city-guide";
  dialog.setAttribute("aria-label","世界會話");
  dialog.innerHTML=`
    <div class="guide-head">
      <div lang="en">Well Said <span>WORLD PASSPORT</span></div>
      <button type="button" class="guide-close" aria-label="關閉">${icons.close}</button>
      <div class="guide-switch">
        ${guideButton("cities","全部城市",false)}${guideButton("passport","我的護照",false)}
      </div>
    </div>
    <div class="guide-body"></div>`;
  const body=dialog.querySelector(".guide-body");
  function display(section) {
    for (const b of dialog.querySelectorAll("[data-guide]")) b.setAttribute("aria-pressed",String(b.dataset.guide===section));
    body.innerHTML = section==="passport" ? passport(state, !!onSelect)
      : `<div class="atlas-grid">${cityCards(state,current,!!onSelect)}</div>`;
    // Offline, an unvisited city can still be chosen by its name and emblem.
    for(const image of body.querySelectorAll("img")){
      image.onerror=()=>{
        const city=cities.find(c=>c.lesson===image.closest("[data-city]")?.dataset.city);
        if(city)image.outerHTML=stamp(city);
      };
    }
    body.scrollTop=0;
  }
  display(page);
  dialog.addEventListener("click",event=>{
    const target=event.target.closest("button,a");
    if(target?.dataset.guide) return display(target.dataset.guide);
    if(!target && event.target!==dialog)return;
    dialog.close();
    if(target?.dataset.city && onSelect)onSelect(target.dataset.city);
  });
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  return dialog;
}
