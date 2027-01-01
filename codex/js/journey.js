import {cities,cityHash,cityLessons,cityOf,conversationRole} from "./conversations.js";
import {cityRecord,cityName,stamp} from "./city-guide.js";
import {nextLesson,recentCityVoice,dueVoiceLines} from "./conversation-progress.js";
import {weekDays,shownMinutes,dayKey} from "./course-goal.js";
import {speakingSkills} from "./short-tasks.js";

// City centres in longitude, latitude. Continent refers to the destination,
// using the European side of Istanbul for this set of scenes.
export const locations={
  coffee:[-.13,51.51,"歐洲"],taipei:[121.56,25.04,"亞洲"],shanghai:[121.47,31.23,"亞洲"],
  singapore:[103.82,1.35,"亞洲"],seoul:[126.98,37.57,"亞洲"],sf:[-122.42,37.77,"北美洲"],
  dubai:[55.27,25.2,"亞洲"],tokyo:[139.69,35.68,"亞洲"],hk:[114.17,22.32,"亞洲"],
  frankfurt:[8.68,50.11,"歐洲"],milan:[9.19,45.46,"歐洲"],shenzhen:[114.06,22.54,"亞洲"],
  sydney:[151.21,-33.87,"大洋洲"],saopaulo:[-46.63,-23.55,"南美洲"],capetown:[18.42,-33.92,"非洲"],
  paris:[2.35,48.86,"歐洲"],nyc:[-74,40.71,"北美洲"],rovaniemi:[25.73,66.5,"歐洲"],
  kl:[101.69,3.14,"亞洲"],baires:[-58.38,-34.6,"南美洲"],lisbon:[-9.14,38.72,"歐洲"],
  istanbul:[28.98,41.01,"歐洲"],nola:[-90.07,29.95,"北美洲"],cdmx:[-99.13,19.43,"北美洲"],
  venice:[12.32,45.44,"歐洲"],marrakech:[-8,31.63,"非洲"],prague:[14.44,50.08,"歐洲"],vancouver:[-123.12,49.28,"北美洲"],beijing:[116.4,39.91,"亞洲"],naha:[127.68,26.21,"亞洲"],newtaipei:[121.46,25.01,"亞洲"],barcelona:[2.17,41.39,"歐洲"],rio:[-43.17,-22.97,"南美洲"],kyoto:[135.77,35.01,"亞洲"],bali:[115.26,-8.51,"亞洲"],cusco:[-71.97,-13.52,"南美洲"],makati:[121.03,14.55,"亞洲"]
};

// Each engraved mark is earned from explicit completed lessons, never a score.
const skills=[
  ["cup","點杯飲料","My First Order",1,["coffee","kopi","flatwhite"],
    "M12 22h33v7a16 16 0 0 1-16 16h-1a16 16 0 0 1-16-16ZM45 24h4c12 0 6 15-6 13M9 49h43M23 16c6-5-5-7 1-12m9 12c6-5-5-7 1-12"],
  ["sign","問路有方向","Finding My Way",2,["taipei101","sf","prague","dubai","tokyo"],
    "M32 9v46M23 55h18M9 14h37l9 7-9 7H9ZM54 34H17l-9 7 9 7h37ZM16 21h20m-9 20h18"],
  ["bowl","餐桌上的好奇心","A Taste of Home",2,["taipei","raohe","shengjian","borough","lokum","manggis"],
    "M8 29h48Q52 48 32 48T8 29ZM24 48l-2 5h20l-2-5M9 34h45M31 25 55 6M38 26l21-13M15 22q-5-6 2-11m6 11q-5-6 2-11"],
  ["talk","自然聊起來","Breaking the Ice",2,["seoul","dihua","rocks","nyc","twocoffees","istanbul"],
    "M14 10h24q7 0 7 7v11q0 7-7 7H23L12 43v-8q-6-1-6-7V17q0-7 8-7ZM46 25h4q7 0 7 7v9q0 6-6 7v7l-10-7H30q-6 0-6-6v-6M15 20h21M15 26h13"],
  ["scale","談價格先問清楚","Holding My Ground",2,["ginza","mockroom","souk"],
    "M32 8v44M18 54h28M9 17h46M13 17 5 35h16ZM51 17l-8 18h16ZM5 35q8 14 16 0m22 0q8 14 16 0M28 12h8"],
  ["list","承諾前多問一句","Before I Promise",2,["kowloon","rugorder","pilotorder","soundrights"],
    "M23 13H13v43h38V13H41M24 8h16v10H24ZM19 28l3 3 6-7m-9 17 3 3 6-7M33 28h11m-11 13h11"],
  ["stamp","第一枚城市章","First Postmark",1,[],
    "M10 48v-7q0-8 9-8h6l-3-14a10 10 0 1 1 20 0l-3 14h6q9 0 9 8v7ZM12 54h40M22 33h20M29 14h6"],
  ["globe","跨洲旅人","Across Continents",2,[],
    "M55 32a23 23 0 1 1-46 0 23 23 0 1 1 46 0M32 9q-21 23 0 46 21-23 0-46ZM9 32h46M13 19q19 7 38 0M13 45q19-7 38 0"]
];

