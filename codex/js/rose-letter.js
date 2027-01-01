import {MiniTape,canRecordTape} from "./mini-tape.js";
import {chooseVoice} from "./diary-keep.js";

export const dedication="You spent all day looking for someone to buy your book. But you never asked me why I read it twice.";
export const replies=[
  ["好奇地問","You’re right. What did you notice the second time?","妳說得對。妳第二次讀時，注意到了什麼？","你把問題留給她。這一次，你不急著介紹自己的書。"],
  ["約她再見","I’d love to hear why. Would you like to meet for coffee tomorrow?","我很想聽聽原因。妳明天想一起喝杯咖啡嗎？","你留下一個邀請。明早的咖啡，還要等她說好。"],
  ["溫柔道謝","Thank you for giving my book a second look. I’ll remember that empty chair.","謝謝妳願意再讀一次我的書。我會記得那張空椅子。","你收好繪本，替那張空椅子留了一個位置。"]
];
export const plates=[
  ["barcelona-glass","聖家堂","Sagrada Família","The light turns the stone a different color every minute.","光線讓石柱每一刻都有不同的顏色。"],
  ["barcelona-balconies","巴特婁之家","Casa Batlló","The balconies look like they’re holding bouquets.","陽台看起來像捧著一束束花。"],
  ["barcelona-flowers","Laia 的花店","The florist’s shop","Could you wrap just one rose for me?","能幫我單獨包一朵玫瑰嗎？"]
];
const key="wellsaid.barcelona.last-line.v1";
const hear=(id,text)=>`<button type="button" data-nt="barcelona-${id}">▶　${text}</button><small role="status"></small>`;
export function gallery(){
  return `<section class="bcn-print"><small>BARCELONA　/　04.23</small>
    <p>聖喬治節，街上有書也有玫瑰。翻開三幅插畫，練一句眼前的風景。四幕完成後，最後一句留給你。</p>
    <div class="bcn-tabs">${plates.map((p,i)=>`<button type="button" data-plate="${i}" aria-pressed="false">${p[1]}</button>`).join("")}</div>
    <div data-art hidden></div></section>`;
}
export function roseLetter(){
  return `<section class="bcn-letter">
    <figure><img src="images/barcelona-letter.webp" alt="落日照亮海面，Ethan 看著書頁裡的玫瑰與卡片。"></figure>
    <div class="bcn-paper"><small>THE LAST PAGE　/　留給你的一頁</small>
    <blockquote lang="en">${dedication}</blockquote>
    ${hear("letter","聽 Laia 讀卡片")}
    <details><summary>看中文</summary>你花了一整天找願意買你這本書的人。可是，你一直沒問我，為什麼我讀了兩遍。</details></div>
    <h3>如果是你，會怎麼回？</h3><p>挑一句改寫、自己開口，或讓故事停在這裡。沒有標準答案。</p>
    ${replies.map(([title,en],i)=>`<button type="button" data-line="${i}" aria-pressed="false"><b>${title}</b><i lang="en">${en}</i></button>`).join("")}
    <div data-listen></div>
    <label>我的最後一句<textarea rows="3" maxlength="500" placeholder="Write your own ending…" lang="en"></textarea></label>
    <div class="bcn-actions"><button data-rose="finish">用這句作結</button><button data-rose="quiet">今晚先不回</button></div>
    ${canRecordTape()?'<button data-rose="voice">●　用自己的聲音回答</button>':""}
    <p class="bcn-note">劇情練習，不傳送訊息或分析內容。文字只在按下儲存後留在本機，共用瀏覽器的人也能看見。</p>
    <div class="bcn-ending" tabindex="-1" hidden><small>YOUR ENDING　·　你的版本</small><blockquote></blockquote><p></p>
    <div class="bcn-actions"><button data-rose="save">留在這台裝置</button><button data-rose="edit">再改一次</button></div></div>
    <div role="status" data-message></div>
    <div class="bcn-actions" data-saved hidden><button data-rose="read">讀上次的結尾</button><button data-rose="delete">刪除保存的結尾</button></div>
    <a href="./#collection">我的英文作品集 →</a></section>`;
}
function previous(){
  try{
    const reply=JSON.parse(localStorage.getItem(key));
    if(reply?.silent===true)return {silent:true,text:""};
    if(typeof reply?.text==="string"&&reply.text.trim()&&reply.text.length<=500)return {text:reply.text,silent:false};
  }catch{}
  return null;
}
export function setupLetter(root){
  const el=root.querySelector(".bcn-letter");
  if(!el||el.dataset.bound)return;
  el.dataset.bound="yes";
  const q=s=>el.querySelector(s),input=q("textarea"),end=q(".bcn-ending"),msg=q("[data-message]");
  q("[data-saved]").hidden=!previous();
  function highlight(){
    q("[data-listen]").replaceChildren();
    el.querySelectorAll("[data-line]").forEach((b,i)=>{
      const match=input.value.trim()===replies[i][1];
      b.setAttribute("aria-pressed",String(match));
      if(match)q("[data-listen]").innerHTML="<p>"+replies[i][2]+"</p>"+hear("page"+i,"聽示範");
    });
    end.hidden=true;msg.textContent="";
  }
  function show(reply){
    const found=replies.find(r=>r[1]===reply.text);
    end.hidden=false;end.dataset.silent=String(reply.silent);
    end.querySelector("blockquote").textContent=reply.silent?"今晚先不回":reply.text;
    end.querySelector("p").textContent=reply.silent?"你把卡片夾回繪本。今晚，讓她的問題多留一會兒。":found?.[3]||"海面最後一道光消失了。書的最後一行，是你自己寫的。";
    end.focus();
  }
  input.oninput=highlight;
  el.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.line!==undefined){
      if(input.value.trim()&&!replies.some(r=>r[1]===input.value.trim())&&!confirm("用示範句替換目前草稿？"))return;
      input.value=replies[+b.dataset.line][1];highlight();input.focus();return;
    }
    const action=b.dataset.rose;
    if(!action||action==="voice")return;
    if(action==="edit"){end.hidden=true;input.focus();return}
    if(action==="finish"&&!input.value.trim()){msg.textContent="寫下一句英文，或選今晚先不回。";input.focus();return}
    if(action==="finish"||action==="quiet"){
      const silent=action==="quiet";
      show({silent,text:silent?"":input.value.trim()});msg.textContent="尚未儲存。";return;
    }
    try{
      if(action==="save"){
        if(previous()&&!confirm("用這次的結尾取代上次保存的版本？"))return;
        const silent=end.dataset.silent==="true";
        localStorage.setItem(key,JSON.stringify({silent,text:silent?"":end.querySelector("blockquote").textContent}));
        q("[data-saved]").hidden=false;msg.textContent="已儲存在這個瀏覽器。";
      }else if(action==="read"){
        const last=previous();if(!last){msg.textContent="找不到保存的結尾。";return}
        if(input.value.trim()&&input.value!==last.text&&!confirm("用保存的結尾取代目前草稿？"))return;
        input.value=last.text;highlight();show(last);
      }else if(action==="delete"&&confirm("刪除這台裝置上保存的結尾？")){
        localStorage.removeItem(key);input.value="";highlight();q("[data-saved]").hidden=true;msg.textContent="已刪除。";
      }
    }catch{msg.textContent="目前無法存取本機紀錄，仍可在這裡練習。"}
  });
}
export function plate(button){
  const box=button.closest(".bcn-print"),slot=box.querySelector("[data-art]");
  const i=+button.dataset.plate,open=button.getAttribute("aria-pressed")!=="true";
  box.querySelectorAll("[data-plate]").forEach(b=>b.setAttribute("aria-pressed",String(open&&b===button)));
  slot.hidden=!open;
  if(!open){slot.replaceChildren();return}
  const [file,zh,title,en,text]=plates[i];
  slot.innerHTML=`<figure><img src="images/${file}.webp" alt="${zh}"><figcaption>${title}</figcaption></figure>
    <blockquote lang="en">${en}</blockquote><p>${text}</p>${hear("page"+(3+i),"聽這一句")}`;
}

