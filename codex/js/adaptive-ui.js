import {assess,enable,historyData,labels,rate,signal,themes} from "./adaptive.js";
import {dayKey} from "./course-goal.js";

const prompt={
  basics:"先找出句子裡的人和動作，再跟讀兩小段。",
  travel:"找出地點或數字，先把這個細節說清楚。",
  culture:"先抓住一個關鍵詞，再接一句感想。",
  work:"先說要做什麼，再補上時間。",
  trade:"先問清條件。還沒核准的部分，留待確認。",
  exam:"圈出熟悉的字，先猜主題再核對。"
};
export function coach(route){
  const data=historyData();
  if(data.off||!route)return null;
  const info=assess(data,route);
  return {...info,tip:prompt[route],extra:themes[route][2]};
}
export function options(){
  const off=historyData().off;
  return `<div class="ae-settings">
  <label><input type="checkbox" data-adapt ${off?"":"checked"}> 依紀錄調整練習</label>
  <p>只在這台裝置記住最近 360 筆練習與自評。關閉後暫停新增及調整，不影響原有成績、複習和七日計畫。</p>
  <small role="status">這個開關立即生效。</small></div>`;
}
export function rating(event){
  if(!event)return "";
  const quiz=event.kind==="quiz";
  const words=quiz?["有猜的","想了一下","很有把握"]:event.kind==="talk"?["跟著說","先自己說","想再挑戰"]:["需要提示","自己想出來","想再挑戰"];
  return `<div class="ae-rate" data-at="${event.at}" data-id="${event.id}" data-kind="${event.kind}" data-route="${event.route}">
    <b>${quiz?"這輪作答有多確定？":event.kind==="talk"?"剛才怎麼接話？":"這一句練得怎麼樣？"}</b> <small>選填</small>
    <div>${words.map((t,i)=>`<button type="button" data-judge="${["help","ok","more"][i]}" aria-pressed="${event.rating===["help","ok","more"][i]}">${t}</button>`).join("")}</div>
    <small role="status">${event.help?"本次已顯示示範，記為有提示練習。":"只調整練習建議，不改分數。"}</small></div>`;
}
if(typeof document!=="undefined"){
  document.addEventListener("change",e=>{
    if(!e.target.matches?.("[data-adapt]"))return;
    const on=e.target.checked;
    const ok=enable(on);
    if(!ok)e.target.checked=!on;
    e.target.closest(".ae-settings").querySelector("small").textContent=!ok?"無法儲存，請檢查瀏覽器設定。":on?"已開啟。":"已暫停，自評與近期紀錄保留。";
  });
  document.addEventListener("click",e=>{
    const button=e.target.closest?.("[data-judge]");
    if(!button)return;
    const box=button.closest(".ae-rate"),choice=button.dataset.judge;
    const row={...box.dataset,at:Number(box.dataset.at)};
    const status=box.querySelector("[role=status]");
    if(!rate(row,choice)){status.textContent="未儲存，請確認偏好設定和裝置空間。";return}
    for(const b of box.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===button));
    const event=historyData().events.findLast(x=>x.at===row.at&&x.id===row.id&&x.kind===row.kind);
    const reason={
      help:"下次會優先提醒你再練這個重點。",guided:"這次開過示範，下次先試著自己回想。",
      miss:"這輪有答錯，先看解析，再換個例子。",contrast:"你有把握，但這輪有答錯。看看哪個細節容易混淆。",
      correct:"這輪全對。原有的間隔複習照常安排。",request:"已記下你想挑戰。可以試著換個條件，不會自動升級。",self:"已記下你的自評，下次可以換個情境再試。"
    };
    status.textContent=reason[signal(event)]||"已記下你的自評。";
  });
}
export function daily(s,mins,title){
  const info=coach(s.chosen.id);
  if(!info)return {html:""};
  const {due,gap,items,needs,ready}=info;
  const back=gap>=7;
  const wants=info.latest?.rating==="more"&&!info.latest.help;
  const pending=due.find(e=>s.list.includes(e.id)&&!items.some(x=>dayKey(x.at)===dayKey()&&e.id===x.id));
  const pick=pending||(back&&info.all.find(e=>e.kind!=="listen"&&s.list.includes(e.id)));
  const conflict=pending&&signal(pending)==="contrast";
  const task=back?"好久不見，先找回熟悉的一句":conflict?"先核對有把握卻答錯的地方":needs?"今天先看示範，再跟著練":pending?"先回想，再看提示":ready||wants?"今天換個情境試試":themes[s.chosen.id][1];
  const why=back?"上次在這條路線練習已是 "+gap+" 天前。先暖身，進度仍然保留。":
    pending?title(pick.id)+" · "+labels[signal(pick)]+(needs?"。最近的短練有兩次需要提示，可以手動調整。":"。先挑一項，其他紀錄都保留。"):
    needs?"近三次短練中有兩次需要提示。你可以手動換回來。":
    ready?"最近五次短練中，跨日有至少四次自評能獨立完成。可以自己決定是否挑戰。":
    wants?"你在上次短練選了「想再挑戰」。這只是一個邀請，不會調高課程程度。":"依你選的「"+s.chosen.name+"」和每天 "+mins+" 分鐘安排。只看最近 30 天的練習，同一課同一天的同類練習只算一次。";
  const revisit=pending?.missed?.length?"上次答錯 · 第 "+pending.missed.join("、")+" 題。回課文核對，再看解析。":"";
  const time=back?Math.min(3,mins):mins;
  const steps=time===3?"先練一句就好":time===5?"回想一句，再練一段":time===10?"回想、練習、自己說":time===15?"先回想，再換條件練習":"練一堂，再回顧上次的重點";
  return {pick,back,challenge:!pending&&!needs&&!back&&(ready||wants),html:`<section class="ae-daily">
    <small>${back?"WELCOME BACK":"DAILY ENGLISH"}　/　${time} 分鐘</small>
    <strong>${task}</strong><span>${revisit||steps}</span>
    <details><summary>為什麼這樣安排？</summary><p>${why}</p></details></section>`};
}
export function strengths(paths,pref,title){
  const data=historyData(),route=pref.routes[0]||"basics";
  const all=paths.map(p=>({...p,...assess(data,p.id)})).sort((a,b)=>Number(b.id===route)-Number(a.id===route));
  const top=all[0],trend=top.trend;
  const heading=trend?"同一句，這次少了提示":top.ready?"可以試試換個情境":top.needs?"跟著提示再練一次":top.items.length?"一步一步，留下練習足跡":"從第一句開始";
  const note=trend?title(trend.id)+" · 先前看過示範，這次你自評能自己完成。":top.items.length?"近 30 天，"+top.name+"有 "+new Set(top.items.map(e=>dayKey(e.at))).size+" 天練習紀錄。":"選一條路，做完短練，再告訴我這次順不順。";
  return `<section class="ae-book" data-path="${top.id}" aria-label="My English Strengths">
    <div class="ae-hero"><img src="images/${top.art}.webp" alt="">
    <small>MY ENGLISH STRENGTHS</small><h2>我的英文手帳</h2>
    <strong>${data.off?"個人化已暫停":heading}</strong><p>${data.off?"以下保留先前紀錄。":note}</p></div>
    <p>最近 30 天　·　自評與答題分開看</p>
    ${all.map(p=>{
      const recent=p.items, last=recent[0];
      const quizzes=recent.filter(x=>x.kind==="quiz"),self=recent.filter(x=>signal(x)==="self").length;
      const played=p.all.filter(x=>x.kind==='listen'&&Date.now()-x.at<30*86400000).length;
      const recentQuiz=p.all.find(x=>x.kind==="quiz"&&recent.some(q=>q.at===x.at||q.id===x.id));
      const tag=!last?played?"播放過示範":"等待第一次練習":p.ready?"可試挑戰":p.needs?"先看提示":labels[signal(last)];
      return `<details data-path="${p.id}" ${p===top?"open":""}><summary><b>${p.name}</b><span>${tag}</span></summary>
      <div>${last?`<strong>${title(last.id)}</strong>
      <p>自評獨立完成 ${self} 次　·　有看提示 ${recent.filter(x=>x.help).length} 次</p>
      ${quizzes.length?`<p>最近一次小測　${title(recentQuiz.id)} · 答對 ${recentQuiz.right} / ${recentQuiz.total}</p>`:""}
      <p>${p.needs||["help","guided","miss","contrast"].includes(signal(last))?prompt[p.id]:themes[p.id][2]}</p>`:"<p>"+themes[p.id][1]+"。試試七日計畫的第一堂。</p>"}
      ${played?"<p>會話示範播放過 "+played+" 課次，不列入自評。</p>":""}</div></details>`;
    }).join("")}
    <footer>同一天同課同類練習合計一次。這是練習紀錄，不評斷發音或實際商務決策。<a href="#paths" class="ae-link">路線與個人偏好 →</a></footer></section>`;
}