function awardList(done,earned){
  const regions=new Set(earned.map(p=>p.region));
  const badges=skills.map(([id,title,en,goal,ids,path])=>{
    const count=id==="globe"?regions.size:id==="stamp"?earned.length:ids.filter(key=>done.has(key)).length;
    return {id,title,en,goal,ids,path,count,earned:count>=goal};
  });
  return {badges,regions};
}

// Celebrations are derived from the transition. Opening a page and replays
// never manufacture an achievement or store an additional progress flag.
export function newAwards(state,id){
  const earned=ids=>awardList(new Set(ids),cities.filter(c=>cityLessons(c).every(l=>ids.includes(l.id)))
    .map(c=>({region:locations[c.lesson][2]}))).badges.filter(b=>b.earned);
  const before=new Set(earned(state.done.filter(k=>k!==id)).map(b=>b.id));
  return earned(state.done).filter(b=>!before.has(b.id));
}

export function journeyModel(state,daily,voice,read,now=new Date(),reviews={}){
  const done=new Set(state.done);
  const trail=[...new Set([...done].map(cityOf).filter(Boolean))];
  const places=cities.map(city=>{
    const stops=cityLessons(city);
    return {city,stops,...cityRecord(city,state),region:locations[city.lesson][2]};
  });
  const earned=places.filter(p=>p.earned);
  const {regions,badges}=awardList(done,earned);
  const due=dueVoiceLines(voice)[0];
  const active=cityOf(state.current);
  const spoken=new Set(voice.done.map(id=>cityOf(recentCityVoice([id])?.id)).filter(Boolean));
  const last=cityOf(state.last);
  const recent=recentCityVoice(voice.done) || (cityOf(read) && cityLessons(cityOf(read)).find(l=>l.id===read));
  const cityDone=places.reduce((n,p)=>n+p.count,0);
  const total=places.reduce((n,p)=>n+p.total,0);
  const partial=places.filter(p=>p.count&&!p.earned).sort((a,b)=>b.count-a.count)[0];
  const featured=active || cityOf(due?.id) || (last && cityOf(nextLesson(state)?.id)) ||
    cityOf(recent?.id) || partial?.city || last || cities.find(c=>c.lesson==="taipei");
  const stop=places.find(p=>p.city===featured);
  const lesson=stop.stops.find(l=>l.id===state.current || (!active && l===due)) ||
    (cityDone===0 && recent && cityOf(recent.id)===featured?recent:stop.next) || stop.stops[0];
  const notes=places.flatMap(p=>p.stops).filter(l=>done.has(l.id)).map(l=>({lesson:l,time:reviews?.["talk:"+l.id]?.last}))
    .filter(n=>Number.isFinite(n.time)&&n.time>0&&n.time<=+now).sort((a,b)=>b.time-a.time);
  return {places,spoken,earned,badges,regions,stop,lesson,cityDone,total,done,state,voice,read,now,trail,notes,
    week:weekDays(daily,now),latest:active || last || cityOf(recent?.id)};
}

const pad=n=>String(n).padStart(2,"0");
const lessonHref=l=>"conversation.html#"+l.id;
const townHref=c=>"conversation.html"+cityHash(c);
const photo=(city,l)=>"images/"+(l && l.id!==city.lesson?"city-"+l.id:city.art+"-480")+".webp";
const label=p=>p.earned?"已集章":p.count+" / "+p.total+" 站";
const overline=text=>`<small class="j-kicker" lang="en">${text}</small>`;

