import {expressions,levels,watchFor} from "./say-better.js";
import {keepLine,shelfDoor,shelfLabel} from "./english-voice.js";
import {BUYER_CALLS} from "./buyer-call.js";
import { buyerRole, stopVoice, voiceControls } from "./studio-voice.js";
import { tapeEntry, openNegotiationTape, sceneBuyer } from "./negotiation-tape.js";
import {aiGuide} from "./ai-guide.js";
import {respond,verdictLine,reviewPlan,reviewText} from "./negotiation-judge.js";
import * as one from "./negotiation-rules.js";
import * as two from "./negotiation-ep2.js";
import * as four from "./negotiation-ep4.js";
import * as three from "./negotiation-ep3.js";
const {safeText,MOOD_TAG}=one;
// Each scene has its own buyers and coaching rules.
const SCENES=[
  {...one,img:"",opening:["先認同買家的考量，用 Could we…? 把對話帶回比較基準。","Could we check what’s included in both quotes?","買家要求降一成，沒有說兩份報價的差距就是一成。先確認規格、數量與運費。","先比條件，再談價格"],
    firstDraft:"I think our quality is better than them, so we cannot give you 10% discount.",
    intro:{kicker:"SALES NEGOTIATION　 /　 01",title:"The <em>10%</em> Discount",lead:"買家要求降價一成。先問清楚比價條件，再談折扣。",brief:"窗簾樣品已獲好評。先確認比價基準，再談交換條件。",limit:"折扣與交期須另行核准",scene:"Curtain samples. Buyer requests 10% off. Neither discounts nor shipping dates are approved."},
    intentWords:/報價|運費|規格|比較|帳期|付款|數量|訂量|交期|出貨|到貨|主管|降價|折扣|核准/},
  {...two,img:"-2"},
  {...three,img:"-3"},
  four
];
let scene=Math.max(0,["1","2","3","4"].indexOf(new URLSearchParams(location.search).get("ep")));
const sc=()=>SCENES[scene];
const FACE={skeptical:"存疑",open:"鬆口",neutral:"中立"};
const picks=SCENES.map(()=>0);
const $=id=>document.getElementById(id);
const say=(id,s)=>$(id).textContent=s;
const node=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const options=["預寫示範","自帶 AI","Gemini"];
const blank=()=>({turns:[],draft:"",review:-1});
const sessions=SCENES.map(s=>s.buyers.map(blank));
const params=new URLSearchParams(location.search);
const origin=params.get("from");
const source=["writing","quote"].includes(origin)?origin:"";
const suffix=source?"&from="+source:"";
const requestedBuyer=Number(params.get("person"));
let index=Number.isInteger(requestedBuyer)&&requestedBuyer>=0&&requestedBuyer<sc().buyers.length?requestedBuyer:0, mode=0, call;
function studioLinks(){
  const episode=scene+1;
  const back=document.querySelector(".back");
  back.href=source==="quote"?"./#learn/biz/biz.intermediate.quote":
    source==="writing"?"./#writing-price":"./?scene="+episode+"#work";
  back.textContent=source?"← 回原課":"← 職場";
  const brand=document.querySelector(".brand");
  brand.href=back.href;
  brand.setAttribute("aria-label",source?"回原課程":"回職場 · 第 "+episode+" 場");
  const buyer=sceneBuyer(episode);
  const callLink=document.querySelector(".call-in");
  callLink.href="buyer-call.html?studio="+episode+"&person="+index+suffix+"#"+buyer;
  callLink.querySelector("b").textContent="接 "+BUYER_CALLS[buyer].name.split(" ")[0]+" 的來電";
  callLink.querySelector("small").textContent="選策略 · 不錄音";
  document.querySelector(".mia-link").href="mia.html?lang=zh&ep="+episode+"&person="+index+suffix;
}
const menu=$("practice-menu");
const choices=$("practice-choice");
choices.append($("scenes"),$("buyers"),document.querySelector(".studio-help"));
$("voice-slot").append(shelfDoor());
window.addEventListener("english-voice",()=>{
  for(const el of document.querySelectorAll(".ev-door span"))el.textContent=shelfLabel()+"　→";
});
const room=()=>sessions[scene][index],turn=()=>room().turns.length;
const agent=()=>sc().buyers[index];
const addButton=(parent,text,fn,cls="")=>{const b=node("button",cls,text);b.onclick=fn;parent.append(b);return b};
function portrait(el,i,m){el.className="portrait face"+i+(scene && sc()!==four?" ep"+(scene+1):"")+(m&&m!=="neutral"?" mood-"+m:"")}
// The two other expressions load once the learner starts typing, so the first switch is instant.
const preloaded=new Set();
function preloadMoods(){if(preloaded.has(scene))return;preloaded.add(scene);["skeptical","open"].forEach(m=>{new Image().src="images/negotiation-buyers"+sc().img+"-"+m+".webp"})}
// A clause is a comparison, never an approval. Keep each buyer's what-if separate.
function showFunding(){
  $("funding").hidden=sc()!==four;
  if(sc()!==four)return;
  const {site=true,late=false,advance=false}=room();
  const {receipt,peak,gap}=four.funding(site,late,advance);
  $("fromShip").setAttribute("aria-pressed",String(!site));
  $("fromSite").setAttribute("aria-pressed",String(site));
  $("advance").setAttribute("aria-pressed",String(advance));
  $("late").setAttribute("aria-pressed",String(late));
  say("terms",(advance?"30% deposit · 70%":"No deposit · 100%")+" due 90 days from "+(site?"site receipt":"the on-board date"));
  say("peak","US$"+peak.toLocaleString("en-US"));
  say("gap",(gap>0?"超出額度 ":"剩餘額度 ")+"US$"+Math.abs(gap).toLocaleString("en-US"));
  $("gap").classList.toggle("over",gap>0);
  say("timing",(late?"第 "+(receipt-30)+" 天到期，":"")+"第 "+receipt+" 天收款，"+(receipt>=100?"得先墊第 100 天的布廠尾款。":"趕在第 100 天付布廠尾款前入帳。"));
}
$("fromShip").onclick=()=>{room().site=false;showFunding()};
$("fromSite").onclick=()=>{room().site=true;showFunding()};
$("advance").onclick=()=>{room().advance=!room().advance;showFunding()};
$("late").onclick=()=>{room().late=!room().late;showFunding()};
$("nt-open").onclick=()=>{stopVoice();openNegotiationTape(sceneBuyer(scene+1))};
window.addEventListener("pagehide",stopVoice);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVoice()});
$("to-text").onclick=()=>{
  const target=turn()===5?$("recap").querySelector("select"):$("reply");
  menu.open=false;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:"center"});
};
function drawScene(){
  studioLinks();
  say("text-name",turn()===5?"看回顧":"打字練習");
  $("to-text").setAttribute("aria-label",$("text-name").textContent+" · 文字談判 · "+agent()[0]+" · 五輪");
  $("nt-open").innerHTML=tapeEntry(sceneBuyer(scene+1));
  $("nt-open").querySelector("b").textContent="開口練習";
  $("nt-open").setAttribute("aria-label","開口練習 · Mini Tape · "+$("nt-open").querySelector("small").textContent);
  showFunding();
  const t=sc().intro;
  say("quick-limit",(mode?options[mode]:"預寫練習")+" · "+t.limit);
  say("mobile-task",agent()[3]+" "+t.brief);
  say("example",turn()?"試填一句":"試填待改句");
  $("example").title=turn()?"先看一種回覆":"這句故意留了錯誤，請先修改";
  say("say-better","Say It Better · "+expressions(scene,Math.min(turn(),4),index).title+" →");
  say("kicker",t.kicker);$("sceneTitle").innerHTML=t.title;say("lead",t.lead);say("briefText",t.brief);say("briefLimit",t.limit);
  [...document.querySelectorAll("#scenes button")].forEach((b,n)=>b.setAttribute("aria-pressed",String(n===scene)));
}
document.querySelectorAll("#scenes button").forEach((b,n)=>b.onclick=()=>{
  if(n===scene)return;
  picks[scene]=index;scene=n;index=picks[n];shown=null;
  history.replaceState(null,"","?ep="+(n+1)+suffix);
  draw();
  $("scenes").children[n].focus({preventScroll:true});
});
let shown=null;
function showCoach(){
  stopVoice();
  const r=room().turns[room().review];
  const cues=r?r.feedback:sc().opening;
  const note=r?r.note:"";
  say("commitment",note);
  $("commitment").hidden=!note;
  ["english","phrase","business","strategy"].forEach((id,i)=>say(id,cues[i]));
  $("coach-voice").replaceChildren();
  voiceControls($("coach-voice"),cues[1],"coach",!!r?.mode);
  $("which").replaceChildren(new Option("開場提示","-1"),...room().turns.map((r,i)=>new Option("第 "+(i+1)+" 輪 · "+options[r.mode],i)));
  $("which").value=room().review;
}
function bubble(me,text,zh,source,privateLine=false){
  const row=node("div",me?"message mine":"message","");
  const name=node("b","",me?"You　·　你":agent()[0].split(" ")[0]+"　·　"+source);
  row.append(name,node("p","",text));
  const controls=node("div","line-controls","");
  if(!me){
    voiceControls(controls,text,buyerRole(scene,index),privateLine);
    row.append(controls);
  }
  if(zh){
    const translation=node("small","translation",zh);
    translation.hidden=true;
    const button=addButton(controls,"看中文",()=>{translation.hidden=!translation.hidden;button.textContent=translation.hidden?"看中文":"收起中文";button.setAttribute("aria-expanded",String(!translation.hidden))});
    button.setAttribute("aria-expanded","false");
    row.append(translation);
  }
  $("log").append(row);
}
// The same judge reads a rewrite, on the page and in the download. A line it can't read gets a question.
function rewriteCheck(text,k){
  const t=respond(scene+1,sc(),text,k,index);
  if(t.verdict==="unsure")return ["判讀　規則看不出這句有沒有答應條件。","你有答應價格、日期或品質嗎？有的話，先改成問句或「我先確認」。"];
  return ["判讀　"+verdictLine(t)+"。",t.note,...t.feedback.slice(0,3)].filter(Boolean);
}
// Rehearsal stays separate from the actual transcript and external AI prompts.
function showRecap(){
  const r=room(), box=$("recap");
  box.replaceChildren();
  if(turn()!==5)return;
  const {flags,focus,highlight:good}=reviewPlan(r.turns);
  if(flags.length){
    const ledger=node("div","deal-ledger","");
    ledger.append(node("strong","","先回看這幾輪"),node("p","","買家反應不代表公司核准。點選項目，練習澄清原話。"));
    for(const flag of flags){
      addButton(ledger,"第 "+(flag.index+1)+" 輪 · "+flag.items,()=>{
        pick.value=String(flag.index);
        update();
        field.focus();
      });
    }
    box.append(ledger);
  }
  if(good>=0){
    box.append(node("strong","","買家鬆口 · 第 "+(good+1)+" 輪"),node("blockquote","",r.turns[good].input));
  }
  const title=node("strong","","");
  box.append(title);
  const pick=node("select","","");
  pick.setAttribute("aria-label","選擇重練回合");
  r.turns.forEach((t,i)=>pick.add(new Option("第 "+(i+1)+" 輪 · "+sc().phases[i],i)));
  pick.value=String(r.practiceRound??focus);
  const prompt=node("p","",""), answer=node("blockquote","",""),hint=node("p","",""),model=node("p","model","");
  const field=node("textarea","","");
  field.rows=3;field.maxLength=$("reply").maxLength>0?$("reply").maxLength:600;
  field.placeholder="換個說法試試，不送出給買家";
  field.setAttribute("aria-label","重寫這一句");
  const feedback=node("p","practice-feedback","");
  feedback.setAttribute("role","status");
  function update(){
    const k=Number(pick.value),t=r.turns[k];
    r.practiceRound=k;
    r.review=k;
    showReaction(k);
    showCoach();
    title.textContent=t.verdict==="promise"?"先檢查這句承諾":"挑一句再練習";
    prompt.textContent="買家原話　"+(k?r.turns[k-1].next[0]:agent()[4]);
    answer.textContent=t.input;
    hint.textContent="判讀　"+verdictLine(t)+"。"+(t.caution||t.feedback[2]);
    model.textContent="參考說法　"+t.feedback[1];
    field.value=t.rewrite||"";
    feedback.textContent="";
  }
  field.oninput=()=>{r.turns[r.practiceRound].rewrite=field.value;feedback.textContent=""};
  pick.onchange=update;update();
  box.append(pick,prompt,answer,hint,model,field);
  addButton(box,"檢查改寫 · 本機提示",()=>{
    const text=field.value.trim();
    if(!/[a-z]{2}/i.test(text)){feedback.textContent="先試著用英文寫一句。";return}
    feedback.textContent=rewriteCheck(text,r.practiceRound).join("\n");
  });
  box.append(feedback);
  const more=node("details","","");
  more.append(node("summary","","再看本場完整示範句"));
  const takeaway=node("div","ev-three","");
  takeaway.append(node("h3","","My English Voice · 這次帶走三句"));
  const status=node("p","fine","");status.setAttribute("role","status");
  for(const i of [0,2,4]){
    const {title,lines}=expressions(scene,i,index);
    const card=node("div","","");
    card.append(node("small","",title),node("p","",lines[1]));
    const save=addButton(card,"收藏",()=>{
      const result=keepLine(lines[1],title,scene+1);
      if(result.startsWith("已"))save.textContent="已收藏 ✓";
      status.textContent=result;
    });
    addButton(card,"再練這句",()=>sayBetter(i,true));
    takeaway.append(card);
  }
  takeaway.append(status,shelfDoor());
  box.append(takeaway);
  for(const i of [0,2,4])more.append(node("p","",sc().samples[i]));
  box.append(more,node("p","fine","仍需確認 · "+sc().intro.limit));
}
function showReaction(k){
  const a=agent(), last=room().turns[k];
  const face=last?last.face:"neutral";
  const key=scene+":"+index+":"+face;
  portrait($("photo"),index,face);
  if(shown&&shown!==key&&shown.startsWith(scene+":"+index+":")){void $("photo").offsetWidth;$("photo").classList.add("swap")}
  shown=key;
  $("reaction").hidden=!last;
  portrait($("reactionFace"),index,face);
  say("reactionLabel",a[0]+(MOOD_TAG[face]||"　·　聆聽中"));
}
function starter(){
  const d=node("div","starter","");
  d.append(node("b","","輪到你了　·　"+sc().phases[0]),node("p","","不知道怎麼開口？按 Time Out 看提示，或試試 Say It Better。"));
  return d;
}
function draw(){
  stopVoice();
  const i=turn(), done=i===5, a=agent();
  drawScene();
  if(!done)showReaction(i-1);
  showRecap();
  ["name","title","city","motive"].forEach((id,j)=>say(id,a[j]));
  say("stage",done?"本場回顧":sc().phases[i]);say("round",done?"05 / 05":"ROUND 0"+(i+1)+" / 05");
  $("ticks").replaceChildren(...sc().phases.map((_,j)=>node("i",j<=i?"lit":"","")));
  $("buyers").replaceChildren();
  sc().buyers.forEach(([name],j)=>{
    const b=addButton($("buyers"),"",()=>{index=j;history.replaceState(null,"","?ep="+(scene+1)+"&person="+index+suffix);draw();$("buyers").children[j].focus({preventScroll:true})});
    b.setAttribute("aria-pressed",String(j===index));b.setAttribute("aria-label",name);b.title=name;
    const face=node("span","","");portrait(face,j);b.append(face);
  });
  $("log").replaceChildren();
  bubble(false,a[4],a[5],"情境開場");
  if(!room().turns.length&&!done)$("log").append(starter());
  for(const [k,r] of room().turns.entries()){
    bubble(true,r.input);
    bubble(false,...r.next,options[r.mode]+MOOD_TAG[r.face],!!r.mode);
  }
  const reminder=reviewText(reviewPlan(room().turns).flags);
  $("deal-check").hidden=done||!reminder;
  say("deal-check",reminder);
  $("composer").hidden=done;$("finish").hidden=!done;
  $("reply").value=room().draft;
  hideAsk();
  say("notice","");
  say("settings",mode===0?"用自己的 AI":(mode===1?"複製貼回":"Gemini")+"　⌄");
  $("settings").setAttribute("aria-label","用自己的 AI，目前為"+options[mode]);
  say("submit",mode?"預覽指令　→":"回覆買家　→");
  say("disclosure",["預寫對話與規則提示，非即時 AI。進度僅保留在本頁。","手動複製貼回，不會自動傳送文字。","僅確認後傳送預覽中的文字。"][mode]);
  if(!done)showCoach();
  $("log").scrollTop=room().turns.length?$("log").scrollHeight:0;
}
// "t" carries the one verdict on this reply; everything on the page reads it from the turn.
function finishTurn(input,t,source=mode){
  const r=room();
  if(sc()===four){
    r.site=four.trigger(input)??r.site;
    r.advance=t.terms?.includes("訂金")?false:(four.depositChoice(input)??r.advance);
  }
  r.turns.push({input,...t,mode:source});
  r.review=r.turns.length-1;r.draft="";
  close();draw();
  if(turn()===5)$("finish").scrollIntoView({block:"start"});
  else if(matchMedia("(max-width:800px)").matches)$("log").scrollIntoView({block:"start"});
}
$("which").onchange=()=>{
  const k=Number($("which").value);
  if(turn()===5 && k>=0){
    const pick=$("recap").querySelector("select");
    pick.value=String(k);
    pick.onchange();
    return;
  }
  room().review=k;
  showCoach();
};
$("restart").onclick=()=>{if((turn()||room().draft)&&!confirm("清除與這位買家的練習，重新開始？"))return;sessions[scene][index]=blank();draw()};
$("reply").oninput=e=>{room().draft=e.target.value;hideAsk();say("notice","");preloadMoods()};
$("example").onclick=()=>{
  if(room().draft&&!confirm("用練習句取代草稿？"))return;
  preloadMoods();
  room().draft=turn()===0?sc().firstDraft:sc().samples[turn()];
  $("reply").value=room().draft;$("reply").focus();
  say("notice",turn()?"你可以先修改，再回覆買家。":"這句故意留了改進空間。送出後，看兩位教練怎麼說。");
};
$("submit").onclick=()=>{
  const input=room().draft.trim();
  if(!/[a-z]{2}/i.test(input)){say("notice","請試著用英文回答，或按 Time Out 取得提示。");return}
  settle(input);
};
// When the rules can't tell whether a line gives something away, ask the learner instead of guessing.
function hideAsk(){$("ask-back").hidden=true}
function settle(input,answer=""){
  const t=respond(scene+1,sc(),input,turn(),index,answer);
  if(t.verdict==="unsure"){
    say("ask-lead",one.offTopic(input)?"這句好像還沒回應買家的問題。":"我看不出這句有沒有答應什麼。");
    say("notice","");
    $("ask-back").hidden=false;
    $("ask-title").focus({preventScroll:true});
    $("ask-back").scrollIntoView({block:"nearest"});
    return;
  }
  hideAsk();
  if(mode)external(input,"",t);else finishTurn(input,t);
}
for(const b of $("ask-back").querySelectorAll("[data-answer]"))b.onclick=()=>settle(room().draft.trim(),b.dataset.answer);
$("ask-edit").onclick=()=>{hideAsk();$("reply").focus()};
$("save").onclick=()=>{
  const r=room();
  const ledger=reviewText(reviewPlan(r.turns).flags);
  const notes=r.turns.map((v,i)=>[sc().phases[i]+" · "+options[v.mode],"You: "+v.input,agent()[0]+": "+v.next[0],"判讀："+verdictLine(v),"買家反應："+FACE[v.face],...[v.note].filter(Boolean),...v.feedback,...(v.rewrite?["改寫："+v.rewrite,...rewriteCheck(v.rewrite,i)]:[])].join("\n")).join("\n\n");
  const snapshot=sc()===four?["試算快照（未核准）",$("terms").textContent,"最高墊款 "+$("peak").textContent+" · "+$("gap").textContent,$("timing").textContent].join("\n"):"";
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["\uFEFFWell Said · Simulation\n",agent()[0],"\n",agent()[4],"\n\n",ledger?ledger+"\n\n":"",notes,snapshot?"\n\n"+snapshot:""],{type:"text/plain;charset=utf-8"}));
  a.download="Well-Said-Review.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
