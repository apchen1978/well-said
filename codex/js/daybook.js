import {momentDoor,momentLetters,mountMoment} from "./moment.js";
import {mountPathways,routeLink,myStrengths} from "./pathways.js";
import {goalHtml} from "./course-goal.js";
import {library} from "./diary-store.js";
import {shelfDoor,shelfLabel} from "./english-voice.js";
import {travelMonths} from "./journey-months.js";
import {reunionPlan,monthOf} from "./reunion.js";
import {mountPostcards} from "./journey-postcards.js";
// Home keeps its long-form browse path. Other tabs reuse its live course and
// practice controls, so there is only one recorder, progress state and settings UI.
import { cities, cityHash, cityOf, cityLessons } from "./conversations.js";
import { progress, nextLesson, recentCityVoice, dueVoiceLines } from "./conversation-progress.js";
import { journeyModel, journeyHtml, bindJourney } from "./journey.js";
import { cityName, cityRecord, openGuide } from "./city-guide.js";
import { loadDaily, minutesOn, shownMinutes, dayKey } from "./course-goal.js";
import { loadProgress } from "./course.js";
import { savedKeys, loadSrs } from "./course-srs.js";
import { todayText, voiceDay, lastRead } from "./voice-day.js";

const tabs = [
  ["today","今日","Today","M4 6h16v15H4zM4 10h16M8 3v5m8-5v5M8 15l3 3 5-5"],
  ["explore","探索","Explore","M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2 6-6 2 2-6z"],
  ["speak","開口","Speak","M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8"],
  ["work","職場","Work","M3 7h18v14H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3"],
  ["me","我的","My Well Said","M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0z"]
];
export function tabBar() {
  return '<nav class="home-nav day-tabs" aria-label="主要分頁">'+tabs.map(([id,zh,en,d])=>
    '<a href="#'+id+'" data-space="'+id+'" aria-label="'+zh+' '+en+'"><span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></span>'+zh+'</a>').join("")+'</nav>';
}
export function spaceId() {
  if(location.hash==="#collection")return "collection";
  if(location.hash==="#moment")return "moment";
  if(location.hash==="#paths")return "paths";
  if(location.hash==="#business-path")return "work";
  const hash=location.hash.split("/");
  const name=hash[0]==="#tool"?hash[1]:hash[0].slice(1);
  return tabs.find(([id])=>id===name)?.[0] || "today";
}
const offsets = new Map();
let expanded=false;
let installPrompt, installed=false;
const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone;
window.addEventListener("beforeinstallprompt", e=>{
  e.preventDefault();
  installPrompt=e;
  document.querySelectorAll("[data-install]").forEach(b=>b.hidden=false);
});
window.addEventListener("appinstalled",()=>{
  installed=true;
  installPrompt=null;
  document.querySelectorAll(".day-install").forEach(el=>el.remove());
});

