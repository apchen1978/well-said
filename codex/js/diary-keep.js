import {saveClip,errorText} from "./diary-store.js";

export const keepButton='<button type="button" data-keep-voice>＋ 收藏到聲音日記</button>';
export const privacy="只存在這個瀏覽器，不上傳。沒有額外加密，共用此瀏覽器的人也能播放。清除網站資料、私密瀏覽結束或瀏覽器回收空間都可能使收藏消失。";
export const escape=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

export function chooseVoice(items){
  const choices=items.filter(i=>i.take?.blob?.size);
  const d=document.createElement("dialog");
  d.className="vd-consent";
  d.setAttribute("aria-labelledby","keep-title");
  d.innerHTML=`<div class="vd-mark">MY VOICE DIARY　/　PRIVATE</div>
    <h2 id="keep-title">留一句給以後的自己</h2>
    <p>只收藏選中的本人原音與練習資訊，不包含對方的聲音。</p>
    ${choices.length?`<label>選擇片段<select>${choices.map((c,i)=>`<option value="${i}">${escape(c.label)}</option>`).join("")}</select></label>
    <div class="vd-cue"></div>
    <audio controls preload="metadata" aria-label="回聽這一段"></audio>
    <p class="vd-notice">${privacy} 建議另存備份。</p>`:"<p>還沒有錄音，請先錄下自己的回答。</p>"}
    <p role="status"></p><a class="vd-open" hidden href="voice-diary.html" target="_blank" rel="noopener noreferrer">打開聲音日記 ↗</a>
    <div class="vd-row"><button data-close-keep>取消</button>${choices.length?'<button class="vd-main" data-save-keep>確認收藏這一句</button>':""}</div>`;
  const q=s=>d.querySelector(s),player=q("audio"),pick=q("select"),save=q("[data-save-keep]"),cancel=q("[data-close-keep]");
  const status=q("[role=status]");
  let busy=false;
  const stop=()=>player?.pause();
  const exit=()=>{if(!busy)d.close()};
  const background=()=>{if(document.hidden)stop()};
  const cleanup=()=>{
    stop();d.remove();
    window.removeEventListener("pagehide",cleanup);
    document.removeEventListener("visibilitychange",background);
  };
  cancel.onclick=exit;
  d.oncancel=e=>{if(busy)e.preventDefault()};
  d.onclose=cleanup;
  window.addEventListener("pagehide",cleanup,{once:true});
  document.addEventListener("visibilitychange",background);
  if(pick){
    function select(){
      const item=choices[Number(pick.value)];
      q(".vd-cue").textContent=(item.model?"參考句 · ":"對方的話 · ")+(item.model||item.prompt);
      player.src=item.take.url;
      status.textContent="";
      save.disabled=false;
    }
    select();
    pick.onchange=select;
    save.onclick=async()=>{
      if(busy)return;
      stop();
      busy=save.disabled=pick.disabled=cancel.disabled=true;
      status.textContent="正在儲存…";
      try{
        const item=choices[Number(pick.value)];
        const saved=await saveClip(item,item.take);
        q(".vd-open").href="voice-diary.html#saved-"+saved.id;
        status.textContent="已收藏。從「我的 → 聲音日記」找回這句。";
        q(".vd-open").hidden=false;
        save.disabled=true;
        cancel.textContent="完成";
        if(choices.length===1)save.hidden=true;
      }catch(err){status.textContent=errorText(err);save.disabled=false}
      finally{busy=pick.disabled=cancel.disabled=false;cancel.focus()}
    };
  }
  document.body.append(d);
  d.showModal();
}
