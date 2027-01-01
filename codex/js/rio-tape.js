import {MiniTape,canRecordTape,tapeWav} from "./mini-tape.js";
import {chooseVoice} from "./diary-keep.js";

const files="audio/conversations-v1/rio-";
export const report="He’s running down the left wing. He passes the ball to his teammate. He shoots… and it’s a goal!";
export const cues=[
  [0,"左路推進","Down the left wing…"],
  [3.5,"橫傳給隊友","He passes…"],
  [7,"隊友起腳","He shoots…"],
  [8.8,"球進了！","Goal!"],
  [11,"留一秒給歡呼，說完按停止","Let the crowd take it."]
];

// Both sources are decoded by the same AudioContext. Keep the voice foregrounded,
// retain the crowd tail for short takes and never cut off a longer call.
export function broadcast(voice,field){
  if(!voice.length||!field.length)throw Error("Empty track");
  const out=new Float32Array(Math.max(voice.length,field.length));
  let peak=0;
  for(const sample of voice)peak=Math.max(peak,Math.abs(sample));
  const gain=Math.min(5,.82/Math.max(.01,peak));
  for(let i=0;i<out.length;i++){
    const background=(field[i]||0)*(i<voice.length ? .24 : .52);
    out[i]=Math.max(-1,Math.min(1,(voice[i]||0)*gain+background));
  }
  return out;
}
async function renderMix(blob,signal){
  const Context=window.AudioContext||window.webkitAudioContext;
  const ctx=new Context();
  try{
    const response=await fetch(files+"air.mp3",{signal});
    if(!response.ok)throw Error("Missing field");
    const buffers=await Promise.all([blob.arrayBuffer(),response.arrayBuffer()]);
    const [voice,field]=await Promise.all(buffers.map(buf=>ctx.decodeAudioData(buf)));
    return tapeWav([broadcast(voice.getChannelData(0),field.getChannelData(0))],ctx.sampleRate);
  }finally{await ctx.close().catch(()=>{})}
}

