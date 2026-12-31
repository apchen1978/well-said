import {listenLabel,translation,preferences} from "./learning-prefs.js";
import {primeRecording} from "./audio.js";
import {openCityTape,shortExchange} from "./city-tape.js";
import {shortTasks,speakingSkills} from "./short-tasks.js";
import {voiceDay,todayText,clearReminder,lastRead} from "./voice-day.js";
import {dayKey, loadDaily, minutesOn, shownMinutes} from "./course-goal.js";
import {lessons, cities, cityLessons, cityOf, cityImage, cityHash} from "./conversations.js";
import {homeConversation, progress, dueVoiceLines, nextLesson} from "./conversation-progress.js";
import {cityName, guideButton, openGuide, stamp} from "./city-guide.js";

// Mount as soon as the speaking modules arrive. The main app adopts this node.
let firstCover;
export function startCover(){
  const node=document.querySelector("#app .cover-page");
  if(!node || location.hash)return;
  firstCover={node,markup:node.outerHTML};
  mountCover(node);
}
export function takeFirstCover(){
  const pending=firstCover;
  firstCover=null;
  return pending;
}

const dailyKey="wellsaid.daily-line.v1";
const cityLessonsOnly=cities.flatMap(cityLessons);
export function dailyLine(state,voice,now=new Date()){
  const day=dayKey(now);
  const due=dueVoiceLines(voice);
  let saved;
  try {saved=JSON.parse(localStorage.getItem(dailyKey));}catch{}
  let lesson=saved?.day===day && cityLessonsOnly.find(l=>l.id===saved.id);
  if(due.length && !due.includes(lesson))lesson=null;
  if(!lesson){
    const last=cityLessonsOnly.findIndex(l=>l.id===saved?.id);
    const resume=cityOf(state.current) && cityLessonsOnly.find(l=>l.id===state.current);
    const onward=cityOf(state.last) && state.done && nextLesson(state);
    lesson=due[0] || resume || (cityOf(onward?.id) && onward) ||
      (last<0 ? cityLessonsOnly.find(l=>l.id==="taipei")
        : cityLessonsOnly[(last+1)%cityLessonsOnly.length]);
    try {localStorage.setItem(dailyKey,JSON.stringify({day,id:lesson.id}));}catch{}
  }
  return {lesson,due};
}
const DELAY=8000;
const two=n=>String(n).padStart(2,"0");
const chevron='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg>';
let paused=false; // Respect manual pauses across home redraws, without writing learner preferences.

