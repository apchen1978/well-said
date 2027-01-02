import {gallery,plate,roseLetter,setupLetter,speakEnding} from "./rose-letter.js";
import {radioEntry,rioEnding,rioCue,reflection} from "./rio.js";
import {openRadio} from "./rio-tape.js";
import {winterNote,kyotoEnding,kyotoCue,kyotoPrompt} from "./kyoto.js";
import {request,beach,sunset} from "./bali.js";
import {question,andesGallery,reveal,liftMist,andesCue,andesEnding} from "./andes.js";
import {fieldBook,closing,noteAction,taxiCue} from "./makati.js";
import {rating} from "./adaptive-ui.js";
import {warmup,postcard,recordStop,observe} from "./pathways.js";
import {practiceRate,translation} from "./learning-prefs.js";
import {newAwards} from "./journey.js";
import {streetStudy,chooseFrame,framePhoto,praguePostcard,frameCue,ending,letterAction,pauseLetter} from "./prague.js";
import { cityTapeButton, openCityTape } from "./city-tape.js";
import {rugStudy, switchLight, lightStudies, marrakechPostcard, dawnCue} from "./marrakech.js";
import {venicePostcard, downloadPostcard} from "./venice-card.js";
import { stories } from "./city-stories.js";
import { encores, encoreRecording } from "./city-encores.js";
import {mountPitchClock} from "./pitch-clock.js";
import {cityRecord, cityName, guideButton, openGuide, stamp} from "./city-guide.js";
import { chapters, lessons, cities, cityHash, cityImage, cityOf, cityLessons, conversationRole, conversationLocale, conversationRecording } from "./conversations.js";
import { completeConversation, progress, remember, nextLesson, chapterGoals, inChapter, chapterOf } from "./conversation-progress.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes, weekStripHtml } from "./course-goal.js";
import { dueTalks, enrolTalk, rateTalk, daysIfGood, TALK_SIZE } from "./conversation-review.js";
import { takeHtml, dropTake, pauseTake, onTakeClick } from "./conversation-take.js";
import * as audio from "./audio.js";
import { loadSrs } from "./course-srs.js";
import { depthFor, clipFor, recallHtml, contrastHtml, changeHtml, nextStepHtml } from "./lesson-depth.js";

const root = document.getElementById("conversation");
root.addEventListener("error",event=>{
  const image=event.target;
  if(!image.matches?.(".town-places img,.city-scene img,.town-keepsake img"))return;
  const city=cityOf(image.closest("a")?.hash.slice(1) || location.hash.slice(1));
  if(city)(image.closest(".journey-art") || image).outerHTML=`<div class="city-art-fallback">${stamp(city)}</div>`;
},true);
const number = item => String(lessons.indexOf(item) + 1).padStart(2, "0");
const isGroup = l => l.cast && Object.keys(l.cast).length>2;
const steps = ["聽對話", "換你接話", "換個情境"];
let item, step, started, active = 0, playing, slower = false;
const listen = (key, title) => `<button data-play="${key}" class="listen"><span aria-hidden="true">▶</span> ${title}</button>`;
const action = (key, text) => `<button class="primary" data-do="${key}">${text} <span aria-hidden="true">→</span></button>`;
const lessonLink = (l,label) => `<a class="primary" href="#${l.id}">${label} <span aria-hidden="true">→</span></a>`;
const directory = '<a class="directory" href="#all">← 全部生活會話</a>';

const cityBack = city => city
  ? `<a class="directory" href="${cityHash(city)}">← ${city.name}的話題</a>`
  : directory;
function cityNav(city) {
  return `<nav class="town-nav" aria-label="城市會話">
    ${guideButton("cities",city?"換城市":"選城市")}${guideButton("passport")}</nav>`;
}

function illustration(l, city) {
  if(l.id!==city.lesson)return `<img src="images/city-${l.id}.webp" width="504" height="332" alt="">`;
  return `<img src="images/${city.art}-480.webp" srcset="${cityImage(city)}" sizes="(max-width:760px) 100vw,740px" alt="${city.alt}">`;
}

// This is a visual hint, never a graded choice or a separate progress record.
function tileClue(tile,index,earned){
  const bird=`<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">
    <path d="M7 30l8-4q5-4 11 0Q34 13 57 6L34 29l24 9-25-4 16 11-21-9Q35 48 43 58 22 48 19 33Z"/>
    <circle cx="19" cy="28" r="1.2" fill="white"/></svg>`;
  const [en,zh]=earned?[tile.line,tile.translation]:tile.clues[index];
  return `<details class="swallow-wall" ${earned?"open":""}>
    <summary><span class="tiles" aria-hidden="true">${bird.repeat(3)}<span>${bird}</span></span>
      ${earned?"開門那一刻":"看看空著的那一格"}</summary>
    ${earned?`<img src="${tile.image}" alt="${tile.alt}" loading="lazy">`:""}
    <p><i lang="en">${en}</i>${zh}</p>
  </details>`;
}

function photoClue(story,index,earned=false) {
  if(story?.tile)return tileClue(story.tile,index,earned);
  const photo=story?.keepsake;
  if(!photo)return "";
  const text=earned?photo.dedication:photo.clues[index];
  const translation=earned?"給教我跟著音樂走路的媽媽。":photo.translations[index];
  return `<details class="film-envelope">
    <summary><span>${earned?"讀 Lucía 的題字":"看看舊照片"}</span>
      <small lang="en">${earned?"On the back":"Frame 0"+(index+1)}</small></summary>
    <figure class="${earned?"film-dedication":""}">
      ${earned?"":`<img src="${photo.src}" alt="${photo.alt}" width="600" height="400" loading="lazy">`}
      <figcaption><span lang="en">${text}</span>${translation}</figcaption>
    </figure>
  </details>`;
}

// Only a validated branch ID is persisted, separately from lesson credit.
// Keep an in-page choice even if this browser refuses storage.
const choices=new Map();
const branchKey=id=>"wellsaid.branch.v1."+id;
function chosen(lesson){
  if(!lesson?.branches)return;
  let id=choices.get(lesson.id);
  if(!id)try{id=localStorage.getItem(branchKey(lesson.id))}catch{}
  return lesson.branches.find(b=>b.id===id);
}
function rememberBranch(lesson,id){
  if(!lesson?.branches?.some(b=>b.id===id))return;
  choices.set(lesson.id,id);
  try{localStorage.setItem(branchKey(lesson.id),id)}catch{}
  if(lesson.id==="lastframe")chooseFrame(id);
}

