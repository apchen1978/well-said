import {lessons,cityOf} from "./conversations.js";
import {progress} from "./conversation-progress.js";
import {loadProgress} from "./course.js";
import {GOAL_CHOICES,DEFAULT_GOAL,DAILY_KEY,loadDaily} from "./course-goal.js";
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
    ["在布拉格和老朋友重逢，從回憶聊到最後一張照片。","twocoffees","stonebird","lastframe"]
  ]},
  {id:"work",name:"求學與職場",en:"Study & work",art:"life-shanghai-bund-480",rows:[
    ["認識新同事、禮貌請人重說，再讀一封課前通知。","introduce","repeat","reading.g-not-p7-12"],
    ["約會議、確認時限，再練習釐清細節。","meeting","clarify","biz.meeting.clarify"],
    ["面對不同意見，說出顧慮並協調先後順序。","biz.tone.tc-disagree","pushback","priority"]
  ]},
  {id:"trade",name:"商務談判",en:"Negotiation",art:"home-negotiation-480",rows:[
    ["從和客戶打招呼，到第一次開口報價。","biz.beginner.greeting","biz.beginner.phone","biz.beginner.quote"],
    ["練習回應降價要求、詢問客戶的顧慮，再確認交期。","biz.intermediate.quote","ginza","biz.intermediate.order"],
    ["先談清楚承諾的界線，再練交期和驗收條件。","rugorder","kowloon","pilotorder"]
  ]},
  {id:"exam",name:"考試與閱讀",en:"Reading & TOEIC",art:"home-studio-480",rows:[
    ["從短通知裡找出時間、地點和要做的事。","reading.g-not-p7-12","reading.g-not-p7-16","reading.g-not-p7-02"],
    ["從預訂信和公告找出關鍵條件。","reading.g-not-p7-22","reading.g-not-p7-13","reading.g-not-p7-21"],
    ["交叉比對日期、表格和多份文件，再決定要不要計時。","reading.g-form-p7-05","reading.p7f-triple-tickets","reading.g-not-p7-15"]
  ]}
];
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
  const list=[...new Set([1,2,3].flatMap(i=>rows.map(row=>row[i])))];
  const finished=id=>Boolean(course[id]?.done||state.done.includes(id));
  const current=[state.current,course.last?.lesson].find(id=>list.includes(id)&&(!finished(id)||state.current===id));
  const id=current || list.find(i=>!finished(i)) || list[0];
  const chosen=paths.find(p=>p.rows[pref.level].includes(id));
  return {list,id,chosen,goal:chosen.rows[pref.level][0],title:title(id),href:href(id),
    count:list.filter(finished).length,resume:Boolean(current),finished};
}

export function routeLink(){
  const pref=preferences(),s=suggest(pref);
  return s?`<section class="pw-shortcut">
    <a href="#paths" class="pw-edit">我的路線 · ${s.chosen.name}　／　${s.count}／${s.list.length}　 <span>調整 →</span></a>
    ${a(s.id,(s.resume?"接續":s.count===s.list.length?"重溫":"推薦")+" · "+s.title+"　→","pw-next")}</section>`:
    '<a class="pw-invite" href="#paths"><span>選我的學習路線</span><small>6 種目標 · 字級與語速　→</small></a>';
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
    <p class="pw-lead">挑一條路，先試一堂。不用填年齡，隨時可以換。</p>
    <div class="pw-layout"><div>
      <fieldset><legend>01　選一個主要目標</legend>
      <div class="pw-grid">${pathways.map(p=>option("main",p.id,`<img src="images/${p.art}.webp" alt=""><span><b>${p.name}</b><i lang="en">${p.en}</i></span>`)).join("")}</div></fieldset>
      <details class="pw-more"><summary>我還想練其他主題 <span></span></summary><p>也可多選。主線先開始，再穿插其他主題，重複的課只列一次。</p>
        <div class="pw-opts">${pathways.map(p=>option("extra",p.id,p.name)).join("")}</div></details>
      <fieldset><legend>02　選一個起點</legend>
        <div class="pw-opts">${levels.map((l,i)=>option("level",i,l)).join("")}</div></fieldset>
      <p class="pw-foot">只調整推薦順序，保留原本的程度與進度。</p><button type="button" class="pw-jump" data-pick></button>
    </div>
    <div class="pw-picks"><div class="pw-ticket" aria-live="polite"></div>
      <div class="pw-list"></div><div class="pw-side"></div>
    </div></div>
    <section class="pw-settings">
      <small>MAKE IT YOURS</small><h2 tabindex="-1">調成舒服的練習方式</h2>
      <p>通勤時先聽，和家人一起跟讀，或挑戰自己說。以下選項都能再調整。</p>
      <div class="pw-presets">${presets.map(([label],i)=>option("preset",i,label)).join("")}</div>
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
      <div class="pw-intent"><small>${s.resume?"上次練到":s.count===s.list.length?"全部練過了，再選一堂重溫":s.count?"接著練":"推薦起點"}　／　${s.chosen.name}</small>
        <h2>${s.title}</h2><p>${s.goal}</p>
        <button type="button" data-begin>儲存並${s.resume?"繼續":s.count===s.list.length?"重溫":"開始"}　→</button>
        ${a(s.id,"先試這堂，不儲存偏好","pw-try")}
      </div>`;
    q(".pw-list").innerHTML='<div><b>這條路怎麼走</b><small>'+s.count+' / '+s.list.length+' 堂</small></div>'+
      s.list.map((id,i)=>a(id,`<span>${s.finished(id)?"✓":String(i+1).padStart(2,"0")}</span><span>${title(id)}<small>${cityOf(id)?.name|| (titles[id]?"分級課程":"生活會話")}</small></span><i>→</i>`,id===s.id?"pw-current":"")).join("");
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
