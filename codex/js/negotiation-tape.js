import {voiceActions as words,markVoice,todayText} from "./voice-day.js";
import { BUYER_CALLS, remember } from "./buyer-call.js";
import { loadDaily, saveDaily, addMinutes, lessonMinutes } from "./course-goal.js";
import { MiniTape, canRecordTape, canMixTape } from "./mini-tape.js";
import { reflection, coaching, goals, tags, focusRound, promptAt, callSources } from "./tape-coaches.js";
import * as audio from "./audio.js";

const icon = `<svg aria-hidden="true" viewBox="0 0 52 36" width="42" height="30" fill="none" stroke="currentColor" stroke-width="1.7">
  <rect x="1" y="1" width="50" height="34" rx="5"/><rect x="6" y="6" width="40" height="17" rx="8"/>
  <circle cx="15" cy="14.5" r="4.5"/><circle cx="37" cy="14.5" r="4.5"/><path d="M22 14h8M10 35l3-7h26l3 7"/>
</svg>`;
const subjects=["降價一成","延誤與色差","索樣與驗貨","付款條件"];
const agenda={
  david:["兩份報價","議價空間","最終價格"],
  rahul:["延遲與色差","補救安排","損失與補償"],
  thandiwe:["樣品與大貨","驗貨方式","寄樣安排"],
  charlotte:["付款期限","付款條件","訂金安排"]
};
const modes=[
  ["引導練習","Guided","看中英字幕和提示，再開口。",30],
  ["實戰談判","Negotiation","先聽再說，錄完才看文字。",30],
  ["限時挑戰","Pressure Test","無字幕，每輪錄音限時 15 秒。",15]
];
const number=n=>String(n+1).padStart(2,"0");
const face=(id,kind)=>`images/call-${id}${kind ? kind==="stall"?"-skeptical":"-open":""}.webp`;
const btn=(key,label,css="")=>`<button type="button" data-nt="${key}" class="${css}">${label}</button>`;
export const sceneBuyer=n=>Object.keys(BUYER_CALLS).find(id=>BUYER_CALLS[id].scene===n);

export function tapeEntry(id) {
  const buyer=BUYER_CALLS[id];
  return `${icon}<span><b lang="en">Negotiation Mini Tape</b>
    <small>和 ${buyer.name.split(" ")[0]} 練口說 · 三回合錄音與雙教練復盤</small></span><strong>開始練習　↗</strong>`;
}

// The analyser observes an already granted recording stream. Never monitor
// the speaker or connect microphone input to the audio output.
function liveMeter(stream, canvas) {
  let context,frame;
  try {
    context=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
    const source=context.createMediaStreamSource(stream);
    const analyser=context.createAnalyser();
    analyser.fftSize=1024;
    source.connect(analyser);
    const data=new Float32Array(analyser.fftSize);
    const pen=canvas.getContext("2d");
    const levels=new Float32Array(64);
    function draw(){
      analyser.getFloatTimeDomainData(data);
      const power=data.reduce((sum,n)=>sum+n*n,0)/data.length;
      levels.copyWithin(0,1);
      levels[63]=Math.min(1,Math.sqrt(power)*6);
      pen.clearRect(0,0,512,64);
      pen.fillStyle="#f5c989";
      levels.forEach((level,i)=>{
        const h=Math.max(2,level*62);
        pen.fillRect(i*8,32-h/2,5,h);
      });
      frame=requestAnimationFrame(draw);
    }
    draw();
  } catch { canvas.hidden=true; }
  return ()=>{cancelAnimationFrame(frame);context?.close().catch(()=>{});};
}

