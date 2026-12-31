import {capture} from "./adaptive.js";
import {coach,daily,options,rating,strengths} from "./adaptive-ui.js";
import {lessons,cityOf} from "./conversations.js";
import {progress} from "./conversation-progress.js";
import {loadProgress} from "./course-progress.js";
import {dayKey,GOAL_CHOICES,DEFAULT_GOAL,DAILY_KEY,loadDaily} from "./course-goal.js";
import {PREFS_KEY,preferences,dailyGoal,cleanPrefs,applySize,defaults,speeds} from "./learning-prefs.js";

const titles={
  "vocab.beginner.1.1":"家人 · 第 1 課","vocab.beginner.5.1":"購物 · 第 1 課",
  "phrase.beginner.1.1":"問候與禮貌","phrase.beginner.2.1":"日常應對","phrase.beginner.3.1":"購物與問路",
  "grammar.beginner.1.1":"Be 動詞","grammar.beginner.2.3":"用 Can 提出請求",
  "vocab.intermediate.3.2":"溝通 · approve／confirm／accept",
  "biz.beginner.greeting":"客戶寒暄","biz.beginner.phone":"接聽工作電話","biz.beginner.meeting":"開會",
  "biz.beginner.quote":"報價與議價 · 入門","biz.intermediate.quote":"報價與議價 · 情境進階",
  "biz.intermediate.order":"訂單與交期跟進","biz.intermediate.complaint":"客訴與異常處理",
  "biz.tone.tc-disagree":"在會議中禮貌反對","biz.meeting.clarify":"聽不清楚時請對方確認",
  "reading.g-not-p7-12":"課前通知 · Training materials","reading.g-not-p7-22":"場地預訂 · Venue booking",
  "reading.g-not-p7-16":"咖啡館營業時間","reading.g-not-p7-02":"會議報名","reading.g-not-p7-13":"渡輪公告",
  "reading.g-not-p7-21":"費用報銷通知","reading.g-not-p7-15":"樣品出貨信",
  "reading.g-form-p7-05":"外拍工作日程","reading.p7f-triple-tickets":"團體出遊與賽程"
};