// The field recordings and dialogue are dramatizations. No learner audio is used here.
const nightWords=[
  ["The lights are reflected in the glass.","燈光映在玻璃上。"],
  ["The bridge is lit up in blue and violet.","天橋亮起了藍紫色的燈。"],
  ["From up here, the traffic looks like a river of light.","從這裡看下去，車流就像一條光河。"]
];
const lastStop=[
  [0,"明叔","Is that thing off?","那台關了嗎？"],
  [4.35,"阿澤","It’s off, Dad.","關了，爸。"],
  [6.89,"明叔","You know, you always rode one stop past our house.","你知道嗎？你以前每次都坐過家門口那一站。"],
  [11.76,"阿澤","I know. That was the only time I had you all to myself.","我知道。只有那段時間，爸爸才是我一個人的。"],
  [17.26,"明叔","Next stop, home.","下一站，家。"],
  [20.2,"阿澤","This time, we get off together.","這次，我們一起下車。"]
];
const soundWalk={
  newtaipei:["行李輪滾過地磚","I can hear wheels rattling on the pavement.","我聽見輪子滾過地面的喀啦聲。"],
  linwindow:["庭園的鳥鳴","I can hear birds somewhere nearby.","我聽得見附近有鳥叫。"],
  sanchong:["風聲與遠方的車流","The wind is louder than the traffic.","風聲比車聲還大。"],
  jiufentape:["茶席的水聲","It sounds like someone pouring tea.","聽起來像是有人在倒茶。"]
};
function soundNote(id){
  if(!soundWalk[id])return "";
  const [,en,zh]=soundWalk[id];
  const notes={
    newtaipei:"先聽，不看字幕。哪一種聲音能讓你在人群中認出家人？",
    linwindow:"林家花園的「漏窗」把景物框在窗裡。留意竹節形的窗格，試著說出窗外聲音的方向。",
    sanchong:"三重的堤坡化成彩色溜滑梯。先找出遠方的聲音，再用 louder than 比較遠近兩種聲音。",
    jiufentape:"九份的石階通往不同茶樓。只聽聲音，試著用 It sounds like… 說出你的猜測。"
  };
  return `<details class="nt-field"><summary>聲音採集　／　先聽 8 秒，再用英文說</summary>
    <p>${notes[id]}</p><button type="button" data-nt="${id}-air">▶　只聽現場音景</button>
    <small role="status">合成音景 · 不開啟麥克風</small>
    <details><summary>聽到了嗎？看一種說法</summary><p lang="en">${en}</p><p>${zh}</p></details>
    </details>`;
}
function nightPanel(){
  return `<div class="nt-night">
    <div class="nt-switch" aria-label="板橋兩種夜色">
      <button type="button" data-night="dusk" aria-pressed="false">藍調時刻</button>
      <button type="button" data-night="lights" aria-pressed="true">耶誕光廊</button>
      <button type="button" data-enlarge>放大看 ↗</button></div>
    <details class="nt-field"><summary>板橋冬夜　·　選一句描述眼前的光</summary>
    <p>靈感來自新北歡樂耶誕城歷年光廊。用水彩想像不同時刻的板橋，並非當年燈飾配置圖。</p>
    ${nightWords.map(([en,zh],i)=>`<button type="button" data-nt="newtaipei-night${i}" lang="en">▶　${en}</button><small role="status"></small><p>${zh}</p>`).join("")}
    </details></div>`;
}
function ntCaption(i){
  const [,who,en,zh]=lastStop[i];
  return `<small>${who}</small><p lang="en">${en}</p><p>${zh}</p>`;
}
function homeStop(){
  return `<section class="bj-phone nt-stop"><small>DAY 2　／　九份 · 收音結束後</small>
    <figure><img src="images/jiufen-laststop.webp" alt="父子坐在九份茶樓的露台，遠處的海灣燈火逐漸亮起。"></figure>
    <div data-caption>${ntCaption(0)}</div>
    <button type="button" data-nt="newtaipei-home">▶　聽父子最後一段話</button>
    <small role="status">戲劇旁白 · 英文合成配音 · 約 25 秒</small>
    <details><summary>讀完整對話</summary>${lastStop.map((_,i)=>ntCaption(i)).join("")}</details>
    <p>明叔先站了起來。這回，他不用留在車上等所有人下車。阿澤把錄音機收進袋子，伸出手，等爸爸走完最後幾階。</p>
    <a href="./#collection">記下一段想留住的聲音 →</a></section>`;
}
async function playField(button){
  const repeat=playing?.button===button;
  stop();if(repeat)return;
  const name=button.dataset.nt,air=name.endsWith("-air"),end=name==="newtaipei-home";
  const run=playing={button,original:button.innerHTML},status=button.nextElementSibling;
  status.textContent=air?"合成音景":"英文合成配音";
  button.textContent="■　停止播放";
  let ok=false,line=-1;
  try{
    ok=await audio.playFile("audio/conversations-v1/"+name+".mp3",air?1:lessonRate(),time=>{
      if(playing===run&&name.startsWith("rio-"))rioCue(button,time);
      if(playing===run&&name==="kyoto-last")kyotoCue(button,time);
      if(playing===run&&name==="cusco-now")andesCue(button,time);
      if(playing===run&&name==="makati-taxi")taxiCue(button,time);
      if(playing!==run||!end)return;
      const i=lastStop.findLastIndex(c=>time>=c[0]);
      if(i!==line&&i>=0){line=i;button.previousElementSibling.innerHTML=ntCaption(i)}
    });
  }catch{}
  if(playing!==run)return;
  playing=null;button.innerHTML=run.original;
  if(name.startsWith("rio-")&&ok)rioCue(button,Infinity);
  if(name==="kyoto-last"&&ok)kyotoCue(button,Infinity);
  if(name==="cusco-now"&&ok)andesCue(button,Infinity);
  if(name==="makati-taxi"&&ok)taxiCue(button,Infinity);
  if(end&&ok)button.previousElementSibling.innerHTML=ntCaption(lastStop.length-1);
  status.textContent=ok?"播放完畢":"無法播放，請連網後再試。";
}
// Keep the original image in place so scene changes, captions and fallbacks still work.
function enableArtwork(){
  for(const img of root.querySelectorAll(".city-scene img, .story-note img, .andes-pages img, .winter-note img, .bali-print img, [data-leaf] img, .film-envelope img, .swallow-wall img")){
    if(img.closest("a,button,summary,dialog") || img.hidden)continue;
    const button=document.createElement("button");
    button.type="button";
    button.className="journey-art";
    button.setAttribute("aria-haspopup","dialog");
    button.setAttribute("aria-label","看大圖 · "+(img.alt || item?.title || "城市插畫"));
    img.replaceWith(button);
    button.append(img);
    if(button.parentElement.matches(".winter-note figure")){
      button.append(...button.parentElement.querySelectorAll(":scope > img"));
      button.setAttribute("aria-label","看大圖 · 白梅和傘的故事");
    }
  }
}

function viewArt(frame,label,style="journey-view"){
  const image=frame.cloneNode();
  image.removeAttribute("width");
  image.removeAttribute("height");
  image.removeAttribute("sizes");
  stop();
  const panel=document.createElement("dialog");
  panel.className="bj-wall "+style;
  panel.setAttribute("aria-label",label);
  panel.innerHTML='<form method="dialog"><button>關閉 ×</button></form><section class="bj-scroll" tabindex="0" aria-label="放大後可左右捲動"></section><div><button data-zoom aria-pressed="false">＋ 放大細看</button></div>';
  panel.querySelector("section").append(image);
  const zoom=panel.querySelector("[data-zoom]");
  zoom.onclick=()=>{
    const big=panel.classList.toggle("bj-wide");
    zoom.setAttribute("aria-pressed",String(big));zoom.textContent=big?"－ 看全幅":"＋ 放大細看";
    panel.querySelector("section").focus({preventScroll:true});
  };
  const leave=()=>panel.close();
  panel.onclose=()=>{window.removeEventListener("hashchange",leave);panel.remove()};
  document.body.append(panel);window.addEventListener("hashchange",leave);panel.showModal();
}

function nightView(button){
  const frame=root.querySelector('[data-tour="newtaipei"] img');
  if(!frame)return;
  if(button.hasAttribute("data-enlarge"))return viewArt(frame,"板橋夜景全景","nt-wall");
  const dusk=button.dataset.night==="dusk";
  frame.src=dusk?"images/banqiao-dusk.webp":"images/banqiao-lights.webp";
  frame.alt=dusk?"暮色裡的板橋車站與高樓，天橋和路燈串起整座城市。":stories.newtaipei.alt;
  for(const b of root.querySelectorAll("[data-night]"))b.setAttribute("aria-pressed",String(b===button));
}

const supperLines=[
  [0,"侑娜","Sit down. Your noodles are getting cold.","坐下來吧。你的麵都快涼了。"],
  [6.1,"阿凱","Wait. Is that the bowl from the shop?","等等。這是那天店裡的碗嗎？"],
  [10.2,"侑娜","You always count the people at the counter. You never count yourself.","你每次都數吧檯前有幾個人，從來沒把自己算進去。"],
  [16.8,"阿凱","I thought you were flying back tonight.","我以為妳今晚就要飛回去了。"],
  [20.4,"侑娜","Tomorrow. Tonight, we eat together.","明天。今晚，我們一起吃。"]
];
const glazeWords=[
  ["#194f80","鈷藍","The blue reminds me of the fish we saw this morning.","這抹藍讓我想到早上看到的那條魚。"],
  ["#397664","海綠","I like the way the green runs into the blue.","我喜歡綠色暈進藍色的樣子。"],
  ["#a24726","赤褐","The brown around the rim makes it feel warmer.","碗口的褐色讓它看起來更溫暖。"]
];
function whichBowl(i){
  const [ink,,en,zh]=glazeWords[i];
  const bands=[
    '<path d="M34 65Q91 124 146 77Q177 55 200 67" stroke="#21557a" stroke-width="6" fill="none"/>',
    '<path d="M45 76Q91 106 149 79Q180 63 210 63" stroke="#1e588b" stroke-width="9" fill="none" opacity=".9"/>',
    '<path d="M76 94l-15-16m42 22-14-21m45 22-6-23m34 14 7-19" stroke="#613920" stroke-width="4" fill="none"/>'
  ];
  return `<svg viewBox="0 0 240 128" width="198" height="106" aria-hidden="true">
  <ellipse cx="120" cy="116" rx="73" ry="7" fill="#413523" opacity=".14"/>
  <path d="M90 93h60l-4 22q-24 6-52 0z" fill="#ab7654"/>
  <path d="M13 33Q28 109 120 109Q210 107 227 33" fill="#ead6b2" stroke="#a77741" stroke-width="2"/>
  <path d="M28 58q22 3 34 31m-6-25q25 0 38 36M83 66q31-2 41 37m-4-37q27 1 30 35m5-39q29-1 28 27m0-31q20-4 18 14" fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="10"/>
  ${bands[i]}<ellipse cx="120" cy="33" rx="107" ry="22" fill="#fff0d7" stroke="${ink}" stroke-width="4"/>
  <path d="M42 42Q110 8 198 40Q108 23 42 42" fill="${ink}"/></svg>
  <p lang="en">${en}</p><p>${zh}</p><button type="button" data-island="glaze${i}">▶　聽這一句</button><small role="status"></small>`;
}
function islandLesson(id){
  if(id==="naha")return `<details class="naha-note"><summary>市場手記 · 青藍色的魚是真的嗎？</summary>
    <p>在第一牧志公設市場，藍綠色的鸚哥魚類很搶眼。當地稱イラブチャー（irabuchā）。畫裡是水彩詮釋。</p>
    <p lang="en">Is that fish really that blue?</p><p>第一個 that 指「那條魚」，第二個 that 是「那麼」。把 blue 換成 big，也能用來問尺寸。</p>
    <a href="https://www.okinawastory.jp/news/tourism/4563" target="_blank" rel="noopener noreferrer">沖繩食文化 · 日文介紹 ↗</a></details>`;
  if(id==="tsuboya")return `<details class="naha-note"><summary>壺屋小練習 · 挑一抹釉色，說說原因</summary>
    <p>1682 年，琉球王國將製陶業集中到壺屋。從屋頂的紅瓦，到手裡的飯碗，陶土一直在日常生活裡。</p><p>glaze 是釉，rim 是碗口的邊緣。挑一抹顏色，試著說出你喜歡哪裡。</p>
    <div class="naha-colors">${glazeWords.map(([ink,name],i)=>`<button type="button" data-glaze="${i}" aria-pressed="${i===0}" style="--glaze:${ink}">${name}</button>`).join("")}</div>
    <div data-bowl aria-live="polite">${whichBowl(0)}</div><small>釉色示意 · 可自由切換，不影響進度。</small><a href="https://visitokinawajapan.com/travel-inspiration/visiting-tsuboya-yachimun-street/" target="_blank" rel="noopener noreferrer">壺屋與琉球陶器 · 英文介紹 ↗</a></details>`;
  if(id==="naminoue")return `<div class="naha-note"><button data-island="sea" type="button">≈　閉上眼睛，聽 15 秒海風</button><small role="status">合成音景 · 再按一次停止</small></div>`;
  return "";
}
function captionNaha(i){
  const [,name,en,zh]=supperLines[i];
  return `<small>${name}</small><p lang="en">${en}</p><p>${zh}</p>`;
}
function supperCard(){
  return `<section class="bj-phone naha-supper"><small>AFTER HOURS　／　打烊以後</small>
    <figure><img src="images/naha-counter.webp" alt="打烊後，侑娜把熱麵放到哥哥面前。"></figure>
    <div data-caption>${captionNaha(0)}</div>
    <button type="button" data-island="supper">▶　聽第九只碗的故事</button>
    <small role="status">英文合成配音 · 約 25 秒</small>
    <details><summary>讀完整對話</summary>${supperLines.map((_,i)=>captionNaha(i)).join("")}</details>
    <p>這一次，侑娜沒有坐在凳子上等。她拿了兩雙筷子，繞到哥哥身邊坐下。兩碗麵都還冒著煙。</p>
    <a href="./#collection">把想留住的那一句寫進作品集 →</a></section>`;
}
async function islandAudio(button){
  const again=playing?.button===button;
  stop();
  if(again)return;
  const end=button.dataset.island==="supper",sea=button.dataset.island==="sea";
  const run=playing={button,original:button.innerHTML};
  const status=button.nextElementSibling;
  status.textContent=end?"合成配音 · 侑娜與阿凱":sea?"合成音景 · 波之上海灘":"英文合成配音";
  button.textContent="■　停止播放";
  let ok=false,current=-1;
  try{
    ok=await audio.playFile("audio/conversations-v1/naha-"+button.dataset.island+".mp3",sea?1:lessonRate(),t=>{
      if(!end||playing!==run)return;
      const i=supperLines.findLastIndex(line=>t>=line[0]);
      if(i>=0&&i!==current){current=i;button.previousElementSibling.innerHTML=captionNaha(i)}
    });
  }catch{}
  if(playing!==run)return;
  playing=null;
  if(ok&&end)button.previousElementSibling.innerHTML=captionNaha(4);
  button.innerHTML=run.original;
  status.textContent=ok?"播放完畢 · 可以再聽一次":"無法播放，請連網後再試。";
}

