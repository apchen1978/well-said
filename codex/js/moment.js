import {countCached,downloadAll} from "./offline.js";
import {events,groupOf,loadMoments,momentKey,remaining,countdown,itinerary,practiced,outcomes,cues} from "./moment-plan.js";
import {clip,scenes} from "./moment-scenes.js";
import {historyData} from "./adaptive.js";
import {cities} from "./conversations.js";
import {dayKey} from "./course-goal.js";
import {dailyGoal,preferences,practiceRate} from "./learning-prefs.js";
import {rehearsal} from "./moment-tape.js";

const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(key,text,main="")=>`<button type="button" data-rl="${key}" class="${main}">${text}</button>`;
const img=type=>`<img src="images/${events[type].art}-480.webp" alt="">`;
const option=(key,text,selected)=>`<option value="${key}" ${key===selected?"selected":""}>${text}</option>`;
const result=p=>outcomes[p.result];
const place=p=>cities.find(c=>c.lesson===p.city);
const caption=p=>place(p)?.name||events[p.type].title;
const stats=p=>p.done.length+" / "+scenes[groupOf(p)].length+" 項練過";
const stamp=p=>`<article class="rl-stamp" data-theme="${p.type}">${img(p.type)}<div><small>I USED IT　·　${p.recorded}</small><h3>${caption(p)}</h3><p>${result(p)}</p>${p.note?`<details><summary>自己的筆記</summary><p>${esc(p.note)}</p></details>`:""}</div></article>`;
export function momentDoor(){
  const {plan:p}=loadMoments();
  return `<a class="rl-door" href="#moment"><span><small>MY NEXT MOMENT</small><b>${p?caption(p)+" · "+countdown(remaining(p)):"旅行、面試、出差與展會"}</b></span><span>${p?"接著準備":"選情境"} →</span></a>`;
}
export function momentLetters(){
  const {journal}=loadMoments();
  return journal.length?`<section class="rl"><h2>用上英文的時刻</h2>${stamp(journal[0])}<a href="#moment">查看活動與回顧 →</a></section>`:"";
}
const scenarios=[
 ["隨意參觀","I’m just looking around.",["Can I have your contact details?","Take your time. What caught your eye?"],["I’d rather browse first.","I like the texture of this fabric."],["先尊重對方的節奏，不急著索取個資。","接著詢問用途，不假設對方要下單。"]],
 ["專案採購","Is this fabric suitable for a hotel?",["Which tests are required for your project?","Absolutely. We can guarantee it."],["Can you send a report for this exact model?","So you’re confirming compliance in writing?"],["先取得要求，核對產品型號、用途和有效報告，才能回覆。","這句超出已知證據。先撤回保證，再說明需要核對的文件。"]],
 ["比價買家","Can you match a price that’s twelve percent lower?",["Yes, we can match that.","Could we check the specifications and terms first?"],["Great. Can you send the revised quote now?","Their price is for a larger order."],["這聽起來已同意降價。先澄清尚未核准，再確認數量及條件。","先比較同規格、數量、運費與付款方式。送審仍不代表核准。"]]
];
const email={
  show:"Thank you for visiting our booth.\n\nCould you confirm the intended use, quantity and delivery location? We still need to verify specifications, sample costs and timing. No price or delivery date has been agreed.\n\nBest regards,",
  buy:"Thank you for your time at the show.\n\nPlease send the specifications, test reports and a written quotation including freight. This is an inquiry only. Please do not start production.\n\nBest regards,",
  business:"Thank you for the meeting.\n\nMy understanding is that the schedule is still under review. Could you confirm the outstanding specifications and who will send them?\n\nBest regards,"
};
const prep={
  travel:"地點、時間、特徵都換成自己的。連線不穩時，先把要用的句子存進隨身卡。",
  business:"把紀錄分成 discussed 已討論、pending 待確認、requested 已申請、approved 已核准、agreed 雙方已同意。每項註明負責人與日期。",
  interview:"用真實經歷，不需要填個資。例句只示範結構，不要套用不屬於你的成果。",
  show:"示範情境彼此獨立。報價、樣品與交期都要分清已知事實、客戶要求和仍待核准的條件。"
};
const question=(type,i)=>scenes[type][i][0];
const promptAudio=(g,i)=>btn("listen:"+g+":"+i+":0","▶ 聽對方");
const voice=(g,i)=>btn("listen:"+g+":"+i+":1","▶ 示範")+btn("listen:"+g+":"+i+":1:slow","慢速");
export function mountMoment(host){
  const data=loadMoments();
  let draft,view=data.plan?"plan":"index",previous=view,idx=0,active=null,modal=null,disposed=false;
  const q=s=>host.querySelector(s);
  const status=text=>{if(!disposed&&q(".rl-status"))q(".rl-status").textContent=text};
  const save=(changes)=>{
    try{localStorage.setItem(momentKey,JSON.stringify({...data,...changes}));Object.assign(data,changes);return true}
    catch{status("未能儲存。請確認瀏覽器有足夠空間，或先使用示範練習。");return false}
  };
  function setup(type){
    const d=new Date();d.setDate(d.getDate()+7);
    draft={type,date:dayKey(d),focus:0,role:0,minutes:dailyGoal(),city:"",done:[]};
    view="setup";draw();
  }
  function settings(){
    const spec=events[draft.type],list=scenes[groupOf(draft)];
    return `<header class="rl-photo">${img(draft.type)}<div><small>${spec.en}</small><h1>${spec.title}</h1></div></header>
      <form class="rl-form">
      <label>哪一天要用英文？<input type="date" name="date" required value="${draft.date}"></label>
      ${draft.type==="travel"?`<label>目的地<select name="city">${option("","先練通用旅行英文",draft.city)}${cities.map(c=>option(c.lesson,c.name,draft.city)).join("")}</select></label>`:""}
      <label>我的角色<select name="role">${spec.roles.map((r,i)=>option(i,r,draft.role)).join("")}</select></label>
      <label>最想先準備什麼？<select name="focus">${list.map((s,i)=>option(i,s[0],draft.focus)).join("")}</select></label>
      <label>每天有多少時間？<select name="minutes">${[3,5,10,15,20].map(m=>option(m,m+" 分鐘",draft.minutes)).join("")}</select></label>
      <p class="rl-note">日期用於安排優先順序。只存在這台裝置，不會覆蓋七日計畫。一次準備一個活動。</p>
      <button class="rl-main">排好我的準備計畫 →</button></form>`;
  }
  function library(){
    return `<div class="rl-title"><small>ENGLISH FOR REAL LIFE</small><h1>下一次，在哪裡用英文？</h1><p>選個情境，為真正要開口的那天練習。</p></div>
      <div class="rl-covers">${Object.entries(events).map(([key,s])=>`<button data-rl="new:${key}">${img(key)}<span><small>${s.en}</small><b>${s.title} ↗</b>${s.hint}</span></button>`).join("")}</div>
      <a href="#today">我只想每天練英文 →</a>`;
  }
  function meeting(p){
    const group=groupOf(p);
    return `<section class="rl-paper"><h1>展後與會後信件</h1><p>依真實紀錄改寫。未同意的事項勿寫成共識，寄送前確認聯絡許可。</p>
      <details><summary>寄出前 · 四件事</summary><ul><li>哪些只是討論，哪些已有書面共識？</li><li>數量、規格、幣別、指定交貨地點是否清楚？</li><li>折扣、授信、樣品費或交期是否仍待確認？</li><li>由誰在何時回覆？對方同意後續聯繫了嗎？</li></ul></details><label>英文草稿<textarea rows="10" maxlength="3000" name="mail">${esc(p.mail??email[group])}</textarea></label>
      ${btn("save-mail","把草稿留在這台裝置","rl-main")}<p class="rl-note">不會寄信。請避免填入客戶個資或機密。</p></section>`;
  }
  function simulation(){
    return `<h1>展位上的三位訪客</h1><p>選一句回應，看看對方怎麼接。固定分支練習，不代表已達成交易。</p>${scenarios.map(([name,line,answers],n)=>`<section class="rl-paper"><small>VISITOR 0${n+1}　/　${name}</small><blockquote>${line}</blockquote>
      ${answers.map((x,k)=>btn("choice:"+n+":"+k,x)).join("")}<div id="reply${n}" aria-live="polite"></div></section>`).join("")}${btn("plan","回準備計畫")}`;
  }
  function plan(p){
    const spec=events[p.type],g=groupOf(p),list=scenes[g],city=place(p);
    const {days,next,upcoming,extra,used,limit,light,relevant}=itinerary(p,historyData());
    const start=next!==undefined&&days>0;
    const art=city?`<img src="images/${city.art}-480.webp" alt="">`:img(p.type);
    const action=days<0?btn("journal","今天真的用到了嗎？ →","rl-main"):days===0?btn("pocket","打開隨身英文卡 →","rl-main"):start?btn("lesson:"+next,used>=limit?"今天已練完，想多練一項 →":"開始練習 →","rl-main"):btn("tape","最後彩排 →","rl-main");
    const sessionDate=index=>{
      const date=new Date();
      date.setDate(date.getDate()+Math.floor((index+used)/limit));
      return (date.getMonth()+1)+"/"+date.getDate();
    };
    const row=(i,index)=>`<button class="rl-stop" data-rl="lesson:${i}"><em>${p.done.includes(i)?"✓":String(index+1).padStart(2,"0")}</em><span>${list[i][0]}<small>${p.done.includes(i)?"再練一次":days<=0?"自由練習":index+used<limit?"今天":sessionDate(index)+" · 建議練習"}</small></span>→</button>`;
    return `<header class="rl-photo">${art}<div><small>${spec.en}　／　${spec.roles[p.role]}</small><h1>${caption(p)} · ${countdown(days)}</h1><span>${p.date}　·　${stats(p)}</span><div class="rl-progress" aria-hidden="true">${list.map((_,i)=>'<i class="'+(p.done.includes(i)?"marked":"")+'"></i>').join("")}</div></div></header>
      <div class="rl-columns"><div><section class="rl-paper rl-today">
      <small>${days<0?"AFTER THE EVENT":days===0?"ON THE DAY":"TODAY　／　"+p.minutes+" 分鐘"}</small>
      <h2>${days<0?"留下一段自己的回憶":days===0?"先帶上你需要的句子":!start?"準備項目都練過了":list[next][0]}</h2>
      <p>${days<0?"記下真的說過的話，或下次想學的一句。":days===0?"當天不用趕進度。把重點句放大、慢聽，或先做一次口頭暖身。":!start?"試著不看示範，回答五個問題。":list[next][5]}</p>
      ${action}
      <details><summary>為什麼這樣安排？</summary><p>先排你選的「${question(g,p.focus)}」，接著考慮近期需要提示的相關課程和角色。每天建議 ${limit} 項，錯過的日子不累加。</p>
      ${relevant.length?"<p>從近期練習排入："+[...new Set(relevant)].map(i=>question(g,i)).join("、")+"。</p>":""}
      ${light?"<p>近期短練需要較多提示，會先展開示範。</p>":""}</details>
      </section>
      <button class="rl-dark" data-rl="tape"><small>MINI TAPE　/　05</small><b>最後彩排　→</b><span>五個獨立提問 · 回聽、重錄與下載</span></button>
      ${g==="show"?btn("visitors","三位訪客 · 選一句看反應 →"):""}
      ${email[g]?btn("mail","擬一封英文跟進信 →"):""}
      ${city?`<a class="rl-more" href="conversation.html#${city.lesson}">走進${city.name} · 當地會話 →</a>`:""}
      ${p.type==="interview"?'<a class="rl-more" href="#learn/biz/intro">練習一段自我介紹 →</a>':""}
      ${p.type==="business"?'<a class="rl-more" href="#learn/biz/warmup">會前暖身 →</a>':""}
      ${g==="show"?'<a class="rl-more" href="negotiation.html?ep=4">另一筆交易 · 練付款條件 →</a>':""}
      ${days>=0?btn("journal","I used it! · 活動回顧"):""}
      </div><section class="rl-paper"><small>FIELD NOTES　/　${p.done.length} OF ${list.length}</small>
      <h2>準備清單</h2><p>${cues[p.type][p.role]}</p><p class="rl-note">${prep[p.type]}</p>
      ${upcoming.map(row).join("")}
      ${extra.length?`<details><summary>有空再練 · ${extra.length} 項</summary>${extra.map(i=>btn("lesson:"+i,question(g,i))).join("")}</details>`:""}
      ${p.done.length?`<details><summary>練過的項目 · ${p.done.length}</summary>${p.done.map(row).join("")}</details>`:""}
      ${btn("edit","調整日期與設定")}${btn("index","換一個活動")}${btn("remove","結束並移除這份計畫")}
      </section></div>`;
  }
  function saveCard(g,i){
    const key=g+"-"+i;
    return btn("keep:"+key,data.pocket.includes(key)?"✓ 已收藏 · 移除":"＋ 收藏到隨身英文卡");
  }
  function lesson(p){
    const g=groupOf(p),row=scenes[g][idx],advice=itinerary(p,historyData());
    return `<div class="rl-lesson"><small>${events[p.type].en}　／　${events[p.type].roles[p.role]}</small><h1>${row[0]}</h1>
    <p>${row[5]}</p>
    ${p.type==="interview"&&idx===0?`<section class="rl-paper"><b>先選自介長度</b><div class="rl-row">${[15,30,60].map(n=>btn("seconds:"+n,n+" 秒")).join("")}</div><p data-outline>30 秒 · 目前的方向、具體例子、為何應徵。</p><p>${cues.interview[p.role]}</p></section>`:""}
    <section class="rl-paper"><small>01　／　先聽對方</small><blockquote>${row[1]}</blockquote>${promptAudio(g,idx)}
    <details ${preferences().translation==="both"?"open":""}><summary>中文提示</summary>${row[2]}</details></section>
    <section class="rl-paper"><small>02　／　換你回應</small><p>${advice.light?"先跟讀，再換成自己的說法。":p.minutes===3?"先說一句就好。":"先不看答案，試著說出自己的版本。"}</p>
    <details ${advice.light?"open":""}><summary>看一種回答</summary><blockquote>${row[3]}</blockquote><p>${row[4]}</p><div class="rl-row">${voice(g,idx)}</div></details>
    ${g==="business"&&idx===2?`<details><summary>同一個變化，換三種練法</summary><p>簡短接話</p><blockquote>Of course. Let’s start with delivery.</blockquote><p>確認需求</p><blockquote>Which delivery date are you working toward?</blockquote><p>守住承諾界線</p><blockquote>We can review the target date today, but I’ll need to check capacity before confirming it.</blockquote></details>`:""}
    ${saveCard(g,idx)}
    ${p.minutes>=10?"<p>"+cues[p.type][p.role]+"</p>":""}</section>
    ${btn("done",p.done.includes(idx)?"再練完成 · 回計畫":"這一項我練過了 →","rl-main")}
    ${row[6]?`<a class="rl-more" href="conversation.html#${row[6]}">延伸練習 · 另一段會話 →</a>`:""}</div>`;
  }
  function pocket(){
    return `<h1>隨身英文卡</h1><p>先連網下載。文字隨程式離線保存，音檔可逐句確認。</p>
    ${data.pocket.length?btn("download","下載收藏的問答音檔","rl-main"):"<p>還沒有收藏。打開準備清單，挑一句想帶走的英文。</p>"}
    ${Object.entries(events).map(([type,spec])=>{
      const keys=data.pocket.filter(k=>k.startsWith(type+"-")||(type==="show"&&k.startsWith("buy-")));
      return keys.length?`<h2>${spec.title}</h2>`+keys.map(k=>{
        const [g,n]=k.split("-"),r=scenes[g][n];
        return `<section class="rl-paper"><small>${r[0]}　·　<span data-cache="${k}">檢查中</span></small><blockquote>${r[3]}</blockquote><p>${r[4]}</p>
        <div class="rl-row">${voice(g,n)}</div>${btn("large:"+k,"放大給對方看")}${saveCard(g,n)}</section>`
      }).join(""):"";
    }).join("")}`;
  }
  function journal(p){
    return `<h1>今天真的用到了嗎？</h1><p>${caption(p)}　·　只記下你自己確認的經歷。</p>
    <form class="rl-form"><fieldset><legend>這一次，我…</legend>${outcomes.map((t,i)=>`<label><input type="radio" required name="result" value="${i}"> ${t}</label>`).join("")}</fieldset>
    <label>想留給自己的話（選填）<textarea name="note" maxlength="360" rows="4" placeholder="哪一句派上用場？哪句還想再練？"></textarea></label>
    <p>存入 My English Journey，結束這份準備計畫。未另存的草稿與錄音不會收進手帳。</p><button class="rl-main">收藏回顧，回到我的手帳 →</button></form>`;
  }
  function stop(){
    if(active){active.pause();active.onended=active.onerror=null;active=null}
    const b=q("[data-playing]");
    if(b){b.textContent=b.dataset.playing;delete b.dataset.playing}
  }
  async function checkCards(){
    for(const el of host.querySelectorAll("[data-cache]")){
      const [g,n]=el.dataset.cache.split("-");
      el.textContent=(await countCached([clip(g,n),clip(g,n,1)],window.caches).catch(()=>0)===2)?"已可離線播放":"需要連線";
    }
  }
  function draw(message=""){
    stop();
    const p=data.plan;
    const body=view==="index"?library():view==="plan"?plan(p):view==="setup"?settings():view==="lesson"?lesson(p):view==="pocket"?pocket():view==="mail"?meeting(p):view==="visitors"?simulation():journal(p);
    host.innerHTML=`<div class="rl" data-theme="${view==="setup"?draft.type:p?.type||"travel"}">
      <div class="rl-nav">${btn("back","← "+(view==="pocket"?"返回":view==="plan"||view==="index"&&!p?"今日":!p?"選情境":"回計畫"))}
      ${view!=="pocket"?btn("pocket","隨身卡 · "+data.pocket.length):""}</div>
      <div role="status" class="rl-status">${message}</div>${body}
      ${data.journal.length&&["index","plan"].includes(view)?`<details><summary>過去的回顧 · ${data.journal.length}</summary>${data.journal.map((x,i)=>stamp(x)+btn("forget:"+i,"刪除這張回顧")).join("")}</details>`:""}
      <p class="rl-note">本機練習　·　示範人物與交易均為虛構。語音為合成配音。</p></div>`;
    const heading=q("h1");
    heading.tabIndex=-1;heading.focus({preventScroll:true});window.scrollTo(0,0);
    if(view==="pocket")checkCards();
  }
  function readForm(){
    const form=q("form");
    const f=new FormData(form);
    const old=groupOf(draft);
    Object.assign(draft,{date:f.get("date"),minutes:+f.get("minutes"),city:f.get("city")||"",role:+f.get("role"),focus:+f.get("focus")});
    if(groupOf(draft)!==old){
      draft.focus=0;
      form.elements.namedItem("focus").innerHTML=scenes[groupOf(draft)].map((s,i)=>option(i,s[0],0)).join("");
    }
  }
  function submit(e){
    if(!host.contains(e.target))return;
    e.preventDefault();
    if(view==="setup"){
      readForm();
      if(data.plan&&(!draft.edit||groupOf(draft)!==groupOf(data.plan))&&!confirm("要替換目前計畫？原計畫的進度與草稿將移除，隨身卡和七日路線會保留。"))return;
      if(draft.edit&&groupOf(draft)!==groupOf(data.plan))Object.assign(draft,{done:[],day:null,used:0,mail:null});
      if(!draft.eventId||draft.role!==data.plan?.role||draft.city!==data.plan?.city)draft.eventId=crypto.randomUUID();
      delete draft.edit;
      if(save({plan:draft})){view="plan";draw()}
    }else if(view==="journal"){
      const f=new FormData(e.target),{mail,...record}=data.plan;
      const entry={...record,eventId:record.eventId||crypto.randomUUID(),recorded:dayKey(),result:+f.get("result"),note:f.get("note").trim()};
      if(save({plan:null,journal:[entry,...data.journal]}))location.hash="me";
    }
  }
  const change=e=>{if(view==="setup")readForm()};
  async function choose(e){
    const b=e.target.closest("[data-rl]");
    if(!b||!host.contains(b))return;
    const [action,v,n,k,speed]=b.dataset.rl.split(":");
    const p=data.plan,playing=b.hasAttribute("data-playing");
    stop();
    if(action==="listen"){
      if(playing)return;
      const player=active=new Audio(clip(v,n,k));
      player.playbackRate=speed==="slow" ? .72 : practiceRate();
      b.dataset.playing=b.textContent;b.textContent="■ 停止";
      player.onended=()=>{if(active===player){stop();checkCards()}};
      try{await player.play()}catch{if(active===player){stop();status("播放失敗，請連網重試。")}}
      return;
    }
    if(action==="new")return setup(v);
    if(action==="edit"){draft={...p,edit:true};view="setup"}
    if(action==="back"){
      if(view==="pocket")view=previous;
      else if(view==="plan"||view==="index"&&!p){location.hash="today";return}
      else view=p?"plan":"index";
    }
    if(action==="pocket"){previous=view;view="pocket"}
    if(["mail","plan","visitors","journal","index"].includes(action))view=action;
    if(action==="lesson"){idx=Number(v);view="lesson"}
    if(action==="done"){
      if(save({plan:practiced(p,idx)})){view="plan";draw("已記下這次練習。七日課程進度不變。")}return;
    }
    if(action==="keep"){
      const y=window.scrollY;
      if(save({pocket:data.pocket.includes(v)?data.pocket.filter(x=>x!==v):[...data.pocket,v]})){
        draw();window.scrollTo(0,y);
      }
      return;
    }
    if(action==="large"){
      const [g,i]=v.split("-");
      const d=document.createElement("dialog");
      d.className="rl rl-large";d.innerHTML="<blockquote lang=en>"+scenes[g][i][3]+"</blockquote><form method=dialog><button>關閉</button></form>";
      document.body.append(d);d.onclose=()=>d.remove();d.showModal();modal=()=>d.close();return;
    }
    if(action==="download"){
      b.disabled=true;b.textContent="下載中…";
      const urls=data.pocket.flatMap(key=>{
        const [g,i]=key.split("-");
        return [clip(g,i),clip(g,i,1)];
      });
      const {failed}=await downloadAll(urls,{cacheStorage:window.caches}).catch(()=>({failed:urls.length}));
      if(b.isConnected){
        b.disabled=false;b.textContent=failed?"部分音檔未下載 · 再試一次":"已下載 · 重新檢查";
        checkCards();
      }
      return;
    }
    if(action==="seconds"){
      q("[data-outline]").textContent=v+" 秒 · "+({15:"身分加一個專長。",30:"目前的方向、具體例子、為何應徵。",60:"加上實際遇到的困難、做法、結果與職缺的關聯。"}[v]);return;
    }
    if(action==="choice"){
      const scene=scenarios[v];
      q("#reply"+v).innerHTML="<blockquote>"+scene[3][n]+"</blockquote><p>"+scene[4][n]+"</p>";return;
    }
    if(action==="save-mail"){
      if(save({plan:{...p,mail:q("textarea").value}})){view="plan";draw("已儲存本機草稿，沒有寄信。")}return;
    }
    if(action==="tape"){
      if(!p.eventId){
        const plan={...p,eventId:crypto.randomUUID()};
        if(!save({plan}))return;
        p.eventId=plan.eventId;
      }
      modal=rehearsal(groupOf(p),itinerary(p,historyData()).rehearsal,practiceRate(),finished=>{
        modal=null;
        if(finished)status("已走完五題。回想一下，哪一句最想再練？");
      },p);
      return;
    }
    if(action==="remove"){
      if(!confirm("移除目前活動、準備進度及信件草稿？不影響七日計畫。")||!save({plan:null}))return;
      view="index";
    }
    if(action==="forget"&&(!confirm("刪除這張回顧與筆記？")||!save({journal:data.journal.filter((x,i)=>i!==+v)})))return;
    draw();
  }
  const hidden=()=>{if(document.hidden)stop()};
  host.addEventListener("click",choose);host.addEventListener("submit",submit);host.addEventListener("change",change);
  document.addEventListener("visibilitychange",hidden);
  const midnight=setInterval(()=>{
    if(view==="plan"&&!modal&&!document.hidden&&dayKey()!==last){last=dayKey();draw()}
  },30000);
  let last=dayKey();
  draw();
  function release(){
    if(disposed)return;
    disposed=true;observer.disconnect();clearInterval(midnight);stop();modal?.();
    host.removeEventListener("click",choose);host.removeEventListener("submit",submit);host.removeEventListener("change",change);
    document.removeEventListener("visibilitychange",hidden);
  }
  const observer=new MutationObserver(()=>{if(!host.isConnected)release()});
  observer.observe(host.parentElement,{childList:true});
  return release;
}
