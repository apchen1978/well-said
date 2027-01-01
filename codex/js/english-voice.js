import {voiceDay,remindVoice,clearReminder} from "./voice-day.js";

export const shelfKey="wellsaid.english-voice.v1";
const clean=s=>typeof s==="string"&&s.length<=360&&!!s.trim();
function read(){
 const raw=localStorage.getItem(shelfKey);
 const rows=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(rows)||!rows.every(r=>r&&clean(r.text)&&clean(r.label)&&/^[a-z0-9-]{1,60}$/.test(r.id)&&[0,1,2,3,4].includes(r.ep)))throw Error();
 return rows;
}
const tag=r=>"ev:"+r.id;
const offline="無法存取收藏。請檢查瀏覽器儲存權限與空間。";
export function keepLine(text,label,ep=0){
 try{
  const rows=read();
  if(!clean(text)||!clean(label)||![0,1,2,3,4].includes(ep))return "請輸入 1 到 360 個字。";
  if(rows.some(r=>r.text===text.trim()&&r.ep===ep))return "已收藏這一句。";
  if(rows.length>=200)return "收藏已滿，先移除不再使用的句子。";
  rows.unshift({id:Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(36)).join("-"),text:text.trim(),label,ep});
  localStorage.setItem(shelfKey,JSON.stringify(rows));
  window.dispatchEvent(new Event("english-voice"));
  return "已收藏到 My English Voice。";
 }catch{return offline}
}
export function shelfLabel(){
 try{
  const rows=read(),state=voiceDay();
  const n=rows.filter(r=>state.again[tag(r)]<=state.day).length;
  return n?"今天再練 "+n+" 句":rows.length?"已收藏 "+rows.length+" 句":"我的愛用句";
 }catch{return "查看愛用句"}
}
const make=(parent,name,text,cls)=>{
 const el=document.createElement(name);
 if(cls)el.className=cls;
 if(text)el.textContent=text;
 parent.append(el);return el;
};
function button(el,text,fn){
 const b=make(el,"button",text);
 b.type="button";b.onclick=fn;return b;
}
export function shelfDoor(){
 const b=document.createElement("button");
 b.type="button";b.className="ev-door";b.setAttribute("aria-haspopup","dialog");
 b.innerHTML='<strong lang="en">My English Voice</strong><span></span>';
 const update=()=>b.lastChild.textContent=shelfLabel()+"　→";
 update();
 b.onclick=()=>openShelf().then(update);
 return b;
}
export async function openShelf(){
 const {voiceControls,stopVoice}=await import("./studio-voice.js");
 stopVoice();
 const d=document.createElement("dialog");
 d.className="ev-book";d.setAttribute("aria-label","My English Voice");
 const head=make(d,"div",null,"ev-head");
 make(head,"strong","My English Voice");
 button(head,"關閉 ×",()=>d.close());
 const body=make(d,"div",null,"ev-content");
 const status=make(d,"p",null,"ev-message");status.setAttribute("role","status");
 function draw(){
  stopVoice();body.replaceChildren();
  let rows;
  try{rows=read()}catch{status.textContent=offline;return}
  const state=voiceDay(),due=r=>state.again[tag(r)]<=state.day;
  rows.sort((a,b)=>Number(due(b))-Number(due(a)));
  make(body,"p",rows.length?"先看情境，想想自己會怎麼說。只存在這台裝置，沒有上傳或推播。":"還沒收藏句子。跟讀城市對話或在談判室打開 Say It Better，挑一句下次想說的英文。","ev-info");
  if(!rows.length&&!document.getElementById("composer"))make(body,"a","去練買家殺價 →").href="negotiation.html";
  for(const r of rows){
   const item=make(body,"article"),key=tag(r),pending=state.again[key];
   make(item,"small",(due(r)?"今天再練　":pending?"下次 "+pending+"　":"")+r.label);
   const line=make(item,"details");line.open=!due(r);
   make(line,"summary","看英文與練習方式");
   make(line,"blockquote",r.text).lang="en";
   const voice=make(line,"div",null,"line-controls");
   voiceControls(voice,r.text,"coach",true);
   const actions=make(line,"div",null,"ev-acts");
   const redraw=msg=>{draw();status.textContent=msg;head.querySelector("button").focus({preventScroll:true})};
   button(actions,"明天再練",()=>redraw(remindVoice(key)?"已排在明天，回到 My English Voice 複習。":offline));
   if(pending)button(actions,"完成複習",()=>redraw(clearReminder(key)?"已完成，保留收藏。":offline));
   const form=make(line,"details");make(form,"summary","換成我的情境");
   const field=make(form,"textarea");field.value=r.text;field.maxLength=360;field.rows=4;
   field.setAttribute("aria-label","我的英文版本");
   make(form,"p","自行替換產品、數量或語氣。不要輸入客戶機密或金鑰。","ev-info");
   button(form,"另存我的版本",()=>{
     const v=field.value.trim();
     if(!/[A-Za-z]{2}/.test(v)){status.textContent="請先寫下英文句子。";return}
     const result=keepLine(v,"我的版本 · "+r.label.replace(/^我的版本 · /,"").slice(0,300),r.ep);
     if(result.startsWith("已收藏到"))redraw(result);
     else status.textContent=result;
   });
   if(r.ep){
    const a=make(line,"a","重新挑戰此情境 ↗");a.href="negotiation.html?ep="+r.ep;
    a.target="_blank";a.rel="noopener";
   }
   button(line,"移除收藏",()=>{
    if(!confirm("從這台裝置移除這一句？"))return;
    try{
     localStorage.setItem(shelfKey,JSON.stringify(read().filter(x=>x.id!==r.id)));
     clearReminder(key);redraw("已移除。")
    }catch{status.textContent=offline}
   }).className="ev-remove";
  }
 }
 document.body.append(d);draw();d.showModal();
 return new Promise(resolve=>{d.onclose=()=>{stopVoice();d.remove();window.dispatchEvent(new Event("english-voice"));resolve()}});
}