export function openRadio(){
  const d=document.createElement("dialog");
  d.className="rio-radio";
  d.setAttribute("aria-labelledby","radio-title");
  d.innerHTML=`<header><small>IPANEMA　/　MINI TAPE</small><button data-r="exit">關閉</button></header>
    <h2 id="radio-title">這一球，換你來播</h2>
    <div class="radio-field">
      <div class="radio-cover"><b>Close your eyes</b><p>先聽 12 秒。聽到幾次觸球？<br>觀眾在什麼時候歡呼？</p></div>
      <img hidden src="images/rio-pass.webp" alt="黃衫球員從左路把球傳向隊友">
      <img hidden src="images/rio-goal.webp" alt="球進了球門，射門的隊友舉起雙臂">
      <div class="radio-cue" hidden></div>
    </div>
    <div class="radio-tools">
      <button data-r="air">▶ 先聽球場</button><button data-r="reveal">揭開畫面</button>
    </div>
    <p class="radio-tell">合成球場聲 · 可以直接看畫面。聽完先說一句你聽見的事。</p>
    <div class="radio-model" hidden>
      <div class="radio-tools"><button data-r="pass">看傳球</button><button data-r="goal">看進球</button><button data-r="demo">▶ 聽示範</button></div>
      <details><summary>英文提示與聽力線索</summary>
      <p>可以聽到腳步、觸球和歡呼。哪一側進攻、誰接球，要靠畫面補上。</p>
      <b lang="en">${report}</b><p>左路推進，傳給隊友，起腳得分！</p>
      </details>
    </div>
    <div class="radio-desk"></div><div class="radio-status" role="status"></div>
    <p class="radio-private">按錄音才開麥克風，最長 20 秒。錄音時球場靜音，跟著畫面說。音訊只在本機處理，不上傳、不評分。</p>`;
  document.body.append(d);
  const q=s=>d.querySelector(s),desk=q(".radio-desk"),cue=q(".radio-cue"),status=q(".radio-status");
  const tape=new MiniTape(draw,20);
  let player,playing,request,mixed,closed=false,lastTake,shown=false;
  const controls=()=>d.querySelectorAll(".radio-tools button");
  function picture(i){
    q(".radio-cover").hidden=i!==-1;
    d.querySelectorAll("img").forEach((im,j)=>im.hidden=i!==j);
  }
  function reveal(i=0){
    shown=true;picture(i);q(".radio-model").hidden=false;
    q('[data-r="reveal"]').textContent="再聽不看";
    q(".radio-tell").textContent="先報位置，再說傳球與射門。可照提示說，也可以自由轉播。";
  }
  function frame(t){
    picture(t>=8.8?1:0);
    const [,zh,en]=cues.findLast(c=>t>=c[0]);
    cue.hidden=false;cue.innerHTML=`<strong>${zh}</strong><span lang="en">${en}</span>`;
  }
  function stop(){
    if(player){player.pause();player=null}
    if(playing){playing.textContent=playing.dataset.label;playing=null}
    cue.hidden=true;
  }
  function play(button,url,mode){
    const repeat=button===playing;
    stop();if(repeat)return;
    const now=player=new Audio(url);
    playing=button;button.dataset.label=button.textContent;button.textContent="■ 停止播放";
    status.textContent=mode==="air"?"請聽腳步、觸球和歡呼。":mode==="demo"?"英文合成示範":mode==="mixed"?"你的聲音＋合成球場聲":"你的錄音原音";
    if(mode==="demo"||mode==="mixed"){
      reveal();frame(0);
      now.ontimeupdate=()=>{if(player===now)frame(now.currentTime)};
    }
    now.onended=()=>{if(player===now){stop();status.textContent=mode==="air"?"現在試著說一句，再揭開畫面。":"播放完畢。"}};
    const fail=()=>{if(player===now){stop();status.textContent="播放失敗，請檢查連線後再試。"}};
    now.onerror=fail;now.play().catch(fail);
  }
  function discardMix(){
    request?.abort();request=null;
    if(mixed)URL.revokeObjectURL(mixed);
    mixed=null;
  }
  async function prepare(take){
    discardMix();
    const task=request=new AbortController();
    const timeout=setTimeout(()=>task.abort(),15000);
    status.textContent="正在本機加入球場聲…";
    try{
      const wav=await renderMix(take.blob,task.signal);
      if(request!==task||closed)return;
      if(task.signal.aborted)throw Error("Timed out");
      mixed=URL.createObjectURL(wav);
      status.textContent="轉播帶已完成。先聽混音，也可以比較自己的原音。";
    }catch{
      if(request===task)status.textContent="無法加入球場聲。可連網重試，或直接回聽及收藏原音。";
    }finally{
      clearTimeout(timeout);
      if(request===task){request=null;draw()}
    }
  }
  function draw(){
    if(closed)return;
    const active=tape.phase==="recording",take=tape.takes.get(0);
    if(active&&q("[data-counter]")){
      frame(tape.elapsed);q("[data-counter]").textContent=tape.elapsed+" / 20 秒";return;
    }
    d.classList.toggle("is-busy",tape.busy);
    d.classList.toggle("has-take",!!take);
    controls().forEach(btn=>btn.disabled=tape.busy);
    cue.hidden=true;
    if(tape.busy){
      if(active){reveal();frame(0);d.scrollTop=0}
      desk.innerHTML=(active?'<button class="radio-live" data-r="finish">■ 停止錄音　<span data-counter>0 / 20 秒</span></button>':"")+'<button data-r="cancel">取消錄音</button>';
      status.textContent=active?"錄音中，說完就能停止。":tape.phase==="asking"?"請允許麥克風。":"正在檢查錄音…";
      return;
    }
    desk.innerHTML=(take?`<div class="radio-tools">
      ${mixed?'<button data-r="mixed">▶ 聽我的轉播</button>':request?'':'<button data-r="retry">重試混音</button>'}
      <button data-r="dry">▶ 聽原音</button></div>
      <div class="radio-tools">${mixed?`<a download="Well-Said-Rio.wav" href="${mixed}">下載轉播 WAV</a>`:""}<button data-r="save">收藏原音到聲音日記</button></div>`:"")+
      (canRecordTape()?`<button data-r="record">${take?"重錄這一球":"●　錄下我的轉播"}</button>`:"<p>目前無法使用麥克風，仍可聽球場和示範。請用支援錄音的瀏覽器。</p>");
    if(tape.message)status.textContent=tape.message;
    if(take&&take!==lastTake){
      lastTake=take;tape.message="";prepare(take);draw();
    }
  }
  function pause(){stop();if(tape.busy)tape.cancel("錄音已取消，先前錄音仍保留。")}
  const visibility=()=>{if(document.hidden)pause()};
  const leave=()=>exit(true);
  function exit(force=false){
    pause();
    if(!force&&tape.takes.size&&!confirm("離開會清除暫存轉播帶。已下載或收藏的錄音不受影響。"))return;
    closed=true;discardMix();tape.clear();d.close();d.remove();
    document.removeEventListener("visibilitychange",visibility);
    window.removeEventListener("pagehide",leave);
    window.removeEventListener("hashchange",leave);
  }
  d.oncancel=e=>{e.preventDefault();exit()};
  document.addEventListener("visibilitychange",visibility);
  window.addEventListener("pagehide",leave);
  window.addEventListener("hashchange",leave);
  d.onclick=e=>{
    const button=e.target.closest("[data-r]");if(!button)return;
    const key=button.dataset.r,take=tape.takes.get(0);
    if(key==="exit")return exit();
    if(key==="air"||key==="demo")return play(button,files+key+".mp3",key);
    if(key==="dry"||key==="mixed")return play(button,key==="dry"?take.url:mixed,key);
    stop();
    if(key==="reveal"){
      if(!shown)return reveal();
      shown=false;picture(-1);q(".radio-model").hidden=true;
      button.textContent="揭開畫面";q(".radio-tell").textContent="按「先聽球場」重聽，或直接揭開畫面。";
    }
    if(key==="pass"||key==="goal")reveal(key==="goal"?1:0);
    if(key==="cancel")tape.cancel("已取消，保留之前的轉播。");
    if(key==="record")tape.record(0);
    if(key==="finish")tape.finish();
    if(key==="retry"&&take){tape.message="";prepare(take);draw()}
    if(key==="save"&&take)chooseVoice([{take,kind:"city",title:"里約 · 沙灘足球轉播",prompt:"Where is the ball now?",model:report,version:"",slot:"rio:radio",art:"life-rio-480",label:"我的轉播原音"}]);
  };
  draw();d.showModal();
}