// Each row is a small sequence of real lessons, not an assessment or a new syllabus.
export const pathways=[
  {id:"basics",name:"打好基礎",en:"The basics",art:"home-library-480",rows:[
    ["用熟悉的家人練第一句介紹。","vocab.beginner.1.1","grammar.beginner.1.1","phrase.beginner.1.1"],
    ["先聽懂一句請求，再練習怎麼接。","phrase.beginner.2.1","grammar.beginner.2.3","repeat"],
    ["分清確認、接受和核准，再問清期限。","vocab.intermediate.3.2","clarify","priority"]
  ]},
  {id:"travel",name:"旅行與生活",en:"On the road",art:"life-prague-480",rows:[
    ["練問路、找月台和寄放行李。","directions","train","luggage"],
    ["約好接機地點、問路去台北 101，再到餐廳問有沒有位子。","ride","taipei101","table"],
    ["碰上轉機延誤或走散，練習說明情況、找替代方案。","connection","tokyo","return"]
  ]},
  {id:"culture",name:"聊天與文化",en:"Conversation",art:"life-taipei-480",rows:[
    ["從介紹家鄉小吃開始，試著接一句。","taipei","coffee","raohe"],
    ["從週末聊到展覽，練習把話題接下去。","weekend","paris","seoul"],
    ["在布拉格和老朋友重逢，從回憶聊到最後一張照片。","prague","twocoffees","stonebird","lastframe"]
  ]},
  {id:"work",name:"求學與職場",en:"Study & work",art:"life-shanghai-bund-480",rows:[
    ["認識新同事、禮貌請人重說，再讀一封課前通知。","introduce","repeat","reading.g-not-p7-12"],
    ["約會議、確認時限，再練習釐清細節。","meeting","clarify","biz.meeting.clarify"],
    ["面對不同意見，說出顧慮並協調先後順序。","biz.tone.tc-disagree","pushback","priority"]
  ]},
  {id:"trade",name:"商務談判",en:"Negotiation",art:"home-negotiation-480",rows:[
    ["從和客戶打招呼，到第一次開口報價。","biz.beginner.greeting","biz.beginner.phone","biz.beginner.quote"],
    ["先問清 90 天付款起算日，再練習回應顧慮與跟進交期。","biz.intermediate.quote","ginza","biz.intermediate.order"],
    ["先談清楚承諾的界線，再練交期和驗收條件。","rugorder","kowloon","pilotorder"]
  ]},
  {id:"exam",name:"考試與閱讀",en:"Reading & TOEIC",art:"home-studio-480",rows:[
    ["從短通知裡找出時間、地點和要做的事。","reading.g-not-p7-12","reading.g-not-p7-16","reading.g-not-p7-02"],
    ["從預訂信和公告找出關鍵條件。","reading.g-not-p7-22","reading.g-not-p7-13","reading.g-not-p7-21"],
    ["交叉比對日期、表格和多份文件，再決定要不要計時。","reading.g-form-p7-05","reading.p7f-triple-tickets","reading.g-not-p7-15"]
  ]}
];
// Seven stops per goal. Extra interests remain separate so a week never changes length.
const extensions={
  basics:["introduce repeat coffee thanks","coffee table train directions","meeting pushback biz.tone.tc-disagree biz.intermediate.order"],
  travel:["ride table order return","order return train connection","late luggage directions ride"],
  culture:["kopi shengjian manggis nata","gwangjang seongsu hangang invite","venice cicchetti squero"],
  work:["invite meeting clarify reading.g-not-p7-02","priority pushback biz.beginner.phone biz.beginner.meeting","reading.g-not-p7-21 meeting biz.meeting.clarify biz.intermediate.complaint"],
  trade:["clarify ginza biz.intermediate.order pilotorder","clarify kowloon pilotorder rugorder","smartsuite mockroom biz.intermediate.complaint biz.intermediate.quote"],
  exam:["reading.g-not-p7-14 reading.g-not-p7-09 reading.g-not-p7-01 reading.g-not-p7-13","reading.g-not-p7-06 reading.g-not-p7-17 reading.g-not-p7-07 reading.g-not-p7-15","reading.g-x7s-03 reading.g-cov-p7-ins-03 reading.g-r07 reading.p7f-s04-05"]
};
for(const p of pathways)p.rows.forEach((row,i)=>row.push(...extensions[p.id][i].split(" ")));

