import {keepLine} from "./english-voice.js";
import {preferences,practiceRate,translation} from "./learning-prefs.js";
import {chooseVoice,keepButton} from "./diary-keep.js";
import {shortTasks,speakingSkills} from "./short-tasks.js";
import {liveMeter} from "./voice-meter.js";
import {markRead,markVoice,remindVoice,voiceDay,todayText,voiceActions as words} from "./voice-day.js";
import { cities, cityHash, cityOf, cityLessons, conversationRole, conversationRecording } from "./conversations.js";
import {completeConversation, nextLesson as nextPractice} from "./conversation-progress.js";
import { cityName, cityRecord, stamp } from "./city-guide.js";
import { encores, encoreRecording } from "./city-encores.js";
import { cuts } from "./city-cuts.js";
import { MiniTape, canRecordTape, canMixTape, tapeWav, MAX_TAKE_SECONDS } from "./mini-tape.js";
import * as audio from "./audio.js";

const cassette = `<svg aria-hidden="true" width="44" height="32" viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1.8">
  <rect x="1" y="1" width="46" height="32" rx="5"/><rect x="6" y="6" width="36" height="15" rx="7"/>
  <circle cx="14" cy="13.5" r="4"/><circle cx="34" cy="13.5" r="4"/>
  <path d="M9 33l3-7h24l3 7M21 13.5h6"/></svg>`;
export const cityTapeButton = `<button type="button" data-city-tape>${cassette}
  <span><b lang="en">City Mini Tape</b><small>和劇中人物錄一段對話</small></span><i aria-hidden="true">→</i></button>`;

// M is the learner. Other male (M2) and female voices must stay in script order.
export function cityScript(lesson, branch, extra = -1) {
  const base = branch || lesson;
  const lines = [];
  function append(script) {
    script.lines.forEach(([en, zh], i) => lines.push({
      en, zh, role: conversationRole(script,i), url: conversationRecording(script,i)
    }));
  }
  append(lesson);
  if (branch) {
    append(branch);
    lines.push({en:branch.example, zh:branch.cue, role:"M", url:conversationRecording(branch,"example")});
  }
  if (extra >= 0) {
    const pair = encores[base.id][extra];
    pair.lines.forEach(([en,zh,role], part) => lines.push({
      en, zh, role, part, url:encoreRecording(base.id, extra), cut:cuts[base.id+"-"+extra],
      label:pair.label
    }));
  }
  return lines;
}

// Both voices in a follow-up share one MP3. Cut in its authored silent gap;
// discard 200ms either side of the midpoint to keep the conversational pace.
export async function splitPair(url, cut, signal) {
  const response = await fetch(url,{signal});
  if (!response.ok || !cut) throw Error("Missing follow-up");
  const bytes = await response.arrayBuffer();
  const context = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
  try {
    const clip = await context.decodeAudioData(bytes);
    const data = clip.getChannelData(0);
    const index = ms => Math.round(ms * clip.sampleRate / 1000);
    if (cut < 300 || cut+300 > clip.duration*1000 ||
        data.subarray(index(cut-200),index(cut+200)).some(x=>Math.abs(x)>.01))
      throw Error("Unexpected voice boundary");
    return [data.subarray(0,index(cut-200)),data.subarray(index(cut+200))]
      .map(samples => tapeWav([samples],clip.sampleRate));
  } finally { await context.close().catch(()=>{}); }
}

const pad = n => String(n).padStart(2,"0");
const clock = seconds => Math.floor(seconds/60)+":"+pad(seconds%60);
const button = (key,label,style="",index="") =>
  `<button type="button" data-ct="${key}" data-index="${index}" class="${style}">${label}</button>`;

// Always let the guest speak first. For a three-person opening use the
// last question, then the first response of the default path.
export function shortExchange(lesson) {
  const path=lesson.branches?.[0];
  const script=cityScript(lesson,path);
  const index=script.findIndex((line,i)=>i>0 && line.role==="M" && script[i-1].role!=="M");
  return {lines:script.slice(index-1,index+1),index};
}

// The existing Taipei recording has a pause from 1.58 to 2.24 seconds.
export function starterReply(lesson, line) {
  if (lesson.id !== "taipei") return line;
  return {...line, en:"It’s called dan bing.", zh:"這叫蛋餅。", url:"audio/taipei-first-reply.mp3"};
}

