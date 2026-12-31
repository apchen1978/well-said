import {chooseVoice,keepButton} from "./diary-keep.js";
import {MiniTape,canRecordTape,canMixTape} from "./mini-tape.js";

export function streetStudy(){
  return `<section class="pr-street" aria-label="時光疊影">
    <small>PRAGUE　 /　 1998 — 2026</small>
    <h2>同一條街嗎？</h2>
    <p>左右拖動分界線。先找出一處改變，再找一件留下來的東西。</p>
    <div class="pr-slide">
      <img src="images/prague-now.webp" alt="綠色遮棚下，書店門外擺著一排書。">
      <img src="images/prague-then.webp" alt="舊戲院掛著海報。兩個年代的拱門上都有一隻石燕子。">
      <span aria-hidden="true"></span>
      <input type="range" min="0" max="100" value="50" aria-label="左側舊戲院所佔比例" aria-valuetext="1998 年佔 50%">
    </div>
    <div class="pr-years"><b>1998 · 戲院</b><b>2026 · 書店</b></div>
    <p lang="en">It used to be … but you can still see …</p>
    <details><summary>聽完對話，再核對線索</summary><p lang="en">It used to be a cinema, but you can still see the swallow above the door.</p>以前是戲院，現在門上仍看得到那隻燕子。</details>
    <small>故事場景插畫 · 非歷史照片</small>
  </section>`;
}

const lines={
  "river": [
    [1.8, "Elena", "What made you wait?", "剛才怎麼等那麼久？"],
    [4.33, "Daniel", "I wanted the light on the water behind it.", "我想拍船後面那道光。"],
    [8.18, "Elena", "You used to do that. Wait until everyone left.", "你以前也這樣。總等到人都走了。"],
    [13.38, "Daniel", "I’m glad you stayed.", "還好妳留了下來。"],
    [16.02, "最後一格", "The shutter clicks.", "喀嚓。"]
  ],
  "portrait": [
    [1.8, "Daniel", "Two coffees. No salt this time.", "兩杯咖啡。這次不加鹽。"],
    [6.21, "Elena", "You promised you wouldn’t make me smile!", "說好了不叫我笑的！"],
    [9.91, "Daniel", "That’s how I remember you.", "我記得的妳，就是這個樣子。"],
    [12.85, "Elena", "Look again. That’s me now.", "再看一眼。現在的我，也還是這樣。"],
    [16.76, "最後一格", "The shutter clicks.", "喀嚓。"]
  ],
  "together": [
    [1.8, "Elena", "You know, we never took a picture together.", "你知道嗎？我們從來沒一起拍過照。"],
    [5.76, "Daniel", "I thought we’d have more time.", "我以為我們還有很多時間。"],
    [8.81, "Elena", "Well, we’re here now.", "那麼，現在我們都在這裡了。"],
    [11.62, "最後一格", "The shutter clicks.", "喀嚓。"]
  ]
};
const labels={river:"河上的船",portrait:"她的笑",together:"兩人合照"};
const notes={river:"船過去了。兩個人都沒說要走。",portrait:"她笑得閉上了眼睛。他這次沒有請她重來。",together:"相紙背面，這次他只寫了兩個字。明天。"};
let frame;
export function chooseFrame(id){
  const key=id?.replace("lastframe-","");
  frame=Object.hasOwn(lines,key)?key:undefined;
}
export function frameCue(time){
  const [at,who,en,zh]=lines[frame].filter(row=>row[0]<=time).at(-1)??[0,"查理大橋","One frame left.","最後一格底片。"];
  return {at,html:`<b>${who}</b><p lang="en">${en}</p><p>${zh}</p>`};
}
export function framePhoto(){
  return `<img class="lagoon-still" width="762" height="506" src="images/frame-${frame}.webp" alt="最後一格 · ${labels[frame]}">`;
}
export function ending(){
  if(!frame)return `<div class="reel-copy"><h2>想先看哪一格底片？</h2><p>還沒有選擇紀錄。選一張照片，聽聽這一幕的結局。</p>
    <div class="pr-actions">${Object.entries(labels).map(([id,label])=>`<button data-ending="${id}">${label}</button>`).join("")}</div></div>`;
  return `<div class="reel-label"><b>PRAGUE　/　27</b><span>16:52　·　${labels[frame]}</span></div>
    ${framePhoto()}
    <div class="reel-copy">
      <div class="reel-cue" aria-live="polite">${frameCue(0).html}</div>
      <progress value="0" max="${lines[frame].at(-1)[0]+2.8}" aria-label="尾聲進度"></progress>
      <div class="pr-actions"><button data-dawn data-film="${frame}" aria-pressed="false">▶　聽尾聲</button><button data-card>存明信片</button></div>
      <p class="reel-status" role="status"></p>
      <details class="frame-transcript"><summary>讀這一幕的台詞</summary>${lines[frame].map(([,who,en,zh])=>`<p><b>${who}</b> <span lang="en">${en}</span><br>${zh}</p>`).join("")}<p>${notes[frame]}</p></details>
      <p>換一格底片，聽另一種結局</p>
      <div class="pr-actions">${Object.entries(labels).map(([id,label])=>`<button data-ending="${id}" aria-pressed="${frame===id}">${label}</button>`).join("")}</div>
    </div>`;
}
export function praguePostcard(){
  return `<section class="venice-end pr-end" aria-label="布拉格的三種尾聲">${ending()}</section>
    <section class="pr-letter">
      <small>MINI TAPE　/　給年輕的自己</small>
      <h2>如果能給當年的自己留一句話…</h2>
      <p lang="en">If I could talk to my younger self, I’d say…</p>
      <p>選錄 20 秒。不上傳、不評分。離開前請先收藏或下載。</p>
      ${canRecordTape()?'<div class="pr-actions"><button data-letter="record">●　錄下這句話</button><button hidden data-letter="cancel">取消</button></div><div class="pr-review"></div><p role="status"></p>':'這個瀏覽器無法錄音，仍可對自己說一次。'}
    </section>`;
}