export function mountCover(cover) {
  if(!cover)return;
  let state=progress();
  const deck=cover.querySelector(".city-postcard");
  const art=deck.querySelector(".postcard-art");
  const caption=deck.querySelector(".postcard-caption");
  const link=deck.querySelector(".postcard-link");
  const slot=cover.querySelector("#cover-lesson");
  const guide=document.getElementById("start-guide");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const connection=navigator.connection;
  let running=!paused && !reduced.matches && !connection?.saveData;
  // Automatic slides change the postcard only. Manual selection also previews a lesson.
  let current=cities.find(city=>cityHash(city)===link.hash) ?? cities[0];
  let wanted=current, visible=true, hovering=false, choosing=false, timer, pending=0;
  const events=new AbortController();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});

  deck.querySelector(".postcard-menu").innerHTML=guideButton("cities");
  const controls=deck.querySelector(".postcard-controls");
  controls.innerHTML=`
    <button type="button" data-slide="prev" aria-label="上一座城市">${chevron}</button>
    <button type="button" data-slide="play"></button>
    <button type="button" data-slide="next" aria-label="下一座城市">${chevron}</button>`;
  const toggle=controls.querySelector('[data-slide="play"]');

  function canCycle(){
    return running && visible && !document.hidden && !hovering && !choosing && !guide.open && cover.isConnected;
  }
  function schedule(){
    clearTimeout(timer);
    if(canCycle())timer=setTimeout(()=>move(1,true),DELAY);
  }
  function playback(on){
    running=on;
    const label=running?"暫停城市輪播":"播放城市輪播";
    toggle.setAttribute("aria-label",label);
    toggle.title=label;
    toggle.innerHTML=`<svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="${on?"M4 3h4v14H4zM12 3h4v14h-4z":"M5 2l13 8-13 8z"}"/></svg>`;
    schedule();
  }

  let activeDay=dayKey(),preview=null,dailyCity;
  const journal=document.createElement("details");
  journal.className="voice-journal";
  journal.innerHTML='<summary></summary><p>口說按不同句子計算，重錄不重複。課程分鐘在完成一課後累計。</p>';
  const updates=document.createElement("div");
  updates.className="voice-updates";
  slot.after(updates,journal);
  const readNote=document.createElement("p");
  readNote.className="read-note";
  journal.append(readNote);
  function refresh(){
    const voice=voiceDay();
    state=progress();
    const {lesson,due}=dailyLine(state,voice);
    if(activeDay!==voice.day){activeDay=voice.day;preview=null;}
    const destination=cityOf(lesson.id);
    if(dailyCity!==destination){
      dailyCity=destination;
      if(!preview && current!==dailyCity)change(dailyCity,false,false);
    }
    const readId=lastRead();
    const selected=preview || lesson;
    const recorded=voice.done.includes("city:"+(selected.branches?.[0].id ?? selected.id)+":"+shortExchange(selected).index);
    const reviewing=due.includes(selected);
    const done=recorded || readId===selected.id;
    const phase=reviewing?"今日複習":recorded?"已錄音 ✓":done?"已跟讀 ✓":selected===lesson?"今日口說":"自由練習";
    showLine(selected,phase,reviewing?"複習上次那句":done?"再練一次":listenLabel());
    cover.dataset.practice=reviewing?"due":done?"done":"ready";
    const readLesson=cityLessonsOnly.find(l=>l.id===readId);
    readNote.hidden=!readLesson;
    if(readLesson)readNote.textContent="最近跟讀 · "+readLesson.title+"（自己確認）";
    const minutes=minutesOn(loadDaily(),Date.now());
    const summary=[todayText(voice),readLesson?"已跟讀"+cityOf(readId).name:"",minutes?"課程 "+shownMinutes(minutes)+" 分鐘":""].filter(Boolean).join(" · ");
    journal.querySelector("summary").innerHTML=`<span>${summary || "我的學習紀錄"}</span><small>${summary?"看紀錄":"目標與進度"}</small>`;
    const others=due.filter(l=>l!==selected);
    const back=selected!==lesson?`<div><button data-today>← 回到今日口說 · ${cityOf(lesson.id).name}</button></div>`:"";
    const gain=done && !reviewing ? speakingResult(selected,recorded) : "";
    if(gain)slot.querySelector(".cover-start").insertAdjacentHTML("beforebegin",gain);
    updates.innerHTML=back+others.map(l=>`<div><button data-quick="${l.id}">↻ 複習 · ${l.title}</button>
      <button data-dismiss="${l.id}" aria-label="移除${l.title}提醒">移除</button></div>`).join("");
  }
  listen(cover,"pw-refresh",refresh);
  listen(cover,"practice-refresh",()=>{if(dayKey()!==activeDay)refresh();});
  listen(window,"storage",e=>{if(!e.key||e.key.startsWith("wellsaid."))refresh();});
  listen(document,"visibilitychange",()=>{if(!document.hidden)refresh();});
  listen(window,"focus",()=>{if(dayKey()!==activeDay)refresh();});
  function show(city,manual=false){
    current=wanted=city;
    link.href="conversation.html"+cityHash(city);
    link.setAttribute("aria-label","探索"+city.name+" "+cityName(city)+"，看 4 個會話話題");
    caption.innerHTML=`${stamp(city)}
      <span class="destination"><b><small>探索</small>${city.name}</b><i lang="en">${cityName(city)}</i></span>
      <span class="destination-go">看話題 <span aria-hidden="true">↗</span></span>`;
    deck.querySelector(".postcard-count").textContent=two(cities.indexOf(city)+1)+" / "+two(cities.length);
    if(manual){
      preview=cityLessons(city).find(l=>l.id===state.current) || cityLessons(city).find(l=>!state.done.includes(l.id)) || cityLessons(city)[0];
      refresh();
    }
  }

  function speakingResult(l,recorded){
    const city=cityOf(l.id);
    const pattern=l.id==="taipei"?"It’s called _____.":shortExchange(l).lines[1].en;
    const skill=speakingSkills[l.id];
    const next=cityLessons(city).find(other=>other!==l && !state.done.includes(other.id));
    const tomorrow=voiceDay().again[l.id]>dayKey();
    const preview=next && !state.current && !state.last && cityLessons(city).indexOf(next)>cityLessons(city).indexOf(l);
    return `<section class="daily-gain" role="status">
      <small>今日收穫　·　${recorded?"已錄下回答":"已跟讀"}　·　${city.name}</small>
      <strong>${skill}</strong><p lang="en">${pattern}</p>
      <span>${tomorrow?"已排進明天的複習。":l.id==="taipei"?"換一道你喜歡的小吃，再說一次。":"參考說法 · 試著不看提示再回一次。"}</span>
      ${preview?`<a href="conversation.html#${next.id}">接著試試　${next.title} →</a>`:""}
    </section>`;
  }
  function showLine(lesson,phase,practiceLabel){
    const city=cityOf(lesson.id);
    const hadFocus=slot.contains(document.activeElement);
    slot.innerHTML=homeConversation(city.lesson,state,{directLesson:true,chosen:lesson,phase,task:shortTasks[lesson.id],practiceLabel,preview:lesson=>{
      const {en,zh}=shortExchange(lesson).lines[0];
      return [en,zh];
    }});
    const zh=slot.querySelector(".cover-quote p:last-child");
    if(zh){
      const task=slot.querySelector(".daily-task");
      const english=preferences().translation==="english";
      zh.outerHTML=translation((english?task.innerHTML+"<br>":"")+zh.innerHTML);
      if(english)task.hidden=true;
    }
    if(phase==="今日複習")slot.querySelector(".lesson-label small").textContent="先回想，再開口";
    if(!navigator.connection?.saveData && !cover.dataset.firstCue){
      cover.dataset.firstCue="1";
      primeRecording(shortExchange(lesson).lines[0].url);
    }
    if(hadFocus)slot.querySelector(".quick-voice").focus({preventScroll:true});
  }

  // Decode the new artwork before changing its link, caption or stamp.
  async function change(city, automatic=false, selectLesson=!automatic){
    const request=++pending;
    clearTimeout(timer);
    wanted=city;
    const image=new Image();
    image.alt=city.alt;
    image.className="cover-watercolor";
    image.sizes=art.querySelector("img").sizes;
    image.srcset=cityImage(city);
    image.src="images/"+city.art+"-480.webp";
    try {
      await image.decode();
    } catch {
      if(request!==pending)return;
      if(automatic){ wanted=current; playback(false); return; }
      // Previously unseen cities can still be opened offline from their text links.
      image.removeAttribute("srcset");
      image.removeAttribute("src");
      image.hidden=true;
    }
    if(request!==pending || !cover.isConnected)return;
    if(automatic && !canCycle()){ wanted=current; return; }
    const previous=art.querySelector("img");
    if(previous)previous.onerror=null;
    art.replaceChildren(image);
    if(image.hidden){
      art.insertAdjacentHTML("beforeend",stamp(city));
    } else if(previous && !previous.hidden && !reduced.matches && previous.animate){
      art.append(previous);
      previous.alt="";
      previous.animate([{opacity:1},{opacity:0}],{duration:650,easing:"ease-out"}).onfinish=()=>previous.remove();
    }
    show(city,selectLesson);
    schedule();
  }
  function move(amount,auto=false){
    change(cities[(cities.indexOf(wanted)+amount+cities.length)%cities.length],auto);
  }

  // Reuse the current prompt and passport. Opening the guide never starts recording.
  const tag=cover.querySelector(".start-tag");
  tag.disabled=false;
  listen(tag,"click",()=>{
    guide.showModal();
    schedule();
  });
  listen(guide,"close",schedule);
  listen(guide,"click",event=>{
    const action=event.target.closest("[data-start]")?.dataset.start;
    if(!action)return;
    guide.close();
    if(action==="speak")slot.querySelector(".quick-voice").click();
    if(action==="passport")slot.querySelector('[data-guide="passport"]').click();
  });

  // Switching cities is explicit. Automatic rotation must not move the practice target.
  listen(cover,"click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.hasAttribute("data-today")){
      preview=null;
      refresh();
      change(dailyCity,false,false);
      slot.querySelector(".quick-voice").focus();
      return;
    }
    if(button.dataset.dismiss){
      if(clearReminder(button.dataset.dismiss)){refresh();cover.dispatchEvent(new Event("practice-changed",{bubbles:true}));}
      return;
    }
    if(button.dataset.quick){
      const lesson=lessons.find(l=>l.id===button.dataset.quick);
      const city=cityOf(lesson.id);
      const image=lesson.id===city.lesson ? city.art+"-480":"city-"+lesson.id;
      pending++;
      playback(false);
      const dialog=openCityTape(lesson,{quick:true,artwork:`<img src="images/${image}.webp" alt="">`});
      dialog.addEventListener("close",()=>{refresh(); cover.dispatchEvent(new Event("practice-changed",{bubbles:true})); if(button.classList.contains("quick-voice"))slot.querySelector(".quick-voice")?.focus({preventScroll:true});},{once:true});
      return;
    }
    if(button.dataset.guide){
      choosing=true;
      schedule();
      const dialog=openGuide(button.dataset.guide,state,current,id=>{
        paused=true;
        playback(false);
        change(cityOf(id));

      });
      dialog.addEventListener("close",()=>{choosing=false;schedule()},{once:true});
    } else if(button.dataset.slide==="play"){
      paused=running;
      playback(!running);
    } else if(button.dataset.slide){
      paused=true;
      playback(false);
      move(button.dataset.slide==="prev"?-1:1);
    }
  });
  listen(cover,"focusin",e=>{
    if(e.target.matches(":focus-visible") && e.target!==toggle)playback(false);
  });
  listen(cover,"pointerenter",e=>{if(e.pointerType==="mouse"){hovering=true;schedule()}});
  listen(cover,"pointerleave",()=>{hovering=false;schedule()});
  listen(document,"visibilitychange",schedule);
  listen(reduced,"change",()=>{if(reduced.matches)playback(false)});
  const observer=window.IntersectionObserver && new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
  observer?.observe(deck);
  const removal=new MutationObserver(()=>{
    if(cover.isConnected)return;
    clearTimeout(timer);
    events.abort();
    observer?.disconnect();
    removal.disconnect();
  });
  removal.observe(document.getElementById("app"),{childList:true});

  const image=art.querySelector("img");
  image.onerror=()=>{
    if(image.hidden || !image.isConnected)return;
    image.hidden=true;
    art.insertAdjacentHTML("beforeend",stamp(current));
  };
  image.alt=current.alt;
  image.srcset=cityImage(current);
  image.src="images/"+current.art+"-480.webp";
  if(image.complete && !image.naturalWidth)image.onerror();
  show(current);
  refresh();
  // Keep an unfinished lesson available independently of the rotating postcard.
  if(state.current){
    const resume=cover.querySelector(".cover-resume");
    if(resume){resume.href="conversation.html#"+state.current;resume.hidden=false;}
  }
  playback(running);
}
