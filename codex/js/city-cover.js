import {cities, cityOf, cityImage, cityHash} from "./conversations.js";
import {homeConversation, progress} from "./conversation-progress.js";
import {cityName, guideButton, openGuide, stamp} from "./city-guide.js";

const DELAY=8000;
const two=n=>String(n).padStart(2,"0");
const chevron='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg>';
let paused=false; // Respect manual pauses across home redraws, without writing learner preferences.

export function mountCover(cover) {
  if(!cover)return;
  const state=progress();
  const deck=cover.querySelector(".city-postcard");
  const art=deck.querySelector(".postcard-art");
  const caption=deck.querySelector(".postcard-caption");
  const link=deck.querySelector(".postcard-link");
  const slot=cover.querySelector("#cover-lesson");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const connection=navigator.connection;
  let running=!paused && !reduced.matches && !connection?.saveData;
  // The postcard, quote and lesson action always commit as one city.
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
    return running && visible && !document.hidden && !hovering && !choosing && cover.isConnected;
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

  function show(city){
    current=wanted=city;
    link.href="conversation.html"+cityHash(city);
    link.setAttribute("aria-label",city.name+" "+cityName(city)+"，看 4 個會話話題");
    caption.innerHTML=`${stamp(city)}
      <span class="destination"><b>${city.name}</b><i lang="en">${cityName(city)}</i></span>
      <span class="destination-go">看話題 <span aria-hidden="true">↗</span></span>`;
    deck.querySelector(".postcard-count").textContent=two(cities.indexOf(city)+1)+" / "+two(cities.length);
    const hadFocus=slot.contains(document.activeElement);
    slot.innerHTML=homeConversation(city.lesson,state,{directLesson:true});
    if(hadFocus)slot.querySelector(".cover-go").focus({preventScroll:true});
  }

  // Decode the new artwork before changing its link, caption or stamp.
  async function change(city, automatic=false){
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
    show(city);
    schedule();
  }
  function move(amount,auto=false){
    change(cities[(cities.indexOf(wanted)+amount+cities.length)%cities.length],auto);
  }

  // Manual selection, rotation and playback all use the same atomic city update.
  listen(cover,"click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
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
    image.hidden=true;
    art.insertAdjacentHTML("beforeend",stamp(current));
  };
  image.alt=current.alt;
  image.srcset=cityImage(current);
  image.src="images/"+current.art+"-480.webp";
  show(current);
  // Keep an unfinished lesson available independently of the rotating postcard.
  if(state.current){
    const resume=cover.querySelector(".cover-resume");
    if(resume){resume.href="conversation.html#"+state.current;resume.hidden=false;}
  }
  playback(running);
}