const phoneLines=[
  [0,"林禾","Mom? Why did you always ask for two pieces of paper?","媽，妳以前為什麼總要兩張紙？"],
  [6.1,"媽媽","One was for the mountains. The other was for your birds.","一張畫山，另一張，留給妳的鳥。"],
  [10.9,"林禾","I thought you were drawing the Great Wall.","我還以為妳畫的是長城。"],
  [14.2,"媽媽","I was. But every time I drew a mountain, I left a little room for you.","是啊。可是我每畫一座山，都會給妳留一點地方。"]
];
function phoneCard(){
  return `<section class="bj-phone">
    <small>18:10　／　北京 · 一通回家的電話</small>
    <figure><img src="images/beijing-twilight.webp" alt="入夜，林禾在半扇紅門外打給母親。沈師傅在院子裡揮手。"></figure>
    <div data-caption>${phoneCaption(0)}</div>
    <button type="button" data-phone>▶　聽母女的最後一段話</button>
    <small role="status">英文合成配音 · 約 23 秒</small>
    <details><summary>讀完整對話</summary>${phoneLines.map((_,i)=>phoneCaption(i)).join("")}</details>
    <p>沈師傅把手放在車鈴上，輕輕按了兩下。電話那頭傳來一聲笑。母親說：「原來他還騎那輛車。」</p>
    <a href="./#collection">留一段自己的成長故事 →</a>
  </section>`;
}
function phoneCaption(i){
  const [,who,en,zh]=phoneLines[i];
  return `<small>${who}</small><p lang="en">${en}</p><p>${zh}</p>`;
}
async function phone(button){
  const again=playing?.button===button;
  stop();
  if(again)return;
  const panel=button.closest(".bj-phone"),cue=panel.querySelector("[data-caption]"),status=panel.querySelector("[role=status]");
  const run=playing={button,original:button.innerHTML};
  button.textContent="■　停止播放";
  status.textContent="英文合成配音 · 林禾與媽媽";
  let ok=false,line=-1;
  try{
    ok=await audio.playFile("audio/conversations-v1/beijing-phone.mp3",lessonRate(),t=>{
      const next=phoneLines.findLastIndex(row=>t>=row[0]);
      if(playing===run&&next!==line&&next>=0){line=next;cue.innerHTML=phoneCaption(line)}
    });
  }catch{}
  if(playing!==run)return;
  playing=null;
  if(ok)cue.innerHTML=phoneCaption(3);
  status.textContent=ok?"聽完了，換你接一句。":"目前播不出來，請連網再試或讀下方對話。";
  button.textContent="▶　再聽一次";
}
function openWall(){
  stop();
  const d=document.createElement("dialog");
  d.className="bj-wall";d.setAttribute("aria-label","秋日長城全景");
  d.innerHTML=`<form method="dialog"><button>關閉 ×</button></form>
    <section class="bj-scroll" tabindex="0" aria-label="長城全景，放大後可左右捲動"><img src="images/beijing-wall.webp" alt="${stories.beijing.alt}"></section>
    <div><small>BEIJING　·　秋日長城</small>
    <p lang="en">I can follow the wall along the ridge until it disappears into the mist.</p>
    <p>我的目光沿著山脊上的長城走，一直走到它消失在霧裡。</p>
    <button type="button" data-zoom aria-pressed="false">＋ 放大細看</button>
    <button type="button" data-ridge>▶ 聽這一句</button><small role="status"></small></div>`;
  const zoom=d.querySelector("[data-zoom]"),ridge=d.querySelector("[data-ridge]");
  zoom.onclick=()=>{
    const wide=d.classList.toggle("bj-wide");
    zoom.setAttribute("aria-pressed",String(wide));
    zoom.textContent=wide?"－ 看全幅":"＋ 放大細看";
    d.querySelector("section").focus({preventScroll:true});
  };
  ridge.onclick=async()=>{
    const repeat=playing?.button===ridge;
    stop();if(repeat)return;
    const run=playing={button:ridge,original:ridge.innerHTML};
    ridge.textContent="■ 停止";d.querySelector("[role=status]").textContent="";
    const ok=await audio.playFile("audio/conversations-v1/beijing-ridge.mp3",lessonRate()).catch(()=>false);
    if(playing!==run)return;
    playing=null;ridge.innerHTML=run.original;
    if(!ok)d.querySelector("[role=status]").textContent="目前無法播放，請連網再試。";
  };
  document.body.append(d);
  const leave=()=>d.close();
  d.onclose=()=>{if(playing?.button===ridge)stop();window.removeEventListener("hashchange",leave);d.remove()};
  window.addEventListener("hashchange",leave);
  d.showModal();
}

function storyNote(city,next,earned,album=false) {
  if(city.lesson==="prague" && earned)chooseFrame(chosen(cityLessons(city)[3])?.id);
  const story=stories[city.lesson];
  const index=cityLessons(city).indexOf(next);
  if(!story || (!earned && index<0))return "";
  const encore=earned && story.curtainCall;
  const card = city.lesson==="prague" ? praguePostcard : city.lesson==="marrakech" ? marrakechPostcard : city.lesson==="venice" ? venicePostcard : null;
  return `<div class="story-note"><div>${earned?"<span>尾聲</span>":album?`<span>第${"一二三四"[index]}幕</span>`:`<a class="story-stop" href="#${next.id}">第${"一二三四"[index]}幕 →</a>`}
    <strong>${story.title}</strong></div><p>${earned?story.ending:story.scenes[index]}</p>
    ${earned && city.lesson==="rio" ? (album?'<a href="#city-rio">回里約聽你的結局 →</a>':rioEnding(chosen(cityLessons(city)[3])?.id)) : earned && city.lesson==="kyoto" ? (album?'<a href="#city-kyoto">回京都聽白梅傘的故事 →</a>':kyotoEnding(chosen(cityLessons(city)[3])?.id)) : earned && city.lesson==="bali" ? (album?'<a href="#city-bali">回峇里島看金巴蘭夕陽 →</a>':sunset(chosen(cityLessons(city)[3])?.id)) : earned && city.lesson==="cusco" ? (album?'<a href="#city-cusco">回庫斯科聽尾聲 →</a>':andesEnding()) : earned && city.lesson==="makati" ? (album?'<a href="#city-makati">回馬卡蒂聽散會後的對話 →</a>':closing(chosen(cityLessons(city)[3])?.id)) : earned && city.lesson==="barcelona" ? (album?'<a href="#city-barcelona">回巴塞隆納決定最後一句 →</a>':roseLetter()) : earned && city.lesson==="newtaipei" ? (album?'<a href="#city-new-taipei">回新北市聽父子的報站詞 →</a>':homeStop()) : earned && city.lesson==="naha" ? (album?'<a href="#city-naha">回那霸聽打烊後的故事 →</a>':supperCard()) : earned && city.lesson==="beijing" ? (album?'<a href="#city-beijing">回北京聽母女的電話 →</a>':phoneCard()) : earned && card ? (album ? `<p>已解鎖${city.name}尾聲與紀念明信片。請先下載想保留的錄音，再打開尾聲。</p>` : card(story)) : earned && story.soundscape?`<figure class="night-crossing"><img src="${story.soundscape.image}" alt="${story.soundscape.alt}">
      <figcaption lang="en">${story.lastLine}</figcaption></figure>`:""}
    ${encore?`<div class="curtain-call">
      <strong>散場後，再接一句</strong><p>${encore.prompt}</p>
      <details><summary>先試著說，再看兩人怎麼接</summary>
        <p lang="en">${encore.answer}</p>
        <p lang="en">${encore.reply}</p><p>${encore.translation}</p>
      </details>
    </div>`:""}
    ${photoClue(story,index,earned)}</div>`;
}

