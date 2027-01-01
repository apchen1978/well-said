import {reunionPlan,dayNumber,monthOf,reunionMessage,intervals} from "./reunion.js";
import {citySource} from "./journey-months.js";
import {cityOf} from "./conversations.js";
import {MiniTape,canRecordTape} from "./mini-tape.js";
import {escape as esc,privacy} from "./diary-keep.js";
import {library,readClip,saveClip,erase,markReunion,star,samePrompt,errorText} from "./diary-store.js";
import {archive} from "./diary-backup.js";

const q=s=>document.querySelector(s);
const deck=q("#vd-studio"),shelf=q("#vd-library"),modal=q("#vd-modal"),status=q("#vd-state");
const kind={city:"城市會話",business:"商務談判",call:"來電練習",rehearsal:"活動彩排"};
const date=(t,full=false)=>new Date(t).toLocaleString("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",...(full?{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}:{})});
const pad=n=>String(n).padStart(2,"0");
const seconds=n=>Math.floor(n/60)+":"+pad(Math.floor(n%60));
const bytes=n=>n<1048576?Math.ceil(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const picture=card=>/^[a-z0-9-]+$/.test(card.art)?'<img alt="" loading="lazy" src="images/'+card.art+'.webp">':"";
const button=(act,text,style="")=>`<button type="button" class="${style}" data-action="${act}">${text}</button>`;
let cards=[],current,earlier,filter="all",token=0,loader=0,active=null,recording=null;
const player=new Audio();
const monthRoute=()=>location.hash.match(/^#month-(\d{4}-\d\d)-([a-z]+)$/);
let originMonth=monthRoute();
const fromMonth=c=>originMonth && monthOf(c.time)===originMonth[1] && cityOf(citySource(c)?.id)?.lesson===originMonth[2];
const allowed=c=>filter==="all" || (filter==="month"?fromMonth(c):filter==="star"?c.starred:c.kind===filter);
const versions=()=>cards.filter(c=>samePrompt(c,current));
const cue=c=>`<div class="vd-cue"><small>${c.model?"參考句 · 非逐字稿":"練習提示"}</small><p lang="en">${esc(c.model||c.prompt)}</p></div>`;
const versionName=c=>date(c.time,true)+(c.version?" · "+esc(c.version):"");
const reunion=q("#vd-reunion");
let plan,heard=null,calendarDay;
function renderReunion(){
  calendarDay=dayNumber(Date.now());
  plan=reunionPlan(cards);
  const pick=plan.pick;
  reunion.hidden=!cards.length;
  if(reunion.hidden){reunion.replaceChildren();return}
  if(!pick){
    const n=plan.next;
    const next=plan.quiet && cards.some(c=>c.reunionDay===calendarDay && c.reviewedAtDay!==calendarDay)?"下一次打開日記時，再看看有哪些聲音來信。":n?(n.remaining===1?"明天":n.remaining+" 天後")+" · 第 "+n.days+" 天回顧":"新題目收藏後，第 7、30、90 天可以回顧。";
    reunion.innerHTML=`<div class="vd-soon"><span>${plan.quiet?"今天的回顧到這裡":"下一次回顧"}</span> ${next}</div>`;
    return;
  }
  reunion.innerHTML=`<div class="vd-memory">
    <div class="vd-day"><b>${pick.days}</b><small>DAYS</small></div>
    <div><small>VOICE LETTER　/　${date(pick.first.time)}</small>
      <h2>聽聽 ${pick.age} 天前的自己</h2>
      <p>${esc(pick.first.title)} · ${reunionMessage(pick.days)}</p>
      <ol class="vd-days" aria-label="回顧日程">${intervals.map(day=>`<li ${pick.days===day?'aria-current="step"':""}>第 ${day} 天</li>`).join("")}</ol>
      <div>${button("recall","▶　回聽當時的我","vd-main")}${button("later","今天先跳過")}</div>
    </div>
  </div>`;
}

async function acknowledge(pick,complete){
  if(!pick)return;
  const day=dayNumber(Date.now());
  await markReunion(pick.first.id,day,complete);
  pick.first.reunionDay=day;
  if(complete)pick.first.reviewedAtDay=day;
  if(!cards.includes(pick.first))return;
  renderReunion();
  if(complete){
    heard=pick.first.id;
    status.textContent="回聽完了。想試試今天的版本嗎？確認收藏後，兩次的聲音就能連著聽。";
    if(current?.id===heard){
      const redo=deck.querySelector("[data-action=record]");
      redo.textContent="●　錄下今天的版本";
      redo.classList.add("vd-ready");
    }
  }else status.textContent="今天先休息，收藏的錄音都還在。";
}

function linkedCard(){
  if(location.hash.startsWith("#saved-")){
    const id=location.hash.slice(7);
    history.replaceState(null,"",location.pathname+location.search);
    const entry=cards.find(c=>c.id===id);
    if(!entry)status.textContent="這段收藏已不在這個瀏覽器，請查看其他錄音。";
    return entry;
  }
  if(location.hash==="#revisit")return plan.pick?.first;
  return cards.find(fromMonth);
}

function placeLink(card){
  const lesson=citySource(card);
  if(!lesson)return "";
  const c=cityOf(lesson.id);
  return `<div class="vd-homeward"><a href="conversation.html#${lesson.id}">回到${c.name}練習 →</a>
    <a href="./?postcard=${monthOf(card.time)}&city=${c.lesson}#me">看${+monthOf(card.time).slice(5)}月明信片 →</a></div>`;
}

function wave(c){
  const high=Math.max(...c.peaks,.001);
  return `<svg aria-hidden="true" viewBox="0 0 224 44" preserveAspectRatio="none">${c.peaks.map((peak,i)=>{
    const h=Math.max(2,Math.round(40*peak/high));
    return `<rect x="${4*i}" y="${22-h/2}" width="2.5" height="${h}" rx="1.2"/>`;
  }).join("")}</svg>`;
}
function tape(c){
  return `<div class="vd-cassette ${c.kind}" role="img" aria-label="${esc(c.title)}，${versionName(c)}">
    <div class="vd-sticker">${picture(c)}
      <div><small>WELL SAID　/　${kind[c.kind]}</small>
        <strong>${esc(c.title)}</strong><i>${date(c.time)}　·　${c.seconds.toFixed(1)} s</i></div></div>
    <div class="vd-window"><b></b><span></span><b></b></div>
    <div class="vd-base">●　 ▥▥▥　 Ⅰ　 ▥▥▥　 ●</div></div>`;
}
function track(c,side){
  return `<button class="vd-track" data-action="play" data-id="${c.id}" aria-pressed="false">
    <b>${side}</b><span><small>${versionName(c)}</small>${wave(c)}</span><time>${c.seconds.toFixed(1)}s</time><i>▶</i></button>`;
}
function paint(){
  deck.hidden=false;
  stop();
  if(!current){
    deck.innerHTML=`<div class="vd-empty">${tape({kind:"city",title:"等你的第一句",art:"life-taipei-480",time:Date.now(),seconds:0})}
      <div><small>YOUR FIRST TAPE</small><h2>先留一句，給明天的自己。</h2>
      <p>回首頁按「聽對方，練一句」，錄好後選「收藏到聲音日記」。下次再錄同一句，就能聽見兩次的差別。</p>
      <a class="vd-main" href="./#say-now">練今天這一句　→</a><p>不會自動收藏。這裡只播放你選擇留下的聲音。</p></div></div>`;
    shelf.innerHTML="";return;
  }
  const list=versions(),pair=!!earlier;
  const choices=(label,selected,options)=>`<label>${label}<select data-version="${label}">${options.map(c=>`<option value="${c.id}" ${selected.id===c.id?"selected":""}>${versionName(c)}</option>`).join("")}</select></label>`;
  deck.innerHTML=`<div class="vd-deck"><div class="vd-left">
    ${tape(current)}${plan.pick?.first===current && current.model?`<details><summary>回想後看參考句</summary>${cue(current)}</details>`:cue(current)}
    ${current.model&&current.prompt?`<details><summary>對方怎麼問？</summary><p lang="en">${esc(current.prompt)}</p></details>`:""}
    <div class="vd-tools">${button("star",current.starred?"★ 已加星":"☆ 加星")}${button("download","下載 WAV")}${button("delete","刪除")}</div>
    </div>
    <div class="vd-right"><small>${pair?"THEN & NOW":"SIDE A　 /　 ORIGINAL"}</small>
    <h2>${pair?"聽聽兩次的自己":"這一次的聲音"}</h2>
    <p>${pair?"同一個練習，先聽早一版，再聽選中的版本。":list.length===1?"只留了一版。再錄一次，兩個版本都能留下。":"這是最早一版。選擇較新的錄音來對照。"}</p>
    ${pair?track(earlier,"A"):""}${track(current,pair?"B":"A")}
    ${pair?button("pair","▶　連續播放 A → B","vd-main"):list.length>1?button("latest","和最新版本比較　→","vd-main"):""}
    <div class="vd-transport" hidden><input type="range" aria-label="調整播放位置" min="0" step="0.01" value="0"><span></span>${button("stop","停止")}</div>
    <p class="vd-feedback" role="status"></p>
    ${list.length>1?`<details class="vd-versions"><summary>切換錄音版本 · ${list.length} 段</summary>
      ${choices("選中版本",current,list)}
      ${pair?choices("較早版本",earlier,list.slice(list.indexOf(current)+1)):""}</details>`:""}
    ${button("record",heard===current.id?"●　錄下今天的版本":"●　再錄同一句","vd-redo")}
    ${pair?`<details class="vd-think"><summary>這次有什麼不同？</summary>
      ${["更敢開口","停頓更自然","不用看提示","還想再試一次"].map(t=>'<label><input type="checkbox">'+t+'</label>').join("")}
      <p>只供自己回想，離開不保存。說得快慢不代表進步。</p></details>`:""}
    </div></div>${placeLink(current)}`;
  shelf.innerHTML=`<div class="vd-intro"><h2>卡帶音庫</h2><small>最新錄音在前</small></div>
    <nav aria-label="篩選錄音">${Object.entries({all:"全部",...(cards.some(fromMonth)?{month:"這張明信片"}:{}),...kind,star:"★ 星號"}).map(([k,t])=>`<button data-filter="${k}" aria-pressed="${k===filter}">${t}</button>`).join("")}</nav>
    <div class="vd-grid">${cards.filter(allowed).map(c=>`<button data-select="${c.id}" aria-pressed="${current.id===c.id}">
      <span class="vd-mini ${c.kind}">${picture(c)}<i>◉　◉</i></span>
      <span><small>${c.starred?"★ ":""}${kind[c.kind]} · ${date(c.time)}</small><b>${esc(c.title)}</b>
        <i>${esc(c.model||c.prompt)}</i></span><time>${c.seconds.toFixed(1)}s</time></button>`).join("")||"<p>這一區還沒有卡帶。選「全部」看看其他收藏。</p>"}</div>`;
}
function select(c){
  current=c;
  earlier=c?versions().slice(versions().indexOf(c)+1).at(-1):null;
  paint();
}
async function refresh(id){
  const load=++loader;
  try{
    const data=await library();
    if(load!==loader)return;
    cards=data;
    renderReunion();
    q("#vd-count").textContent=cards.length+" 段　·　"+bytes(cards.reduce((n,c)=>n+c.bytes,0));
    if(!id && cards.some(fromMonth))filter="month";
    const chosen=cards.find(c=>c.id===id&&allowed(c))||(!id&&linkedCard())||cards.find(allowed);
    if(!chosen)filter="all";
    select(chosen||cards[0]);
  }catch{
    reunion.hidden=true;stop();deck.innerHTML=button("reload","重新載入");shelf.innerHTML="";
    status.textContent=errorText();
  }
}

function stop(){
  ++token;
  player.onended=player.onerror=null;
  player.pause();
  player.removeAttribute("src");
  player.load();
  if(active){
    URL.revokeObjectURL(active.url);
    active=null;
  }
  for(const el of deck.querySelectorAll(".vd-track")){
    el.setAttribute("aria-pressed","false");
    el.querySelector("i").textContent="▶";
  }
  const bar=q(".vd-transport");
  if(bar)bar.hidden=true;
  if(q(".vd-feedback"))q(".vd-feedback").textContent="";
}
player.ontimeupdate=()=>{
  if(!active)return;
  const bar=q(".vd-transport");
  bar.querySelector("input").value=player.currentTime;
  bar.querySelector("span").textContent=seconds(player.currentTime);
};
async function play(card,then,memory){
  const repeat=active?.id===card.id&&!then;
  stop();
  if(repeat)return;
  const run=token;
  const fail=()=>{
    if(run!==token)return;
    stop();
    q(".vd-feedback").textContent="無法播放這一段。請重新開啟日記，或下載 WAV 後回聽。";
  };
  try{
    const clip=await readClip(card.id);
    if(run!==token)return;
    const url=URL.createObjectURL(clip);
    active={url,id:card.id};
    const el=deck.querySelector('[data-id="'+card.id+'"]');
    el.setAttribute("aria-pressed","true");
    el.querySelector("i").textContent="■";
    const bar=q(".vd-transport");
    bar.hidden=false;
    bar.querySelector("input").max=card.seconds;
    bar.querySelector("input").value=0;
    q(".vd-feedback").textContent="正在播放 "+el.querySelector("b").textContent+" · "+date(card.time,true);
    player.onerror=fail;
    player.onended=()=>{
      if(run!==token)return;
      if(then)return play(then);
      stop();
      if(memory)acknowledge(memory,true).catch(()=>{status.textContent="已播放，這次無法記住回顧進度。"});
    };
    player.src=url;
    await player.play();
  }catch{fail()}
}

function close(){
  if(recording){const t=recording;recording=null;t.clear()}
  modal.querySelector("audio")?.pause();
  modal.close();
  modal.replaceChildren();
}
function open(title,html){
  stop();
  modal.innerHTML=`<div class="vd-mark">WELL SAID　/　VOICE DIARY</div>
    <h2 id="vd-heading">${title}</h2>${html}
    <p role="status"></p>${button("close","關閉")}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  if(modal.querySelector(".vd-danger"))modal.querySelector('[data-action=close]').focus({preventScroll:true});
}
function download(blob,name){
  const a=document.createElement("a"),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function startPractice(){
  const retry=heard===current.id || plan.pick?.first===current;
  const guide=retry && current.model?
    `<p lang="en">${esc(current.prompt)}</p><details><summary>需要提示時，再看參考句</summary>${cue(current)}</details>`:cue(current);
  open(retry?"錄下今天的版本":"再錄同一句",`${guide}
    <p>先前的版本會保留。試錄只留在這一頁，確認收藏後才會加入日記。</p>
    <div id="vd-take"></div>`);
  const box=q("#vd-take");
  if(!canRecordTape()){
    box.textContent="目前無法使用麥克風，仍可回聽之前的版本。";return;
  }
  const take=recording=new MiniTape(()=>{
    if(take!==recording)return;
    const prev=take.takes.get(0);
    if(take.phase==="recording"){
      if(!box.querySelector("[data-action=finish]"))box.innerHTML=button("finish","■ 停止錄音","vd-main");
      box.querySelector("button").textContent="■ 停止錄音 · "+take.elapsed+" / "+take.maxSeconds+" 秒";
    }else if(take.busy)box.textContent=take.phase==="asking"?"請允許使用麥克風…":"正在讀取錄音…";
    else box.innerHTML=(prev?`<audio aria-label="試聽新版本" controls src="${prev.url}"></audio>`+button("keep","確認收藏新版本","vd-main"):"")+
      button("mic",prev?"重新試錄":"● 開始錄音",prev?"":"vd-main");
    modal.querySelector("[role=status]").textContent=take.message;
  },current.kind==="rehearsal"?60:current.kind==="business"?30:20);
  take.source=current;
  take.update();
}

let working=false;
async function act(name,b){
  if(working)return;
  if(name!=="play"&&name!=="pair")stop();
  status.textContent="";
  const clip=current;
  switch(name){
    case "later":return acknowledge(plan.pick,false);
    case "recall":{
      const pick=plan.pick;
      if(!pick)return;
      filter="all";
      select(pick.first);
      deck.scrollIntoView({block:"start"});
      deck.querySelector(".vd-track").focus({preventScroll:true});
      return play(pick.first,null,pick);
    }
    case "play":{
      const card=clip.id===b.dataset.id?clip:earlier;
      return play(card,null,plan.pick?.first.id===card.id?plan.pick:null);
    }
    case "pair":return play(earlier,clip);
    case "latest":current=versions()[0];earlier=clip;paint();q('[data-action="pair"]').focus();return;
    case "stop":return;
    case "close":return close();
    case "reload":return refresh();
    case "record":return startPractice();
    case "mic":modal.querySelector("audio")?.pause();return recording.record(0);
    case "finish":return recording.finish();
    case "privacy":{
      const groups=[...new Set(cards.map(c=>new Date(c.time).getFullYear()+"-"+pad(new Date(c.time).getMonth()+1)))];
      return open("隱私與備份",`<p>${privacy}</p>
        <p>音庫沒有密碼鎖或額外加密。同一網站來源的程式可能讀取資料。請勿錄入客戶機密、電話或其他個資。</p>
        <p>備份為未加密 ZIP，包含 WAV 和課程索引。下載後請妥善保管。刪除本機錄音不會刪掉已下載的檔案。</p>
        ${cards.length?`<label>備份範圍<select id="vd-month"><option value="">全部 · ${cards.length} 段</option>${groups.map(g=>'<option>'+g+'</option>').join("")}</select></label>
        ${button("backup","下載 ZIP 備份","vd-main")}${button("clear","刪除全部收藏","vd-danger")}`:""}`);
    }
    case "clear":case "delete":{
      const all=name==="clear";
      return open(all?"刪除全部 "+cards.length+" 段？":"刪除這一段？",
        `<p>${all?"所有本機聲音日記":esc(clip.title)+" · "+versionName(clip)}將永久刪除，無法復原。課程、護照和已下載的檔案不受影響。</p>
        ${button(all?"erase-all":"erase","確定刪除","vd-danger")}`);
    }
  }
  working=true;
  b.disabled=true;
  const note=modal.open?modal.querySelector("[role=status]"):status;
  try{
    if(name==="star"){
      await star(clip.id);
      await refresh(clip.id);
      deck.querySelector("[data-action=star]")?.focus({preventScroll:true});
    }else if(name==="download"){
      download(await readClip(clip.id),"Well-Said-"+clip.kind+"-"+clip.time+".wav");
    }else if(name==="keep"){
      modal.querySelector("audio")?.pause();
      const source=recording.source;
      const saved=await saveClip({...source,version:"重練"},recording.takes.get(0));
      if(plan.pick && samePrompt(plan.pick.first,source))await acknowledge(plan.pick,true).catch(()=>{});
      close();filter="all";
      await refresh(saved.id);
      if(current?.id===saved.id && source.time<=saved.time && cards.some(c=>c.id===source.id)){earlier=source;paint()}
      status.textContent=earlier?"已收藏新版本。按 A → B，聽聽這兩次的自己。":"已收藏新版本。";
    }else if(name==="erase"||name==="erase-all"){
      await erase(name==="erase"?[clip.id]:cards.map(c=>c.id));
      announceDeletion();
      close();
      await refresh();
      status.textContent="已從這個瀏覽器刪除。";
    }else if(name==="backup"){
      const month=q("#vd-month").value;
      const rows=cards.filter(c=>!month||new Date(c.time).getFullYear()+"-"+pad(new Date(c.time).getMonth()+1)===month);
      note.textContent="正在本機打包…";
      const zip=await archive(rows,readClip);
      download(zip,"Well-Said-Diary-"+(month||Date.now())+".zip");
      note.textContent="已建立 "+rows.length+" 段錄音的 ZIP，請確認下載完成。";
    }
  }catch(e){note.textContent=e instanceof RangeError?e.message:errorText(e)}
  finally{working=false;b.disabled=false}
}

document.addEventListener("click",event=>{
  const b=event.target.closest("button");
  if(!b||b.disabled||working)return;
  if(b.dataset.filter){
    filter=b.dataset.filter;
    const choice=cards.find(allowed);
    select(choice||current);
    if(!choice)deck.hidden=true;
    q('[data-filter="'+filter+'"]').focus({preventScroll:true});
  }else if(b.dataset.select){
    select(cards.find(c=>c.id===b.dataset.select));
    deck.scrollIntoView({block:"start"});
    deck.querySelector(".vd-track")?.focus({preventScroll:true});
  }else if(b.dataset.action)act(b.dataset.action,b).catch(e=>{status.textContent=errorText(e)});
});
deck.oninput=e=>{
  if(e.target.type==="range" && active)player.currentTime=Number(e.target.value);
};
deck.onchange=e=>{
  const which=e.target.dataset.version;
  if(!which)return;
  const card=cards.find(c=>c.id===e.target.value);
  if(which==="選中版本")select(card);
  else {earlier=card;paint()}
  q(".vd-versions").open=true;
  q('[data-version="'+which+'"]').focus({preventScroll:true});
};
modal.oncancel=event=>{event.preventDefault();if(!working)close()};
document.addEventListener("error",e=>{if(e.target instanceof HTMLImageElement)e.target.hidden=true},true);
// Do not leave an already deleted recording playing in another diary tab.
// Messages contain no IDs, learner speech or metadata.
function announceDeletion(){
  try{
    const channel=new BroadcastChannel("wellsaid.diary-changed");
    channel.postMessage("removed");
    channel.close();
  }catch{ /* Storage restrictions need not block local deletion. */ }
}
if(typeof BroadcastChannel!=="undefined"){
  const channel=new BroadcastChannel("wellsaid.diary-changed");
  channel.onmessage=()=>{
    stop();
    if(!working && !recording && modal.open)close();
    refresh(current?.id);
  };
}
function suspend(){
  stop();
  modal.querySelector("audio")?.pause();
  if(recording?.busy)recording.cancel("已停止收音，請重新試錄。");
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)suspend();
  else if(!modal.open && !working && calendarDay!==dayNumber(Date.now()))refresh();
});
window.addEventListener("pagehide",()=>{suspend();if(recording)close()});
window.addEventListener("hashchange",()=>{
  if(working || modal.open)return;
  originMonth=monthRoute();
  filter="all";
  refresh();
});
window.addEventListener("pageshow",e=>{if(e.persisted)refresh(current?.id)});
refresh();