function ticket(model){
  const {stop,lesson,done,state,cityDone,total}=model;
  const {city,stops}=stop;
  const resuming=state.current===lesson.id;
  const next=resuming?"繼續上次":cityDone===total?"再走一次":stop.count?"接著練":"開始練習";
  const aim=resuming?["聽對話","換你接話","換個情境"][state.step]:speakingSkills[lesson.id];
  const near=stop.total-stop.count===1 && !done.has(lesson.id);
  const note=near?"再一站，收下"+city.name+"章。":!cityDone?"完成四站，收下第一枚章。":"";
  return `<section class="j-ticket">
    <div class="j-picture"><img src="${photo(city,lesson)}" alt="">
      <span class="j-place">${cityName(city)}<small>${city.name}　/　${pad(stops.indexOf(lesson)+1)} · 04</small></span>
    </div>
    <div class="j-depart">${overline(resuming?"CONTINUE":"NEXT STOP")}
      <h2>${lesson.title}</h2><p>${resuming?"接續步驟 · ":""}${aim}</p>
      ${note?`<small class="j-aim">${note}</small>`:""}
      <div class="j-stops" aria-label="${city.name}四站">${stops.map((l,i)=>`<a href="${lessonHref(l)}" ${l===lesson?'aria-current="step"':""} class="${done.has(l.id)?"is-done":""}" aria-label="第 ${i+1} 站，${l.title}，${done.has(l.id)?"已完成":"未完成"}"><span>${done.has(l.id)?"✓":pad(i+1)}</span></a>`).join("")}</div>
      <a class="j-go" href="${lessonHref(lesson)}">${next}<span aria-hidden="true">→</span></a>
    </div></section>`;
}

function weekStrip(model){
  const {week,voice,read}=model;
  const days=week.filter(d=>d.minutes>0).length;
  const recorded=[...model.spoken].map(c=>c.name).join("、");
  return `<section class="j-week"><div><b>近七天足跡</b><span>${days?"課程練習 "+days+" 天":"從今天開始"}</span></div>
    <ol>${week.map(d=>`<li class="${d.minutes?"is-on":""}"><small>${d.label}</small><span title="${d.key} · ${shownMinutes(d.minutes)} 分鐘" aria-label="${d.key}，${shownMinutes(d.minutes)} 分鐘">${d.minutes?"✓":Number(d.key.slice(-2))}</span></li>`).join("")}</ol>
    <p>今天課程 ${shownMinutes(week.at(-1).minutes)} 分鐘${read?"　·　已跟讀":""}</p>
    ${voice.done.length?`<div class="j-voice"><svg viewBox="0 0 48 34" width="38" height="30" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="44" height="30" x="2" y="2" rx="5"/><circle cx="14" cy="14" r="6"/><circle cx="34" cy="14" r="6"/><path d="M14 8h20M14 20h20M10 32l5-7h18l5 7"/></svg>
      <span><b>今日開口 · ${voice.done.length} 段</b><small>${recorded?"城市錄音　"+recorded:"同一句重錄只算一次"}</small></span></div>`:""}
  </section>`;
}

function seal(b){
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">
    <path d="M21 61 9 95l17-7 8 10 12-27M79 61l12 34-17-7-8 10-12-27" fill="var(--ribbon)" stroke-width="1.6"/>
    <circle cx="50" cy="42" r="40" fill="var(--medal)" stroke-width="2"/>
    <circle cx="50" cy="42" r="35" stroke-width="3" stroke-dasharray="1 3"/>
    <circle cx="50" cy="42" r="31"/>
    <path d="${b.path}" transform="translate(22 14) scale(.875)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function medals(model){
  const earned=model.badges.filter(b=>b.earned).length;
  return `<section class="j-panel j-awards">${overline("FIELD NOTES　/　SKILLS")}
    <div class="j-row"><h2>能力成就</h2><span>${earned} / ${skills.length} 枚</span></div>
    <p>每枚徽章都記著練過的情境。點開看條件，或選一句再練。</p>
    <div class="j-badges">${model.badges.map(b=>`<button type="button" data-badge="${b.id}" class="j-badge ${b.earned?"is-gold":""}">
      ${seal(b)}<span><b>${b.title}</b><i lang="en">${b.en}</i><small>${b.earned?"✓ 已收藏":b.count+" / "+b.goal+(b.id==="globe"?" 洲":b.id==="stamp"?" 城":" 課")}</small></span>
    </button>`).join("")}</div>
    <p class="j-foot">依本機的完成紀錄集章，不評定口說程度。</p>
  </section>`;
}