export function speakEnding({heading="留一句話給她",city="BARCELONA",title="巴塞隆納 · 我的最後一句",prompt=dedication,slot="barcelona:letter",art="life-barcelona-480",label="給 Laia 的回答"}={}){
  const dialog=document.createElement("dialog");
  dialog.className="bcn-studio";
  dialog.setAttribute("aria-label",heading);
  document.body.append(dialog);
  const tape=new MiniTape(render,30);
  let player,closed=false;
  function stop(){if(player){player.pause();player=null}}
  function render(){
    if(closed)return;
    const active=tape.phase==="recording",timer=dialog.querySelector("[data-seconds]");
    if(active&&timer){timer.textContent=tape.elapsed+" 秒";return}
    const saved=tape.takes.has(0);
    dialog.innerHTML=`<small>MY LAST LINE　/　${city}</small><h2>${heading}</h2>${city!=="BARCELONA"?`<p lang="en">${prompt}</p>`:""}
    <p>自由回答 · 最長 30 秒，不分析語意。只有按下確認收藏，才會保留你的聲音。</p>
    <div role="status">${active?'<b data-seconds>0 秒</b>':tape.phase==="asking"?"等候麥克風權限…":tape.phase==="finishing"?"檢查中…":tape.message}</div>
    ${tape.busy?(active?'<button data-v="finish">停止錄音</button>':"")+'<button data-v="cancel">取消錄音</button>':
    `<button data-v="record">●　${saved?"重錄":"開始錄音"}</button>
    ${saved?'<button data-v="play">▶　回聽自己</button><button data-v="keep">＋ 收藏到聲音日記</button>':""}`}
    <button data-v="exit">返回卡片</button>`;
  }
  function hide(){stop();if(tape.busy)tape.cancel("已取消這次錄音。")}
  const change=()=>{if(document.hidden)hide()};
  function exit(force=false){
    hide();
    if(!force&&tape.takes.size&&!confirm("離開會清除暫存錄音。已收藏的聲音不受影響。"))return;
    closed=true;tape.clear();dialog.close();dialog.remove();
    document.removeEventListener("visibilitychange",change);
    window.removeEventListener("pagehide",hide);
    window.removeEventListener("hashchange",leave);
  }
  const leave=()=>exit(true);
  window.addEventListener("hashchange",leave);
  document.addEventListener("visibilitychange",change);
  window.addEventListener("pagehide",hide);
  dialog.oncancel=e=>{e.preventDefault();exit()};
  dialog.onclick=e=>{
    const action=e.target.closest("[data-v]")?.dataset.v;
    if(!action)return;
    stop();
    const take=tape.takes.get(0);
    if(action==="exit")exit();
    if(action==="cancel")tape.cancel("已取消，先前的錄音保留。");
    if(action==="record")tape.record(0);
    if(action==="finish")tape.finish();
    if(action==="play"&&take){
      player=new Audio(take.url);
      player.play().catch(()=>{if(!closed)dialog.querySelector("[role=status]").textContent="暫時無法播放，請重試。"});
    }
    if(action==="keep"&&take)chooseVoice([{take,kind:"city",title,prompt,model:"",version:"",slot,art,label}]);
  };
  render();dialog.showModal();
}
