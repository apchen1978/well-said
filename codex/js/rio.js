import {canRecordTape} from "./mini-tape.js";
export const reflection="What makes you feel like yourself again?";
export const endings={
  "mic": [
    "紅燈亮了",
    "ON AIR",
    "一個星期後，Lucas 提早半小時到了錄音室。Sofia 推過來一張訪綱，第一行空著，等他自己寫。",
    "錄完試播，Lucas 問下一集幾點開始。Sofia 笑了，把筆遞還給他。「這次你來排。」",
    "Sofia 和 Lucas 各自戴著耳機，在錄音室裡隔桌談笑。"
  ],
  "coach": [
    "轉過身，我還在",
    "THE NEXT PLAY",
    "Lucas 先旁觀了一次練習。隔週，教練邀他帶十分鐘的傳球。他蹲下來，聽一個孩子問了個很小聲的問題。",
    "孩子下一球又沒踢進。這一次，他先回頭看。Lucas 還蹲在那裡。",
    "Lucas 在沙地上單膝蹲下，聽穿黃衣的孩子說話。"
  ],
  "sand": [
    "等到燈亮",
    "AFTER THE WHISTLE",
    "三人下了山，回到海灘。Ethan 沒拿出相機，Sofia 的錄音機也留在袋子裡。",
    "第一盞燈亮了，誰都沒起身。後來 Lucas 用腳跟把球輕輕推回兩人中間。",
    "三個朋友並肩坐在沙灘上，望向暮色中的海岸。"
  ]
};
export const scenes={
  common:[
    [1.35,"W","Do you know what I liked most about your commentary?","你知道我最喜歡你轉播裡的哪一段嗎？"],
    [5.85,"M2","The goal?","進球那一段？"],
    [8.23,"W","No. It was the moment you forgot to be sad.","不是。是你忘了難過的那一刻。"],
    [13.53,"M2","For a minute, I was back on the field.","有那麼一分鐘，我又回到了球場上。"]
  ],
  mic:[
    [1.35,"W","We’ve got ten seconds before we go live. How are you feeling?","再十秒就要播了。你現在感覺怎麼樣？"],
    [6.89,"M2","Nervous. Just like my first game.","緊張。跟我第一次上場一樣。"],
    [11.17,"W","Good. You take the first play.","好。第一球交給你。"],
    [14.91,"M2","The ball’s on the left. And there’s room to run.","球在左路。前面還有空間，可以往前跑。"]
  ],
  coach:[
    [1.35,"M2","One of the kids asked me what to do if he missed.","有個孩子問我，沒踢進怎麼辦。"],
    [5.45,"W","What did you tell him?","你怎麼回答？"],
    [7.86,"M2","I said, “I’ll still be here when you turn around.”","我說：「你轉過身，我還會在這裡。」"],
    [12.21,"M2","I wish someone had said that to me.","我真希望當年也有人這樣告訴我。"]
  ],
  sand:[
    [1.35,"M2","Are you going to use any of this in the show?","這段你會放進節目嗎？"],
    [4.74,"W","No. I put the recorder away up there on the hill.","不會。剛剛在山上我就收起來了。"],
    [9.76,"M2","Then can we stay until the lights come on?","那我們能待到燈亮起來嗎？"],
    [13.4,"W","We’ve got time.","我們有的是時間。"]
  ]
};
export function radioEntry(){
  return `<button type="button" class="rio-entry" data-radio>
    <small>IPANEMA　/　MINI TAPE</small>
    <strong>當一回海灘足球主播　→</strong>
    <span>先聽 12 秒，再看球。可錄音、混音與下載。</span>
  </button>`;
}
export function endingKey(id){
  return Object.keys(endings).find(k=>id==="sugarloaf-"+k);
}
const caption=([,who,en,zh])=>`<small>${who==="W"?"Sofia":"Lucas"}</small><b lang="en">${en}</b><p>${zh}</p>`;
function reel(key,label){
  return `<div class="rio-reel"><button data-nt="rio-${key}">▶　${label}</button><small role="status">英文合成配音 · 同步字幕</small>
    <div data-rio-line="0">${caption(scenes[key][0])}</div>
    <details><summary>讀完整對話</summary>${scenes[key].map(caption).join("")}</details></div>`;
}
export function rioCue(button,time){
  const lines=scenes[button.dataset.nt.slice(4)];
  if(!lines)return;
  const el=button.parentElement.querySelector("[data-rio-line]");
  const index=Math.max(0,lines.findLastIndex(([t])=>t<=time));
  if(+el.dataset.rioLine!==index){el.dataset.rioLine=index;el.innerHTML=caption(lines[index])}
}
export function rioEnding(id){
  const key=endingKey(id),ending=endings[key];
  return `<section class="rio-end">
    <small>URCA　/　關機以後</small><h3>不是進球那一刻</h3>
    <img src="images/city-sugarloaf.webp" alt="糖麵包山前的夕光裡，三人放下了器材。">
    ${reel("common","聽山上的約定")}
    ${ending?`<div data-rio-ending="${key}"><small>${ending[1]}　/　你的結局</small>
      <h3>${ending[0]}</h3><p>${ending[2]}</p>
      <img src="images/rio-${key}.webp" alt="${ending[4]}">
      ${reel(key,"聽這段尾聲")}<p>${ending[3]}</p></div>`:"<p>重新選一次你想對 Lucas 說的話，就能聽見這段故事的結局。</p>"}
    <button type="button" data-rio-again>回山上，換一種回答</button>
    <hr><b lang="en">${reflection}</b><p>什麼事情，能讓你重新找回自己？</p>
    ${canRecordTape()?'<button data-rio-voice>●　留一句給自己</button><small>選做 · 30 秒內，確認收藏才會保留。</small>':""}
    </section>`;
}