export function coreRecorded(lines, usable) {
  const required=lines.flatMap((l,i)=>l.role==="M" && l.part===undefined ? [i] : []);
  return required.length>0 && required.every(i=>usable.has(i));
}

export function openCityTape(lesson, {branch, selected, slow, artwork, quick=false, onComplete,storyNote}) {
  const city = cityOf(lesson.id);
  const number = pad(cityLessons(city).indexOf(lesson)+1);
  const cast = role => lesson.cast?.[role] || (role==="M" ? "你" : "對方");
  const dialog = document.createElement("dialog");
  dialog.className = quick ? "ct conversations ct-quick" : "ct";
  dialog.setAttribute("aria-label", city.name+" City Mini Tape");
  const limit = lesson.pitchSeconds || MAX_TAKE_SECONDS;
  const tape = new MiniTape(paint, limit);
  const mode=preferences().mode;
  let path = lesson.branches?.find(b=>b.id===branch) || lesson.branches?.[0];
  let extra = selected ? Number(selected) : -1;
  let lines, mine, cursor, screen, editing=false, confirming=false;
  let playing=null, epoch=0, loading=null, closed=false, clips=[];
  const events = new AbortController();
  const options = {signal:events.signal};
  const q = selector => dialog.querySelector(selector);
  const base = () => path || lesson;
  const ready = () => mine.every(i=>tape.takes.has(i));
  const recorded = () => mine.filter(i=>tape.takes.has(i)).length;
  const sources = () => lines.map((l,i)=>l.role==="M" ? tape.takes.get(i).blob : l.url);
  const title = () => quick ? lesson.title : path?.label || lesson.title;
  let stopMeter,postcardPending=false,completion="";
  const short=quick ? shortExchange(lesson) : null;
  const usable=new Set();
  const selfChecks=new Set();
  let extended=false, credit="",afterword="",finale=false;
  const voiceId=i=>"city:"+base().id+":"+(quick?short.index:i)+(extra>=0 && lines[i].part!==undefined?":"+extra:"");
  tape.onSaved=i=>{
    postcardPending=quick;
    selfChecks.clear();
    // onSaved runs only for verified, usable takes. Optional encores don't count.
    usable.add(i);
    if(!quick && !credit && coreRecorded(lines,usable)){
      const {state,saved,first}=completeConversation(lesson.id);
      if(saved)onComplete?.(lesson.id);
      const record=cityRecord(city,state);
      if(saved && storyNote){
        afterword=storyNote(city,record.next,record.earned,path?.id);
        nextLesson=nextPractice(state);
        finale=record.earned && Boolean(afterword);
      }
      credit=saved ? (first?"本課已完成":"這課已完成，重練不重複計算")+
        " · "+city.name+" "+record.count+" / "+record.total+
        (record.earned?"　已集章 ✓":"　還差 "+(record.total-record.count)+" 課集章") : "";
      if(!saved) return "這次的進度無法儲存，請保留錄音。";
    }
    completion=markVoice(voiceId(i),new Date(),quick?lesson.id:voiceId(i));
    return credit || completion;
  };
  const following=cityLessons(city)[Number(number)] || cityLessons(cities[(cities.indexOf(city)+1)%cities.length])[0];
  let nextLesson=following;
  const station=()=>{
    if(!nextLesson)return "";
    const town=cityOf(nextLesson.id);
    const label=town===city?"下一站":town?"下一城 · "+town.name:"下一課";
    return button("station",label+" · "+nextLesson.title,"ct-link");
  };

  function header() {
    const picture = path && lesson.room
      ? `<img src="images/room-${path.id}.webp" alt="${lesson.room[path.id][1]}">` : artwork;
    return `<div class="ct-bar">${cassette}<strong>City Mini Tape</strong>
      ${button("exit",'關閉 <span aria-hidden="true">×</span>')}</div>
      <div class="ct-art">${picture}<div><small>${city.name}　/　${number}</small>
      <strong lang="en">${cityName(city)}</strong></div>${stamp(city)}</div>`;
  }
  function render() {
    if (closed) return;
    dialog.dataset.screen=screen;
    dialog.classList.toggle("ct-complete",screen==="album" && ready());
    dialog.innerHTML=header()+`<div class="ct-body">
      ${screen==="album" && ready()?`<div class="ct-postmark" lang="en">A voice note from ${cityName(city)} · ${new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"})}</div>`:""}
      <h2 tabindex="-1">${screen==="album"?(ready()?"今天，在"+city.name+"開口了":"我的城市錄音"):screen==="setup"?lesson.title:title()}</h2>
      ${quick && screen==="turn" && preferences().translation!=="english"?`<p class="ct-task"><b>你的任務</b> ${shortTasks[lesson.id]}</p>`:""}
      ${credit?`<p class="ct-earned" role="status">${credit}</p>`:""}<div class="ct-main"></div><div class="ct-controls"></div>
      <p class="ct-status" role="status"></p>${screen==="album"?afterword:""}</div>`;
    q(".ct-art img")?.addEventListener("error",e=>{e.target.hidden=true;},{once:true});
    if (screen==="setup") setup();
    else if (screen==="album") album();
    else turn();
    paint();
    dialog.scrollTop=0;
    q("h2").focus({preventScroll:true});
  }

  function setup() {
    lines=cityScript(lesson,path,extra);
    mine=lines.flatMap((l,i)=>l.role==="M"?[i]:[]);
    function choices(key,label,items,current) {
      return `<fieldset><legend>${label}</legend><div class="ct-choice">${items.map(([id,text])=>
        `<button data-ct="${key}" data-index="${id}" aria-pressed="${id===current}">${text}</button>`).join("")}</div></fieldset>`;
    }
    const paths=path ? choices("branch","你想怎麼回？",lesson.branches.map(b=>[b.id,b.label]),path.id) : "";
    const extensions=encores[base().id].map((p,i)=>[i,"＋ "+p.label]);
    q(".ct-main").innerHTML=`<p>${lesson.setting}</p>${paths}
      ${choices("extra","錄到哪裡？",[[-1,"只錄主對話"],...extensions],extra)}
      <div class="ct-info">${[...new Set(lines.map(l=>l.role))].length} 人對話　·　你說 ${mine.length} 句　·　每句最多 ${limit} 秒</div><p class="ct-rule">錄完主對話裡你的每一句，就完成一課。每座城市練完 ${cityLessons(city).length} 課集章，延伸接話可選。</p>`;
  }

  function turn() {
    const line=lines[cursor];
    const own=line.role==="M";
    if(quick && own) {
      const guest=lines[0];
      const today=voiceDay();
      const recall=today.again[lesson.id]<=today.day || preferences().translation==="english";
      const reply=`<p lang="en">${line.en}</p>${translation(line.zh)}<div class="ev-pair">${button("shelf","＋ 收藏這句","ct-link")}${lesson.id==="taipei"?button("length",extended?"先練短句":"＋ 加長一句","ct-link"):""}</div><span class="ev-saved" role="status"></span>`;
      q(".ct-main").innerHTML=`<div class="ct-cue"><div class="ct-pair-head"><b>${cast(guest.role)}</b>${button("hear","▶ "+words.hear,"ct-link",0)}</div>
        <p lang="en">${guest.en}</p>${translation(guest.zh)}</div>
        <div class="ct-prompt"><div class="ct-pair-head"><b>換你說 · 參考回答</b>${button("hear","▶ 聽示範","ct-link",1)}</div>
        ${recall?`<details><summary>先試著回想，再看提示</summary>${reply}</details>`:reply}</div>`;
      return;
    }
    const cue=i=>`<div class="ct-cue"><b>${cast(lines[i].role)}</b>
      <p lang="en">${lines[i].en}</p>${translation(lines[i].zh)}${button("hear","▶ "+words.hear,"ct-link",i)}</div>`;
    q(".ct-main").innerHTML=`<div class="ct-meter" aria-label="已錄 ${recorded()} 句，共 ${mine.length} 句">
      ${mine.map(i=>`<i class="${tape.takes.has(i)?"done":i===cursor?"now":""}"></i>`).join("")}</div>
      ${line.label?`<small>延伸 · ${line.label}</small>`:""}
      ${!own ? cue(cursor) : `${cursor && lines[cursor-1].role!=="M"?cue(cursor-1):""}
        <div class="ct-prompt"><b>換你說　${mine.indexOf(cursor)+1} / ${mine.length}</b>
        <p>${line.zh}</p><details><summary>看英文提示</summary><p lang="en">${line.en}</p>
        ${button("hear","▶ 聽示範","ct-link",cursor)}</details></div>`}`;
  }

  dialog.addEventListener("change",event=>{
    if(event.target.name!=="ct-confidence")return;
    q(".ct-hint").textContent={
      hint:"先聽示範，抓住開頭兩個字，再按「重錄」。",
      solo:"按「重錄」，不看例句試著接話。想隔天再試，按「明天再練」。",
      stretch:"重錄時加一個細節，或打開「繼續練習」進完整課程。"
    }[event.target.value];
  },options);

  function album() {
    if(quick) {
      const track=(key,label,index)=>`<button type="button" class="ct-track" data-ct="${key}" data-index="${index}" aria-label="只聽${label}">
        <span>▶ ${label}</span><svg aria-hidden="true" viewBox="0 0 224 36" preserveAspectRatio="none"></svg><time></time></button>`;
      q(".ct-main").innerHTML=`<div class="ct-note-heading"><span>${lesson.title}</span><b>${completion || "這次的錄音已完成"}</b></div>
        <div class="ct-player">
          ${track("hear","對方",0)}${track("clip","自己",1)}
          ${button("all","▶　聽完整對話","ct-play-pair")}
        </div>
        <div class="ct-practice">${button("compare","示範與我對照")}${button("edit","重錄","",1)}${reminder()}</div>
        <div class="ct-skill"><b>今天的練習</b> ${speakingSkills[lesson.id]}
          <p lang="en">${lesson.id==="taipei"?"It’s called _____.":lines[1].en}</p>
          <small>${lesson.id==="taipei"?"把蛋餅換成你喜歡的食物，再說一次。":"這是參考說法。試著不看提示再回一次。"}</small>
        </div>
        <details class="ct-reflect"><summary>回聽筆記與自我檢查</summary>
        <p>先聽自己的錄音，再對照參考說法。</p>
        <p lang="en">${lines[0].en}</p>
        <p>參考回答</p><p lang="en">${lines[1].en}</p>
        <fieldset class="ct-checks"><legend>聽完，自己勾一勾</legend>
          ${["聽得清楚","停頓自然","像在聊天"].map((label,i)=>`<label><input type="checkbox" data-check="${i}" ${selfChecks.has(String(i))?"checked":""}>${label}</label>`).join("")}
        </fieldset>
        <fieldset class="ct-next-choice"><legend>再說一次，你會怎麼練？</legend>
          <label><input type="radio" name="ct-confidence" value="hint">看一下提示</label>
          <label><input type="radio" name="ct-confidence" value="solo">自己說</label>
          <label><input type="radio" name="ct-confidence" value="stretch">多說一句</label>
          <p class="ct-hint" role="status"></p>
        </fieldset>
        </details>`;
      return;
    }
    const roles=[...new Set(lines.map(l=>l.role).filter(role=>role!=="M")), "M"];
    const row=role=>`<div class="ct-lane ${role==="M"?"own":""}"><b>${cast(role).split(" · ").join("<br>")}</b><div>
      ${lines.map((l,i)=>l.role!==role?"":`<button data-ct="clip" data-index="${i}"
        aria-label="${cast(role)}，第 ${i+1} 句">${role==="M"&&!tape.takes.has(i)?"＋":"▶"} ${pad(i+1)}</button>`).join("")}</div></div>`;
    q(".ct-main").innerHTML=`<p>${title()}${extra>=0?" · "+encores[base().id][extra].label:""}</p>
      <div class="ct-deck"><div class="ct-label">${cassette}<b>${cityName(city)} · ${number}</b><span>${recorded()} / ${mine.length} 句</span></div>
      ${roles.map(row).join("")}
      <div class="ct-ruler" hidden><span>0:00</span><progress value="0" aria-label="播放進度"></progress><span></span></div></div>
      <div class="ct-edit"><b>${ready()?"重錄":"補錄或重錄"}</b>${mine.map(i=>button("edit",(tape.takes.has(i)?"":"＋")+pad(i+1),"",i)).join("")}</div>`;
  }

  function reminder(){
    const state=voiceDay(),scheduled=state.again[lesson.id]>state.day;
    if(screen==="album")return scheduled ? "<span>已排明天</span>" : button("remind","明天再練");
    return scheduled ? "<p>已排進明天的首頁複習。</p>" : button("remind","這句明天再練","ct-link");
  }
  function controls() {
    const main=(key,text)=>button(key,text,"ct-main-button");
    const pause=button("stop","■ 停止播放");
    if (loading) return button("abort","取消載入");
    if (screen==="setup") {
      if (!canRecordTape() || !canMixTape())
        return "<p>這個瀏覽器無法錄製完整對話。請使用支援錄音與音訊解碼的瀏覽器，或關閉後繼續跟讀。</p>";
      return `${main("start","開始對話　→")}<p>固定腳本，按下錄音才會開啟麥克風。錄音不上傳、不評分。未收藏的錄音離頁即清除。</p>`;
    }
    if (tape.phase==="asking") return "等待麥克風權限…"+button("cancel","取消");
    if (tape.phase==="finishing") return "正在檢查錄音…"+button("cancel","取消");
    if (tape.phase==="recording")
      return button("finish",`■　${words.finish}　<span data-time>${clock(tape.elapsed)}</span> / ${clock(limit)}`,"ct-record")+'<canvas class="voice-meter" aria-label="即時收音波形" width="512" height="64"></canvas>'+button("cancel","取消");
    if (tape.phase==="mixing") return "正在合成對話…"+button("cancel","取消合成");
    if (screen==="album") {
      const wav=tape.wavUrl;
      if(quick)return `${keepButton}<p>收藏只留本人原音，下載含完整對話。</p>
        ${wav?`<a class="ct-download" href="${wav}" download="Well-Said-${lesson.id}.wav">↓ 儲存 WAV</a>`:""}
        ${button("done","完成，回首頁")}
        <details class="ct-onward"><summary>繼續練習</summary>
          ${button("lesson","練完整課程","ct-link")}${station()}
        </details>`;
      return `${playing!==null?pause:ready()?main("all","▶　播放整段對話"):"補齊你的聲音，就能播放整段對話並下載。"}
        ${wav?`<a class="ct-download" href="${wav}" download="Well-Said-${base().id}${extra>=0?"-plus"+(extra+1):""}.wav">↓　下載 WAV</a>`:ready()?button("mix","準備下載 WAV"):""}
        ${finale?button("finale","看"+city.name+"尾聲　→","ct-link"):""}${recorded()?keepButton:""}${button("restart","換個情境")}${ready()?button("done","完成，回課程　✓"):""}${station()}<p>${todayText()}　離開前請收藏或下載，未收藏的片段不會保留。</p>`;
    }
    const next=editing?"回到我的錄音":cursor===lines.length-1?"看我的錄音":"下一句　→";
    if (lines[cursor].role!=="M") return (playing!==null?pause:"")+button("next",next);
    const saved=tape.takes.has(cursor);
    if(quick && !saved && mode==="listen" && !tape.micUnavailable)
      return (playing!==null?pause:"")+main("done","聽完了，回首頁")+
        button("read","我也跟讀了","ct-link")+reminder()+(canRecordTape()?button("record","改用錄音","ct-link"):"");
    if(quick && !saved && mode==="repeat" && !tape.micUnavailable)
      return (playing!==null?pause:"")+main("read","跟讀完成，回首頁")+reminder()+
        (canRecordTape()?button("record","改用錄音","ct-link"):"");
    if(quick && !canRecordTape())return "<p>無法使用麥克風，直接跟讀也可以。</p>"+reminder()+button("read","跟讀完成，回首頁")+button("lesson","練完整課程");
    if(quick && !saved && tape.micUnavailable)return (playing!==null?pause:"")+
      '<p>這次可以不錄音。按「聽示範」，跟著說一次。</p>'+
      main("read","跟讀完成，回首頁")+button("record","重試麥克風","ct-link")+reminder();
    if(quick && !saved)return (playing!==null?pause:"")+button("record","●　"+words.record,"ct-record")+
      '<p>也可以直接跟讀。錄音不上傳、不評分，收藏由你決定。</p>'+reminder()+button("read","跟讀完成，回首頁","ct-link");
    return `${playing!==null?pause:""}${saved?button("clip","▶ "+words.play,"ct-main-button",cursor):""}
      ${button("record",saved?words.redo:"●　"+words.record,saved?"":"ct-record")}
      ${quick?reminder():""}${button("next",quick?"聽完整對話與下載 →":saved?next:editing?"返回":"先跳過，稍後補錄",saved?"":"ct-link")}`;
  }

  function drawPostcard() {
    const play=q(".ct-play-pair");
    play.dataset.ct=playing!==null?"stop":tape.wavUrl?"all":"mix";
    play.textContent=playing!==null?"■　停止播放":tape.busy?"正在準備對話…":tape.wavUrl?"▶　聽完整對話":"重試合成 WAV";
    dialog.querySelectorAll(".ct-track").forEach((row,i)=>{
      const segment=tape.timeline?.[i], svg=row.querySelector("svg");
      if(!segment?.peaks || svg.childElementCount)return;
      const scale=16/Math.max(.001,...segment.peaks);
      const strokes=Array.from(segment.peaks,(peak,j)=>{
        const h=Math.max(.7,scale*peak);
        return "M"+(2+4*j)+" "+(18-h).toFixed(1)+"v"+(2*h).toFixed(1);
      });
      svg.innerHTML='<path d="'+strokes.join("")+'"/>';
      row.querySelector("time").textContent=clock(Math.ceil(segment.end-segment.start));
    });
  }
  function markTime(seconds) {
    if (screen!=="album" || closed || confirming) return;
    if(quick){
      dialog.querySelectorAll(".ct-track").forEach((row,i)=>{
        const segment=tape.timeline?.[i];
        const active=playing==="all" ? segment && seconds>=segment.start && seconds<segment.end
          : playing===(i===0?0:"own");
        row.classList.toggle("ct-playing",!!active);
      });
      return;
    }
    const ruler=q(".ct-ruler");
    const total=tape.timeline?.at(-1)?.end;
    ruler.hidden=!total;
    if (total) {
      ruler.firstElementChild.textContent=clock(Math.floor(seconds));
      ruler.lastElementChild.textContent=clock(Math.ceil(total));
      const bar=ruler.querySelector("progress");
      bar.max=total;
      bar.value=seconds;
    }
    const active=playing==="all" ? tape.timeline.findIndex(t=>t.start<=seconds && t.end>seconds)
      : playing==="own" ? cursor : playing;
    dialog.querySelectorAll(".ct-lane button").forEach(b=>{
      b.classList.toggle("ct-playing",Number(b.dataset.index)===active);
    });
  }

  function paint() {
    if(tape.phase!=="recording"){stopMeter?.();stopMeter=null;}
    if (closed || confirming || !q(".ct-controls")) return;
    dialog.dataset.phase=tape.phase;
    if(postcardPending && !tape.busy) {
      postcardPending=false;
      show(lines.length);
      return;
    }
    const timer=q("[data-time]");
    if (timer && tape.phase==="recording") {
      timer.textContent=clock(tape.elapsed);
      return;
    }
    const group=q(".ct-controls");
    const html=controls();
    if (group.innerHTML!==html) {
      const focus=group.contains(document.activeElement);
      group.innerHTML=html;
      const meter=q(".voice-meter");
      if(meter && !stopMeter)stopMeter=liveMeter(tape.stream,meter);
      if (focus) group.querySelector("button,a")?.focus({preventScroll:true});
    }
    dialog.querySelectorAll(".ct-main button").forEach(b=>{
      b.disabled=!!loading || tape.busy || b.dataset.scheduled==="true";
      b.classList.toggle("ct-playing",["clip","hear"].includes(b.dataset.ct) && Number(b.dataset.index)===playing);
    });
    if (screen==="turn") q(".ct-meter")?.querySelectorAll("i").forEach((el,n)=>{
      if (tape.takes.has(mine[n])) el.className="done";
    });
    if(quick && screen==="album")drawPostcard();
    markTime(0);
    const status=q(".ct-status");
    status.textContent=tape.message;
    if(quick && tape.micUnavailable && !tape.busy && !tape.takes.size)
      group.querySelector("[data-ct=read]")?.scrollIntoView({block:"nearest"});
    if (tape.phase==="recording") group.querySelector("[data-ct=finish]")?.scrollIntoView({block:"nearest"});
    else if (status.textContent && !(screen==="album" && (tape.wavUrl || tape.phase==="mixing"))) status.scrollIntoView({block:"nearest"});
  }

  function stop() {
    ++epoch;
    playing=null;
    audio.stop();
    loading?.abort();
    loading=null;
  }
  async function listen(index, advance=false) {
    stop();
    const mark=epoch;
    playing=index;
    tape.message="";
    paint();
    const url=index==="all"?tape.wavUrl:index==="own"?tape.takes.get(cursor).url:lines[index].url;
    let ok=false;
    const demo=typeof index==="number" && (lines[index]?.role!=="M" || quick);
    try { ok=await audio.playFile(url,demo?practiceRate(slow):1,index==="all"?markTime:undefined); } catch {}
    if (closed || mark!==epoch) return;
    playing=null;
    if (!ok) tape.message="這段聲音沒有播出，請再試一次或先看文字。";
    if (advance==="compare" && ok) return listen("own");
    if (advance && ok) show(cursor+1);
    else paint();
  }
  function show(i,redo=false) {
    stop();
    editing=redo;
    cursor=i;
    tape.message="";
    screen=i===lines.length?"album":"turn";
    render();
    if (screen==="album") {
      if (ready()&&!tape.wavUrl) mix(false);
    } else if (lines[i].role!=="M") listen(i,true);
  }
  async function start() {
    stop();
    tape.message="";
    if (extra>=0) {
      const mark=epoch;
      const last=lines.at(-1);
      const task=loading=new AbortController();
      const timer=setTimeout(()=>task.abort(),15000);
      paint();
      try {
        const parts=await splitPair(last.url,last.cut,task.signal);
        if (epoch!==mark || closed) return;
        clips=parts.map(blob=>URL.createObjectURL(blob));
        for (const l of lines) if (l.part!==undefined) l.url=clips[l.part];
      } catch {
        if (epoch!==mark || closed) return;
        loading=null;
        tape.message="加練音檔暫時無法分段。請重試，或選「只錄主對話」。";
        paint();
        return;
      } finally { clearTimeout(timer); }
    }
    loading=null;
    show(0);
  }
  async function mix(play) {
    stop();
    const mark=epoch;
    const url=await tape.prepare(sources(),{withPeaks:quick});
    if (url && mark===epoch && !closed) {
      tape.message="";
      if (play) listen("all");
      else paint();
    }
  }
  function reset(exit) {
    stop();
    confirming=true;
    usable.clear();
    credit="";
    afterword="";
    finale=false;
    nextLesson=following;
    tape.clear();
    clips.forEach(url=>URL.revokeObjectURL(url));
    clips=[];
    if (exit) {
      closed=true;
      events.abort();
      dialog.close();
      dialog.remove();
      return;
    }
    confirming=false;
    screen="setup";
    render();
  }
  function ask(exit) {
    stop();
    tape.cancel();
    if (!tape.takes.size) return reset(exit);
    confirming=true;
    dialog.innerHTML=`<div class="ct-body"><h2>要結束這次練習嗎？</h2><p>已錄 ${recorded()} 句。離開後會清除未收藏的聲音，想保留請先收藏或下載。</p>
      <div class="ct-controls">${button("stay","保留錄音，繼續練習","ct-main-button")}
      ${button(exit?"leave":"discard",exit?(quick?"完成，回首頁":"完成，回課程"):"清除並重新選擇")}</div></div>`;
    q("button").focus();
  }
  function stay() {
    confirming=false;
    render();
  }
  function pause() {
    stop();
    if (tape.busy) tape.cancel("已暫停，未完成的錄音或合成已取消。");
    paint();
  }
  dialog.addEventListener("cancel",e=>{
    e.preventDefault();
    if (confirming) stay();
    else ask(true);
  });
  dialog.addEventListener("change",e=>{
    const id=e.target.dataset.check;
    if(id!==undefined) e.target.checked ? selfChecks.add(id) : selfChecks.delete(id);
  });
  dialog.addEventListener("click",e=>{
    if(e.target.closest("[data-keep-voice]") && !tape.busy){
      stop();paint();
      return chooseVoice(mine.map((i,n)=>({
        take:tape.takes.get(i),kind:"city",title:city.name+" · "+lesson.title,
        slot:base().id+":"+(quick?short.index:i)+(lines[i].part===undefined?"":":"+extra),
        model:lines[i].en,prompt:lines[i-1]?.role!=="M"?lines[i-1]?.en||"":"",
        art:lesson.id===city.lesson?city.art+"-480":"city-"+lesson.id,
        version:"",label:"我的第 "+(n+1)+" 句 · "+lines[i].en
      })));
    }
    const b=e.target.closest("[data-ct]");
    if (!b || b.disabled || closed) return;
    const key=b.dataset.ct;
    const index=Number(b.dataset.index);
    switch (key) {
      case "shelf":
        q(".ev-saved").textContent=keepLine(lines[1].en,city.name+" · "+lesson.title);
        return;
      case "compare": cursor=1; return listen(1,"compare");
      case "length":
        stop();
        extended=!extended;
        lines[1]=extended?short.lines[1]:starterReply(lesson,short.lines[1]);
        render();
        if(q(".ct-prompt details"))q(".ct-prompt details").open=true;
        q("[data-ct=length]").focus();
        return;
      case "remind":
        if(remindVoice(lesson.id)){
          tape.message="明天打開首頁，就能再練這句。";
          if(screen==="album"){b.textContent="已排明天";b.dataset.scheduled="true";}
        }else tape.message="無法儲存提醒，仍可繼續練習。";
        paint();
        break;
      case "station":
      case "finale":
      case "lesson": {
        // Capture the selected route before reset clears the album state.
        const target=key==="finale"?cityHash(city):"#"+(key==="station"?nextLesson.id:lesson.id);
        if(!tape.takes.size || confirm("離開後會清除未收藏的錄音。想保留請先收藏或下載。確定要前往"+(key==="finale"?"尾聲":"課程")+"嗎？")){
          reset(true);
          location.assign("conversation.html"+target);
        }
        break;
      }
      case "read": {
        if(!markRead(lesson.id)){
          tape.message="已跟讀。這台裝置無法更新紀錄或提醒，請按關閉返回。";
          paint();return;
        }
        dialog.returnValue="finished";
        return reset(true);
      }
      case "done":
        dialog.returnValue="finished";
        return reset(true);
      case "exit": return ask(true);
      case "restart": return ask(false);
      case "stay": return stay();
      case "leave": return reset(true);
      case "discard": return reset(false);
      case "branch":
      case "extra":
        if (key==="branch") {
          path=lesson.branches.find(l=>l.id===b.dataset.index);
          extra=-1;
        } else extra=index;
        tape.message="";
        render();
        [...dialog.querySelectorAll("[data-ct]")].find(el=>el.dataset.ct===key && el.dataset.index===b.dataset.index)?.focus({preventScroll:true});
        break;
      case "start": return start();
      case "abort": case "stop": stop(); paint(); break;
      case "hear": return listen(index);
      case "record": stop(); return tape.record(cursor);
      case "finish": return tape.finish();
      case "cancel": return tape.cancel("這次已取消，原有錄音仍保留。");
      case "next": return show(editing?lines.length:cursor+1);
      case "edit":show(index,true);if(quick)tape.record(index);return;
      case "clip":
        if (quick && screen==="album"){cursor=1;return listen("own");}
        if (screen==="turn") return listen("own");
        if (lines[index].role!=="M") return listen(index);
        if (!tape.takes.has(index)) return show(index,true);
        cursor=index;
        return listen("own");
      case "all": return mix(true);
      case "mix": return mix(false);
    }
  });
  window.addEventListener("hashchange",()=>reset(true),options);
  window.addEventListener("pagehide",()=>reset(true),options);
  document.addEventListener("visibilitychange",()=>{ if(document.hidden)pause(); },options);
  document.body.append(dialog);
  if(quick){
    lines=[short.lines[0],starterReply(lesson,short.lines[1])];
    mine=[1];
    dialog.showModal();
    show(0);
  } else {
    screen="setup";
    render();
    dialog.showModal();
    q("h2").focus({preventScroll:true});
  }
  return dialog;
}
