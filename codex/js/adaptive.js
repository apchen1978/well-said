import {dayKey} from "./course-goal.js";
import {routeIDs} from "./learning-prefs.js";

export const KEY="wellsaid.adaptive.v1";
export const themes={
  basics:["從熟悉的字開始","先用關鍵詞造一句話","換一個人物，自己組一句。"],
  travel:["旅行應對","先確認地點或時間","如果行程臨時有變，你會怎麼再確認？"],
  culture:["延續話題","接住對方的一個細節","多問一個讓對方能繼續聊的問題。"],
  work:["求學與職場","說清楚誰要做什麼","換成對主管或老師說，語氣會有什麼不同？"],
  trade:["商務溝通","找出還不能承諾的事","說出下一步及核准人，別把送審說成已核准。"],
  exam:["閱讀理解","先看標題，再找依據","回原文找一句證據，再說出一件尚未確認的事。"]
};
const valid=e=>e && routeIDs.includes(e.route) && typeof e.id==="string" && /^[a-z0-9.-]{1,90}$/.test(e.id)
  && Number.isSafeInteger(e.at) && e.at>0 && e.at<8640000000000000
  && ["listen","short","talk","quiz"].includes(e.kind) && typeof e.help==="boolean"
  && ["","help","ok","more"].includes(e.rating)
  && (e.missed===undefined||Array.isArray(e.missed)&&e.missed.length<=3&&e.missed.every(n=>Number.isInteger(n)&&n>0&&n<=e.total))
  && (e.kind!=="quiz" || (Number.isInteger(e.right)&&Number.isInteger(e.total)&&e.total>0&&e.right>=0&&e.right<=e.total));
export function historyData(){
  try{
    const raw=JSON.parse(localStorage.getItem(KEY));
    return {off:raw?.off===true,events:Array.isArray(raw?.events)?raw.events.filter(valid).slice(-360):[]};
  }catch{return {off:false,events:[]}}
}
function write(data){
  try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch{return false}
}
export function enable(on){
  return write({...historyData(),off:!on});
}
// Store no audio, free text, answer strings or user identifiers.
export function capture(route,id,kind,{help=false,rating="",right,total,missed}={},at=Date.now()){
  const log=historyData();
  const event={route,id,kind,help,rating,at,...(kind==="quiz"?{right,total,missed}:{})};
  if(log.off||!valid(event))return null;
  if(kind==="listen" && log.events.some(e=>e.kind===kind&&e.id===id&&e.route===route&&dayKey(e.at)===dayKey(at)))return null;
  log.events.push(event);
  log.events=log.events.slice(-360);
  return write(log)?event:null;
}
export function rate(event,rating){
  const log=historyData();
  const found=log.events.findLast(e=>e.at===event.at&&e.id===event.id&&e.kind===event.kind&&e.route===event.route);
  if(!found||log.off||!["help","ok","more"].includes(rating))return false;
  found.rating=rating;
  return write(log);
}
const dayNumber=t=>Date.parse(dayKey(t)+"T00:00:00Z")/86400000;
export function signal(e){
  if(e.kind==="listen")return "listen";
  if(e.kind==="quiz"&&e.right<e.total)return e.rating==="more"?"contrast":"miss";
  if(e.rating==="help")return "help";
  if(e.help)return "guided";
  if(e.kind==="quiz")return "correct";
  return e.rating==="ok"?"self":e.rating==="more"?"request":"practice";
}
export const labels={listen:"播放過示範",request:"想再挑戰",contrast:"有把握，但有答錯",miss:"有題目答錯",help:"自評需要提示",guided:"有看示範",correct:"這輪全對",self:"自評能獨立完成",practice:"練過，未自評"};
const weak=e=>["contrast","miss","help"].includes(signal(e));
const skill=e=>e.kind==="quiz"?e.id.split(".")[0]:e.kind==="short"?"short":"talk";
export function assess(log,route,now=Date.now(),focus="short"){
  const days=e=>dayNumber(now)-dayNumber(e.at);
  const all=log.events.filter(e=>e.route===route&&e.at<=now).sort((a,b)=>b.at-a.at);
  const recent=all.filter(e=>days(e)<30);
  const samples=new Map();
  for(const e of recent){
    if(e.kind==="listen")continue;
    // One observation per lesson, skill and local day. A retry cannot erase a miss.
    const key=dayKey(e.at)+":"+skill(e)+":"+e.id;
    const prior=samples.get(key);
    if(!prior||(!weak(prior)&&weak(e))||(signal(e)==="contrast"&&signal(prior)==="miss"))samples.set(key,e);
  }
  const items=[...samples.values()];
  const window=items.filter(e=>skill(e)===focus).slice(0,5);
  const first=window.slice(0,3);
  const needs=first.filter(weak).length>=2;
  const independent=window.filter(e=>signal(e)==="self");
  const ready=window.length===5 && independent.length>=4 && new Set(independent.map(e=>dayKey(e.at))).size>=2 && !weak(window[0]);
  const latest=new Map();
  for(const e of items)if(!latest.has(skill(e)+e.id))latest.set(skill(e)+e.id,e);
  const due=[...latest.values()].filter(e=>days(e)>0&&(weak(e)||signal(e)==="guided") &&
    !items.some(x=>x.id===e.id&&days(x)<days(e)&&signal(x)==="self"&&e.kind!=="quiz"))
    .sort((a,b)=>Number(signal(b)==="contrast")-Number(signal(a)==="contrast")||a.at-b.at);
  const last=all.find(e=>e.kind!=="listen");
  const trend=window[0]&&signal(window[0])==="self"&&items.some(old=>old.id===window[0].id&&skill(old)===focus&&days(old)>days(window[0])&&old.help)?window[0]:null;
  return {all,items,needs,ready,due,trend,independent:independent.length,
    gap:last?days(last):0,first,latest:window[0]};
}