function cityStart(group,next,state){
  const current=next.id===state.current;
  const label=current?"繼續 · "+steps[state.step]:group.some(l=>state.done.includes(l.id))?"接著練":"開始練習";
  return `<a class="city-start" href="#${next.id}">
    <span><small>${label}　/　第 ${group.indexOf(next)+1} 幕</small><strong>${next.title}</strong></span>
    <span aria-hidden="true">→</span></a>`;
}

function cityStops(group,state,next){
  return `<nav class="city-stops" aria-label="選擇幕次">${group.map((lesson,i)=>{
    const done=state.done.includes(lesson.id);
    const label="第 "+(i+1)+" 幕";
    const status=done?"已完成":lesson===next?"接著練":"";
    return `<a href="#${lesson.id}" ${lesson===next?"data-next-stop":""} aria-label="${label} · ${lesson.title}${status?" · "+status:""}">
      ${done?'<span aria-hidden="true">✓</span>':""}${label}</a>`;
  }).join("")}</nav>`;
}

function lessonSteps(city){
  return `<ol class="steps${city?" city-steps":""}" aria-label="練習步驟">${steps.map((label,i)=>{
    const current=step===i?'aria-current="step"':"";
    return city
      ? `<li><button type="button" data-step="${i}" ${current}><span>${i+1}</span> ${label}</button></li>`
      : `<li ${current}>${i+1}　${label}</li>`;
  }).join("")}</ol>`;
}

function jumpToStep(target){
  // The branch picker is a required part of these stories, even on a direct jump.
  const needsReply=target===2 && item.branches && (step===1 ? !root.querySelector("[data-script]") : !chosen(item));
  const to=needsReply?1:target;
  if(step!==to){
    step=to;
    showStep();
  }
  if(needsReply){
    const title=root.querySelector(".reply-picker h2");
    title.textContent="先選一句回應，再進入第 3 步";
    title.focus({preventScroll:true});
    title.scrollIntoView({block:"center"});
    return;
  }
  const tab=root.querySelector(".city-steps [aria-current]");
  tab.focus({preventScroll:true});
  tab.scrollIntoView({block:"center"});
}

function cityPage(city) {
  const state=progress();
  const group=cityLessons(city);
  const record=cityRecord(city,state);
  const entry=record.next ?? group[0];
  const story=stories[city.lesson];
  const phrase=city.lesson==="prague" ? group[2].lines[0] : group[0].lines.filter((_,i)=>conversationRole(group[0],i)==="M").at(-1);
  root.innerHTML=`<div class="town-top">${directory}${cityNav(city)}</div>
    ${story?.panorama?`<a class="city-opening" href="#${entry.id}" aria-label="進入第 ${group.indexOf(entry)+1} 幕 · ${entry.title}">`:""}
    ${story?.subtitle?`<figure class="film-opening" data-tour="${city.lesson}"><img src="${story.panorama}" alt="${story.alt}">
      <figcaption lang="en">${city.lesson==="rio"?'<small>RIO DE JANEIRO　·　37</small>':city.lesson==="kyoto"?'<small>KYOTO　·　JAPAN　/　36</small>':city.lesson==="bali"?'<small>BALI　·　INDONESIA　/　35</small>':city.lesson==="cusco"?'<small>CUSCO　·　PERU　/　34</small>':city.lesson==="makati"?'<small>MAKATI　·　METRO MANILA　/　33</small>':city.lesson==="barcelona"?'<small>BARCELONA　·　CITY 32　/　V300</small>':city.lesson==="newtaipei"?'<small>NEW TAIPEI CITY　·　CITY 31</small>':city.lesson==="naha"?'<small>NAHA　·　CITY 30</small>':city.lesson==="beijing"?'<small>BEIJING　·　CITY 29</small>':city.lesson==="vancouver"?'<small>VANCOUVER　·　CITY 28</small>':city.lesson==="prague"?'<small>PRAGUE　·　CITY 27</small>':city.lesson==="marrakech"?'<small>MARRAKECH　·　CITY 26</small>':city.lesson==="venice"?'<small>VENICE　·　CITY 25</small>':""}${story.subtitle}</figcaption></figure>`
      :story?.panorama?`<img class="tour-panorama" src="${story.panorama}" alt="${story.alt}">`:""}
    ${story?.panorama?`<span>${record.next?"進入":"重看"}第 ${group.indexOf(entry)+1} 幕 →</span></a>`:""}
    ${city.lesson==="makati"?fieldBook():""}
    ${city.lesson==="barcelona"?gallery():""}
    ${city.lesson==="newtaipei"?nightPanel():""}
    ${city.lesson==="beijing"?'<button class="bj-insert" data-wall type="button">秋日長城　·　放大看全景 ↗</button>':""}
    <div class="town-intro">
      <div><i lang="en">${cityName(city)}</i><h1>${city.name}${story?.subtitle?"":"街頭會話"}</h1>
        <span>${record.earned?"已集章 · ":""}已完成 ${record.count} / ${record.total} 課</span></div>
      ${stamp(city)}
    </div>
    ${record.next ? cityStart(group,record.next,state) : ""}
    ${cityStops(group,state,record.next)}
    ${city.lesson==="rio"?radioEntry():city.lesson==="kyoto"?winterNote():city.lesson==="bali"?beach():city.lesson==="cusco"?andesGallery():""}
    ${city.lesson==="naha"&&!record.earned?'<p class="naha-note">八個座位，為什麼要九只碗？在壺屋挑一抹釉色，到波之上聽海。完成四幕，聽打烊後的故事。</p>':""}
    ${city.lesson==="beijing" && !record.earned?'<p class="bj-leaf">四幕有聲故事　·　從自行車鈴聽到修復桌上的刷聲。完成四幕，聽一通打回台灣的電話。</p>':""}
    ${city.lesson==="prague" && !record.earned?'<p class="venice-invite">第三幕拖動街景，找出二十八年來的變化。第四幕選一張照片，完成四課就能聽三種尾聲，錄一段話給當年的自己。</p>':""}
    ${city.lesson==="marrakech" && !record.earned?'<p class="venice-invite">四幕電影英語 · 第三幕可以親手換光，第四幕由你選擇談判方向。完成四課，打開母女的信封。</p>':""}
    ${city.lesson==="venice" && !record.earned?'<p class="venice-invite">四幕英語故事 · 可選電影音景或純對話。完成四課，聽尾聲、收藏第 25 城明信片。</p>':""}
    ${storyNote(city,record.next,record.earned)}
    ${record.earned?`<div class="city-keepsake"><b>${city.name} · 收藏這一句</b><p lang="en">${phrase[0]}</p><p>${phrase[1]}</p></div>`:""}
    <div class="town-places">${group.map((l,i)=>`<a href="#${l.id}"${record.next===l ? ' data-up-next' : ""}${l.wide || l.cast || (l.id===city.lesson && l.id!=="taipei") ? ' class="wide-scene"' : ""}>
      ${illustration(l,city)}
      <div><small class="place-name"><span class="stop-no">${String(i+1).padStart(2,"0")}</span><i lang="en">${l.place || city.landmark || city.en}</i>${l.branches?'<em>分支對話</em>':'<em>兩種接法</em>'}</small><strong>${l.title}</strong>
      <span lang="en">${(l.branches ? l.lines[0] : l.lines.find((_,i)=>conversationRole(l,i)==="M"))[0]}</span>
      <b>${state.current===l.id?"繼續練習":state.done.includes(l.id)?"已完成 · 再練":record.next===l?"從這裡開始":"開始對話"} →</b></div>
    </a>`).join("")}</div>`;
  focusTitle();
}

// A guest can open a group conversation. Keep the hidden line and its voice in sync.
const myTurn = i => conversationRole(item,i)==="M";

function index(chapter, review) {
  const state = progress();
  const due = dueTalks().length;
  root.innerHTML = `<div class="shelf-title"><h1>生活會話</h1><span>已完成 ${state.done.length} / ${lessons.length} 課</span></div>
    <p class="practice-cue">${chapter && chapterGoals[chapter.id] ? "這裡練" + chapterGoals[chapter.id] + "。" : "挑一段今天用得上的對話。"}先聽一遍，再試著接下一句。每課約 3 分鐘。</p>
    ${due?`<p><a class="primary" href="#recall">今日複習 · ${Math.min(due,TALK_SIZE)} 句 <span aria-hidden="true">→</span></a></p>`:""}
    ${cityNav()}
    <nav class="chapter-nav" aria-label="會話主題">${[["all","全部"],...chapters.map(c=>[c.id,c.title]),["review","再練 · "+state.revisit.length]].map(([id,title])=>
      `<a href="#${id}" ${id===(review?"review":chapter?.id||"all")?'aria-current="page"':""}>${title}</a>`).join("")}</nav>
    ${review && !state.revisit.length ? "<p>完成一課後，按「加入再練」就能在這裡找到它。</p>" : ""}
    ${chapters.map((c,i)=>(chapter && chapter!==c) || (review && !inChapter(i).some(l=>state.revisit.includes(l.id))) ? "" : `<section class="contents">
      <div class="chapter-title"><span class="scene scene-${i}"></span><h2>${c.title} <i lang="en">${c.en}</i></h2></div>
      ${inChapter(i).filter(l=>!review||state.revisit.includes(l.id)).map(l=>`<a href="#${l.id}"><span>${number(l)}</span><b>${l.title}</b><small>${state.current===l.id?"繼續":state.done.includes(l.id)?"已完成":""}</small> →</a>`).join("")}
    </section>`).join("")}`;
}