export function openNegotiationTape(id) {
  const buyer=BUYER_CALLS[id], first=buyer.name.split(" ")[0], topics=goals(id);
  const dialog=document.createElement("dialog");
  dialog.className="nt";
  dialog.setAttribute("aria-label","Negotiation Mini Tape · "+buyer.name);
  const events=new AbortController();
  const q=selector=>dialog.querySelector(selector);
  let page="setup", mode=1, round=0, began=0, closed=false, confirmExit=false;
  let playing="", generation=0, message="", stopMeter, failed=false;
  const picks=[], revisions=new Map(), notes=new Map();
  // Original rounds never change after submission. Only promote a new B
  // once recording validation AND the learner's second choice are complete.
  const original=new MiniTape(onRecord,30);
  const draft=new MiniTape(onRecord,30);
  const pair=new MiniTape();
  original.onSaved=draft.onSaved=i=>markVoice("negotiation:"+id+":"+i);
  const recorder=()=>page==="retry"?draft:original;
  const busy=()=>original.busy||draft.busy||pair.busy;
  const take=()=>recorder().takes.get(round);
  const prompt=()=>promptAt(id,picks,round);
  const coach=()=>coaching(id,round,picks[round]);
  const retry=()=>revisions.get(round);
  const replay=()=>coaching(id,round,retry().kind);
  const fullLink=()=>original.wavUrl
    ? `<a download="Well-Said-${id}-original.wav" href="${original.wavUrl}">↓ 原談判 WAV</a>`
    : btn("export","↓ 合成原談判 WAV");
  const playButton=(key,text,style="")=>btn(key,"▶ "+text,style+" nt-play");
  const quote=(en,zh)=>`<p class="nt-en" lang="en">${en}</p><p>${zh}</p>`;

  function rail() {
    const reviewing=page==="review"||page==="compare";
    const labels=reviewing||mode===0||page==="retry"?topics:agenda[id];
    const kind=page==="compare"?retry().kind:reviewing?picks[round]:picks[round-1];
    return `<div class="nt-rail">
      <div class="nt-identity"><img src="${face(id,kind)}" alt="${buyer.name}，模擬買家">
        <div><small>SCENE　${number(buyer.scene-1)}　/　${subjects[buyer.scene-1]}</small>
        <h3 lang="en">${buyer.name}</h3><span>${buyer.role}</span></div></div>
      <div class="nt-side"><b>${reviewing?"原談判 · 點選回合復盤":"本場議題"}</b>
        ${labels.map((topic,i)=>{
          const label=`<span>${number(i)}</span>${topic}`;
          return reviewing
            ? `<button data-nt="round-${i}" aria-pressed="${round===i}">${label}<small>${tags[picks[i]]}${revisions.has(i)?" · B":""}</small></button>`
            : `<div class="${page!=="setup"&&round===i?"nt-current":""}">${label}</div>`;
        }).join("")}
      </div>
    </div>`;
  }

  function setup() {
    return `<small class="nt-eyebrow">BRIEFING　/　03 ROUNDS</small>
      <h2>${id==="rahul"?"遲交五天，買家要求退兩成":buyer.topic}</h2><p>${buyer.brief}</p>
      <div class="nt-modes" role="group" aria-label="練習難度">${modes.map(([name,en,help],i)=>
        `<button data-nt="mode-${i}" aria-pressed="${mode===i}"><b>${name} <i lang="en">${en}</i></b><span>${help}</span></button>`).join("")}</div>
      <p class="nt-help">每輪先錄音，再選最接近的意思。買家和教練依選項回應，不辨識語音。虛構情境與合成配音，錄音只留在本頁。</p>
      ${canRecordTape()&&canMixTape()?btn("start","接聽 "+first+" 的來電　→","nt-primary"):"<p>這個瀏覽器無法錄製完整對話。可關閉後繼續文字或一般來電練習。</p>"}`;
  }

  function live() {
    const redo=page==="retry", final=page==="end";
    const {en,zh}=prompt();
    const show=redo || mode===0 || failed || (mode===1 && (final||take()));
    const promptBox=`<div class="nt-question">
      <div class="nt-row"><b>${first} · ${final?"最後回應":"買家來電"}</b>${playButton("buyer",words.hear)}${playButton("slow","慢速")}</div>
      ${show?quote(en,zh):final?'<p>聽完買家的回應，再回顧你剛才的選擇。</p>':take()?'<p>聽一下自己的回答，再選策略。</p>':'<p>先聽買家的問題，用自己的英文回答。</p>'}</div>`;
    if(final)return `<small class="nt-eyebrow">CALL COMPLETE</small><h2>三輪談判結束</h2><p>${todayText()}</p>${promptBox}
      ${btn("review","看雙教練復盤　→","nt-primary")}`;
    const hint=coaching(id,round,"hold");
    return `<small class="nt-eyebrow">${redo?"TAKE B":"ROUND "+number(round)+" / 03"}　·　${modes[mode][1]}</small>
      <h2>${redo?"換個說法，再答一次":mode===0?topics[round]:agenda[id][round]}</h2>
      ${promptBox}
      ${redo||mode===0?`<div class="nt-hint"><b>${redo?"這次試試":"接話提示"}</b>　${hint.hint}。
        <details><summary>看英文示範</summary><p class="nt-en" lang="en">${hint.model}</p>${playButton("sample","聽示範")}</details></div>`:""}
      <div class="nt-recording"></div>
      ${redo?btn("back","← 保留原版本，返回復盤","nt-text"):""}`;
  }

  function recordPanel() {
    const t=recorder(), cap=t.maxSeconds;
    if(t.phase==="asking")return `<p>等待麥克風權限…</p>${btn("cancel","取消")}`;
    if(t.phase==="finishing")return `<p>正在檢查錄音…</p>${btn("cancel","取消")}`;
    if(t.phase==="recording")return `<div class="nt-live"><div class="nt-row"><b>●　錄音中</b><span>剩餘 <strong data-count>${cap}</strong> 秒</span></div>
      <canvas width="512" height="64" aria-label="即時麥克風音量"></canvas></div>
      <div class="nt-actions">${btn("finish","■　"+words.finish,"nt-record")}${btn("cancel","取消")}</div>`;
    if (!take()) return `${btn("record","●　"+words.record+"　·　"+cap+" 秒","nt-record")}
      <p class="nt-help">按下才開啟麥克風，時間到自動停止。${page==="retry"?"保留原音 A。":"錄完再選策略。"}</p>`;
    return `<div class="nt-actions">${playButton("take",words.play)}${btn("record",words.redo)}</div>
      <h4>你剛才的意思最接近哪一項？</h4><p class="nt-help">依選項決定買家的回覆，沒有自動轉錄。</p>
      <div class="nt-options">${buyer.rounds[round].map(([kind,text],i)=>
        btn("pick-"+kind,`<span>${"ABC"[i]}</span>${text}`)).join("")}</div>`;
  }

  function review() {
    const a=coach(), {en,zh}=prompt();
    return `<small class="nt-eyebrow">ROUND ${number(round)}　/　雙教練復盤</small>
      <h2>${a.goal}</h2>
      <div class="nt-row nt-audition">${playButton("buyer","買家問題")}${playButton("a","A · 我的原音")}${playButton("response","買家回應")}</div>
      <details class="nt-transcript"><summary>你選的策略　·　${a.intent}</summary>
        <b>買家原話</b>${quote(en,zh)}<b>這項策略的例句 · 並非錄音逐字稿</b><p class="nt-en" lang="en">${a.example}</p><b>買家接著說</b>${quote(a.response,a.translation)}</details>
      <div class="nt-coaches">
        <div class="nt-language"><small>01　/　英文教練</small>
          <h3 lang="en">${a.phrase}</h3><p>${a.adjustment||a.delivery}</p>
          <details><summary>${a.adjustment?"怎麼說更清楚？":"看完整例句"}</summary>
            ${a.adjustment?`<p>${a.delivery}</p>`:""}<p class="nt-en" lang="en">${a.model}</p></details>
          ${playButton("sample","聽示範")}</div>
        <div class="nt-deal"><small>02　/　商務教練</small><h3>${tags[picks[round]]}</h3>
          <p>${a.effect}</p><b>下一次要守住</b><p>${a.boundary}</p></div>
      </div>
      ${retry()?btn("compare","聽 A / B 前後對照　→","nt-primary"):btn("retry","錄版本 B · 保留原音 A　→","nt-primary")}
      <p class="nt-help">教練依你選的策略提示。回放原音，自己核對說法和承諾。</p>`;
  }
  function compare() {
    const a=coach(), b=replay();
    const card=(version,tip,kind)=>`<div class="nt-version" data-version="${version}">
      <div class="nt-row"><b>${version}　${version==="A"?"原答":"重練"}</b><small>${tags[kind]}</small></div>
      <div class="nt-track"><canvas width="440" height="68" aria-hidden="true"></canvas><span></span></div>
      <p>${tip.intent}</p>
      <div class="nt-actions">${playButton(version==="A"?"a":"b","我的錄音")}${playButton(version==="A"?"response":"alternate","買家")}</div>
      <details><summary>買家反應與影響</summary>${quote(tip.response,tip.translation)}<p>${tip.effect}</p></details></div>`;
    return `<small class="nt-eyebrow">ROUND ${number(round)}　/　A・B PLAYBACK</small>
      <div class="nt-row"><h2>同一題，兩次回答</h2>${playButton("buyer","原提問")}</div>
      <div class="nt-versions">${card("A",a,picks[round])}${card("B",b,retry().kind)}</div>
      ${btn("duo","▶　連聽 A → B","nt-primary")}
      <div class="nt-reflect"><b>聽完自己選 · 哪一版更清楚？</b>
      ${[a.languageCheck,a.dealCheck].map((text,i)=>`<div class="nt-check"><span>${text}</span>
        <div role="group" aria-label="${text}">${["A","B","相近"].map(choice=>
          `<button data-nt="rate-${i}-${choice}" aria-pressed="${notes.get(round)?.[i]===choice}">${choice}</button>`).join("")}</div></div>`).join("")}
      <p class="nt-advice">${reflection(a,b,notes.get(round))}</p></div>
      <div class="nt-actions">${btn("back","回雙教練")}${btn("retry","再錄 B")}${pair.wavUrl
        ?`<a href="${pair.wavUrl}" download="Well-Said-${id}-round-${round+1}-AB.wav">↓ A/B WAV</a>`
        :btn("save-pair","合成 A/B WAV")}</div>
      <p class="nt-help">${picks[round]===retry().kind?"兩版選了相同策略，請比較語氣和停頓。":"B 版改用了另一種策略，聽聽買家怎麼回。"}原談判保留 A 版。</p>`;
  }

  function render(focus=true) {
    if(closed)return;
    const previous=q(".nt-body")?.scrollTop||0;
    dialog.dataset.stage=page;
    dialog.innerHTML=`<div class="nt-top">${icon}<b lang="en">Negotiation Mini Tape</b>
      ${btn("close",'關閉 <span aria-hidden="true">×</span>')}</div>
      <div class="nt-body"><div class="nt-grid">${rail()}
        <div class="nt-main">${page==="setup"?setup():page==="review"?review():page==="compare"?compare():live()}</div>
        ${page==="review"||page==="compare"?`<div class="nt-files">${playButton("whole","回播原談判")}${fullLink()}</div>`:""}
      </div></div>
      <div class="nt-player"><span role="status"></span>${btn("stop","■ 停止")}</div>`;
    q(".nt-identity img").onerror=e=>{e.target.hidden=true;};
    if(page==="compare") {
      drawTake(q('[data-version="A"]'),original.takes.get(round));
      drawTake(q('[data-version="B"]'),retry().take);
    }
    if(q(".nt-recording"))q(".nt-recording").innerHTML=recordPanel();
    if(focus){
      q("h2").tabIndex=-1;
      q("h2").focus({preventScroll:true});
    }else q(".nt-body").scrollTop=previous;
    status();
  }

  function status() {
    if(closed || confirmExit)return;
    const player=q(".nt-player");
    player.hidden=!playing&&!message;
    player.querySelector("span").textContent=message;
    q('[data-nt="stop"]').hidden=!playing;
    dialog.querySelectorAll(".nt-body button").forEach(b=>{
      b.disabled=busy() && !["cancel","finish"].includes(b.dataset.nt);
      b.classList.toggle("is-playing",b.dataset.nt===playing);
    });
  }

  function onRecord() {
    if(closed || confirmExit || !q(".nt-recording"))return;
    const t=recorder();
    const counter=q("[data-count]");
    if(t.phase==="recording" && counter){
      counter.textContent=t.maxSeconds-t.elapsed;
      return;
    }
    stopMeter?.(); stopMeter=null;
    message=t.message.replace(/或不用錄音繼續|可以不錄音繼續|請重試或直接繼續/,"可重試或關閉後使用文字及一般來電練習");
    if(!t.busy && take() && take()!==previousTake) {
      message="";
      render(false);
    } else {
      q(".nt-recording").innerHTML=recordPanel();
      status();
    }
    if(t.phase==="recording")stopMeter=liveMeter(t.stream,q("canvas"));
    const area=q(".nt-recording");
    area.querySelector("button")?.focus({preventScroll:true});
    area.scrollIntoView({block:"nearest"});
  }

  let previousTake;
  function stop() {
    ++generation;
    playing=""; message="";
    audio.stop();
    q(".nt-version.is-current")?.classList.remove("is-current");
    q(".nt-side .is-speaking")?.classList.remove("is-speaking");
    dialog.querySelectorAll(".nt-version").forEach(el=>paintWave(el,0));
    if(original.phase==="mixing")original.cancel();
    if(pair.busy)pair.cancel();
    status();
  }

  async function play(key,url,label,rate=1) {
    const toggle=playing===key;
    stop();
    if(toggle)return;
    const mark=generation;
    playing=key;
    message=label;
    status();
    let ok=false;
    try {
      ok=await audio.playFile(url,rate,seconds=>{
        if(mark!==generation)return;
        if(page==="compare" && ["a","b"].includes(key)){
          const el=q('[data-version="'+key.toUpperCase()+'"]');
          el.classList.add("is-current");
          paintWave(el,seconds);
        }
        if(!["duo","whole"].includes(key))return;
        const segments=key==="duo"?pair.timeline:original.timeline;
        const i=segments.findIndex(s=>seconds>=s.start && seconds<s.end);
        if(i<0)return;
        const next=key==="duo"?"正在播放版本 "+"AB"[i]:i%2?"你的原答 · 第 "+(i+1)/2+" 輪":first+" · "+(i===0?"開場":"第 "+i/2+" 輪回應");
        if(key==="duo")paintWave(q('[data-version="'+"AB"[i]+'"]'),seconds-segments[i].start);
        if(key==="whole")dialog.querySelectorAll(".nt-side button").forEach((el,n)=>el.classList.toggle("is-speaking",n===Math.max(0,Math.ceil(i/2)-1)));
        if(next===message)return;
        message=next;
        if(key==="duo")dialog.querySelectorAll(".nt-version").forEach((el,n)=>el.classList.toggle("is-current",n===i));
        status();
      });
    } catch {}
    if(closed||generation!==mark)return;
    stop();
    if(!ok){
      message="音訊未能播放，請重試或查看文字。";
      if(key==="buyer"||key==="slow"){failed=true;render(false);}
      status();
    }
  }

  async function mix(key) {
    stop();
    const mark=generation, both=key==="duo"||key==="save-pair";
    const target=both?pair:original;
    playing=key;
    message="正在本機合成音訊…";
    const pending=target.prepare(both?[original.takes.get(round).blob,retry().take.blob]:callSources(id,picks,original.takes));
    status();
    const url=await pending;
    if(closed || generation!==mark)return;
    playing="";
    message=url?"":target.message;
    render(false);
    if(!url)return;
    if(key==="duo"||key==="whole")return play(key,url,"正在播放…");
    const link=q(both?".nt-actions a":".nt-files a");
    link.focus();
    message="WAV 已準備好，請按下載連結。";
    status();
  }

  function discardDraft(){
    const old=draft.takes.get(round);
    if(old)URL.revokeObjectURL(old.url);
    draft.takes.delete(round);
  }
  function select(kind) {
    stop();
    if(!take()||!buyer.rounds[round].some(o=>o[0]===kind))return;
    if(page==="retry"){
      const revised=take();
      draft.takes.delete(round);
      if(retry())URL.revokeObjectURL(retry().take.url);
      revisions.set(round,{take:revised,kind});
      notes.delete(round);
      pair.invalidate();
      page="compare";
      render();
      return play("alternate",replay().voice,first+" · B 版回應");
    }
    picks.push(kind);
    round++;
    failed=false;
    if(round===buyer.rounds.length){
      page="end";
      const now=Date.now();
      remember(id,picks);
      saveDaily(addMinutes(loadDaily(),lessonMinutes(began,now,2)));
    }
    render();
    play("buyer",prompt().url,first+" 正在回應…");
  }

  function goReview(i) {
    stop();
    discardDraft();
    if(round!==i)pair.invalidate();
    round=i;
    page="review";
    render();
  }
  function release() {
    stopMeter?.(); stopMeter=null;
    stop();
    if(recorder().busy)recorder().cancel("已取消未完成的錄音。請按錄音重試。");
  }
  function close() {
    closed=true;
    events.abort();
    release();
    original.clear(); draft.clear(); pair.clear();
    revisions.forEach(r=>URL.revokeObjectURL(r.take.url));
    revisions.clear();
    dialog.close();
    dialog.remove();
  }
  function askClose() {
    release();
    if(!original.takes.size)return close();
    confirmExit=true;
    dialog.innerHTML=`<div class="nt-main nt-confirm"><h2>要離開這次談判嗎？</h2><p>關閉後會清除這次的錄音和自評。需要保留的片段，請先下載。</p>
      ${btn("stay","繼續練習","nt-primary")}${btn("exit","清除錄音並離開","nt-text")}</div>`;
    q("button").focus();
  }
  function stay(){confirmExit=false;render();}
  dialog.addEventListener("cancel",e=>{e.preventDefault();confirmExit?stay():askClose();});
  dialog.addEventListener("click",e=>{
    const b=e.target.closest("[data-nt]");
    if(!b||b.disabled||closed)return;
    const key=b.dataset.nt;
    const [,n,answer]=key.split("-");
    switch(key.split("-")[0]){
      case "mode":
        mode=Number(n);
        render(false);
        q(`[data-nt="${key}"]`).focus({preventScroll:true});
        break;
      case "start":
        began=Date.now();
        original.maxSeconds=draft.maxSeconds=modes[mode][3];
        page="live";
        render();
        return play("buyer",prompt().url,first+" 正在說話…");
      case "buyer": case "slow": return play(key,prompt().url,first+" · 買家原話",key==="slow" ? .8 : 1);
      case "stop":return stop();
      case "record":
        if(!canRecordTape()){message="無法使用麥克風。請檢查瀏覽器設定後重試。";status();return;}
        stop();
        previousTake=take();
        return recorder().record(round);
      case "finish":return recorder().finish();
      case "cancel":return recorder().cancel("錄音已取消，先前錄音仍保留。");
      case "take":return play(key,take().url,"剛才的回答");
      case "pick":return select(n);
      case "review":return goReview(focusRound(picks));
      case "round":return goReview(Number(n));
      case "sample":return play(key,coaching(id,round,"hold").sample,"英文教練 · 示範");
      case "response":return play(key,coach().voice,first+" · A 版回應");
      case "alternate":return play(key,replay().voice,first+" · B 版回應");
      case "a":return play(key,original.takes.get(round).url,"A · 原答");
      case "b":return play(key,retry().take.url,"B · 重練");
      case "retry":
        stop();
        page="retry";
        render();
        return play("buyer",prompt().url,first+" · 同一個問題");
      case "back":return goReview(round);
      case "compare":stop();page="compare";render();break;
      case "rate":{
        const checks=notes.get(round)||[];
        checks[Number(n)]=answer;
        notes.set(round,checks);
        q(".nt-advice").textContent=reflection(coach(),replay(),checks);
        b.parentElement.querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",String(el===b)));
        break;
      }
      case "save":case "export":case "duo":case "whole":return mix(key);
      case "close":return askClose();
      case "stay":return stay();
      case "exit":return close();
    }
  });
  const options={signal:events.signal};
  window.addEventListener("pagehide",close,options);
  window.addEventListener("hashchange",close,options);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)release();},options);
  document.body.append(dialog);
  render();
  dialog.showModal();
  q("h2").focus({preventScroll:true});
}