const tape=new MiniTape(()=>{
  const host=document.querySelector(".pr-letter");
  if(!host || !host.querySelector("button"))return;
  const record=host.querySelector("button"), take=tape.takes.get(0);
  const live=tape.phase==="recording";
  record.dataset.letter=live?"finish":"record";
  record.disabled=tape.busy&&!live;
  record.textContent=live?"■　說完了　"+tape.elapsed+" 秒":take?"重新錄音":"●　錄下這句話";
  host.querySelector("[data-letter=cancel]").hidden=!tape.busy;
  host.querySelector("[role=status]").textContent=tape.phase==="asking"?"等待麥克風權限…":tape.message;
  const review=host.querySelector(".pr-review");
  review.innerHTML="";
  if(!take||tape.busy)return;
  if(canMixTape() && !tape.wavUrl && !take.prepared){
    take.prepared=true;
    tape.prepare([take.blob]);
    return;
  }
  const suffix=take.blob.type.includes("mp4")?"m4a":take.blob.type.includes("ogg")?"ogg":"webm";
  review.innerHTML=`<audio controls src="${take.url}" aria-label="回聽給自己的留言"></audio>
    <a download="Prague-27.${tape.wavUrl?'wav':suffix}" href="${tape.wavUrl||take.url}">下載留言${tape.wavUrl?' WAV':''}</a>${keepButton}`;
  review.querySelector("[data-keep-voice]").onclick=()=>{
    pauseLetter();
    chooseVoice([{kind:"city",slot:"prague:letter",label:"給年輕的自己",title:"布拉格 · 給年輕的自己",model:"",prompt:"If I could talk to my younger self, I’d say…",art:"frame-together",version:"",take}]);
  };
});
export function pauseLetter(clear=false){
  document.querySelector(".pr-letter audio")?.pause();
  if(clear)tape.clear();
  else if(tape.busy)tape.cancel("錄音已中止，可以再試一次。");
}
export function letterAction(action){
  if(action==="cancel")return tape.cancel();
  if(action==="finish")return tape.finish();
  tape.record(0);
}