// Only authored lesson data reaches the templates. Drafts stay in the learner's hands.
function line(i,hidden=false,script=item) {
  const [en,zh]=script.lines[i];
  const role=conversationRole(script,i);
  const who=item.cast?.[role] ?? (role==="M"?"你":"對方");
  const example=`<p lang="en">${en}</p>`;
  return `<div class="exchange ${role==="M"?"mine":""}"><div class="line"><b>${who}</b>${hidden?"":listen(i,"聽這句")}</div>
    ${hidden ? `<p>${zh}</p><details><summary>看英文說法</summary>${example}${listen(i,"聽這句")}</details>` : example+translation(zh)}</div>`;
}
// Only the lesson ID goes into progress. A learner can try either reply without leaving this step.
function roomStudy(branch) {
  if(!item.room)return "";
  const frames=branch?[item.id,branch.id]:[item.id];
  const smart=item.id==="smartsuite";
  const labels=item.displayLabels;
  return `<figure class="room-study${smart?" smart":""}">
    ${smart?'<div class="suite-label">SHENZHEN BAY <span>智慧客房示範</span></div>':""}
    ${branch?`<div role="group" aria-label="切換情境圖片">
      <button data-frame="0" aria-pressed="false">${smart?"待機":labels?.before ?? "原始空間"}</button>
      <button data-frame="1" aria-pressed="true">${smart?branch.label:labels?.after ?? "設計提案"}</button>
    </div>`:""}
    ${frames.map((id,i)=>{
      const [en,zh]=item.room[id];
      return `<div class="room-frame" ${i===frames.length-1?"":"hidden"}>
        <img src="images/room-${id}.webp" width="756" height="504" alt="${zh}">
        <span lang="en">${en}</span><span>${zh}</span>
      </div>`;
    }).join("")}
  </figure>`;
}

let rehearsal;
function releaseClock(){
  rehearsal?.dispose();
  rehearsal=null;
}
function prepareReply(){
  root.querySelector('[data-do="next"]').disabled=true;
  const panel=root.querySelector(".pitch-clock");
  if(panel)rehearsal=mountPitchClock(panel,item.pitchSeconds);
}
function replyChoices() {
  return `<div class="reply-picker">
    <h2 tabindex="-1">你會怎麼回？</h2>
    ${item.pitchSeconds?`<p lang="en">“${item.lines.at(-1)[0]}”</p>`:""}
    <p>${item.displayLabels?.prompt ?? (item.id==="smartsuite"?"選一句，試試燈光和窗簾如何連動。":item.room?"選一句，看空間怎麼變，聽兩人怎麼回。":"先自己說一次，再選一句，聽聽對方怎麼接。")}</p>
    ${item.pitchSeconds?`<div class="pitch-clock">
      <div class="pitch-time"><b lang="en">NYC · PITCH</b><span role="timer" aria-label="剩餘時間" aria-live="off">00:${item.pitchSeconds}</span></div>
      <button type="button" data-timer="toggle">開始計時</button>
      <button type="button" data-timer="reset">重設</button>
      <span role="status"></span>
    </div>`:""}
    ${item.branches.map(({id,label,lines})=>`<button class="reply-option" data-reply="${id}">
      <b>${label} <span aria-hidden="true">→</span></b>
      <span lang="en">${lines[0][0]}</span><span>${lines[0][1]}</span>
    </button>`).join("")}
  </div>`;
}

function chooseReply(id,restoring=false) {
  releaseClock();
  const branch=item.branches.find(b=>b.id===id);
  if(branch && !restoring)rememberBranch(item,id);
  if(branch && restoring && item.id==="lastframe")chooseFrame(id);
  const host=root.querySelector("#reply");
  stop();
  dropTake();
  root.querySelector('[data-do="next"]').disabled=!branch;
  if(!branch){
    host.innerHTML=replyChoices();
    prepareReply();
  } else {
    host.innerHTML=`<section data-script="${branch.id}">
      <div class="line"><h2 tabindex="-1">${branch.label}</h2>${listen("all","重聽這段")}</div>
      ${item.id==="lastframe"?framePhoto():roomStudy(branch)}
      ${item.room?`<div class="room-options" role="group" aria-label="切換情境並播放對話">
        ${item.branches.map(b=>`<button data-reply="${b.id}" aria-pressed="${b===branch}" ${b===branch?"disabled":""}>${b.label}</button>`).join("")}
      </div>`:""}
      ${branch.lines.map((_,i)=>line(i,false,branch)).join("")}
      <div class="takeaway"><b>這句帶來什麼回應？</b><p>${branch.tip}</p></div>
      <div class="challenge"><b>再接一句</b><h2>${branch.cue}</h2>
        ${takeHtml()}
        <details><summary>看英文說法，繼續接話</summary><p lang="en">${branch.example}</p>${listen("example","聽例句")}${encore(branch.id)}</details>
      </div>
      <button data-reply="" class="key-soft">← 換個回應再試</button>
    </section>`;
    if(!restoring)play(host.querySelector('[data-play="all"]'));
  }
  if(restoring)return;
  host.querySelector("h2").focus({preventScroll:true});
  host.scrollIntoView({block:"start"});
}

// Optional continuations are local to this scene. They never advance a step.
function encore(id) {
  const options=encores[id];
  if(!options)return "";
  return `<section class="encore">
    <b>${options.length===1?"對方接著說…":"如果再聊兩句…"}</b>
    <p>${options.length===1?"接著上面的例句，試著回應新狀況。":"挑一個情境，先用自己的英文接話，再聽兩人怎麼說。"}</p>
    <div class="paths">${options.map((p,i)=>`<button data-path="${i}" aria-expanded="false" aria-controls="encore-pair"><i aria-hidden="true">${options.length===1?"＋":i?"B":"A"}</i>${p.label}</button>`).join("")}</div>
    <div id="encore-pair" data-encore aria-live="polite"></div>
  </section>`;
}
function exchangePair(pair) {
  return pair.lines.map(([en,zh,role])=>{
    const who=item.cast?.[role] ?? (role==="M"?"你":"對方");
    const text=`<p lang="en">${en}</p>`;
    return `<div class="encore-line"><b>${who}</b>${role==="M"
      ? `<p>${zh}</p><details><summary>看英文說法</summary>${text}</details>`
      : text+`<p>${zh}</p>`}</div>`;
  }).join("")+listen("pair","聽這一來一往")+'<button class="listen" data-city-pair>錄這段對話</button>';
}

const depthSay = text => `<button type="button" class="listen depth-say" data-say="${text.replaceAll('"',"&quot;")}"><span aria-hidden="true">▶</span> 聽這句</button>`;

async function sayLine(button) {
  const repeat=playing?.button===button;
  stop();
  if(repeat)return;
  const run=playing={button,original:button.innerHTML};
  button.textContent="■ 停止";
  const text=button.dataset.say, status=document.getElementById("voice-status");
  status.textContent="";
  let ok=false;
  try {
    ok=await audio.playFile(clipFor(text),lessonRate());
    if(playing!==run)return;
    if(!ok && audio.shouldFallbackFromRecording(audio.lastErrorCode()) && audio.supported()){
      button.after(status);
      status.textContent="音檔暫時無法播放，這次使用裝置語音。";
      ok=await audio.playScript([{speaker:"M",text}],{rate:0.85*lessonRate(),locale:conversationLocale(item)});
    }
  } catch { /* The text stays on screen. */ }
  if(playing!==run)return;
  if(!ok){ button.after(status); status.textContent=audio.errorMessage()||"目前無法播放，請先看文字跟讀。"; }
  button.innerHTML=run.original;
  playing=null;
}

function activity() {
  const depth=depthFor(item.id);
  if(step===0)return `
    ${depth?recallHtml(depth,depthSay):""}
    ${item.lines.map((_,i)=>line(i)).join("")}
    ${roomStudy()}
    <div class="takeaway"><b>${item.branches?"留意這句話":"這樣說的原因"}</b><p>${item.tip}</p></div>
    ${depth?contrastHtml(depth,depthSay):""}
    ${encore(item.id)}`;
  if(step===1){
    if(item.branches)return `<div id="reply">${replyChoices()}</div>`;
    const prompt=isGroup(item)
      ? (item.speakFirst?"你先開口。聽完兩人的不同想法，再用自己的話回應。":"先聽兩人各說一句，再問清楚他們想怎麼做。")
      : (item.speakFirst?"這次你先開口。看中文說一句，聽對方怎麼回答，再接著說。":"先聽對方說，再看中文自己接話。");
    return `<p class="instruction">${prompt}說完對照英文，看看哪裡可以更自然。</p>
    <div id="talk">${item.lines.map((_,i)=>line(i,myTurn(i))).join("")}</div>
    <div id="turn-take-slot"></div>
    <button class="primary turn" data-do="turn">說完了，看英文</button>`;
  }
  return `<div class="challenge"><b>這次換你說</b><h2>${item.cue}</h2>
    <p>先說出自己的版本，再看下面的例句。不用逐字相同。</p>
    ${takeHtml()}
    <label class="draft">想把自己的說法寫下來嗎？<textarea rows="2" lang="en" placeholder="選填，離開這一步就會清除"></textarea></label>
    <details id="check"><summary>說好了，對照例句</summary><p lang="en">${item.example}</p>${listen("example","聽例句")}
      <div class="takeaway"><b>比較你的說法</b><p>${item.tip}</p><p>把例句蓋起來，改用自己的話再說一次。</p></div></details></div>${depth?changeHtml(depth,depthSay):""}`;
}

