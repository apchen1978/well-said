// Home keeps its long-form browse path. Other tabs reuse its live course and
// practice controls, so there is only one recorder, progress state and settings UI.
import { cities, cityHash, cityOf, cityLessons } from "./conversations.js";
import { progress, nextLesson, recentCityVoice, dueVoiceLines } from "./conversation-progress.js";
import { cityName, cityRecord, openGuide, stamp } from "./city-guide.js";
import { loadDaily, minutesOn, shownMinutes, weekDays } from "./course-goal.js";
import { loadProgress } from "./course.js";
import { savedKeys } from "./course-srs.js";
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
  return tabs.find(([id])=>location.hash==="#"+id)?.[0] || "today";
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
function me(state) {
  const days=weekDays(loadDaily()).filter(d=>d.minutes>0).length;
  const voice=voiceDay();
  const spoken=[voice.done.length?"錄了 "+voice.done.length+" 段":"",lastRead()?"完成跟讀":""].filter(Boolean).join("、");
  const earned=cities.filter(c=>cityRecord(c,state).earned);
  const saved=(id,label)=>{
    const n=savedKeys(id).length;
    return '<a href="#learn/'+id+(n?'/saved':'')+'">'+label+'<small>'+(n?n+" 項":"去選課")+' →</small></a>';
  };
  return cover("MY WELL SAID","我的學習手帳",spoken?"今天已開口 · "+spoken+"。完整課程另外累計。":days||earned.length?"近七天練了 "+days+" 天，已收集 "+earned.length+" 枚城市章。":"挑一座想去的城市。練完四段對話，收下第一枚城市章。","home-library",passportButton())+
    (earned.length?'<div class="day-stamps">'+earned.slice(-5).map(c=>'<a href="conversation.html'+cityHash(c)+'" aria-label="'+c.name+'">'+stamp(c)+'</a>').join("")+'</div>':"")+
    '<div class="day-goals"></div><div class="day-heading"><h2>我的收藏</h2></div><div class="day-links">'+
    saved("vocab","單字本")+saved("phrase","片語本")+
    '<button data-action="mk-saved">會議常用句庫　→</button><a href="conversation.html#review">再練會話　→</a></div>'+
    '<p class="day-note">進度與收藏保存在這個瀏覽器。錄音離開練習頁就會清除，想留存請先下載。</p>'+installInfo();
}

const included = {
  explore:".life-shelf,#nav-course,#daily-path,.practice-pair,#toolkit-fold",
  speak:".home-speaking,.buyer-call-link",
  work:"#business-path,.work-lessons,.buyer-call-link",
  me:"#offline-card,#voicecard,.home-collab,.home-collab-note,#toeic"
};
export function mountDaybook(app, badge) {
  const nav=app.querySelector(".day-tabs");
  if(!nav)return;
  let active="today";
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
  let callsOpen=false, journalOpen=false;
  // Keep the original nodes and handlers. Only Today has a compact view.
  const more=document.createElement("button");
  more.type="button";
  more.className="today-more";
  const extras=".life-shelf,.negotiation-feature,.buyer-call-link,#daily-path,.practice-pair,#business-path,.work-lessons,#offline-card,#voicecard";
  const panels=[...app.children].filter(el=>el.matches(extras));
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
    more.textContent=value?"收起更多練習　−":"更多練習　·　城市、商務與聽讀　＋";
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
  nav.refreshSummary=refreshSummary;

  function select(id,restore=false) {
    if(active==="today"){callsOpen=!calls.hidden;journalOpen=journal?.open}
    if(active==="me" && journal){copy.append(journal);journal.open=journalOpen}
    const state=progress();
    const done=state.done.length+Object.values(loadProgress()).filter(r=>r?.done).length;
    active=id;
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
    if(id==="today"){
      page.replaceChildren();
      refreshSummary();
      if(done>=3 && !strip.querySelector(".day-install"))strip.insertAdjacentHTML("beforeend",installInfo());
    } else if(id==="explore")page.innerHTML=explore(state);
    else if(id==="speak"){
      page.innerHTML=cover("VOICE STUDIO　 /　 MINI TAPE","先聽，再接一句","跟著今天的城市對話開口。錄音由你決定，回聽後可以再試一次。","home-studio",
        '<button data-say-today>聽今天這一句　▶</button>')+
        '<div class="day-heading"><h2>接一通電話</h2><small>'+todayText()+'</small></div>';
    } else if(id==="work")page.innerHTML=cover("BUSINESS STUDIO","今天，輪到你回覆","先聽買家怎麼問，練習釐清條件，再決定怎麼回。","home-negotiation",
      '<a href="negotiation.html">進入談判室　→</a>');
    else {
      page.innerHTML=me(state);
      if(journal){journal.open=true;page.querySelector(".day-goals").append(journal)}
    }
    if(restore)window.scrollTo({top:offsets.get(id)||0,behavior:"instant"});
  }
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
