// Three illustrated observations. They do not represent colour standards or an approved sample.
export const lightStudies = [
  ["morning","自然晨光","08:10","In the morning light, the red looks softer, almost pink.","晨光下，紅色柔和些，近乎粉紅。"],
  ["sun","午後日光","15:20","In direct sunlight, the red looks warmer and more orange.","陽光直射時，紅色看起來更暖、更偏橘。"],
  ["night","室內暖光","19:30","Under the lamp, the red looks deeper, almost burgundy.","燈下的紅更深，接近酒紅。"]
];

export function rugStudy() {
  return `<section class="rug-study" aria-labelledby="rug-heading">
    <div class="rug-head"><small>LIGHT STUDY　 /　 03</small><h2 id="rug-heading">同一張毯，換一盞燈</h2>
    <p>先選兩種光線，看著中間的米白菱形，說說旁邊的紅有什麼不同。</p></div>
    <div class="rug-window">
      ${lightStudies.map(([id,label,time,en,zh],i)=>`<figure data-light-view="${id}" ${i?"hidden":""}>
        <img width="900" height="600" src="images/rug-${id}.webp" alt="${label}下，同一張紅底、米白菱紋的織毯。">
        <figcaption>${time}　·　${label}</figcaption></figure>`).join("")}
    </div>
    <div class="rug-select" role="group" aria-label="切換光線">
      ${lightStudies.map(([id,label],i)=>`<button type="button" data-light="${id}" aria-pressed="${i===0}">${label}</button>`).join("")}
    </div>
    <div aria-live="polite" class="rug-lines">
      ${lightStudies.map(([id,label,time,en,zh],i)=>`<div data-light-view="${id}" ${i?"hidden":""}>
        <p lang="en">${en}</p><p>${zh}</p>
        <button type="button" class="listen" data-play="${id}">▶ 聽這句</button>
      </div>`).join("")}
    </div>
    <div class="rug-note"><b>你會怎麼跟旅館說？</b>
      <p lang="en">It looks … in daylight, but … under the lamp.</p>
      <small>插畫用來練習描述色感。確認訂單顏色，還要在約定光源下比較實體色樣。</small>
    </div>
  </section>`;
}

export function switchLight(button) {
  const host=button.closest(".rug-study");
  for (const b of host.querySelectorAll("[data-light]")) b.setAttribute("aria-pressed",String(b===button));
  for (const el of host.querySelectorAll("[data-light-view]")) el.hidden=el.dataset.lightView!==button.dataset.light;
}

const dawn = [
  [0,"庭院","Water in the courtyard.","又是昨天的流水聲。"],
  [2.6,"Zoe","Mom, is this the color you were looking for?","媽，這就是你一直在找的顏色嗎？"],
  [6.45,"Vivian","Almost.","差一點。"],
  [9.2,"Vivian","I think what I was looking for was the light coming through that window.","我想，我一直在找的，是那扇窗透進來的光。"],
  [14.65,"Zoe","Mom, don’t move.","媽，別動。"],
  [17.4,"Vivian","Why?","怎麼了？"],
  [19.1,"Zoe","It’s on your shoulder.","那道光，就在你肩上。"],
  [21,"快門","The shutter clicks.","喀嚓。以晴拍下了媽媽肩上的光。"],
  [23.6,"Vivian","Some colors belong to places. Others belong to people.","有些顏色屬於一座城市，有些顏色，屬於某個人。"]
];
export function dawnCue(time){
  const [at,role,en,zh]=dawn.reduce((line,row)=>time>=row[0]?row:line,dawn[0]);
  return {at,html:`<b>${role}</b><p lang="en">${en}</p><p>${zh}</p>`};
}

export function marrakechPostcard(story){
  return `<section class="venice-end marrakech-end" aria-label="馬拉喀什紀念明信片">
    <div class="reel-label"><b>MARRAKECH　/　26</b><span>DAY 02　06:25</span></div>
    <img class="lagoon-still" width="960" height="640" src="${story.soundscape.image}" alt="${story.soundscape.alt}">
    <div class="reel-copy">
      <div class="reel-cue">${dawnCue(0).html}</div>
      <progress aria-label="尾聲播放進度" max="31" value="0"></progress>
      <div class="reel-actions"><button type="button" data-dawn>▶　聽尾聲 · 0:31</button>
      <button type="button" data-card>下載明信片 ↓</button></div>
      <p class="reel-status" role="status"></p>
      <details><summary>看完整尾聲與中英文對照</summary>
        ${dawn.slice(1).map(([,who,en,zh])=>`<p><strong>${who}</strong><br><i lang="en">${en}</i><br>${zh}</p>`).join("")}
      </details>
    </div>
  </section>`;
}