// Spaced review: one situation at a time, speak first, then check and rate yourself.
let recall;
function startRecall() {
  recall={queue:dueTalks().slice(0,TALK_SIZE),at:0,good:0};
  if(!recall.queue.length){
    item=null;
    root.innerHTML=`${directory}<section class="celebrate"><h1>今天沒有到期的會話</h1>
      <p>學完的課隔天會回來，說得越順，間隔越長。</p>
      <div class="actions"><a href="./">回首頁</a>${lessonLink(nextLesson(progress())??lessons[0],"練一課會話")}</div></section>`;
    focusTitle();
    return;
  }
  started=document.hidden?null:Date.now();
  showRecall();
}
function showRecall() {
  stop();
  dropTake();
  item=recall.queue[recall.at];
  const days=daysIfGood(item.id);
  root.innerHTML=`${directory}
    <div class="shelf-title recall"><h1>今日會話複習</h1><span>${recall.at+1} / ${recall.queue.length}</span></div>
    <div class="challenge"><b>${item.title}</b><h2>${item.cue}</h2>
      <p>先開口說一次，再對照例句。意思到了就算，不用逐字相同。</p>
      ${takeHtml()}
      <details id="check"><summary>說好了，對照例句</summary><p lang="en">${item.example}</p>${voiceTools()}${listen("example","聽例句")}
        <div class="rate"><button data-do="again-tomorrow">還不順<small>明天再練</small></button>
        <button data-do="good">說得出來<small>${days===1?"明天":days+" 天後"}再見</small></button></div></details></div>
    <div id="voice-status" role="status"></div>
    <p class="note"><a href="#${item.id}">忘了嗎？回到這一課 →</a></p>`;
  focusTitle();
}
function rate(good) {
  rateTalk(item.id,good);
  observe(item.id,"talk",{rating:good?"ok":"help"});
  if(good)recall.good++;
  recall.at++;
  if(recall.at<recall.queue.length){ showRecall(); return; }
  stop();
  dropTake();
  if(started)active+=Date.now()-started;
  started=null;
  const now=Date.now(), total=recall.queue.length, left=dueTalks().length;
  saveDaily(addMinutes(loadDaily(),lessonMinutes(now-active,now,3)));
  item=null;
  root.innerHTML=`${directory}<section class="celebrate"><b>今日會話複習</b>
    <h1>${recall.good===total?total+" 句都說出來了":"說出 "+recall.good+" 句，其餘明天再見"}</h1>
    <p>${left?"還有 "+left+" 句到期，想練再繼續。":"今天到期的都練完了。"}</p>
    ${weekStripHtml()}
    <div class="actions">${left?'<button data-do="more">再練一輪</button>':"<span></span>"}<a class="primary" href="./">回首頁 <span aria-hidden="true">→</span></a></div></section>`;
  focusTitle();
}

// Step two is a real exchange: the other person only answers once you have had your turn.
let turn=0;
function showTurnTake(){
  const host=root.querySelector("#turn-take-slot");
  if(host)host.innerHTML=takeHtml();
}
function clearTurnTake(){
  dropTake();
  const host=root.querySelector("#turn-take-slot");
  if(host)host.innerHTML="";
}
function setUpTalk() {
  const rows=[...document.getElementById("talk").children];
  const next=root.querySelector('[data-do="next"]');
  turn=item.lines.findIndex((_,i)=>myTurn(i));
  rows.forEach((row,i)=>{
    row.hidden=i>turn;
    const answer=row.querySelector("details");
    if(answer)answer.ontoggle=()=>{ if(i===turn&&answer.open)answered(); };
  });
  // The way out is always open; it becomes the main button once the exchange is done.
  next.className="key-soft";
  next.textContent="先跳過接話，換個情境 →";
  showTurnTake();
}
function answered() {
  const button=root.querySelector('[data-do="turn"]');
  // The answer's toggle arrives late: the learner may already have moved on.
  if(!button)return;
  if(turn===item.lines.length-1){ talkDone(button); return; }
  button.dataset.ready="1";
  button.innerHTML=(isGroup(item)?"聽聽他們怎麼說":"聽對方怎麼回")+' <span aria-hidden="true">→</span>';
}
function talkDone(button) {
  button.hidden=true;
  const next=root.querySelector('[data-do="next"]');
  next.className="primary";
  next.textContent="換個情境 →";
  next.focus({preventScroll:true});
}
async function playOpening(button) {
  // Play only the guests' lines. A second tap or leaving the page cancels the rest.
  for(let i=0;i<item.lines.length && !myTurn(i);i++){
    if(!button.isConnected || !await play(button,String(i)))break;
  }
}
async function takeTurn(button) {
  const rows=[...document.getElementById("talk").children];
  if(!button.dataset.ready){ rows[turn].querySelector("details").open=true; answered(); return; }
  // Everyone else speaks until it is the learner's turn again, or the talk ends.
  clearTurnTake();
  const from=turn+1, mine=item.lines.findIndex((_,i)=>i>turn&&myTurn(i));
  const until=mine<0?rows.length:mine;
  rows.slice(from,until+1).forEach(row=>{ row.hidden=false; row.classList.add("arrive"); });
  if(mine<0)talkDone(button);
  else { turn=mine; delete button.dataset.ready; button.textContent="說完了，看英文"; }
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  rows[from].scrollIntoView({block:"center",behavior:calm?"auto":"smooth"});
  for(const row of rows.slice(from,until)){
    // Stopping a line, or leaving the page, ends the sequence.
    if(!row.isConnected || !await play(row.querySelector(".listen")))break;
  }
  if(mine>=0 && turn===mine && rows[mine].isConnected)showTurnTake();
}

function stop() {
  pauseTake();
  if(!playing)return;
  audio.stop();
  playing.reset?.();
  playing.button.innerHTML=playing.original;
  playing=null;
}
// Fixed takes are already paced for learners. The optional slow mode never
// writes to the user's exam or device-voice preferences.
const lessonRate=()=>practiceRate(slower);
function voiceTools(includeDialogue=false, includeOpening=false){
  const accent=conversationLocale(item)==="en-GB"?"英式":"美式";
  const city=includeDialogue ? cityOf(item.id) : null;
  const scene=city && stories[city.lesson]?.soundscape;
  const label=scene ? scene.labels[cityLessons(city).indexOf(item)] : "";
  return `${label?`<button type="button" class="sound-scene" data-play="scene">
      <span aria-hidden="true">▶</span><b>電影版 · ${label}</b><small>合成音景＋${item.branches?"開場":"對話"}</small>
    </button>`:""}<div class="tools lesson-voice">
    ${includeDialogue?listen("all",label?"只聽對話":item.branches?"聽客戶開場":"聽完整對話"):includeOpening?listen("opening","聽兩人開場"):""}
    <span class="accent-name">${accent}英語</span>
    <label><input type="checkbox" id="slow" ${slower?"checked":""}> ${practiceRate()===.75?"原速":"慢速"}</label>
  </div>`;
}

async function playDawn(button) {
  const repeat=playing?.button===button;
  stop();
  if(repeat)return;
  const card=button.closest(".venice-end");
  const status=card.querySelector(".reel-status"), cue=card.querySelector(".reel-cue");
  const film=button.dataset.film;
  const cueAt=film?frameCue:dawnCue;
  const isRiad=card.classList.contains("marrakech-end");
  const reel=card.querySelector("progress");
  let currentCue=-1;
  const original=cue.innerHTML;
  const reset=()=>{cue.innerHTML=original;if(reel)reel.value=0;button.setAttribute("aria-pressed","false")};
  const run=playing={button,original:button.innerHTML,reset};
  button.setAttribute("aria-pressed","true");
  button.textContent="■　停止尾聲";
  status.textContent="";
  let ok=false;
  try{
    ok=await audio.playFile(film?"audio/conversations-v1/frame-"+film+".mp3":isRiad?"audio/conversations-v1/marrakech-window.mp3":"audio/conversations-v1/venice-dawn.mp3",1,t=>{
      if(playing!==run)return;
      if(isRiad||film){
        reel.value=t;
        const line=cueAt(t);
        if(currentCue!==line.at){cue.innerHTML=line.html;currentCue=line.at}
        return;
      }
      const text=t<2.6?original:t<5.9?"Matteo　·　昨天的玩笑":t<8.4?"工坊　·　木槌的回音":t<13.4?"Evelyn　·　寂靜":t<16.5?"Evelyn　·　故事":"大運河　·　水聲";
      if(cue.textContent!==text)cue.textContent=text;
    });
  }catch{ /* The transcript remains available offline. */ }
  if(playing!==run)return;
  playing=null;
  reset();
  if(ok && (isRiad||film)){reel.value=reel.max;cue.innerHTML=cueAt(reel.max).html;}
  button.textContent="▶　再聽一次";
  if(!ok)status.textContent="尾聲暫時無法播放。請檢查連線後重試，或展開下方台詞。";
}