// Match the equirectangular engraving. Combine overlapping 44px controls,
// while keeping each coastline marker at its original location.
export function atlasPins(places,width,height){
  const clamp=(v,size)=>Math.max(23,Math.min(size-23,v));
  const groups=places.map(p=>{
    const [lon,lat]=locations[p.city.lesson];
    return {x:clamp((lon+180)*width/360,width),y:clamp((90-lat)*height/150,height),items:[p]};
  });
  while(groups.length>1){
    let closest=Infinity,pair;
    for(const [i,a] of groups.entries())for(let j=i+1;j<groups.length;j++){
      const b=groups[j],dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
      if(dx<45 && dy<45 && dx*dx+dy*dy<closest){
        closest=dx*dx+dy*dy;
        pair=[a,j];
      }
    }
    if(!pair)break;
    const [a,j]=pair;
    const [b]=groups.splice(j,1);
    const weight=b.items.length/(a.items.length+b.items.length);
    a.x+=(b.x-a.x)*weight;
    a.y+=(b.y-a.y)*weight;
    a.items.push(...b.items);
  }
  return groups;
}
function entries(model){
  if(!model.notes.length)return "";
  return `<section class="j-panel j-notes">${overline("TRAVEL JOURNAL")}
    <h2>最近練過的話</h2><p>每課只列最近一次完成或複習的日期。選一頁回去練習。</p>
    <div class="j-pages">${model.notes.slice(0,3).map(({lesson:l,time})=>{
      const c=cityOf(l.id);
      const example=l.branches?l.example:l.lines.find((_,i)=>conversationRole(l,i)==="M")[0];
      return `<a href="${lessonHref(l)}"><img loading="lazy" src="${photo(c,l)}" alt="">
        <span><small>${dayKey(time).replaceAll("-",".")}　·　${c.name}</small>
        <strong>${speakingSkills[l.id]}</strong><i lang="en">${example}</i></span></a>`;
    }).join("")}</div>
    <p class="j-foot">英文取自會話教材。錄音仍只留在當次練習。</p>
  </section>`;
}

// Connect first completed stops in stored order. Wrap at the date line.
function routeLine(trail){
  if(trail.length<2)return "";
  const points=trail.slice(-6).map(c=>locations[c.lesson]);
  let d="";
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1], [x,y]=points[i];
    const end=Math.abs(x-a)>180?x+Math.sign(a-x)*360:x;
    for(const offset of [0,360,720]){
      d+="M"+(a+offset)+" "+(90-b)+" Q"+((a+end)/2+offset)+" "+(90-(b+y)/2-Math.min(18,Math.abs(a-end)/4))+" "+(end+offset)+" "+(90-y);
    }
  }
  return `<svg viewBox="180 0 360 150" preserveAspectRatio="none" width="100%" height="100%"><path d="${d}" stroke="#ffd385" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke" fill="none"/></svg>`;
}

