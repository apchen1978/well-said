import {canRecordTape} from "./mini-tape.js";

export const request="Excuse me, could you take a photo of us?";
export const returns={
  "oldprint-each":"一張留在烏布的水果攤，一張留在沙努爾的工坊。",
  "oldprint-home":"父女準備把一張放進相簿，另一張連同舊信封一起收好。",
  "oldprint-private":"兩張都交給父女。Jun 記下他們的心意，店裡不展出，網路上也不分享。"
};
const lines=[
  [request,"不好意思，可以幫我們拍張照嗎？"],
  ["Of course. Would you like the sunset in the background?","當然。想把夕陽一起拍進去嗎？"],
  ["Yes, please. And could you take one more?","好，謝謝。可以再拍一張嗎？"],
  ["Sure. One for each of you?","可以啊。你們一人一張嗎？"],
  ["Exactly. I’ll send them tonight.","對，今晚我就把照片傳出去。"]
];
export function beach(){
  return `<details class="bali-print"><summary>沿途停一站　／　沙努爾的暮色</summary>
    <img src="images/bali-tide.webp" loading="lazy" alt="退潮後的沙努爾，Jun 和 Ayu 沿著水邊走，遠處是雙浮臂船。">
    <p>第二天傍晚，Ayu 說，爸爸明早才有空坐下來看照片。兩個人沿海邊走了一段。</p>
    <button data-nt="bali-air">▶　聽海浪</button><small role="status">合成音景</small></details>`;
}
export function sunset(id){
  return `<section class="bali-print"><p>${returns[id]??"那兩張老照片終於交到了父女手中。"}</p>
  <img src="images/bali-jimbaran.webp" loading="lazy" alt="金巴蘭 AYANA Bali 的 Rock Bar，懸崖下的露台映著橘金色海面。">
  <small>DAY 04　/　JIMBARAN　·　AYANA BALI</small>
  <h3>這一次，今晚就寄</h3>
  <p>隔天，Jun 和 Ayu 在 Rock Bar 相約看夕陽。Ayu 把手機遞給 Jun。「你也進來拍吧。」Jun 轉頭問隔桌的旅人。</p>
  <b lang="en">${request}</b>
  <button data-nt="bali-sunset">▶　聽夕陽下的對話</button><small role="status">英文合成配音與音景</small>
  <details><summary>讀完整對話</summary>${lines.map(([en,zh],i)=>`<p><small>${i%2?"旅人":"Jun"}</small><b lang="en">${en}</b>${zh}</p>`).join("")}</details>
  <p>回到房間，Jun 先把合照傳給 Ayu。這次沒有退件。過了一會兒，Ayu 回傳一張照片，爸爸正踮著腳，想把天上的雲再托高一點。</p>
  <hr><p>換你開口，請隔桌旅人幫忙，把夕陽也拍進去。</p>
  ${canRecordTape()?'<button data-bali-voice>●　錄下我的說法</button><small>選做 · 最多 30 秒，按確認收藏才留在裝置。</small>':""}
  <details><summary>看一句示範</summary><b lang="en">Could you take a photo of us with the sunset in the background?</b></details></section>`;
}