async function play(button, key=button.dataset.play) {
  const repeat=playing?.button===button;
  stop();
  if(repeat)return;
  const locale=conversationLocale(item);
  const branchId=button.closest("[data-script]")?.dataset.script;
  const script=branchId ? item.branches.find(b=>b.id===branchId) : item;
  const extra=button.closest("[data-encore]");
  const pair=extra && encores[script.id][extra.dataset.encore];
  if (pair) extra.querySelector("details").open=true;
  const file=pair ? encoreRecording(script.id,extra.dataset.encore) : conversationRecording(script,key);
  const run=playing={button,original:button.innerHTML};
  const status=document.getElementById("voice-status");
  status.textContent="";
  button.textContent=key==="scene"?"■　停止電影版":"■ 停止";
  let ok=false;
  try {
    ok=await audio.playFile(file,lessonRate());
    if(playing!==run)return;
    const fallback=!ok && key!=="scene" && audio.shouldFallbackFromRecording(audio.lastErrorCode())
      && audio.availableVoices().some(v=>v.lang.replace("_","-").toLowerCase()===locale.toLowerCase());
    if(fallback){
      (extra ?? button).after(status);
      status.textContent="音檔暫時無法播放，這次使用裝置語音。";
      const lines=script.lines.map(([text],i)=>({speaker:conversationRole(script,i),text,gap:800}));
      const observation=item.id==="woollight" && lightStudies.find(l=>l[0]===key);
      const fallbackLines=observation ? [{speaker:"M",text:observation[3]}] : pair ? pair.lines.map(([text,,speaker])=>({text,speaker,gap:650})) : key==="all"?lines:key==="example"?[{speaker:"M",text:script.example}]:[lines[Number(key)]];
      // M identifies the learner in a tape, not the gender of the character.
      if(["istanbul","venice","marrakech"].includes(cityOf(item.id)?.lesson)){
        for(const line of fallbackLines)line.speaker=line.speaker==="M2"?"M":"W";
      }
      const rate=0.85*lessonRate();
      ok=await audio.playScript(fallbackLines,{rate,locale});
    }
  } catch { /* Keep the transcript available when the browser blocks audio. */ }
  if(playing!==run)return;
  if(ok&&item)observe(item.id,"listen");
  if(!ok){
    (extra ?? button).after(status);
    status.textContent=key==="scene"?"電影版暫時無法播放，請試下方的純對話。":audio.errorMessage()||"目前無法播放，請先看文字跟讀。";
  }
  button.innerHTML=run.original;
  playing=null;
  return ok;
}
function showStep() {
  releaseClock();
  stop();
  dropTake();
  const chapter=chapterOf(item);
  const city=cityOf(item.id);
  const state=progress();
  const saved=remember({...state,current:item.id,step});
  root.innerHTML=`${cityBack(city)}
    ${city && step===0 ? item.id==="cloudridge"?reveal():`<figure data-place="${item.id}" class="city-scene ${item.place?"local-view":""}">${illustration(item,city)}<figcaption>${city.name} · ${item.place || city.landmark || city.en}</figcaption></figure>` : ""}
    <div class="lesson-head"><div><b>${city ? city.name+" · 第 "+(cityLessons(city).indexOf(item)+1)+" 幕 ／ 共 "+cityLessons(city).length+" 幕" : chapter.title+"　/　"+number(item)}</b>
    <h1>${item.title}</h1><p>${item.setting}</p></div>
    ${(city && step===0) || item.branches ? "" : `<span class="scene scene-${chapters.indexOf(chapter)}"></span>`}</div>
    ${item.id==="ipanemalive"&&step===0?radioEntry():""}
    ${step===0?soundNote(item.id):""}
    ${step===0?islandLesson(item.id):""}
    ${item.id==="paperbird"&&step===0?'<details class="bj-leaf"><summary>翻開紙邊的鉛筆字</summary><p lang="en">For the little bird who always finds her way home.</p><p>寫給那隻總能找到回家路的小鳥。</p></details>':""}
    ${warmup(item.id)}
    ${lessonSteps(city)}
    <div id="voice-status" role="status"></div>
    ${voiceTools(step===0,step===1 && isGroup(item) && !item.speakFirst)}
    ${city && step<2 ? cityTapeButton : ""}
    ${city && step===0 && stories[city.lesson]?.keepsake ? photoClue(stories[city.lesson],cityLessons(city).indexOf(item)) : ""}
    ${city && step===0?`<p class="note" tabindex="-1" id="city-dialogue">${isGroup(item)?"三人":"雙人"}合成配音 · 逐句聽，跟著說</p>`:""}
    ${item.id==="stonebird" && step===0 ? streetStudy() : ""}
    ${item.id==="woollight" && step===0 ? rugStudy() : ""}
    ${step===2 && chosen(item)?`<p class="branch-note">剛才選了「${chosen(item).label}」。接下來換個情境，不會改變剛才的選擇。</p>`:""}
    ${activity()}
    <div class="actions${city && step===0?" city-forward":""}">${step?'<button data-do="back">← 上一步</button>':city?'<button type="button" data-do="dialogue">對話原文</button>':isGroup(item)?"<span>三人合成配音</span>":"<span>雙人合成配音</span>"}
    ${step===2?action("finish","完成這一課"):action("next",item.branches && step===0?"選一句回應":steps[step+1])}</div>
    <p class="note">${saved?"進度保留在這台裝置。未收藏的錄音離開練習即清除，不會上傳。":"目前無法保存進度，可以繼續練習。"}</p>`;
  if(step===1){
    const previous=chosen(item);
    if(previous)chooseReply(previous.id,true);
    else if(item.branches)prepareReply();
    else setUpTalk();
  }
  if(step===2){
    const check=document.getElementById("check");
    const finish=root.querySelector('[data-do="finish"]');
    finish.disabled=true;
    check.ontoggle=()=>{if(check.open)finish.disabled=false;};
  }
  focusTitle();
}

// True when this line's review really does arrive within a day (not after a rating, not already due).
function dueTomorrow(id) {
  const wait=(loadSrs()["talk:"+id]?.due ?? 0)-Date.now();
  return wait>0 && wait<=86400000;
}

