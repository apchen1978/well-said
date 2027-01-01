import {canRecordTape} from "./mini-tape.js";

export const kyotoPrompt="What’s something you’d rather repair than replace?";
export const arrangements={
  "kamoreturn-shop":"明早九點，師傅先打電話回報。Hana 等他確認好了才出門。",
  "kamoreturn-bridge":"明早先傳訊息。若最晚中午能修好，父女再約橋邊碰面的時間。",
  "kamoreturn-later":"傘留在師傅家。下個月，Hana 回京都時再去拿。"
};
export const winterLines=[
  [1.6,"Mei","Did you paint those plum blossoms?","那枝白梅是您畫的嗎？"],
  [5.39,"森師傅","My wife did. That was her side of the umbrella.","是我太太畫的。那是她撐傘時站的那一側。"],
  [10.91,"Mei","How could you tell?","您怎麼知道是哪一側？"],
  [13.67,"森師傅","I always tilted it her way.","我總把傘往她那邊偏。"],
  [17.26,"森師傅","And she’d say, “Your shoulder’s getting wet.”","她總會說：「你肩膀都濕了。」"],
  [21.85,"森師傅","Then she’d pull me closer.","然後，她就會把我拉近一點。"],
  [25.28,"森師傅","Some things are worth fixing, even when buying a new one would be easier.","有些東西值得修好，即使買一個新的更容易。"]
];
const pictures=[
  ["kyoto-plum","燈下的緋紅和傘，師傅的指尖停在白梅旁。"],
  ["kyoto-together","多年前，夫妻倆肩並肩走在傘下，白梅朝著太太那邊。"],
  ["kyoto-stools","屋外下著雪。森師傅旁邊，另一張凳子空著。"]
];
const caption=([,who,en,zh])=>`<small>${who}</small><b lang="en">${en}</b><p>${zh}</p>`;
export function winterNote(){
  return `<details class="winter-note"><summary>細看白梅和傘　·　聽紙與竹的聲音</summary>
    <img src="images/kyoto-plum.webp" loading="lazy" alt="${pictures[0][1]}">
    <p>傘面上只有一枝白梅。記住它的位置，聽聽師傅最後怎麼說。</p>
    <button data-nt="kyoto-air">▶　聽和傘展開</button><small role="status">合成音景</small></details>`;
}
export function kyotoCue(button,time){
  const root=button.closest(".winter-note");
  const line=Math.max(0,winterLines.findLastIndex(([start])=>start<=time));
  const sub=root.querySelector("[data-winter-line]");
  if(+sub.dataset.winterLine!==line){
    sub.dataset.winterLine=line;
    sub.innerHTML=caption(winterLines[line]);
  }
  const scene=line<1?0:line<6?1:2;
  root.querySelectorAll("figure img").forEach((img,i)=>{img.hidden=i!==scene});
}
export function kyotoEnding(id){
  return `<section class="winter-note">
    <small>終幕　/　THE EMPTY STOOL</small>
    <h3>另一張凳子</h3>
    <figure>${pictures.map(([art,alt],i)=>`<img src="images/${art}.webp" alt="${alt}" ${i?"hidden":""}>`).join("")}</figure>
    <button data-nt="kyoto-last">▶　聽森師傅的故事</button><small role="status">三幅畫同步播放 · 英文合成配音</small>
    <div data-winter-line="0">${caption(winterLines[0])}</div>
    <details><summary>慢慢讀完整對話</summary>${winterLines.map(caption).join("")}</details>
    <p>「她走了這些年，我還是會把傘往右邊偏。」</p>
    <p>Mei 把橡皮擦收回去。她把畫裡的兩張凳子，畫得靠近了一點。</p>
    <details><summary>翻看 Mei 的畫頁與取傘約定</summary>
      <img src="images/kyoto-together.webp" alt="${pictures[1][1]}">
      <img src="images/kyoto-stools.webp" alt="${pictures[2][1]}">
      <p data-plan>${Object.hasOwn(arrangements,id)?arrangements[id]:"等師傅確認修補進度，再跟 Hana 約好交還的方式。"}</p>
      <button type="button" data-kamo-again>回鴨川試另一種說法 →</button>
    </details>
    <hr><b lang="en">${kyotoPrompt}</b><p>你有什麼東西，寧願修好也捨不得換掉？</p>
    ${canRecordTape()?'<button data-kyoto-voice>●　說一件我捨不得換的東西</button><small>選做 · 最長 30 秒，確認收藏才保存在裝置。</small>':""}
    <details><summary>想不到怎麼開口？</summary><b lang="en">I’d rather repair my dad’s watch. He wore it every day.</b><p>我想把爸爸的錶修好。他以前天天都戴著它。</p></details>
  </section>`;
}