const mini={
  "vocab.beginner.1.1":["介紹自己的姊姊。","I have an older sister."],
  "grammar.beginner.1.1":["用 be 動詞介紹一位朋友。","This is my friend."],
  "phrase.beginner.1.1":["見到新朋友，打聲招呼。","It’s nice to meet you."],
  "phrase.beginner.2.1":["對方跟你道謝，怎麼回應？","You’re welcome."],
  "grammar.beginner.2.3":["請對方幫個忙。","Can you help me?"],
  "vocab.intermediate.3.2":["確認收到文件，但還沒核准。","I can confirm receipt, but approval is still pending."],
  "biz.beginner.greeting":["和第一次見面的客戶打招呼。","It’s a pleasure to meet you."],
  "biz.beginner.phone":["請來電者告訴你姓名。","May I ask who’s calling?"],
  "biz.beginner.meeting":["確認會議時間。","What time does the meeting start?"],
  "biz.beginner.quote":["報價前，先問數量。","How many units do you need?"],
  "biz.intermediate.quote":["買方要求 90 天付款，先釐清起算日，別先答應。","When would the 90 days start? I’ll need to check internally."],
  "biz.intermediate.order":["確認需要的日期，先不保證交期。","When do you need the goods to arrive?"],
  "biz.intermediate.complaint":["向客戶索取照片，先了解問題。","Could you send photos of the affected items?"],
  "biz.tone.tc-disagree":["禮貌指出你對時程的顧慮。","I see your point, but I’m concerned about the timeline."],
  "biz.meeting.clarify":["沒聽清楚，請對方再說一次。","Could you repeat that last point?"]
};
const brief={
 "g-not-p7-14":"社區講座 · Community lecture","g-not-p7-09":"領取設備 · Equipment pickup","g-not-p7-01":"圖書館整修 · Library renovation",
 "g-not-p7-06":"密碼規範 · Password policy","g-not-p7-17":"遠端設備 · Remote equipment","g-not-p7-07":"出貨通知 · Shipping notice",
 "g-x7s-03":"樣品時程調整 · Revised sample schedule","g-cov-p7-ins-03":"工作坊改期 · Workshop date change",
 "g-r07":"採購核准額度 · Approval limits","p7f-s04-05":"供應商試用 · Supplier trial"
};
for(const [id,name] of Object.entries(brief))titles["reading."+id]=name;
const readingWords={
 "g-not-p7-12":"training materials","g-not-p7-22":"venue booking","g-not-p7-16":"opening hours","g-not-p7-02":"conference registration","g-not-p7-13":"ferry services","g-not-p7-21":"expense claims","g-not-p7-15":"sample shipment","g-form-p7-05":"shoot schedule","p7f-triple-tickets":"group tickets"
};
function promptFor(id){
  const lesson=talk(id);
  if(lesson)return [lesson.cue,lesson.example];
  if(mini[id])return mini[id];
  const key=id.slice(8),term=readingWords[key]||brief[key].split(" · ")[1];
  return ["讀標題關鍵詞「"+term+"」，用中文說說這份文件的主題。",title(id).split(" · ")[0]];
}
const levels=["想先跟著學","能自己接話","想處理變化"];
const route=id=>pathways.find(p=>p.id===id);
const talk=id=>lessons.find(l=>l.id===id);
const title=id=>titles[id]||talk(id)?.title;
const href=id=>titles[id]?"#learn/"+id.split(".")[0]+"/"+id:"conversation.html?via=paths#"+id;
const a=(id,label,cls="")=>`<a class="${cls}" href="${href(id)}"${titles[id]?' data-action="course-go" data-hash="'+href(id)+'"':""}>${label}</a>`;

export function suggest(pref,state=progress(),course=loadProgress()){
  const paths=pref.routes.map(route).filter(Boolean);
  if(!paths.length)return null;
  const rows=paths.map(p=>p.rows[pref.level]);
  const list=rows[0].slice(1);
  const extras=[...new Set(rows.slice(1).flatMap(row=>row.slice(1)))].filter(id=>!list.includes(id));
  const finished=id=>Boolean(course[id]?.done||state.done.includes(id));
  const current=list.every(finished)?null:[state.current,course.last?.lesson].find(id=>list.includes(id)&&(!finished(id)||state.current===id));
  const id=current || list.find(i=>!finished(i)) || list[0];
  const chosen=paths.find(p=>p.rows[pref.level].includes(id));
  return {list,extras,id,chosen,goal:chosen.rows[pref.level][0],title:title(id),href:href(id),
    count:list.filter(finished).length,resume:Boolean(current),finished};
}