function atlas(model){
  const points=model.places.map(p=>{
    const [lon,lat]=locations[p.city.lesson];
    return `<i class="${p.earned?"gold":p.count||p.city.lesson===model.state.current?"teal":""}" style="left:${(lon+180)/3.6}%;top:${(90-lat)/1.5}%"></i>`;
  }).join("");
  return `<section class="j-panel j-atlas">
    ${overline("THE WORLD ATLAS")}
    <div class="j-row"><h2>世界足跡</h2><button type="button" data-place-list>全部 ${cities.length} 城　↗</button></div>
    <div class="j-map" role="group" aria-label="城市地圖">
      <div aria-hidden="true" class="j-coords"><img alt="" src="images/journey-world.svg">${routeLine(model.trail)}${points}</div>
      <div class="j-pins"></div>
      <svg class="j-compass" aria-hidden="true" viewBox="0 0 80 92" fill="none" stroke="currentColor">
        <circle cx="40" cy="52" r="27"/><circle cx="40" cy="52" r="23" stroke-dasharray="1 3"/>
        <path d="M40 16 45 47 76 52 45 57 40 88 35 57 4 52 35 47Z"/><path fill="currentColor" d="M40 16V52L35 47ZM40 52 45 47 76 52ZM40 52V88L45 57ZM40 52 35 57 4 52Z"/>
        <path d="M36 12V2l8 10V2" stroke-width="1.7"/>
      </svg>
    </div>
    <p class="j-offline" hidden>地圖尚未載入，請從「全部城市」選擇。</p>
    <div class="j-key"><span>待探索</span><span>練習中</span><span>已集章</span></div>
    <p class="j-help">點地標選城市，數字是附近的城市數。${model.trail.length>1?"金線連起最近踏入的城市。":""}</p>
    <div class="j-index">${model.places.filter(p=>p.earned || p.count || p.city===model.latest).sort((a,b)=>Number(b.city===model.latest)-Number(a.city===model.latest)||b.count-a.count).map(p=>`<button type="button" class="${p.earned?"j-collected":""}" data-place="${p.city.lesson}">${stamp(p.city)}<b>${p.city.name}</b><small>${label(p)}</small></button>`).join("") ||
      '<span>完成任一站，這裡會留下城市足跡。</span>'}</div>
  </section>`;
}
function paintPins(host,model){
  const map=host.querySelector(".j-pins");
  const {clientWidth:w,clientHeight:h}=map;
  if(w<48 || h<48)return;
  const pins=atlasPins(model.places,w,h);
  const key=[w,h].join(":");
  if(map.dataset.size===key)return;
  map.dataset.size=key;
  map.innerHTML=pins.map(({x,y,items})=>{
    const cluster=items.length>1;
    const current=items.some(p=>p.city===model.latest);
    const status=items.every(p=>p.earned)?"gold":items.some(p=>p.count||p.city.lesson===model.state.current)?"teal":"";
    const names=items.map(p=>p.city.name).join("、");
    const desc=cluster?items.length+" 座城市，"+names:names+"，"+label(items[0]);
    return `<button type="button" class="${status}${current?" latest":""}" aria-label="${desc}" title="${desc}" data-place="${items.map(p=>p.city.lesson).join(",")}" style="left:${x}px;top:${y}px"><b>${cluster?items.length:status==="gold"?"✓":"•"}</b></button>`;
  }).join("");
}

function cityList(places){
  return `<div class="j-list">${places.map(p=>`<button type="button" class="${p.earned?"j-collected":""}" data-place="${p.city.lesson}">
    ${stamp(p.city)}<span><b>${p.city.name}</b><i lang="en">${cityName(p.city)}</i></span><small>${label(p)}　›</small></button>`).join("")}</div>`;
}
function entry(model,l){
  const city=cityOf(l.id);
  const done=model.done.has(l.id);
  return `<a href="${lessonHref(l)}"><span class="j-check ${done?"is-on":""}">${done?"✓":pad(cityLessons(city).indexOf(l)+1)}</span>
    <span><b>${l.title}</b><small>${city.name} · ${speakingSkills[l.id]}</small></span>
    <span>${model.state.current===l.id?"繼續":done?"再練":"開始"} ›</span></a>`;
}
function badgeDetail(model,b){
  let steps;
  if(b.ids.length){
    steps=b.ids.map(id=>cityLessons(cityOf(id)).find(l=>l.id===id));
  }
  const condition=steps?"完成以下任意 "+b.goal+" 堂不同的會話。重練同一堂只計一次。":
    b.id==="stamp"?"在同一座城市完成四堂不同的會話。":"在兩個不同的洲各取得至少一枚城市章。";
  const eligible=model.places.filter(p=>b.id!=="globe" || p.earned || !model.regions.has(p.region));
  const examples=eligible.filter(p=>p.earned);
  if(!b.earned){
    const candidate=eligible.filter(p=>!p.earned).sort((a,b)=>b.count-a.count)[0];
    if(candidate)examples.push(candidate);
  }
  return `<div class="j-medal ${b.earned?"is-gold":""}">${seal(b)}
    <span>${overline(b.en)}<h2>${b.title}</h2><b>${b.earned?"已收藏":b.count+" / "+b.goal}</b></span></div>
    <p>${condition}</p>
    ${steps?`<div class="j-list">${steps.map(l=>entry(model,l)).join("")}</div>`:
      `<p>${b.id==="globe"&&model.regions.size?"已集章 · "+[...model.regions].join("、"):""}${!b.earned?"　推薦下一座城市在清單末尾。":""}</p>${cityList(examples)}`}`;
}
function placeDetail(model,p){
  return `<div class="j-detail-photo"><img src="${photo(p.city)}" alt="">${stamp(p.city)}</div>
    ${overline(p.region+"　/　"+cityName(p.city))}
    <div class="j-row"><h2>${p.city.name}</h2><b>${label(p)}</b></div>
    ${model.spoken.has(p.city)?"<p>今天在這裡錄過音 · 僅記錄練習，未保存聲音。</p>":""}
    <p>${p.city.intro || p.city.preview || p.stops[0].setting}</p>
    <div class="j-list">${p.stops.map(l=>entry(model,l)).join("")}</div>
    <a class="j-go" href="${townHref(p.city)}">走進${p.city.name}篇章　→</a>`;
}