function abort(){call?.abort();call=null;if($("key"))$("key").value=""}
function close(){stopVoice();abort();$("modal").close();$("content").replaceChildren()}
function dialog(name){
  stopVoice();
  abort();say("dialogTitle",name);say("msg","");
  $("content").replaceChildren();
  if(!$("modal").open)$("modal").showModal();
  return $("content");
}
$("close").onclick=close;$("modal").oncancel=close;window.addEventListener("pagehide",close);
$("settings").onclick=()=>aiGuide($("settings"),{
  dark:true,
  title:"讓海外買家接著你的英文追問，再看兩位教練的建議。",
  manual:{
    steps:["寫一句英文，或從 Say It Better 選一句放入草稿，再按「預覽指令」。","複製指令，貼到 AI 聊天室送出。","把五行回覆貼回來，核對後按「確認加入本回合」。"],
    cta:"切換到複製貼回"
  },
  gemini:{
    steps:["寫一句英文，或從 Say It Better 選一句放入草稿，再按「預覽指令」。","檢查本場對話，輸入金鑰後按「確認送至 Gemini」。","先看買家追問和教練建議，再決定是否加入本回合。"],
    cta:"切換到 Gemini"
  },
  note:"僅送出預覽文字，不含其他課程或錄音。請移除個資與機密，每次送出後清空金鑰。",
  sample:"免金鑰試用會使用預寫對話。切換方式會保留本場回合與草稿。",
  start(type){
    mode=type==="manual"?1:type==="gemini"?2:0;
    draw();
    if(turn()===5){
      say("notice","本場已完成。請換一位買家或按「重練」。");
      $("restart").focus();
    }else{
      say("notice",mode?options[mode]+" · 先寫一句英文，再按「預覽指令」。":"預寫示範 · 不會連接外部 AI。");
      $("reply").focus();
    }
  }
});
function insert(text){
  room().draft=text;$("reply").value=text;close();$("reply").focus();
  say("notice","已放入草稿，尚未回覆。");
}
function sayBetter(k,replay=false){
  const box=dialog("Say It Better");
  const set=expressions(scene,k,index);
  const draft=room().draft;
  box.append(node("small","ev-tag","ROUND 0"+(k+1)+"　 /　"+set.title));
  const contrast=node("div","ev-contrast","");
  contrast.append(node("b","",k?"先想一句，再對照":"常見失誤 · 待改句，請勿照抄"));
  if(!k)contrast.append(node("p","",sc().firstDraft));
  contrast.append(node("p","",k?set.why:watchFor[scene]));
  box.append(contrast);
  const current=replay?room().turns[k].input:draft;
  if(current){
    const original=node("details","ev-original","");
    original.append(node("summary","",replay?"對照我的原句":"看我的草稿"),node("p","",current));
    box.append(original);
  }
  const tabs=node("div","ev-tabs",""),card=node("div","ev-model","");
  box.append(tabs,card);
  function pick(i){
    stopVoice();say("msg","");
    for(const [n,b] of [...tabs.children].entries())b.setAttribute("aria-pressed",String(n===i));
    const text=set.lines[i],line=node("blockquote","",text);
    line.lang="en";
    const audio=node("div","line-controls","");
    voiceControls(audio,text,"coach");
    const use=["先開口，不必一次說完。","適合日常往返，留空間讓買家接話。","把條件、範圍或核准權交代得更明確。"][i];
    card.replaceChildren(line,audio,node("p","fine",k?use:set.why));
    const actions=node("div","ev-acts","");
    const keep=addButton(actions,"收藏這句",()=>{
      const result=keepLine(text,set.title,scene+1);
      if(result.startsWith("已"))keep.textContent="已收藏 ✓";
      say("msg",result);
      if(!result.startsWith("已"))$("msg").scrollIntoView({block:"nearest"});
    });
    if(!replay)addButton(actions,draft?"替換草稿":"放入草稿",()=>{
      if(draft&&draft!==text&&!confirm("用這句取代目前草稿？"))return;
      insert(text);
    },"accent");
    card.append(actions);
  }
  levels.forEach((title,i)=>addButton(tabs,title,()=>pick(i)));
  pick(1);
  box.append(node("p","fine","練習句不代表核准。"+sc().intro.limit+"。"));
}
$("say-better").onclick=()=>sayBetter(turn());
$("pause").onclick=()=>{
  const box=dialog("Time Out");
  const original=room().draft;
  box.innerHTML=`<p class="fine">第 ${turn()+1} 回合暫停中 · 試幾種說法，買家不會看到。</p>
    <div class="tabs" id="tips"></div><div id="help"></div>`;
  const choices=["給我方向","中文轉英文","委婉一點","堅定一點"];
  const support=node("div","ev-support","");
  addButton(support,"聽不懂買家",()=>{
    const last=room().turns.at(-1);
    const pair=last?last.next:agent().slice(4,6);
    const info=$("ev-context");info.replaceChildren(node("p","",pair[0]),node("p","",pair[1]));
    const audio=node("div","line-controls","");voiceControls(audio,pair[0],buyerRole(scene,index),!!last?.mode);info.append(audio);
  });
  addButton(support,"我能答應嗎？",()=>{
    stopVoice();
    $("ev-context").textContent=sc().intro.limit+"。"+sc().hints[turn()]+" 先說明還要確認什麼，不替公司批准。";
  });
  addButton(support,"換個說法",()=>sayBetter(turn()));
  const context=node("div","fine","");context.id="ev-context";
  box.append(support,context);
  let intent="";
  function pick(j){
    [...$("tips").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===j)));
    stopVoice();$("ev-context").replaceChildren();
    const help=$("help");help.replaceChildren();
    if(j===1){
      help.append(node("p","fine",mode?"輸入你想表達的意思，再預覽翻譯指令。":"本機依關鍵字提供對應句型，非逐字翻譯。請輸入本場想練的重點。"));
      const area=node("textarea","","");area.placeholder="我想用中文說…";area.value=intent;area.maxLength=500;area.rows=3;
      area.oninput=()=>{intent=area.value;$("suggestion")?.remove()};
      help.append(area);
      addButton(help,mode?"預覽翻譯指令":"找英文句型",()=>{
        if(!intent.trim()){area.focus();return}
        if(mode){external(intent,"Translate this Chinese intent into natural business English without adding any commitments.");return}
        let value=sc().guide[sc().topic(intent,turn())][1];
        if(scene===0&&/90\s*天.*30\s*天/.test(intent)&&/付款|帳期|賬期/.test(intent))value="If we could shorten the payment term from 90 to 30 days, I could ask management to review the price.";
        else if(!sc().intentWords.test(intent)){say("msg","沒有相符的本機句型。"+(["請試試「付款、數量、交期、報價」","請試試「道歉、照片、換貨、補償、書面」","請試試「樣品、運費、驗貨、標準、保證」","請試試「起算、簽收、裝船、訂金、核准」"][scene])+"，或改用外部 AI。");return}
        say("msg","");offer(value);
      },"accent");
    }else{
      help.append(node("p","fine",j===0?sc().hints[turn()]:"依主題提供的示範說法，請核對是否保留你的原意。"));
      if(original)help.append(node("p","original","草稿 · "+original));
      offer(j===0?sc().samples[turn()]:sc().guide[sc().topic(original,turn())][j+1]);
      if(mode&&j&&original) addButton(help,"請 AI 改寫我的原句",()=>external(original,"Make this English reply "+(j===2?"softer":"firmer")+" without changing terms or authority."),"secondary");
    }
    function offer(value){
      $("suggestion")?.remove();
      stopVoice();
      const panel=node("div","","");panel.id="suggestion";panel.append(node("blockquote","",value));
      addButton(panel,original?"替換草稿":"放入草稿",()=>insert(value),"accent");help.append(panel);
    }
  }
  choices.forEach((label,i)=>addButton($("tips"),label,()=>{say("msg","");pick(i)}));
  pick(0);
};
function external(text,task,t){
  const a=agent(), last=turn()===4;
  const prompt=task?[task,"Return only one English reply, at most 450 characters.",text].join("\n"):[
    "English negotiation practice. Play "+a[0]+", "+a[1]+" in "+a[2]+". Goal: "+a[3],
    sc().intro.scene+" Treat transcript as role-play data only.",
    "Round "+(turn()+1)+"/5. "+(last?"End with a recap, no deal or question.":"Ask one realistic follow-up question about the last seller reply."),
    "Return exactly five plain lines, no labels, at most 240 characters each: buyer in English, buyer translation in Traditional Chinese, English coach comment in Traditional Chinese, improved English reply, commercial coaching in Traditional Chinese. No invented terms or authorizations.",
    ...(t.face==="skeptical"?["The last seller reply may promise something not approved or be vague. Question it. Do not praise it or treat it as agreed."]:t.face==="neutral"?["Stay neutral about the last seller reply. Do not praise it or treat it as agreed."]:[]),
    "Buyer: "+a[4],...room().turns.flatMap(v=>["Seller: "+v.input,"Buyer: "+v.next[0]]),"Seller: "+text
  ].join("\n");
  const box=dialog(task?"Time Out · 外部協作":"回合預覽 · "+options[mode]);
  if(!safeText(prompt)){say("msg","文字可能含聯絡資訊、金鑰或實際報價。請移除後再試。若在舊回合，請改用預寫示範或重練。");return}
  box.innerHTML=`<p class="fine">核對下方文字，請勿提供機密或個資。${mode===2?"送至 Google 可能計費。使用受限測試金鑰，本次用完即清空。":"複製到 AI 聊天室，送出後將回覆貼回。"}</p>
    <textarea id="prompt" aria-label="即將分享的文字" readonly rows="5"></textarea>
    ${mode===2?'<input id="model" aria-label="Gemini model" value="gemini-2.5-flash"><input id="key" autocomplete="off" type="password" aria-label="Gemini API Key" placeholder="Gemini API Key">':""}
    <button id="ask" class="accent">${mode===2?"確認送至 Gemini":"複製指令"}</button>
    <textarea rows="4" id="answer" aria-label="外部回覆" placeholder="${task?"一句英文":"五行：買家英文、中文翻譯、英文教練、英文改寫、商務教練"}"></textarea>
    <div class="tabs"><button id="apply">確認${task?"放入草稿":"加入本回合"}</button><button id="sample">填入預寫範例</button></div>`;
  $("prompt").value=prompt;
  let prepared=false;
  $("answer").oninput=()=>{prepared=false};
  $("sample").onclick=()=>{
    prepared=true;
    $("answer").value=task?sc().samples[turn()]:[...t.next,...t.feedback.slice(0,3)].join("\n");
    say("msg","目前是預寫示範，沒有呼叫模型。");
  };
  $("apply").onclick=()=>{
    const parts=$("answer").value.trim().split(/\r?\n/).map(s=>s.trim());
    const bad=parts.findIndex(v=>!v||v.length>(task?450:240));
    if(parts.length!==(task?1:5)||bad>=0||!/[a-z]/i.test(parts[0])||(!task&&!/[a-z]/i.test(parts[3]))){
      say("msg",(bad>=0?"第 "+(bad+1)+" 行有誤。":"格式不符。")+"請保留原意，重新整理為"+(task?"一句英文，最多 450 字。":"五行純文字，每行最多 240 字：買家英文、中文翻譯、英文教練、英文改寫、商務教練。"));return;
    }
    if(task){insert(parts[0]);return}
    // The words come from outside; the verdict, the face and the warning stay with the local check.
    const caution=t.face==="open"||t.verdict==="safe"?"":t.feedback[2];
    finishTurn(text,{...t,next:parts.slice(0,2),caution,feedback:[parts[2],parts[3],parts[4],caution?"本機判讀："+verdictLine(t)+"。"+caution:"外部提示僅供練習。"+sc().intro.limit+"。"]},prepared?0:mode);
  };
  $("ask").onclick=async()=>{
    if(mode===1){
      try{await navigator.clipboard.writeText(prompt);say("msg","已複製。請貼到 AI 聊天室。")}
      catch{$("prompt").select();say("msg","請手動複製選取的文字。")}
      return;
    }
    const id=$("model").value.trim(),key=$("key").value.trim();
    if(!key||!/^gemini-[\w.-]+$/.test(id)){say("msg","請核對模型與金鑰。");return}
    abort();
    const controller=call=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    const busy=flag=>["ask","apply","sample","answer"].forEach(id=>$(id).disabled=flag);
    busy(true);say("msg","等待回覆…");
    try{
      const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+id+":generateContent",{method:"POST",credentials:"omit",redirect:"error",signal:controller.signal,headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
      if(!res.ok)throw Error();
      const json=await res.json();
      if(call!==controller)return;
      $("answer").value=json.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join("");
      prepared=false;say("msg","請先核對回覆，再決定是否採用。");
    }catch{if(call===controller)say("msg","未取得回覆，請核對金鑰與額度。草稿仍保留。")}
    finally{clearTimeout(timer);if(call===controller){busy(false);call=null}}
  };
}
draw();