function installInfo(){
  if(installed || standalone())return "";
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  return '<details class="day-install"><summary><img width="42" height="42" src="icons/icon-192.png" alt=""><span>把 Well Said 放到主畫面<small>下次輕點圖示，直接開始</small></span></summary>'+
    '<button class="btn primary" data-install '+(installPrompt?"":"hidden")+'>安裝 Well Said</button>'+
    '<p>'+(apple?'在 Safari 打開這一頁，點「分享」→「加入主畫面」→「加入」。':'在手機瀏覽器選單找「加到主畫面」或「安裝應用程式」。電腦可查看網址列的安裝圖示。')+'</p>'+
    '<small>選項依瀏覽器而異。不同瀏覽器或主畫面版本可能使用不同的本機紀錄。</small></details>';
}
function cover(kicker,title,sub,art,button=""){
  return '<section class="day-cover"><img src="images/'+art+'.webp" alt=""><div><small>'+kicker+'</small><h1>'+title+'</h1><p>'+sub+'</p>'+button+'</div></section>';
}
function passportButton(){
  return '<button data-passport>我的城市護照　→</button>';
}
function explore(state) {
  const today=voiceDay();
  const yesterday=new Date();
  yesterday.setDate(yesterday.getDate()-1);
  const readId=lastRead() || lastRead(yesterday);
  const readCity=cityOf(readId);
  const read=readCity && cityLessons(readCity).find(l=>l.id===readId);
  const recent=recentCityVoice(today.done) || read || recentCityVoice(voiceDay(yesterday).done);
  const resume=dueVoiceLines(today)[0] || (cityOf(state.current) && nextLesson(state)) ||
    (cityOf(state.last) && nextLesson(state)) || (recent && !state.done.includes(recent.id) && recent);
  const place=cityOf(resume?.id);
  const stop=place && cityLessons(place).indexOf(resume)+1;
  const resuming=state.current===resume?.id;
  const action=resuming?"繼續上次":resume===recent?"練完整會話":
    cityOf(state.last)===place?"接著練第 "+stop+" 站":"出發去"+place?.name;
  const city=cities.find(c=>c.lesson==="prague");
  const head=place ? cover(
    "CITY TOURS　 /　 "+cityName(place).toUpperCase()+"　·　"+cityRecord(place,state).count+" / 4 課",
    place.name+" · "+resume.title,
    resuming ? "第 "+stop+" 站　·　"+["聽對話","換你接話","換個情境"][state.step]+"，從上次的步驟繼續。" : resume.setting,
    resume.id===place.lesson?place.art:"city-"+resume.id,
    '<a href="conversation.html#'+resume.id+'">'+action+'　→</a>'
  ) : cover("CITY STORIES　 /　 27　·　PRAGUE","布拉格 · 那張沒有拍下的照片","二十八年後，兩個老同學在電車站重逢。最後一格底片，你想留給誰？","life-prague",
    '<a href="conversation.html'+cityHash(city)+'">走進布拉格　→</a>');
  return head+'<div class="day-heading"><h2>'+cities.length+' 座城市</h2>'+passportButton()+'</div><div class="day-atlas">'+cities.map(c=>{
    const r=cityRecord(c,state);
    return '<a href="conversation.html'+cityHash(c)+'"><img src="images/'+c.art+'-480.webp" loading="lazy" width="480" height="320" alt=""><div><strong>'+c.name+'</strong><i lang="en">'+cityName(c)+'</i><small>'+(r.earned?"已集章":r.count+" / 4 課")+'</small></div></a>';
  }).join("")+'</div>';
}
function me(model) {
  return journeyHtml(model)+
    '<div class="day-goals"></div><div class="day-heading"><h2>備份與安裝</h2></div>'+
    '<p class="day-note">進度與收藏保存在這個瀏覽器。未收藏的錄音離開練習頁就會清除。收藏只存在這個瀏覽器，請另存備份。</p>'+installInfo();
}
// Everything a learner keeps, in three groups. Each door keeps its old class: other code updates it in place.
function myShelf(settings) {
  const saved=(id,label)=>{
    const n=savedKeys(id).length;
    return '<a href="#learn/'+id+(n?'/saved':'')+'"><strong>'+label+'</strong><span>'+(n?n+" 項":"去選課")+'　→</span></a>';
  };
  const shelf=document.createElement("section");
  shelf.className="me-shelf";
  shelf.setAttribute("aria-label","我的學習收藏");
  shelf.innerHTML='<h2>我的錄音</h2><div>'+
    '<a class="vd-door" href="voice-diary.html"><strong>聲音日記</strong><span>回聽與比較　→</span></a>'+
    '<a class="folio-door" href="#collection"><strong>英文作品集</strong><span>前後對照聽　→</span></a></div>'+
    '<h2>我的句子</h2><div data-lines>'+saved("vocab","單字本")+saved("phrase","片語本")+
    '<button type="button" data-action="mk-saved"><strong>會議常用句</strong><span>翻開句庫　→</span></button></div>'+
    '<h2>我的進度</h2><div>'+settings+
    '<button type="button" data-to-strengths><strong>能力手帳</strong><span>看練習分布　↓</span></button>'+
    '<a href="conversation.html#review"><strong>再練會話</strong><span>複習學過的　→</span></a></div>';
  shelf.querySelector("[data-lines]").prepend(shelfDoor());
  return shelf;
}

