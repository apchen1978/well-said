import {MiniTape,canRecordTape,canMixTape} from "./mini-tape.js";
import {chooseVoice} from "./diary-keep.js";
import {events} from "./moment-plan.js";
import {scenes,clip} from "./moment-scenes.js";

export function rehearsal(group,indices,rate,onClose,plan){
  const dialog=document.createElement("dialog");
  dialog.className="rl rl-tape";
  dialog.setAttribute("aria-label","Mini Tape 最後彩排");
  document.body.append(dialog);
  let position=0,hidden=true,album=false,player=null,closed=false,heard=false;
  const tape=new MiniTape(render,group==="interview"?60:30);
  const ready=()=>indices.every(i=>tape.takes.has(i));
  const stop=()=>{
    if(player){player.pause();player.onended=player.onerror=player.ontimeupdate=null;player=null}
  };
  function play(url,model=false){
    stop();
    const audio=player=new Audio(url);
    audio.playbackRate=model?rate:1;
    audio.onended=()=>{if(player===audio){player=null;render()}};
    const error=()=>{
      if(player!==audio)return;
      stop();tape.message="無法播放，請檢查連線，或展開文字練習。";render();
    };
    if(url===tape.wavUrl)audio.ontimeupdate=()=>{
      const part=tape.timeline.findIndex(t=>audio.currentTime>=t.start&&audio.currentTime<t.end);
      const progress=dialog.querySelector("progress");
      if(!progress||player!==audio)return;
      progress.value=audio.currentTime;
      dialog.querySelector("[data-head]").textContent=part<0?"換句中":("0"+(Math.floor(part/2)+1)+" / 05　"+(part%2?"我的回答":"對方"));
      dialog.querySelectorAll(".rl-track").forEach((line,i)=>line.classList.toggle("rl-live",i===Math.floor(part/2)));
    };
    audio.onerror=error;
    audio.play().catch(error);
    render();
  }
  function render(){
    if(closed)return;
    if(tape.phase==="recording"&&dialog.querySelector("[data-clock]")){
      dialog.querySelector("[data-clock]").textContent=tape.elapsed+" 秒";return;
    }
    const i=indices[position],row=scenes[group][i],take=tape.takes.get(i),busy=tape.busy;
    const control=(key,label,cls="")=>`<button type="button" class="${cls}" data-t="${key}">${label}</button>`;
    const focus=dialog.querySelector(":focus")?.dataset.t;
    const showing=dialog.querySelector("[data-scene]")?.dataset.scene===String(i)&&dialog.querySelector("details")?.open;
    const active=tape.phase==="recording";
    dialog.innerHTML=`<div class="rl-nav"><small>MINI TAPE　/　FINAL REHEARSAL</small>${control("close","結束")}</div>
    <div class="rl-deck"><div class="rl-reels"><i></i><b>WELL SAID</b><i></i></div>
      <small>${album?"SESSION PLAYBACK":"TAKE　0"+(position+1)+" / 0"+indices.length}　·　已錄 ${tape.takes.size} 句</small>
      <h2>${album?"回聽這次彩排":row[0]}</h2>
      ${player&&player.src===tape.wavUrl?`<span data-head>全段回聽</span><progress value="0" max="${tape.timeline.at(-1).end}" aria-label="全段回聽進度"></progress>`:""}</div>
    <p class="rl-note">固定情境題組 · 合成配音，不辨識或評分。每段最長 ${tape.maxSeconds} 秒，未收藏的錄音只留在這次彩排，離開前請收藏或下載。</p>
    <div role="status" class="rl-status">${active?'● 錄音中　<span data-clock>0 秒</span>':tape.phase==="asking"?"等候麥克風權限…":tape.phase==="finishing"?"檢查錄音中…":tape.message}</div>
    ${!busy&&tape.takes.size?control("keep","＋ 收藏一句到聲音日記"):""}
    ${player?control("pause","■ 停止播放"):""}
    ${busy?(active?control("finish","停止並保留這一句","rl-main"):"")+control("cancel","取消這次操作"):album?
      `<div class="rl-row">${control("back","回題組")}${ready()&&canMixTape()?control("mix","▶ 全段回聽","rl-main"):""}</div>
       ${tape.wavUrl?'<a class="rl-main" href="'+tape.wavUrl+'" download="Well-Said-'+group+'.wav">下載完整 WAV ↓</a>':""}
       ${!ready()?"<p>可以逐句回聽。錄齊五句後再合成完整對話。</p>":!canMixTape()?"<p>此裝置不支援合成，仍可逐句回聽。</p>":""}
       ${indices.map((k,n)=>`<div class="rl-track"><b>0${n+1}　${scenes[group][k][0]}</b>${tape.wavUrl?" · "+Math.round(tape.timeline[n*2].start)+" 秒":""}<div class="rl-row">${control("q"+n,"▶ 對方")}${tape.takes.has(k)?control("a"+n,"▶ 我"):""}${control("r"+n,tape.takes.has(k)?"重錄":"補錄")}</div></div>`).join("")}
       <p>聽聽自己有沒有直接回應、講清細節，或答應尚未確認的事。</p>`:
      `${control("prompt","▶ 聽對方","rl-main")}
       <div class="rl-row">${control("mode",hidden?"看文字與提示":"隱藏文字")}${control("album","回聽清單")}</div>
       ${hidden?"":`<blockquote>${row[1]}</blockquote><p>${row[2]}</p><p>${row[5]}</p><details data-scene="${i}" ${showing?"open":""}><summary>參考回答</summary><blockquote>${row[3]}</blockquote><p>${row[4]}</p>${control("model","▶ 聽示範")}</details>`}
       ${canRecordTape()?control("record",take?"重新錄這一句":"● 錄下我的回答","rl-mic"):"<p>此瀏覽器不支援錄音，可以先口頭練習。</p>"}
       ${take?control("mine","▶ 回聽我的回答"):""}
       <div class="rl-row">${position?control("prev","上一題"):""}${control("next",position===indices.length-1?"完成彩排 →":take?"下一題 →":"口頭練過，下一題 →")}</div>`}
    `;
    if(player&&player.src===tape.wavUrl)dialog.scrollTop=0;
    const next=active?"finish":busy?"cancel":focus;
    if(next)dialog.querySelector('[data-t="'+next+'"]')?.focus({preventScroll:true});
  }
  function hide(){
    stop();
    if(tape.busy)tape.cancel("已暫停，先前的錄音仍在。");
    render();
  }
  const visibility=()=>{if(document.hidden)hide()};
  function close(force=false){
    if(closed)return;
    hide();
    if(!force&&tape.takes.size&&!confirm("結束後會清除暫存錄音。已收藏或下載的聲音不受影響。確定結束？"))return;
    closed=true;
    tape.clear();dialog.close();dialog.remove();
    document.removeEventListener("visibilitychange",visibility);
    window.removeEventListener("pagehide",hide);
    if(!force)onClose(heard);
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  dialog.onclick=async e=>{
    const key=e.target.closest("[data-t]")?.dataset.t;
    if(!key)return;
    stop();
    const i=indices[position];
    if(key==="close")return close();
    if(key==="cancel")return tape.cancel("已取消，先前錄音仍在。");
    if(key==="finish")return tape.finish();
    if(tape.busy)return;
    tape.message="";
    if(key==="keep"){
      render();
      return chooseVoice(indices.filter(k=>tape.takes.has(k)).map(k=>{
        const [topic,prompt,,model]=scenes[group][k];
        return {kind:"rehearsal",slot:group+":"+k,script:1,role:group+":"+plan.role,
          eventId:plan.eventId,version:events[plan.type].roles[plan.role],title:events[plan.type].title+" · "+topic,
          art:events[plan.type].art+"-480",prompt,model,label:topic,take:tape.takes.get(k)};
      }));
    }
    if(key==="record")return tape.record(i);
    if(key==="prompt"||key==="model")return play(clip(group,i,key==="model"?1:0),true);
    if(key==="mine")return play(tape.takes.get(i).url);
    if(key==="mix"){
      const url=await tape.prepare(indices.flatMap(k=>[clip(group,k),tape.takes.get(k).blob]));
      if(url&&!closed&&!document.hidden)play(url);
      return;
    }
    if(/^[qar]\d+$/.test(key)){
      const n=Number(key.slice(1)),k=indices[n];
      if(key[0]==="q")return play(clip(group,k),true);
      if(key[0]==="a")return play(tape.takes.get(k).url);
      position=n;album=false;
    }
    if(key==="next"){
      if(position===indices.length-1){album=true;heard=true}
      else position++;
    }
    if(key==="prev")position--;
    if(key==="album")album=true;
    if(key==="back")album=false;
    if(key==="mode")hidden=!hidden;
    render();
  };
  window.addEventListener("pagehide",hide);
  document.addEventListener("visibilitychange",visibility);
  render();dialog.showModal();
  return ()=>close(true);
}
