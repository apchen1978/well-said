import {canRecordTape} from "./mini-tape.js";

export const question="What’s something you’ve always wanted to do?";
export const scenes=[
  ["cusco-sunrise","庫斯科的第一道光","The first light is hitting the rooftops.","第一道晨光照上屋頂了。"],
  ["andes-village","山村裡的染線與織工","How long does it take to weave a piece like this?","這樣一件作品要織多久？"],
  ["sacred-rail","沿著聖谷前行的火車","Could I have a seat facing the river?","能安排一個面向河的座位嗎？"]
];
const play=(name,label)=>`<button type="button" data-nt="cusco-${name}">▶　${label}</button><small role="status">${name==="air"?"合成音景":"英文合成配音"}</small>`;
export function andesGallery(){
  return `<details class="andes-pages"><summary>沿途速寫　·　三幅畫，三句旅行英文</summary>
    ${scenes.map(([art,alt,en,zh],i)=>`<figure><img loading="lazy" src="images/${art}.webp" alt="${alt}"><figcaption><b lang="en">${en}</b><p>${zh}</p>${play("note"+i,"聽這一句")}</figcaption></figure>`).join("")}</details>`;
}
export function reveal(){
  return `<figure data-place="cloudridge" class="andes-view">
    <button type="button" class="andes-frame" aria-label="點圖撥開雲霧"><img src="images/andes-clear.webp" alt="馬丘比丘的梯田和石牆沿著陡峭的山勢延伸"><img src="images/andes-mist.webp" alt=""></button>
    <figcaption><b>DAY 04　/　MACHU PICCHU</b>
    <label>往右滑，等雲散開<input type="range" min="0" max="100" value="0" aria-valuetext="山谷籠罩在霧裡"></label>
    <button type="button" data-mist>一眼看全景</button>${play("air","聽山風")}</figcaption></figure>`;
}
export function liftMist(el){
  const frame=el.closest(".andes-view"),slider=frame.querySelector("input");
  if(el!==slider)slider.value=slider.value==="100"?0:100;
  const n=slider.valueAsNumber;
  frame.style.setProperty("--fog",1-n/100);
  slider.setAttribute("aria-valuetext",n===100?"雲散了，梯田和石牆清晰可見":n?"撥開了 "+n+"% 的霧":"山谷籠罩在霧裡");
  frame.querySelector(".andes-frame").setAttribute("aria-label",n===100?"點圖回到霧裡":"點圖撥開雲霧");
  frame.querySelector("[data-mist]").textContent=n===100?"回到霧裡":"一眼看全景";
}
export const exchange=[
  [2,"Mateo","How long have you been waiting to see this?","為了看到這一幕，妳等了多久？"],
  [6.22,"Grace","Thirty years.","三十年。"],
  [9.16,"Grace","I kept telling myself I’d come when I had more time.","我總跟自己說，等有空了就來。"],
  [14.53,"Mateo","Well, you’re here now.","嗯，妳現在到了。"]
];
const subtitle=([,who,en,zh])=>`<small>${who}</small><b lang="en">${en}</b><p>${zh}</p>`;
export function andesCue(button,time){
  const el=button.previousElementSibling;
  const i=Math.max(0,exchange.findLastIndex(([t])=>time>=t));
  if(el.dataset.lineIndex!==String(i)){el.dataset.lineIndex=i;el.innerHTML=subtitle(exchange[i])}
}
export function andesEnding(){
  return `<section class="bj-phone andes-end"><small>EPILOGUE　/　三十年後的今天</small>
  <figure><img loading="lazy" src="images/andes-sunset.webp" alt="Grace 望向安地斯山間的夕光"></figure>
  <div data-caption>${subtitle(exchange[0])}</div>${play("now","聽最後一段對話")}
  <details><summary>讀完整對話</summary>${exchange.map(subtitle).join("")}</details>
  <p>Grace 在日期下面添了一行字，給二十二歲的自己。<br>「妳剪下來的那座山，比紙上大好多。」</p>
  <hr><b lang="en">${question}</b><p>你有什麼一直想做的事？</p>${play("note3","聽問題")}
  ${canRecordTape()?'<button data-future>●　錄給未來的自己</button><small>選做 · 最長 30 秒，選擇收藏才留在這台裝置。</small>':"<p>可以用 I’ve always wanted to… 開頭，試著說給自己聽。</p>"}</section>`;
}