function finish() {
  stop();
  dropTake();
  const {state,saved,first}=completeConversation(item.id);
  const awards=saved && first && cityOf(item.id)?newAwards(state,item.id):[];
  if(started)active+=Date.now()-started;
  started=null;
  if(saved){
    enrolTalk(item.id);
    const now=Date.now();
    saveDaily(addMinutes(loadDaily(),lessonMinutes(now-active,now,3)));
  }
  const city=cityOf(item.id);
  const record=city && cityRecord(city,state);
  const collected=saved && record?.earned;
  const next=nextLesson(state);
  const destination=cityOf(next?.id);
  const prefix=city && destination===city ? "第 "+(cityLessons(city).indexOf(next)+1)+" 幕" :
    destination && city ? "下一城 · "+destination.name : "下一課";
  if(saved)recordStop(item.id);
  const card=saved?postcard(item.id,true):"";
  const reflection=card?rating(observe(item.id,"talk")):"";
  const onward=card?"":next ? lessonLink(next,prefix+" · "+next.title) : '<a class="primary" href="./">回首頁</a>';
  const preview=!card && city && saved && destination===city && !collected;
  const controls=`<div class="actions"><button data-do="again">重練本課</button>${onward}</div>`;
  root.innerHTML=`${cityBack(city)}<section class="celebrate">${card}
    ${collected ? `<div class="stamp-award">${stamp(city)}${guideButton("passport",city.name+"已集章 · 看護照")}</div>` : preview || card ? "" : city ? `<div class="town-keepsake">${illustration(item,city)}</div>` : `<span class="scene scene-${chapters.indexOf(chapterOf(item))}"></span>`}
    <b ${card&&!city?"hidden":""}>${!saved?"這次的進度無法儲存":city?city.name+" · 已完成 "+record.count+" / "+record.total+" 幕":"已完成 "+state.done.length+" / "+lessons.length+" 課"}</b>
    ${awards.length?`<a class="j-earned" href="./#me">新徽章　·　${awards.map(a=>a.title).join("、")}　看手帳 →</a>`:""}
    <h1>${next||card?"今天帶走這一句":"四個主題都練過了"}</h1>
    ${card?"":`<p class="take-home-line" lang="en">${item.example}</p>`}<p class="note">先跟著說一次，再把這句換成自己的說法。</p>${voiceTools()}${listen("example","再聽一次")}<div id="voice-status" role="status"></div>
    ${reflection}
    ${preview?`<section class="next-print" aria-label="下一站預告">
      <a class="next-art" href="#${next.id}" aria-label="前往${next.title}" tabindex="-1">${illustration(next,city)}</a>
      <div><small>UP NEXT　·　${city.name} 第 ${cityLessons(city).indexOf(next)+1} 幕</small>
        <h2>${next.title}</h2>
        <p>${stories[city.lesson]?.scenes[cityLessons(city).indexOf(next)] || next.setting}</p>
        <div class="actions"><a href="./#explore" aria-label="留到下次，回探索頁">留到下次</a>${lessonLink(next,"繼續練習")}</div>
      </div></section>
      ${photoClue(stories[city.lesson],cityLessons(city).indexOf(next))}
      <button data-do="again">重練本課</button>`:city && !collected?controls:""}
    ${new URLSearchParams(location.search).get("via")==="paths"?'<p><a class="directory" href="./#paths">回我的學習路線，看看下一堂 →</a></p>':""}
    <div><button data-do="mark" aria-pressed="${state.revisit.includes(item.id)}">${state.revisit.includes(item.id)?"已加入再練 · 移除":"＋ 加入再練"}</button></div>
    ${saved?weekStripHtml():""}
    ${saved?'<p class="note">這一句會排進「今日複習」，到期時在首頁提醒你。</p>':""}
    ${depthFor(item.id)?nextStepHtml(depthFor(item.id),depthSay,dueTomorrow(item.id)):""}
    ${city && saved && !preview?storyNote(city,next,collected):""}
    ${!city || collected?controls:""}
    </section>`;
  focusTitle();
}
function focusTitle(){
  enableArtwork();
  setupLetter(root);
  document.title=root.querySelector("h1").textContent+" · Well Said";
  root.querySelector("h1").tabIndex=-1;
  root.querySelector("h1").focus({preventScroll:true});
  window.scrollTo(0,0);
}
function route(){
  pauseLetter(true);
  releaseClock();
  stop();
  dropTake();
  let id=location.hash.slice(1);
  if(id==="continue"){
    id=nextLesson(progress())?.id || "all";
    history.replaceState(null,"","#"+id);
  }
  item=lessons.find(l=>l.id===id);
  active=0;
  started=null;
  if(id==="recall")return startRecall();
  if(!item){
    const city=cities.find(c=>cityHash(c)==="#"+id);
    if(city)return cityPage(city);
    index(chapters.find(c=>c.id===id),id==="review");
    focusTitle();
    return;
  }
  const state=progress();
  step=state.current===item.id?state.step:0;
  started=document.hidden?null:Date.now();
  showStep();
}
window.addEventListener("hashchange",route);
window.addEventListener("pagehide",()=>{ pauseLetter(true); rehearsal?.pause(); stop(); dropTake(); });
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){
    pauseLetter();
    rehearsal?.pause();
    stop();
    dropTake();
    if(started){ active+=Date.now()-started;started=null; }
  } else if(item && root.querySelector(".steps,.recall"))started=Date.now();
});
root.addEventListener("input",e=>{
  const el=e.target;
  if(el.matches(".andes-view input"))return liftMist(el);
  if(!el.matches(".pr-slide input"))return;
  el.parentElement.style.setProperty("--split",el.value+"%");
  el.setAttribute("aria-valuetext","1998 年佔 "+el.value+"%");
});
root.addEventListener("play",e=>{
  if(e.target.matches(".pr-review audio"))stop();
},true);
root.addEventListener("change",e=>{
  if(e.target.id!=="slow")return;
  slower=e.target.checked;
  if(playing)audio.setRecordingRate(lessonRate());
});
root.addEventListener("click",e=>{
  const button=e.target.closest("button");
  if(!button)return;
  if(button.matches(".journey-art")){
    const img=button.querySelector("img:not([hidden])");
    if(img)return viewArt(img,button.getAttribute("aria-label"));
    return;
  }
  if(button.hasAttribute("data-step"))return jumpToStep(Number(button.dataset.step));
  if(button.dataset.line!==undefined||button.dataset.rose)stop();
  if(button.dataset.plate!==undefined){stop();return plate(button)}
  if(button.matches("[data-mist],.andes-frame"))return liftMist(button);
  if(button.hasAttribute("data-radio")){stop();return openRadio()}
  if(button.hasAttribute("data-rio-again")){
    if(location.hash==="#sugarloaf")route();else location.hash="sugarloaf";
    return;
  }
  if(button.hasAttribute("data-rio-voice")){stop();return speakEnding({heading:"重新找回自己",city:"RIO",title:"里約 · 找回自己的時刻",prompt:reflection,slot:"rio:myself",art:"life-rio-480",label:"我的回答"})}
  if(button.hasAttribute("data-kyoto-voice")){stop();return speakEnding({heading:"我捨不得換掉的東西",city:"KYOTO",title:"京都 · 值得修好的東西",prompt:kyotoPrompt,slot:"kyoto:repair",art:"life-kyoto-480",label:"我的一件舊物"})}
  if(button.hasAttribute("data-bali-voice")){stop();return speakEnding({heading:"把夕陽拍進去",city:"BALI",title:"峇里島 · 夕陽下的合照",prompt:request,slot:"bali:sunset",art:"life-bali-480",label:"請人幫忙拍照"})}
  if(button.hasAttribute("data-future")){stop();return speakEnding({heading:"錄給未來的自己",city:"CUSCO",title:"庫斯科 · 給未來的自己",prompt:question,slot:"cusco:future",art:"life-cusco-480",label:"給未來的回答"})}
  if(button.dataset.rose==="voice"){stop();return speakEnding()}
  if(button.hasAttribute("data-table-again")||button.hasAttribute("data-kamo-again")){
    const destination=button.hasAttribute("data-kamo-again")?"kamoreturn":"poblacion";
    if(location.hash==="#"+destination)route();else location.hash=destination;
    return;
  }
  if(button.dataset.mkNote!==undefined||button.dataset.mkCheck!==undefined){stop();noteAction(button);enableArtwork();return}
  if(button.dataset.nt)return playField(button);
  if(button.hasAttribute("data-enlarge")||button.dataset.night)return nightView(button);
  if(button.dataset.island)return islandAudio(button);
  if(button.dataset.glaze!==undefined){
    stop();
    const area=button.closest(".naha-note");
    for(const b of area.querySelectorAll("[data-glaze]"))b.setAttribute("aria-pressed",String(b===button));
    area.querySelector("[data-bowl]").innerHTML=whichBowl(+button.dataset.glaze);
    return;
  }
  if(button.hasAttribute("data-wall"))return openWall();
  if(button.hasAttribute("data-phone"))return phone(button);
  if(button.dataset.letter){
    stop();
    return letterAction(button.dataset.letter);
  }
  if(button.dataset.ending){
    pauseLetter();
    stop();
    rememberBranch(lessons.find(l=>l.id==="lastframe"),"lastframe-"+button.dataset.ending);
    const host=button.closest(".pr-end");
    host.innerHTML=ending();
    host.querySelector("[data-dawn]").focus({preventScroll:true});
    host.scrollIntoView({block:"start"});
    return;
  }
  if(button.dataset.film || button.hasAttribute("data-play"))pauseLetter();
  if(button.hasAttribute("data-light")){stop();switchLight(button);return}
  if(button.hasAttribute("data-dawn"))return playDawn(button);
  if(button.hasAttribute("data-card")){
    const card=button.closest(".venice-end");
    button.disabled=true;
    return downloadPostcard(card).catch(()=>{card.querySelector(".reel-status").textContent="無法製作明信片，請確認圖片已載入後再試。"}).finally(()=>{button.disabled=false});
  }
  if(button.matches("[data-city-tape],[data-city-pair]")){
    stop();
    rehearsal?.pause();
    const branch=root.querySelector("[data-script]")?.dataset.script ?? (step===0?chosen(item)?.id:undefined);
    const selected=root.querySelector("[data-encore]")?.dataset.encore;
    return openCityTape(item, {branch, selected, slow:slower, onComplete:enrolTalk,storyNote:(town,next,earned,path)=>{if(path)rememberBranch(item,path);return storyNote(town,next,earned,true);},
      artwork:illustration(item,cityOf(item.id))});
  }
  if(button.dataset.guide){
    const city=cityOf(item?.id) ?? cities.find(c=>cityHash(c)===location.hash);
    return openGuide(button.dataset.guide, progress(), city);
  }
  if(button.dataset.path!==undefined){
    const section=button.closest(".encore");
    const panel=section.querySelector("[data-encore]");
    const id=section.closest("[data-script]")?.dataset.script ?? item.id;
    if(playing)stop();
    const open=panel.dataset.encore!==button.dataset.path;
    section.querySelectorAll("[data-path]").forEach(b=>b.setAttribute("aria-expanded",String(open && b===button)));
    panel.dataset.encore=open ? button.dataset.path : "";
    panel.innerHTML=open ? exchangePair(encores[id][button.dataset.path]) : "";
    return;
  }
  if(button.dataset.frame!==undefined){
    const study=button.closest(".room-study");
    study.querySelectorAll("[data-frame]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    study.querySelectorAll(".room-frame").forEach((frame,i)=>frame.hidden=i!==Number(button.dataset.frame));
    return;
  }
  if(button.dataset.reply!==undefined)return chooseReply(button.dataset.reply);
  if(button.dataset.say!==undefined)return sayLine(button);
  if(button.dataset.play==="opening")return playOpening(button);
  if(button.dataset.play!==undefined)return play(button);
  if(button.dataset.take){
    if(playing)stop();
    // Hearing the model answers the exercise, so show the example too.
    const inTurn=Boolean(button.closest("#turn-take-slot"));
    const branchId=button.closest("[data-script]")?.dataset.script;
    const script=branchId ? item.branches.find(b=>b.id===branchId) : item;
    const key=inTurn ? String(turn) : "example";
    const check=inTurn ? document.getElementById("talk")?.children[turn]?.querySelector("details") : button.closest(".challenge")?.querySelector("details") ?? document.getElementById("check");
    if(button.dataset.take==="compare"&&check)check.open=true;
    return onTakeClick(button,()=>({url:conversationRecording(script,key),rate:lessonRate()}));
  }
  switch(button.dataset.do){
    case "dialogue": {
      const section=document.getElementById("city-dialogue");
      section.focus({preventScroll:true});
      section.scrollIntoView({block:"start"});
      break;
    }
    case "next":step++;showStep();break;
    case "back":step--;showStep();break;
    case "mark": {
      const state=progress();
      const marked=state.revisit.includes(item.id);
      state.revisit=marked?state.revisit.filter(id=>id!==item.id):[...state.revisit,item.id];
      if(!remember(state)){document.getElementById("voice-status").textContent="無法儲存再練清單。";break;}
      button.setAttribute("aria-pressed",String(!marked));
      button.textContent=marked?"＋ 加入再練":"已加入再練 · 移除";
      break;
    }
    case "turn":takeTurn(button);break;
    case "again":route();break;
    case "good":rate(true);break;
    case "again-tomorrow":rate(false);break;
    case "more":active=0;startRecall();break;
    case "finish":finish();break;
  }
});
route();