export function journeyHtml(model){
  const n=model.badges.filter(b=>b.earned).length;
  const date=model.now;
  return `<div class="journey">
    <div class="j-mast">
      <div>${overline("MY ENGLISH JOURNEY")}<h1>我的英文旅程</h1></div>
      <button type="button" data-passport><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.65" fill="none"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="5"/><path d="M7 10h10M12 5q-4 5 0 10 4-5 0-10M9 18h6"/></svg>城市護照</button>
    </div>
    <div class="j-ledger">
      <div class="j-book">
        <div class="j-row j-date"><span>${date.getFullYear()} . ${pad(date.getMonth()+1)} . ${pad(date.getDate())}</span><button data-to-mail type="button">每月明信片　↓</button></div>
        ${ticket(model)}
        <div class="j-stats">${[[model.cityDone,model.total,"城市會話"],[model.earned.length,cities.length,"城市章"],[n,skills.length,"能力徽章"]].map(([v,t,k])=>`<div><strong>${v}</strong> / ${t}<span>${k}</span></div>`).join("")}</div>
        ${weekStrip(model)}
      </div>
      ${atlas(model)}
    </div>
    <section class="j-panel mail" id="journey-mail"></section>
    ${medals(model)}
    ${entries(model)}
  </div>`;
}

export function bindJourney(page,model){
  const host=page.querySelector(".journey");
  // On an offline first visit keep the place name and itinerary usable.
  const hideImage=image=>{
    image.hidden=true;
    if(image.closest(".j-map"))host.querySelector(".j-atlas").classList.add("no-chart");
  };
  host.addEventListener("error",e=>{if(e.target.tagName==="IMG")hideImage(e.target)},true);
  for(const image of host.querySelectorAll("img"))if(image.complete && !image.naturalWidth)hideImage(image);
  const dialog=document.createElement("dialog");
  dialog.className="journey j-dialog";
  dialog.setAttribute("aria-label","旅程詳情");
  host.append(dialog);
  const stack=[];
  function show(view,back=false){
    // A previous close event may arrive after a new modal is already open.
    if(!dialog.open)stack.length=0;
    if(!back)stack.push(view);
    dialog.innerHTML=`<div class="j-tools">${stack.length>1?'<button data-prior>← 返回</button>':overline("WELL SAID　 /　 JOURNEY")}<button data-dismiss-journey>關閉　×</button></div><div class="j-detail">${view}</div>`;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector("button").focus({preventScroll:true});
  }
  host.onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.hasAttribute("data-dismiss-journey"))return dialog.close();
    if(b.hasAttribute("data-prior")){stack.pop();return show(stack.at(-1),true)}
    if(b.dataset.badge)return show(badgeDetail(model,model.badges.find(a=>a.id===b.dataset.badge)));
    if(b.dataset.place || b.hasAttribute("data-place-list")){
      const group=b.dataset.place?model.places.filter(p=>b.dataset.place.split(",").includes(p.city.lesson)):model.places;
      if(group.length===1)return show(placeDetail(model,group[0]));
      show(`<h2>${group.length===cities.length?"全部城市":"選一座城市"}</h2>${cityList(group)}`);
    }
  };
  const observer=new ResizeObserver(()=>paintPins(host,model));
  observer.observe(host.querySelector(".j-pins"));
  paintPins(host,model);
  return ()=>{observer.disconnect();if(dialog.open)dialog.close()};
}