// Only the 88 waveform peaks are kept with the in-memory take.
async function drawTake(el,take) {
  let context;
  try {
    if(!take.peaks) {
      context=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
      const decoded=await context.decodeAudioData(await take.blob.arrayBuffer());
      const data=decoded.getChannelData(0);
      const peaks=new Float32Array(88);
      for(let i=0;i<data.length;i++) {
        const bar=Math.floor(i*peaks.length/data.length);
        peaks[bar]=Math.max(peaks[bar],Math.abs(data[i]));
      }
      take.duration=decoded.duration;
      take.peaks=peaks;
    }
    el.querySelector(".nt-track span").textContent=take.duration.toFixed(1)+" s";
    el.signal=take;
    paintWave(el,0);
  } catch { el.querySelector(".nt-track").hidden=true; }
  finally { await context?.close().catch(()=>{}); }
}

function paintWave(el,seconds) {
  if(!el?.signal)return;
  const {peaks,duration}=el.signal;
  const pen=el.querySelector("canvas").getContext("2d");
  const scale=60/Math.max(.01,...peaks);
  pen.clearRect(0,0,440,68);
  peaks.forEach((v,i)=>{
    const h=Math.max(2,v*scale);
    pen.fillStyle=i/peaks.length<seconds/duration?"#ba7330":el.dataset.version==="A"?"#3d617b":"#0d7167";
    pen.fillRect(i*5,34-h/2,3,h);
  });
}
