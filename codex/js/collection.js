import {esc,edition,dataUrl} from "./yearbook.js";
import {library,readClip,samePrompt} from "./diary-store.js";
import {cities,cityOf,cityHash,lessons} from "./conversations.js";
import {progress} from "./conversation-progress.js";
import {citySource,MONTHS_KEY} from "./journey-months.js";
import {locations} from "./journey.js";
import {dayKey,loadDaily,DAY_ARCHIVE} from "./course-goal.js";
import {monthOf,monthLabel} from "./reunion.js";
import {loadMoments,momentKey,events,outcomes} from "./moment-plan.js";

const KEY="wellsaid.collection.v1";
const kinds={city:"城市會話",business:"談判室",call:"司機來電",rehearsal:"活動彩排"};
const milestones=["點餐","問路與交通","聊天","面試","會議發言","守住商務條件","海外買家交流","英文信件","其他"];
const tabs=[["home","首頁"],["stories","成長故事"],["voice","代表作"],["pair","Then & Now"],["atlas","生活足跡"],["month","每月年鑑"],["export","紀念冊"]];
const lessonTitle=id=>lessons.find(l=>l.id===id)?.title||'';
const city=id=>cities.find(c=>c.lesson===id);
const art=c=>"images/"+c.art+"-480.webp";
const date=t=>dayKey(t);
const uid=id=>typeof id==="string"&&/^[a-f0-9-]{36}$/.test(id);
const opt=(value,label,sel)=>`<option value="${esc(value)}" ${value===sel?"selected":""}>${esc(label)}</option>`;
const button=(key,label,cls="")=>`<button type="button" data-folio="${esc(key)}" class="${cls}">${esc(label)}</button>`;
const empty=text=>`<p class="fp-quiet">${esc(text)}</p>`;
const selectCity=id=>cities.map(c=>opt(c.lesson,c.name+" · "+c.en,id)).join("");
const posted=p=>events[p.type].title+" · "+p.recorded+" · "+outcomes[p.result];
function read(key){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function state(){
  const raw=read(KEY);
  return {cover:raw.cover,stories:Array.isArray(raw.stories)?raw.stories.filter(s=>s&&uid(s.id)&&typeof s.title==="string"&&typeof s.day==="string"&&/^\d{4}-\d\d-\d\d$/.test(s.day)):[],
    best:{...raw.best},notes:{...raw.notes}};
}
export function compatible(cards,first){
  return cards.filter(c=>first&&first.id!==c.id&&samePrompt(first,c));
}
const waveform=c=>`<svg class="fp-wave" role="img" aria-label="錄音波形" viewBox="0 0 224 40">${c.peaks.map((p,i)=>{
  const h=Math.max(1,38*p/Math.max(.001,...c.peaks));
  return `<rect x="${i*4}" y="${20-h/2}" width="2.5" height="${h}" rx="1"/>`;
}).join("")}</svg>`;
export function monthly(days,lessons,cards,journal,stories,today){
  const map=new Map();
  function at(d){
    const key=d.slice(0,7);
    if(!map.has(key))map.set(key,{key,days:0,voices:0,stops:0,used:0,stories:0});
    return map.get(key);
  }
  at(today);
  for(const d of new Set(days))if(/^\d{4}-\d\d-\d\d$/.test(d)&&d<=today)at(d).days++;
  for(const [key,ids] of Object.entries(lessons)){
    if(/^\d{4}-(0[1-9]|1[012])$/.test(key)&&key<=today.slice(0,7)&&Array.isArray(ids))at(key).stops=new Set(ids.filter(id=>cityOf(id))).size;
  }
  for(const c of cards)if(date(c.time)<=today)at(monthOf(c.time)).voices++;
  for(const e of journal)if(e.recorded<=today&&e.result===0)at(e.recorded).used++;
  for(const s of stories)if(s.day<=today)at(s.day).stories++;
  return [...map.values()].sort((a,b)=>b.key.localeCompare(a.key));
}
const monthText=m=>`課程練習 ${m.days} 天 · 城市課堂 ${m.stops} 站 · 現存錄音 ${m.voices} 段 · 自述用上英文 ${m.used} 次 · 故事 ${m.stories} 篇`;
const labels=["比較敢開口","比較少看提示","能多說一點","說得更自然","還想再練"];
const pairId=(a,b)=>[a.id,b.id].sort().join("/");
export function mount(host){
  let data=state(),cards=[],journal=[],months=[],done=[],view="home",first,second,free=false,editing=null;
  let stale=false;
  let revision=0,live=true,playing,playURL,run=0,unavailable=false,book=null;
  const q=s=>host.querySelector(s);
  const card=id=>cards.find(c=>c.id===id);
  const cover=()=>city(data.cover)||cityOf(progress().last)||cities.at(-1);
  const real=s=>journal.find(p=>uid(s.event)&&p.eventId===s.event);
  const name=c=>data.best[c.id]?.title||c.title;
  const featured=()=>cards.filter(c=>data.best[c.id]);
  const status=t=>{if(live&&q(".fp-status"))q(".fp-status").textContent=t};
  function save(patch){
    if(stale){status("紀錄已變更。請回到作品集首頁重新讀取。");return false}
    const next={...data,...patch};
    try{localStorage.setItem(KEY,JSON.stringify(next));data=next;return true}
    catch{status("沒有儲存。請確認瀏覽器權限及可用空間。");return false}
  }
  function stop(){
    run++;
    if(playing){playing.pause();playing.onended=playing.onerror=null;playing=null}
    if(playURL){URL.revokeObjectURL(playURL);playURL=null}
    if(q("[data-stop]"))q("[data-stop]").hidden=true;
  }
  async function play(ids){
    stop();
    const seq=run;
    async function next(){
      if(seq!==run||!live)return;
      const id=ids.shift();
      if(!id){stop();status("回聽完成");return}
      try{
        const audio=await readClip(id);
        if(seq!==run||!live)return;
        if(playURL)URL.revokeObjectURL(playURL);
        playURL=URL.createObjectURL(audio);
        const a=playing=new Audio(playURL);
        a.onended=next;
        a.onerror=()=>{if(seq===run){stop();status("音檔無法播放。請到聲音日記檢查。")}};
        q("[data-stop]").hidden=false;
        status("正在播放 · "+date(card(id).time)+" "+name(card(id)));
        await a.play();
      }catch{if(seq===run){stop();status("這段聲音已移除或無法讀取。請重新開啟作品集。")}}
    }
    await next();
  }
  function entry(c,tag=""){
    return `<div class="fp-track"><small>${esc(tag||kinds[c.kind])}　·　${date(c.time)}　/　${c.seconds.toFixed(1)} s</small>
    <b>${esc(name(c))}</b>${waveform(c)}<div class="fp-actions">${button("play:"+c.id,"▶ 回聽")}<a href="voice-diary.html#saved-${c.id}">日記與重錄 →</a></div></div>`;
  }
  function chooseClips(selected,filter=cards){
    return opt("","先不選",selected)+filter.map(c=>opt(c.id,date(c.time)+" · "+kinds[c.kind]+" · "+name(c)+" · "+new Date(c.time).toLocaleTimeString("zh-TW")+" · "+c.slot,selected)).join("");
  }
  function hero(){
    const c=cover();
    const pinned=featured()[0];
    return `<div class="fp-cover"><img src="${art(c)}" alt="${esc(c.name)}插畫"><div><small>WELL SAID　 /　 PERSONAL EDITION</small><h1>My English<br>Portfolio</h1>
    <span>我的英文作品集</span></div></div>
    <div class="fp-bar"><span>封面 · ${esc(c.name)}</span><details><summary>換封面</summary><select data-cover aria-label="城市封面">${selectCity(c.lesson)}</select></details></div>
    <div class="fp-count">${[[done.length,"學習城市","atlas"],[unavailable?"—":cards.length,"聲音收藏","voice"],[journal.filter(p=>p.result===0).length,"用上英文","atlas"],[data.stories.length,"成長故事","stories"]].map(([n,t,id])=>`<button data-folio="${id}"><em>${n}</em>${t}</button>`).join("")}</div>
    <div class="fp-cols"><section class="fp-paper"><small>GROWTH STORIES</small><h2>${data.stories.length?"最近寫下的故事":"從一句想留住的英文開始"}</h2>
    ${data.stories.length?story(data.stories[0]):`<p>記一次練習、一段不太順利的對話，或一次終於敢開口的時刻。沒有錄音也能寫。</p>${button("new","寫第一篇故事 →","fp-primary")}`}</section>
    <section class="fp-paper"><small>MY BEST TAKES</small><h2>想再聽一次的自己</h2>${pinned?entry(pinned):empty("在代表作中選一段你喜歡的回答。只引用已收藏的聲音，不複製音檔。")}
    ${button("voice","選我的代表作 →")}<a href="voice-diary.html">打開聲音日記 →</a></section></div>
    <p class="fp-quiet">內容只保存在這台裝置的瀏覽器，沒有加密或雲端同步。共用裝置上的其他人也能開啟。清除網站資料可能失去作品，請分別保存紀念冊和錄音備份。</p>`;
  }
  function story(s){
    const event=real(s);
    const c=city(s.city);
    return `<article class="fp-story"><small>${esc(s.day)}　／　${c?esc(c.name)+" · ":""}${event?esc(outcomes[event.result]):"個人手記"}</small><h3>${esc(s.title)}</h3>
    ${s.lesson&&progress().done.includes(s.lesson)&&cityOf(s.lesson)?`<a href="conversation.html#${s.lesson}">回到${cityOf(s.lesson).name}的練習 →</a>`:""}
    ${s.before?`<h4>準備的時候</h4><p>${esc(s.before)}</p>`:""}
    ${card(s.clip)?entry(card(s.clip),"留下的聲音"):s.clip?empty("原錄音已移除或目前無法讀取。"):""}
    ${event?`<h4>活動回顧 · ${events[event.type].title}</h4><p>${esc(event.note||outcomes[event.result])}</p>`:s.event?empty("原活動回顧已移除。"):""}
    ${s.after?`<h4>現在回頭看</h4><p>${esc(s.after)}</p>`:""}
    ${s.next?`<h4>下次想說的話</h4><blockquote>${esc(s.next)}</blockquote>`:""}
    ${button("edit:"+s.id,"編輯故事")}</article>`;
  }
  function stories(){
    return `<div class="fp-bar"><h2>成長故事</h2>${button("new","＋ 寫故事","fp-primary")}</div>
    ${journal.length?`<details class="fp-paper" ${!data.stories.length?"open":""}><summary>從活動回顧開始 · ${journal.length}</summary>
    ${journal.map((p,i)=>button("from:"+i,posted(p)+" →")).join("")}</details>`:""}
    ${data.stories.map(s=>'<section class="fp-paper">'+story(s)+'</section>').join("")||empty("從今天的練習寫起，不需要先完成活動。")}
    <a href="#moment">準備下一個重要時刻 →</a>`;
  }
  function editor(){
    const s=editing;
    const event=journal[s.index];
    const matched=event&&uid(event.eventId)?cards.filter(c=>c.eventId===event.eventId):[];
    const area=(key,label,hint)=>`<label>${label}<textarea maxlength="800" rows="3" name="${key}" placeholder="${hint}">${esc(s[key])}</textarea></label>`;
    const lessons=progress().done.filter(id=>cityOf(id));
    return `<form class="fp-paper" data-story><small>FIELD NOTES　／　私人手記</small><h2>${s.id?"編輯":"寫下"}一段成長故事</h2>
    <label>篇名<input required maxlength="80" name="title" value="${esc(s.title)}" placeholder="那一天，我自己問了路"></label>
    <label>這段經歷的日期<input name="day" type="date" required max="${dayKey()}" value="${esc(s.day||dayKey())}"></label>
    <label>故事城市（選填）<select name="city">${opt("","未指定",s.city)}${selectCity(s.city)}</select></label>
    <label>曾練過的城市課程<select name="lesson">${opt("","不連結",s.lesson)}${lessons.map(id=>opt(id,cityOf(id).name+" · "+lessonTitle(id),s.lesson)).join("")}</select></label>
    ${area("before","01　我曾經怎麼準備","哪一句最不容易？")}
    <label>02　留一段自己的聲音<select name="clip">${chooseClips(s.clip)}</select></label>
    ${matched.length?'<p>這次活動有 '+matched.length+' 段已收藏的彩排。請自己選擇要引用哪一段。</p>'+matched.map(c=>button("pick:"+c.id,name(c)+" · "+date(c.time))).join(""):""}
    <label>03　連結活動回顧<select name="index">${opt(-1,"不連結",s.index)}${journal.map((p,i)=>opt(i,posted(p),s.index)).join("")}</select></label>
    <label class="fp-check"><input type="checkbox" name="real" ${s.real?"checked":""}>我確認這次在生活中使用了英文</label>
    <label>生活里程碑<select name="milestone">${milestones.map((t,i)=>opt(i,t,s.milestone??8)).join("")}</select></label>
    <p>只有勾選確認，才會列入生活足跡。選了活動回顧時，還須符合「有，我真的用到了」。</p>
    ${area("after","04　現在回頭看","當時發生了什麼？有哪裡跟想像不同？")}
    ${area("next","下次想說的英文","寫給下次的自己")}
    <button class="fp-primary">收藏這段故事</button>${button("stories","取消")}${s.id?button("delete:"+s.id,"刪除故事"):""}</form>`;
  }
  function voices(){
    return `<h2>我的代表作</h2><p>選你最想留下的回答。星號收藏與代表作分開保存。</p>
    <a href="voice-diary.html">聲音日記 · 備份與刪除 →</a>
    ${!cards.length?empty("還沒有可用的錄音。到 Mini Tape 錄下回答，再按「收藏一句到聲音日記」。"):""}
    <div class="fp-cols">${[...featured(),...cards.filter(c=>!data.best[c.id])].map(c=>{
      const saved=data.best[c.id];
      return `<section class="fp-paper">${saved?"<small>★　MY BEST TAKE</small>":""}${entry(c)}
      <details><summary>${saved?"編輯代表作":"選為代表作"}</summary>
      <form data-best="${c.id}"><label>作品名稱<input name="title" maxlength="80" required value="${esc(saved?.title||c.title)}"></label>
      <label>想留住它的原因<textarea name="why" maxlength="360">${esc(saved?.why)}</textarea></label>
      <button class="fp-primary">儲存代表作</button>${saved?button("unpin:"+c.id,"移出代表作，保留錄音"):""}</form></details>
      ${saved?.why?"<p>"+esc(saved.why)+"</p>":""}
      ${button("compare:"+c.id,"找另一段比較 →")}</section>`;
    }).join("")}</div><a href="#moment">開始一次活動彩排 →</a>`;
  }
  function compare(){
    const group=c=>free?cards.filter(v=>v.id!==c.id):compatible(cards,c);
    const a=card(first)||cards.find(c=>group(c).length)||cards[0];
    if(!a)return '<h2>Then & Now</h2>'+empty("先收藏自己的第一段錄音。")+'<a href="voice-diary.html">聲音日記 →</a>';
    const pool=group(a);
    const b=pool.find(c=>c.id===second)||pool.at(-1);
    first=a.id;second=b?.id;
    const pair=[a,b].filter(Boolean).sort((x,y)=>x.time-y.time);
    const key=b?pairId(a,b):"";
    const notes=data.notes[key]||{};
    return `<div class="fp-bar"><h2>Then & Now</h2>${button("free",free?"改用同題比較":"自由對照")}</div>
    <p>${free?"自由對照 · 題目或角色可能不同，只供回聽。":"只配對相同角色、題目、示範內容與腳本版本。錄音長度不代表程度。"}</p>
    <details class="fp-switch" ${!b||free?"open":""}><summary>選擇兩段錄音 · ${cards.length} 段可選</summary><div class="fp-cols"><label>挑一段錄音<select data-first>${chooseClips(first).replace(/^<option value="">.*?<\/option>/,"")}</select></label>
    ${b?`<label>對照錄音<select data-second>${pool.map(c=>opt(c.id,date(c.time)+" · "+name(c)+" "+new Date(c.time).toLocaleTimeString("zh-TW"),b.id)).join("")}</select></label>`:""}</div></details>
    ${!free?"<blockquote>"+esc(a.prompt||a.model)+"</blockquote>":"<p>先聽較早的一段，再聽較晚的一段。</p>"}
    <div class="fp-cols">${pair.map((c,i)=>entry(c,free?["A","B"][i]:b?["THEN","NOW"][i]:"FIRST TAKE")).join("")}</div>
    ${b?`<button class="fp-primary" data-folio="both">▶ 依錄音時間連續播放兩段</button>
    <form class="fp-paper" data-pair="${key}"><h3>回聽之後，你自己的感受</h3>
    ${labels.map((t,i)=>`<label class="fp-check"><input type="checkbox" name="tag" value="${i}" ${notes.tags?.includes(i)?"checked":""}>${t}</label>`).join("")}
    <textarea name="thought" maxlength="500" aria-label="回聽筆記" placeholder="下次想多說哪一句？">${esc(notes.thought)}</textarea><button>記下這次回聽</button></form>`:empty("還沒有符合條件的第二段。從日記重錄同一道題，收藏後再回來。")}`;
  }
  function atlas(){
    const marks=data.stories.filter(s=>s.real&&(!s.event||real(s)?.result===0));
    const places=new Set(marks.map(s=>s.city).filter(id=>city(id)));
    return `<h2>兩種足跡，一本手帳</h2>
    <div class="fp-atlas"><img src="images/journey-world.svg" alt="">${cities.map(c=>{
      const [x,y]=locations[c.lesson];
      return `<i title="${esc(c.name)}" class="${done.includes(c.lesson)?"learned":""} ${places.has(c.lesson)?"real":""}" style="left:${(180+x)/3.6}%;top:${(90-y)/1.5}%"></i>`;
    }).join("")}</div>
    <p>● 青色 · 完成過城市課程　◎ 紅圈 · 自行確認的生活經歷</p>
    <section class="fp-paper"><h3>學習足跡 · ${done.length} 城</h3>${done.map(id=>`<a href="conversation.html${cityHash(city(id))}">${city(id).name}</a>`).join("　")||"還沒有完成城市課程。"}
    <h3>生活足跡 · ${marks.length} 篇</h3>${marks.map(s=>button("edit:"+s.id,s.day+" · "+(city(s.city)?.name||"未指定城市")+" · "+milestones[s.milestone]+"／"+s.title)).join("")||empty("在故事中親自勾選生活里程碑。模擬練習不會自動取得紀念。")}
    ${button("new","新增我的經歷 →")}</section>
    <h3>活動中自述用過英文</h3>${journal.map((j,i)=>j.result===0?button("from:"+i,posted(j)):"").join("")||empty("記錄可不指定城市。")}`;
  }
  function annual(){
    const tick=(key,i,title)=>`<label class="fp-check"><input type="checkbox" name="${key}" value="${esc(i)}">${esc(title)}</label>`;
    const pair=cards.filter(c=>[first,second].includes(c.id)).sort((a,b)=>a.time-b.time);
    return `<form data-export class="fp-paper"><small>PRIVATE EDITION</small><h2>我的英文紀念冊</h2>
    <p>只有封面預先選好。錄音、筆記與文字需逐項選取，檔案沒有加密。請先確認不含客戶、公司或他人資料。</p>
    <label>本次封面<select name="art">${selectCity(cover().lesson)}</select></label>
    <h3>01　每月摘要</h3>${months.map((m,i)=>tick("month",i,monthLabel(m.key))).join("")}
    <h3>02　成長故事</h3><p>包含篇名、日期和自己寫的文字。活動原始筆記不會自動帶入。</p>
    ${data.stories.map(s=>tick("story",s.id,s.title)).join("")||empty("還沒有故事。")}
    <h3>03　聲音作品</h3><p>勾選後會嵌入本人聲音、篇名和錄音日期。另存 PDF 只保留文字。</p>
    ${featured().map(c=>tick("clip",c.id,name(c)+" · "+date(c.time))).join("")||empty("先到代表作選擇想收藏的聲音。")}
    ${pair.length===2&&samePrompt(...pair)?tick("pair","yes","同題前後錄音 · "+name(pair[0])+" ／ "+name(pair[1])):empty("到 Then & Now 挑兩段同題錄音，即可在這裡加入。")}
    <label>04　給未來自己的話（選填）<textarea name="letter" maxlength="1000"></textarea></label>
    <button class="fp-primary">先看完整內容 →</button></form>
    <div data-preview></div>`;
  }
  async function preview(form){
    const rev=++revision,f=new FormData(form),pages=[];
    const c=city(f.get("art"));
    const matches=data.stories.filter(s=>f.getAll("story").includes(s.id));
    const chosen=featured().filter(t=>f.getAll("clip").includes(t.id));
    const pair=f.has("pair")?[card(first),card(second)].sort((a,b)=>a.time-b.time):[];
    if(pair.length&&(!pair[0]||!pair[1]||!samePrompt(...pair)))return;
    const voiceSet=new Set([...chosen,...pair]);
    if([...voiceSet].reduce((n,t)=>n+t.bytes,0)>32000000){status("這次選的聲音超過 32 MB，請分冊匯出。");return}
    status("正在這台裝置整理內容…");
    const asset=await fetch(art(c));
    if(!asset.ok)throw Error("image");
    const image=await dataUrl(new Blob([await asset.arrayBuffer()],{type:"image/webp"}));
    for(const i of f.getAll("month"))pages.push({label:"MONTHLY EDITION",title:monthLabel(months[i].key),text:monthText(months[i])});
    for(const s of matches)pages.push({label:"MY STORY · "+s.day,title:s.title,text:[s.before,s.after,s.next].filter(Boolean).join("\n\n")});
    const track=async t=>({label:date(t.time)+" · "+name(t),src:await dataUrl(await readClip(t.id))});
    for(const t of chosen.filter(t=>!pair.includes(t)))pages.push({label:"BEST TAKE",title:name(t),tracks:[await track(t)]});
    if(pair.length)pages.push({label:"THEN & NOW",title:"同一題，兩次回答",tracks:await Promise.all(pair.map(track))});
    if(rev!==revision||!live)return;
    book=edition({city:c.name,art:image,pages,letter:f.get("letter").trim()});
    const preview=q("[data-preview]");
    preview.innerHTML=`<h3>這份紀念冊包含 ${pages.length} 個章節、${voiceSet.size} 段錄音</h3>
      <p>檔案只留在你的裝置。匯出後若刪除站內紀錄，已下載的檔案仍需自行管理。</p>
      <iframe title="我的英文紀念冊預覽" sandbox="allow-same-origin allow-modals"></iframe>
      <div class="fp-actions">${button("download","下載離線 HTML","fp-primary")}${button("print","列印／另存 PDF")}</div>`;
    q("iframe").srcdoc=book;
    status("");preview.scrollIntoView({block:"start"});
  }
  function clearPreview(){
    revision++;book=null;
    q("[data-preview]")?.replaceChildren();
  }
  function draw(message=""){
    if(!live)return;
    stop();clearPreview();
    const render={home:hero,stories,edit:editor,voice:voices,pair:compare,atlas,export:annual,
      month:()=>`<h2>Monthly Edition · 每月年鑑</h2><p>只統計有日期的練習、收藏與自述紀錄。較早月份可能不完整，刪除錄音後會重新計算。</p>
      <div class="fp-cols">${months.map(m=>`<article class="fp-paper fp-issue"><img src="${art(city(data.stories.find(s=>s.day.startsWith(m.key)&&city(s.city))?.city)||cover())}" alt=""><div><small>${m.key}　/　WELL SAID</small><h3>${monthLabel(m.key)}</h3><p>${monthText(m)}</p>
      ${cards.find(c=>monthOf(c.time)===m.key)?entry(cards.find(c=>monthOf(c.time)===m.key)):""}
      ${data.stories.filter(s=>s.day.startsWith(m.key)).map(s=>button("edit:"+s.id,s.title)).join("")}</div></article>`).join("")}</div>
      <p>下次可以回到最早的收藏，試著不用提示再說一次。</p>${button("pair","前後比較 →")}`}
    host.innerHTML=`<div class="fp"><div class="fp-bar"><a href="#me">← 我的手帳</a><a href="voice-diary.html">聲音日記 →</a></div>
      <nav aria-label="作品集章節">${tabs.map(([id,t])=>`<button data-folio="${id}" ${id===(view==="edit"?"stories":view)?'aria-current="page"':""}>${t}</button>`).join("")}</nav>
      <div class="fp-feedback"><span class="fp-status" role="status"></span><button hidden data-stop data-folio="stop">停止播放</button></div>
      ${unavailable?empty("目前讀不到聲音日記。文字仍可使用，請確認儲存權限。"):""}
      ${render[view]()}</div>`;
    status(message);
    const h=q("h1,h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
    window.scrollTo(0,0);
  }
  function openEdit(s={},index=-1){
    editing={...s,index};
    view="edit";draw();
  }
  function click(e){
    const key=e.target.closest("[data-folio]")?.dataset.folio;
    if(!key)return;
    const [id,arg]=key.split(":");
    if(tabs.some(([k])=>k===id)){view=id;if(stale){stale=false;refresh()}else draw();return}
    if(id==="play")return play([arg]);
    if(id==="stop"){stop();status("");return}
    if(id==="both")return play([card(first),card(second)].sort((a,b)=>a.time-b.time).map(c=>c.id));
    if(id==="new")return openEdit();
    if(id==="from"){
      const p=journal[arg];
      return openEdit({day:p.recorded,title:events[p.type].title+" · 活動後記"},+arg);
    }
    if(id==="pick"){q('[name=clip]').value=arg;status("已選這段聲音，儲存後才會連結。");return}
    if(id==="edit"){
      const s=data.stories.find(x=>x.id===arg);
      return openEdit(s,journal.indexOf(real(s)));
    }
    if(id==="delete"&&confirm("刪除這篇故事和它的文字？原錄音與活動回顧保留。")&&save({stories:data.stories.filter(s=>s.id!==arg)})){view="stories";draw()}
    if(id==="unpin"){
      const best={...data.best};delete best[arg];
      if(save({best}))draw("已移出代表作。原錄音仍在日記。");
    }
    if(id==="compare"){first=arg;second=null;free=false;view="pair";draw()}
    if(id==="free"){free=!free;second=null;draw()}
    if(id==="print"&&book)q("iframe").contentWindow.print();
    if(id==="download"&&book){
      const url=URL.createObjectURL(new Blob([book],{type:"text/html;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download="Well-Said-Yearbook.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
  }
  function submit(e){
    e.preventDefault();
    const form=e.target,f=new FormData(form);
    const value=k=>String(f.get(k)||"").trim();
    if(form.hasAttribute("data-export"))return preview(form).catch(()=>status("預覽無法完成。請確認封面已連網載入、錄音仍在，再重試。"));
    if(form.hasAttribute("data-story")){
      const index=Number(f.get("index")),event=journal[index];
      if(!value("title")){status("請為故事寫一個篇名。");return}
      if(event&&event.result!==0&&f.has("real")){status("這張回顧未確認實際用過英文。請取消勾選，或改選其他回顧。");return}
      if(event&&!uid(event.eventId)){
        // Legacy journal entries acquire an ID only on an explicit link. Never guess by date.
        const raw=read(momentKey);
        const old=raw.journal?.[index];
        if(!old||JSON.stringify(old)!==JSON.stringify(event)){status("活動紀錄有變動，請重新整理後再選。");return}
        old.eventId=crypto.randomUUID();
        try{localStorage.setItem(momentKey,JSON.stringify(raw));event.eventId=old.eventId}
        catch{status("無法連結這筆活動，請檢查儲存空間。");return}
      }
      const s={id:editing.id||crypto.randomUUID(),title:value("title"),city:value("city"),day:value("day"),lesson:value("lesson"),
        clip:value("clip"),event:event?.eventId||"",before:value("before"),after:value("after"),next:value("next"),
        real:f.has("real"),milestone:Number(f.get("milestone"))};
      if(save({stories:[s,...data.stories.filter(x=>x.id!==s.id)]})){view="stories";refresh("已收藏這段故事。")}
    }
    if(form.dataset.best&&value("title")){
      if(save({best:{...data.best,[form.dataset.best]:{title:value("title"),why:value("why")}}}))draw("已加入代表作。");
    }
    if(form.dataset.pair&&save({notes:{...data.notes,[form.dataset.pair]:{tags:f.getAll("tag").map(Number),thought:value("thought")}}}))draw("回聽筆記已儲存在本機。");
  }
  function change(e){
    if(e.target.matches("[data-cover]")&&save({cover:e.target.value}))draw();
    if(e.target.matches("[data-first]")){first=e.target.value;second=null;draw()}
    if(e.target.matches("[data-second]")){second=e.target.value;draw()}
    if(e.target.closest("[data-export]"))clearPreview();
  }
  async function refresh(message=""){
    const rev=++revision;
    let clips=[];
    try{clips=await library(true);unavailable=false}catch{unavailable=true}
    if(!live||rev!==revision)return;
    data=state();cards=clips;
    journal=loadMoments().journal;
    done=[...new Set(progress().done.map(x=>cityOf(x)?.lesson).filter(Boolean))];
    const archive=read(DAY_ARCHIVE);
    const days=Object.entries(loadDaily().days).filter(([,n])=>n>0).map(([d])=>d);
    months=monthly([...days,...(Array.isArray(archive)?archive:[])],read(MONTHS_KEY),cards,journal,data.stories,dayKey());
    draw(message);
  }
  function visibility(){
    if(document.hidden)stop();
    else if(!channel)changed({});
  }
  function changed(e){
    if(!e.key||[KEY,momentKey,"wellsaid.diary.changed"].includes(e.key)){
      stop();clearPreview();
      if(view==="edit"){stale=true;status("其他分頁已更新資料。請重新進入故事再編輯。");return}
      refresh("已更新本機紀錄。");
    }
  }
  const restored=e=>{if(e.persisted)refresh()};
  const input=e=>{if(e.target.closest("[data-export]"))clearPreview()};
  host.addEventListener("click",click);
  host.addEventListener("submit",submit);
  host.addEventListener("change",change);
  host.addEventListener("input",input);
  let channel;
  try{channel=new BroadcastChannel("wellsaid.diary.changed");channel.onmessage=()=>changed({})}catch{}
  window.addEventListener("storage",changed);
  window.addEventListener("pageshow",restored);
  window.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",visibility);
  function release(){
    live=false;channel?.close();stop();clearPreview();observer.disconnect();
    host.removeEventListener("click",click);
    host.removeEventListener("submit",submit);
    host.removeEventListener("change",change);
    host.removeEventListener("input",input);
    window.removeEventListener("storage",changed);
    window.removeEventListener("pageshow",restored);
    window.removeEventListener("pagehide",stop);
    document.removeEventListener("visibilitychange",visibility);
  }
  const observer=new MutationObserver(()=>{if(!host.isConnected)release()});
  observer.observe(host.parentElement,{childList:true});
  refresh();
  return release;
}