const memoryKey="wellsaid.dailyPractice.v1";
function memory(){
  try{return JSON.parse(localStorage.getItem(memoryKey))||{}}catch{return {}}
}
function ribbon(s){
  return '<div class="wk-track" aria-label="完成 '+s.count+' 堂，共七堂">'+s.list.map(id=>'<i class="'+(s.finished(id)?"ink":id===s.id?"now":"")+'"></i>').join("")+'</div>';
}
export function myStrengths(){return strengths(pathways,preferences(),title)}
export function observe(id,kind,details){
  const s=suggest(preferences());
  return s?.list.includes(id)?capture(s.chosen.id,id,kind,details):null;
}
function practice(id,showTask=true,review=false){
  const route=preferences().routes[0];
  const advice=coach(route);
  const guided=advice?.needs;
  const start=guided?0:1;
  const [task,line]=promptFor(id), isRead=id.startsWith("reading."), mins=dailyGoal();
  const support=advice?.tip||(isRead?"先找出認識的單字，再猜整句。":"先看示範，分成兩小段，跟著說一次。");
  const core=isRead?"先自己猜主題，再對照提示。":"先試著說一次，再打開示範。";
  const extra=advice?.extra||(isRead?"用英文說明收件人下一步要查什麼。":"把人物、時間或地點換成自己的，再說一次。");
  const plan=mins===3?"先做下面的小任務，整堂課可留到下次。":mins===5?"先回想，再進課堂練一段。":mins===10?"先回想、進課堂，再用自己的話說一次。":mins===15?"練完課文後，換一個條件再練一次。":"練完課文，再複習上一堂。比較兩次說法。";
  const done=memory()[id]===dayKey();
  return `<div class="wk-mini" data-lesson="${id}" data-shown="${guided?"yes":"no"}">
    <small>${review?"先回想這一句，想繼續再進課堂。":plan}</small>
    ${showTask?`<p>${task}</p>`:""}
    <div class="wk-steps">${["簡單一點","剛剛好","挑戰一下"].map((x,i)=>`<button type="button" aria-pressed="${i===start}" data-scaffold="${i}">${x}</button>`).join("")}</div>
    <div class="wk-help" aria-live="polite"><span ${guided?"":"hidden"}>${support}</span><span ${guided?"hidden":""}>${core}</span><span hidden>${extra}</span></div>
    <details ${guided?"open":""}><summary>${isRead?"看中文主題":"看一句示範"}</summary><p>${line}</p></details>
    <button type="button" data-small-done ${done?"disabled":""}>${done?"今天已練過這一句 ✓":"我練過了"}</button>
    <small role="status">短練不計整堂進度或分數。</small></div>`;
}
if(typeof document!=="undefined")document.addEventListener("toggle",event=>{
  if(event.target.open&&event.target.parentElement?.matches(".wk-mini"))event.target.parentElement.dataset.shown="yes";
},true);
if(typeof document!=="undefined")document.addEventListener("click",event=>{
  const challenge=event.target.closest?.(".ae-challenge");
  if(challenge){
    const panel=challenge.closest(".pw-shortcut").querySelector(":scope>details:not(.ae-return)");
    panel.open=true;
    const tab=panel.querySelector('[data-scaffold="2"]');
    tab.click();
    tab.focus();
    return;
  }
  const button=event.target.closest?.(".wk-mini button");
  if(!button||button.hasAttribute("data-judge"))return;
  const box=button.closest(".wk-mini");
  if(button.hasAttribute("data-small-done")){
    try{
      const id=box.dataset.lesson;
      localStorage.setItem(memoryKey,JSON.stringify({...memory(),[id]:dayKey()}));
      button.disabled=true;
      button.textContent="今天已練過這一句 ✓";
      const row=observe(id,"short",{help:box.dataset.shown==="yes"||box.querySelector("details").open});
      if(row)button.insertAdjacentHTML("afterend",rating(row));
      const summary=box.closest(".pw-shortcut>details")?.querySelector("summary");
      if(summary)summary.textContent=summary.textContent.replace("先練一句","短練已完成 ✓");
    }catch{box.querySelector("[role=status]").textContent="已練習，這台裝置無法儲存。"}
    return;
  }
  const n=Number(button.dataset.scaffold);
  box.querySelectorAll("[data-scaffold]").forEach((el,i)=>el.setAttribute("aria-pressed",String(i===n)));
  box.querySelectorAll(".wk-help span").forEach((el,i)=>el.hidden=i!==n);
  if(n===0)box.dataset.shown="yes";
  box.querySelector("details").open=n===0;
});
const intro={
  prague:"你在布拉格搭錯了電車。車門一開，竟然有人喊出你的名字。",
  twocoffees:"你與 Elena 睽違二十八年再見，當年的街景照又回到了桌上。",
  stonebird:"重逢後，你們帶著舊照片，一起找回記憶裡的街角。",
  lastframe:"相機只剩最後一格。這一次，你想留下誰的身影？",
  venice:"這一幕來到威尼斯，展開另一段故事。"
};
export function warmup(id){
  const s=suggest(preferences());
  if(!s?.list.includes(id))return "";
  return `<div class="wk-pre" data-path="${s.chosen.id}">${intro[id]?`<p>故事手記　·　${intro[id]}</p>`:""}<details><summary>第 ${s.list.indexOf(id)+1} 天　·　調整練法</summary>${practice(id)}</details></div>`;
}
export function recordStop(id){
  if(!suggest(preferences())?.list.includes(id))return;
  try{localStorage.setItem(memoryKey,JSON.stringify({...memory(),["at:"+id]:Date.now()}))}catch{}
}
export function postcard(id,standalone=false){
  const s=suggest(preferences());
  if(!s?.list.includes(id)||!s.finished(id))return "";
  const complete=s.count===7;
  const city=cityOf(id);
  const art=city?(city.lesson===id?city.art+"-480":"city-"+id):s.chosen.art;
  const to=complete?"#paths":href(s.id);
  const link=standalone&&to.startsWith("#")?"./"+to:to;
  return `<section class="wk-card" data-path="${s.chosen.id}">
    <div class="wk-art"><img src="images/${art}.webp" alt=""><b>${s.count} / 7</b></div>
    <div class="wk-body"><small>WELL SAID　/　${s.chosen.name}</small>
    <h2>${complete?"七站都走過了":title(id)}</h2>
    <p>練習情境　·　${promptFor(id)[0]}</p><blockquote>${promptFor(id)[1]}</blockquote>${ribbon(s)}
    <a class="wk-go" href="${link}" ${!standalone&&!complete&&to.startsWith("#")?'data-action="course-go" data-hash="'+to+'"':""}><span>${complete?"選下一段旅程":(s.resume?"接續":"下一課")+" · "+s.title}</span><span aria-hidden="true">→</span></a>
    <a href="${standalone?"./":"#today"}">今天到這裡，回首頁</a></div></section>`;
}
export function routeLink(){
  const s=suggest(preferences());
  if(!s)return '<a class="pw-invite" href="#paths"><span>選我的學習路線</span><small>6 種目標 · 字級與語速　→</small></a>';
  const complete=s.count===7;
  const advice=daily(s,dailyGoal(),title);
  const dates=memory();
  const last=s.list.filter(s.finished).sort((a,b)=>(dates["at:"+a]||0)-(dates["at:"+b]||0)).at(-1);
  const at=dates["at:"+last],yesterday=new Date();
  yesterday.setDate(yesterday.getDate()-1);
  const label=!at?"回想":dayKey(at)===dayKey()?"今天練過":dayKey(at)===dayKey(yesterday)?"昨天練過":"歡迎回來，接著上次";
  return `<section class="pw-shortcut" data-path="${s.chosen.id}">
    <a href="#paths" class="pw-edit">${s.chosen.name}　·　${s.count} / 7　<span>七日計畫與偏好 →</span></a>
    ${ribbon(s)}
    ${advice.html}
    ${advice.challenge&&!complete?'<button type="button" class="ae-challenge">試試看 · 換個條件 →</button>':""}
    ${advice.pick&&advice.pick.id!==s.id?`<details class="ae-return"><summary>${advice.pick.id===last?label:"先暖身"} · ${title(advice.pick.id)}</summary>${practice(advice.pick.id,true,true)}${a(advice.pick.id,"回課文核對 →")}</details>`:""}
    ${complete?'<h2>這條路線，七堂都練過了。</h2><a class="pw-next" href="#paths">換個起點或選新路線 →</a>':
      `<h2>${s.title}</h2><p>${intro[s.id]||promptFor(s.id)[0]}</p>
      ${a(s.id,(s.resume?"繼續上次":"第 "+(s.list.indexOf(s.id)+1)+" 天　開始這堂課")+" →","pw-next")}
      <details><summary>${advice.back?"3 分鐘暖身":dailyGoal()+" 分鐘怎麼練"}　·　${memory()[s.id]===dayKey()?"短練已完成 ✓":"先練一句"}</summary>${practice(s.id,Boolean(intro[s.id]),advice.back)}</details>`}
    ${last&&!advice.pick?'<details><summary>'+label+' · '+title(last)+'</summary>'+practice(last)+a(last,"回到課文 →")+'</details>':""}
    </section>`;
}
function persist(draft,goal){
  // Preserve other settings and read the latest minutes at the instant of saving.
  let old;
  try{
    old=localStorage.getItem(PREFS_KEY);
    const daily=loadDaily();
    localStorage.setItem(PREFS_KEY,JSON.stringify(cleanPrefs(draft)));
    if(goal!==daily.goal){
      try{localStorage.setItem(DAILY_KEY,JSON.stringify({...daily,goal}))}
      catch(err){if(old===null)localStorage.removeItem(PREFS_KEY);else localStorage.setItem(PREFS_KEY,old);throw err}
    }
    applySize(draft.size);
    return true;
  }catch{return false}
}