const included = {
  collection:".no-collection-content",
  moment:".no-moment-content",
  paths:".no-path-content",
  explore:".life-shelf,#nav-course,#daily-path,.practice-pair,#toolkit-fold",
  speak:".home-speaking,.buyer-call-link",
  work:"#business-path,.work-lessons,.buyer-call-link",
  me:"#offline-card,#voicecard,.home-collab,.home-collab-note,#toeic"
};
export function mountDaybook(app, badge) {
  const nav=app.querySelector(".day-tabs");
  if(!nav)return;
  let active="today", doors;
  const routeEntry=document.createElement("div");
  routeEntry.className="pw-entry";
  const practice=document.createElement("div");
  practice.className="ev-practice";
  practice.innerHTML=`<div class="ev-paths"><a href="#work"><small>WORK</small>工作上怎麼說<span> →</span></a><a href="negotiation.html"><small>NEGOTIATION</small>挑戰海外買家<span> →</span></a></div>`;
  practice.querySelector('a').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    nav.querySelector('[data-space="work"]').click();
  };
  practice.append(shelfDoor());
  function updateShelf(){
    for(const el of app.querySelectorAll(".ev-door span"))el.textContent=shelfLabel()+"　→";
  }
  const mantra=document.createElement("p");
  mantra.className="ev-mantra";
  mantra.innerHTML="<span lang='en'>Start with one sentence. Find your voice. Speak with confidence.</span>從一句話開始，找到自己的表達方式，慢慢說出自信。";
  practice.append(mantra);
  app.querySelector("#cover-lesson").after(practice);
  app.querySelector('.cover-page').addEventListener("practice-changed",updateShelf);
  function syncRoute(){
    routeEntry.innerHTML=routeLink()+momentDoor();
    const picked=!!routeEntry.querySelector(".pw-shortcut");
    const copy=app.querySelector(".cover-copy");
    copy.classList.toggle("wk-active",picked);
    // A chosen route leads the day. The invitation to choose one waits with the other doors.
    if(picked || !doors)copy.querySelector(picked?".opening-line":".voice-journal").before(routeEntry);
    else doors.prepend(routeEntry);
  }
  const settings='<a class="pw-settings-link" href="#paths">學習路線與偏好　→</a>';
  const routeTile='<a class="pw-settings-link" href="#paths"><strong>學習路線</strong><span>目標與偏好　→</span></a>';
  function leavePaths(dest){
    const target=dest==="exam"?"today":dest||history.state?.pathFrom||"today";
    history.replaceState(null,"","#"+target);
    select(target,!dest);
    if(dest==="exam")app.querySelector('.day-rail [data-target="toeic"]').click();
    else {
      if(target==="today" && doors.contains(routeEntry))setExpanded(true);
      if(dest)routeEntry.scrollIntoView({block:"center",behavior:"instant"});
      const el=app.querySelector(target==="today"?".pw-entry a":".pw-settings-link");
      el?.focus({preventScroll:true});
    }
  }
  const page=document.createElement("div");
  page.className="day-page";
  app.prepend(page);
  const calls=app.querySelector("#home-speaking");
  const journal=app.querySelector(".voice-journal");
  const copy=app.querySelector(".cover-copy");
  const timeMenu=app.querySelector(".study-time");
  const strip=document.createElement("div");
  strip.className="day-today";
  app.querySelector(".learning-paths").before(strip);
  let callsOpen=false, journalOpen=false, releaseJourney;
  // Keep the original nodes and handlers. Only Today has a compact view.
  const more=document.createElement("button");
  more.type="button";
  more.className="today-more";
  // Calls, work and personal plans also live in the tabs below, so Today keeps them one tap away.
  doors=document.createElement("section");
  doors.className="today-doors today-extra";
  doors.id="today-doors";
  doors.setAttribute("aria-label","其他練習入口");
  app.querySelector(".home-header").after(doors);
  doors.append(practice,app.querySelector(".learning-paths"));
  syncRoute();
  const extras=".life-shelf,.negotiation-feature,.buyer-call-link,#daily-path,.practice-pair,#business-path,.work-lessons,#offline-card,#voicecard";
  const panels=[doors,...[...app.children].filter(el=>el.matches(extras))];
  panels.forEach((el,i)=>{
    el.classList.add("today-extra");
    if(!el.id)el.id="day-extra-"+i;
  });
  more.setAttribute("aria-controls",panels.map(el=>el.id).join(" "));
  app.querySelector(".home-header").after(more);
  if(location.hash==="#business")expanded=true;
  function setExpanded(value){
    expanded=value;
    more.setAttribute("aria-expanded",String(value));
    more.textContent=value?"收起更多練習　−":"更多練習　·　學習路線、職場、來電與聽讀　＋";
    panels.forEach(el=>el.classList.toggle("today-folded",active==="today"&&!value));
  }
  more.onclick=()=>setExpanded(!expanded);
  nav.expandToday=()=>setExpanded(true);
  for(const a of app.querySelectorAll('a[href="#business"]'))a.addEventListener("click",nav.expandToday);
  strip.innerHTML='<div class="day-summary"><strong></strong><small></small></div><div class="day-rail"><a href="#learn" data-action="course-hub">分級課程</a><button class="home-extra" data-action="lessons">聽力小課</button><button data-action="home-jump" data-target="toeic">TOEIC'+badge+'</button></div>';
  strip.querySelector(".day-summary").after(timeMenu);
  function refreshSummary(){
    const daily=loadDaily(), minutes=minutesOn(daily,Date.now());
    strip.querySelector("strong").textContent=new Date().toLocaleDateString("zh-TW",{month:"short",day:"numeric",weekday:"short"});
    strip.querySelector("small").textContent=minutes?"已學 "+shownMinutes(minutes)+" 分鐘":"今日目標 "+daily.goal+" 分鐘";
  }
  const letter=document.createElement("div");
  letter.className="return-letter";
  strip.prepend(letter);
  let lastDay="",ticket=0;
  async function refreshLetters(model){
    const run=++ticket;
    lastDay=dayKey();
    let cards=[];
    try{cards=await library(true)}catch{ /* The diary is optional, even in private browsing. */ }
    if(run!==ticket || !nav.isConnected)return;
    const {pick,next,quiet}=reunionPlan(cards);
    letter.innerHTML=pick?`<a href="voice-diary.html#revisit"><b>第 ${pick.days} 天　·　聲音來信</b><span>回聽自己的聲音　→</span></a>`:"";
    const now=new Date();
    if(!pick && !quiet && active==="today" && now.getDate()<=7){
      const prev=monthOf(new Date(now.getFullYear(),now.getMonth()-1,1));
      let opened;
      try{opened=localStorage.getItem("wellsaid.journey.opened-month.v1")}catch{}
      if(opened!==prev){
        const history=journeyModel(progress(),loadDaily(),voiceDay(),lastRead(),now,loadSrs());
        if(travelMonths(history,cards).some(p=>p.key===prev)){
          letter.innerHTML=`<a class="mail-arrived" href="./?postcard=${prev}#me"><b>${Number(prev.slice(5))} 月明信片到了</b><span>讀給自己的信　→</span></a>`;
        }
      }
    }
    if(active!=="me" || !model)return;
    const door=page.querySelector(".vd-door");
    if(pick){
      door.href="voice-diary.html#revisit";
      door.querySelector("span:last-child").textContent="第 "+pick.days+" 天 · 回顧 →";
    }else if(next && !quiet)door.querySelector("span:last-child").textContent=(next.remaining===1?"明天":next.remaining+" 天後")+" · 聲音回顧 →";
    const mail=page.querySelector(".mail");
    mountPostcards(mail,model,cards);
    const jump=page.querySelector("[data-to-mail]");
    jump.onclick=()=>{
      mail.querySelector("h2").focus({preventScroll:true});
      mail.scrollIntoView({block:"start"});
    };
  }
  nav.refreshSummary=()=>{
    refreshSummary();
    updateShelf();
    if(dayKey()!==lastDay && active==="me")select("me");
    else if(active==="today"){
      if(dayKey()!==lastDay)syncRoute();
      refreshLetters();
    }
  };

  function select(id,restore=false) {
    releaseJourney?.();
    releaseJourney=null;
    if(active==="today"){callsOpen=!calls.hidden;journalOpen=journal?.open}
    if(active==="me" && journal){copy.append(journal);journal.open=journalOpen}
    const state=progress();
    const done=state.done.length+Object.values(loadProgress()).filter(r=>r?.done).length;
    active=id;
    updateShelf();
    setExpanded(expanded || location.hash==="#business");
    for(const el of app.children){
      el.classList.toggle("day-off",id!=="today" && el!==nav && el!==page && !el.matches(included[id]));
    }
    calls.hidden=id!=="speak" && !callsOpen;
    nav.querySelectorAll("a").forEach(a=>{
      if(a.dataset.space===id)a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    page.hidden=id==="today";
    page.dataset.page=id;
    if(id==="collection"){
      let cancelled=false,dispose;
      releaseJourney=()=>{cancelled=true;dispose?.()};
      page.innerHTML='<p role="status">翻開作品集…</p>';
      import("./collection.js").then(({mount})=>{
        if(!cancelled&&page.isConnected)dispose=mount(page);
      }).catch(()=>{if(!cancelled)page.innerHTML='<p>作品集無法開啟。請重新整理，或先回到<a href="#me">我的</a>。</p>'});
    }else if(id==="moment"){
      releaseJourney=mountMoment(page);
    }else if(id==="paths"){
      releaseJourney=mountPathways(page,leavePaths);
      page.querySelector("h1").focus({preventScroll:true});
    }else if(id==="today"){
      page.replaceChildren();
      syncRoute();
      refreshSummary();
      refreshLetters();
      if(done>=3 && !strip.querySelector(".day-install"))strip.insertAdjacentHTML("beforeend",installInfo());
    } else if(id==="explore")page.innerHTML=momentDoor()+settings+explore(state);
    else if(id==="speak"){
      page.innerHTML=cover("VOICE STUDIO　 /　 MINI TAPE","先聽，再接一句","跟著今天的城市對話開口。錄音由你決定，回聽後可以再試一次。","home-studio",
        '<button data-say-today>聽今天這一句　▶</button>')+
        '<div class="day-heading"><h2>接一通電話</h2><small>'+todayText()+'</small></div>';
    } else if(id==="work")page.innerHTML=cover("BUSINESS STUDIO","今天，輪到你回覆","先聽買家怎麼問，練習釐清條件，再決定怎麼回。","home-negotiation",
      '<a href="negotiation.html">進入談判室　→</a>');
    else {
      const model=journeyModel(state,loadDaily(),voiceDay(),lastRead(),new Date(),loadSrs());
      page.innerHTML=me(model);
      page.querySelector(".j-mast").after(myShelf(routeTile));
      page.querySelector(".me-shelf").insertAdjacentHTML("afterend",momentLetters());
      page.querySelector(".j-ledger").insertAdjacentHTML("afterend",'<div class="me-strengths" tabindex="-1">'+myStrengths()+'</div>');
      page.querySelector("[data-to-strengths]").onclick=()=>{
        const el=page.querySelector(".me-strengths");
        el.focus({preventScroll:true});
        el.scrollIntoView({block:"start"});
      };
      releaseJourney=bindJourney(page,model);
      refreshLetters(model);
      if(journal){journal.open=false;page.querySelector(".day-goals").append(journal)}
    }
    if(restore)window.scrollTo({top:offsets.get(id)||0,behavior:"instant"});
  }
  page.addEventListener("pathways-changed",()=>{
    const old=journal?.querySelector("[data-goal]");
    if(old)old.outerHTML=goalHtml();
    app.querySelector(".cover-page")?.dispatchEvent(new Event("pw-refresh"));
  });
  function choosePaths(e){
    const a=e.target.closest('a[href="#paths"]');
    if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    offsets.set(active,window.scrollY);
    history.pushState({pathFrom:active},"","#paths");
    select("paths");
    window.scrollTo(0,0);
  }
  page.addEventListener("click",choosePaths);
  routeEntry.addEventListener("click",choosePaths);
  nav.onclick=e=>{
    const a=e.target.closest("[data-space]");
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(active===a.dataset.space){window.scrollTo(0,0);return}
    offsets.set(active,window.scrollY);
    history.pushState(null,"",a.hash);
    select(a.dataset.space,true);
    if(e.detail===0){const h=app.querySelector(active==="today"?".studio-brand h1":".day-page h1");h.tabIndex=-1;h.focus({preventScroll:true})}
  };
  page.onclick=e=>{
    if(e.target.closest("[data-passport]"))openGuide("passport",progress(),null,id=>{location.href="conversation.html#"+id});
    const speak=e.target.closest("[data-say-today]");
    if(speak){
      app.querySelector("#cover-lesson .quick-voice")?.click();
      document.querySelector("dialog.ct-quick")?.addEventListener("close",e=>{
        if(e.target.returnValue!=="finished")return speak.focus({preventScroll:true});
        nav.querySelector('[data-space="today"]').click();
        window.scrollTo(0,0);
        app.querySelector(".quick-voice")?.focus({preventScroll:true});
      },{once:true});
    }
  };
  function install(e){
    const b=e.target.closest("[data-install]");
    if(!b||!installPrompt)return;
    const event=installPrompt;
    installPrompt=null;
    document.querySelectorAll("[data-install]").forEach(btn=>btn.hidden=true);
    event.prompt().catch(()=>{});
  }
  page.addEventListener("click",install);
  strip.addEventListener("click",install);
  nav.selectSpace=select;
  nav.rememberSpace=()=>offsets.set(active,window.scrollY);
  select(spaceId(),spaceId()!=="today");
}