const choices={
  size:["字體大小",["normal","標準"],["large","大字"],["xl","特大"]],
  speed:["示範語速",["slow","慢速"],["easy","舒適"],["natural","自然"]],
  translation:["會話中文提示",["both","中英對照"],["tap","點開查看"],["english","英文優先"]],
  mode:["今天怎麼開口",["listen","先聽"],["repeat","跟讀"],["record","錄音"]],
  goal:["每日課程目標",...GOAL_CHOICES.map(n=>[n,n+" 分"])]
};
const presets=[
  ["大字慢聽","large","slow","both","listen"],
  ["一起跟讀","large","easy","both","repeat"],
  ["開口挑戰","normal","natural","english","record"]
];

export function mountPathways(host,leave){
  let draft=preferences(),goal=dailyGoal();
  if(!draft.routes.length)draft.routes=["basics"];
  const q=s=>host.querySelector(s);
  const done=progress(),course=loadProgress();
  const option=(key,v,t)=>`<button type="button" data-pref="${key}" data-value="${v}">${t}</button>`;
  const fields=Object.entries(choices).map(([key,[label,...opts]])=>`<fieldset><legend>${label}</legend><div class="pw-opts">${opts.map(([value,t])=>option(key,value,t)).join("")}</div></fieldset>`).join("");
  host.innerHTML=`<div class="pw">
    <div class="pw-top"><button type="button" data-leave>← 返回</button><button type="button" data-to-settings>字級與語速 ↓</button></div>
    <h1 tabindex="-1">今天，你想把英文用在哪裡？</h1>
    <p class="pw-lead">每天一堂，忙了就接著上次。不用填年齡。</p>
    <div class="pw-layout"><div>
      <fieldset><legend>01　選一個主要目標</legend>
      <div class="pw-grid">${pathways.map(p=>option("main",p.id,`<img src="images/${p.art}.webp" alt=""><span><b>${p.name}</b><i lang="en">${p.en}</i></span>`)).join("")}</div></fieldset>
      <details class="pw-more"><summary>我還想練其他主題 <span></span></summary><p>也可多選。主線七天，其他主題放在加選練習，重複的課只列一次。</p>
        <div class="pw-opts">${pathways.map(p=>option("extra",p.id,p.name)).join("")}</div></details>
      <fieldset><legend>02　選一個起點</legend>
        <div class="pw-opts">${levels.map((l,i)=>option("level",i,l)).join("")}</div></fieldset>
      <p class="pw-foot">只調整推薦順序，保留原本的程度與進度。</p><button type="button" class="pw-jump" data-pick></button>
    </div>
    <div class="pw-picks"><div class="pw-ticket" aria-live="polite"></div>
      <div class="pw-list"></div><div class="wk-extra"></div><div class="pw-side"></div>
    </div></div>
    <section class="pw-settings">
      <small>MAKE IT YOURS</small><h2 tabindex="-1">調成舒服的練習方式</h2>
      <p>通勤時先聽，和家人一起跟讀，或挑戰自己說。以下選項都能再調整。</p>
      ${options()}<div class="pw-presets">${presets.map(([label],i)=>option("preset",i,label)).join("")}</div>
      <div class="pw-settings-grid"><div>${fields}</div>
      <div><div class="pw-sample"><small>即時試聽　/　TAIPEI</small><p lang="en">That looks good. What’s it called?</p><div class="pw-zh"></div>
        <button type="button" data-preview>▶　聽聽語速</button><span role="status"></span></div>
        <p class="pw-foot">示範語速用於生活會話、城市短練及分級課程的例句。模考、個人錄音和其他獨立練習保留原設定。</p>
        <p class="pw-foot">中文提示調整會話對白，保留作答需要的中文線索。「開口」偏好套用於今日短練，只有主動按錄音才會開啟麥克風。</p>
        <p class="pw-foot">課程分鐘沿用原本計算方式。所有偏好只留在這個瀏覽器。</p>
      </div></div>
    </section>
    <div class="pw-save"><button type="button" data-reset>還原預設</button><button type="button" data-save>儲存偏好</button></div>
    <p class="pw-message" role="status"></p>
  </div>`;
  const audio=new Audio();
  audio.preload="none";
  audio.src="audio/conversations-v1/taipei-0.mp3";
  let previewId=0;
  function stop(){previewId++;audio.pause();q("[data-preview]").textContent="▶　聽聽語速"}
  audio.onended=stop;
  function draw(){
    const s=suggest(draft,done,course);
    const names=draft.routes[0]==="exam"?["先讀短文","能讀信件","挑戰多篇"]:levels;
    host.querySelectorAll('[data-pref="level"]').forEach((el,i)=>{el.textContent=names[i]});
    for(const button of host.querySelectorAll("[data-pref]")){
      const {pref:key,value}=button.dataset;
      const picked=key==="main"?draft.routes[0]===value:key==="extra"?draft.routes.includes(value):
        key==="preset"?presets[value].slice(1).every((v,i)=>draft[["size","speed","translation","mode"][i]]===v):
        String(key==="goal"?goal:draft[key])===value;
      button.setAttribute("aria-pressed",String(picked));
      if(key==="extra")button.hidden=draft.routes[0]===value;
    }
    q(".pw-more summary span").textContent=draft.routes.length>1?"＋"+(draft.routes.length-1):"";
    q(".pw").dataset.size=draft.size;
    q("[data-pick]").textContent="看推薦 · "+s.title+" ↓";
    q(".pw-ticket").innerHTML=`<div class="pw-illustration"><img alt="" src="images/${s.chosen.art}.webp"><span>${s.chosen.en}</span></div>
      <div class="pw-intent"><small>${s.resume?"上次練到":s.count===s.list.length?"七堂完成，換個起點或重溫":s.count?"接著練":"推薦起點"}　／　${s.chosen.name}</small>
        <h2>${s.title}</h2><p>${s.count||s.resume?promptFor(s.id)[0]:s.goal}</p>
        ${s.count===7?`<button type="button" data-next-week>試看另一週 · ${draft.level===2?"換路線":names[draft.level+1]} →</button>`:""}
        <button type="button" data-begin>儲存並${s.resume?"繼續":s.count===s.list.length?"重溫":"開始"}　→</button>
        ${a(s.id,"先試這堂，不儲存偏好","pw-try")}
      </div>`;
    q(".pw-list").innerHTML='<div><b>七日計畫 · 隨時接續</b><small>'+s.count+' / '+s.list.length+' 堂</small></div>'+
      s.list.map((id,i)=>a(id,`<span>${s.finished(id)?"✓":String(i+1).padStart(2,"0")}</span><span>${title(id)}<small>${cityOf(id)?.name|| (titles[id]?"分級課程":"生活會話")}</small></span><i>→</i>`,id===s.id?"pw-current":"")).join("");
    q(".pw").dataset.path=s.chosen.id;
    q(".wk-extra").innerHTML=s.extras.length?'<details><summary>加選練習 · 不計入七堂</summary>'+s.extras.map(id=>a(id,title(id)+" →")).join("")+"</details>":"";
    q(".pw-side").innerHTML=draft.routes.includes("exam")?'<button data-exam>前往 TOEIC 練習區 →</button>':draft.routes.includes("trade")?'<a href="negotiation.html?ep=4">換一筆交易，試談付款條件 →</a>':"";
    q(".pw-zh").innerHTML=draft.translation==="both"?"那個看起來很好吃。它叫什麼？":'<details><summary>'+(draft.translation==="tap"?"看中文提示":"中文")+'</summary>那個看起來很好吃。它叫什麼？</details>';
    q(".pw-message").textContent="";
  }
  function save(){
    const ok=persist(draft,goal);
    q(".pw-message").textContent=ok?"已儲存。回到「今日」就能找到你的路線。":"目前無法儲存。仍可選「先試這堂」進入課程。";
    if(ok)host.dispatchEvent(new Event("pathways-changed",{bubbles:true}));
    return ok;
  }
  q(".pw").onclick=async e=>{
    const b=e.target.closest("button");
    if(!b){if(e.target.closest("a"))stop();return}
    const {pref:key,value}=b.dataset;
    if(b.hasAttribute("data-preview")){
      if(!audio.paused){stop();return}
      audio.playbackRate=speeds[draft.speed];
      audio.currentTime=0;
      // Playback may settle after saving, leaving, or starting a new preview.
      const id=++previewId, status=q(".pw-sample [role=status]");
      status.textContent="";
      try{await audio.play();if(id===previewId)b.textContent="■　停止試聽"}
      catch{if(id===previewId)status.textContent="暫時無法播放，連網後再試。"}
      return;
    }
    stop();
    if(b.hasAttribute("data-next-week")){
      if(draft.level<2)draft.level++;
      else {
        const next=pathways[(pathways.indexOf(route(draft.routes[0]))+1)%pathways.length];
        draft.routes=[next.id,...draft.routes.slice(1).filter(id=>id!==next.id)];
      }
      draw();
      q("[data-begin]").focus();
      return;
    }
    if(b.hasAttribute("data-pick")){
      q(".pw-ticket").scrollIntoView({block:"start"});
      q("[data-begin]").focus({preventScroll:true});
      return;
    }
    if(b.hasAttribute("data-to-settings")){
      q(".pw-settings h2").focus({preventScroll:true});
      q(".pw-settings").scrollIntoView({block:"start"});
      return;
    }
    if(key){
      if(key==="main"){
        draft.routes=[value,...draft.routes.slice(1).filter(id=>id!==value)];
      }else if(key==="extra"){
        if(value===draft.routes[0])return;
        draft.routes=draft.routes.includes(value)?draft.routes.filter(id=>id!==value):[...draft.routes,value];
      }else if(key==="goal")goal=Number(value);
      else if(key==="preset"){
        const [,size,speed,translation,mode]=presets[value];
        Object.assign(draft,{size,speed,translation,mode});
      }else draft[key]=key==="level"?Number(value):value;
      draw();
      if(key==="level" && e.detail && matchMedia("(max-width:760px)").matches)q(".pw-ticket").scrollIntoView({block:"nearest"});
    }else if(b.hasAttribute("data-reset")){
      if(!confirm("還原學習偏好，並把每日課程目標設回 10 分鐘？已完成課程、收藏和成績不變。"))return;
      draft=cleanPrefs(defaults);goal=DEFAULT_GOAL;
      if(save())leave("today");
      else {draft.routes=["basics"];draw();q(".pw-message").textContent="設定尚未還原，請檢查儲存權限。"}
    }else if(b.hasAttribute("data-save")){
      if(save())leave("today");
    }else if(b.hasAttribute("data-begin")){
      if(save())q(".pw-try").click();else q(".pw-message").scrollIntoView({block:"center"});
    }else if(b.hasAttribute("data-exam"))leave("exam");
    else if(b.hasAttribute("data-leave"))leave();
  };
  const onHide=()=>{if(document.hidden && host.isConnected && q("[data-preview]"))stop()};
  document.addEventListener("visibilitychange",onHide);
  const removed=new MutationObserver(()=>{if(!host.isConnected)cleanup()});
  removed.observe(host.parentElement,{childList:true});
  draw();
  function cleanup(){removed.disconnect();previewId++;audio.onended=null;audio.pause();document.removeEventListener("visibilitychange",onHide)}
  return cleanup;
}
