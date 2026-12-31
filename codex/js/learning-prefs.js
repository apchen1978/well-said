import {DEFAULT_GOAL,GOAL_CHOICES,loadDaily} from "./course-goal.js";
export const PREFS_KEY="wellsaid.pathways.v1";
export const routeIDs=["basics","travel","culture","work","trade","exam"];
export const speeds={slow:.75,easy:.88,natural:1};
export const defaults={routes:[],level:0,size:"normal",speed:"natural",translation:"both",mode:"record"};
const allowed=(v,values,fallback)=>values.includes(v)?v:fallback;
export function cleanPrefs(raw){
  const data=raw||{};
  return {
    routes:Array.isArray(data.routes)?[...new Set(data.routes.filter(id=>routeIDs.includes(id)))]:[],
    level:allowed(data.level,[0,1,2],0),
    size:allowed(data.size,["normal","large","xl"],"normal"),
    speed:allowed(data.speed,Object.keys(speeds),"natural"),
    translation:allowed(data.translation,["both","tap","english"],"both"),
    mode:allowed(data.mode,["listen","repeat","record"],"record")
  };
}
export function preferences(){
  try{return cleanPrefs(JSON.parse(localStorage.getItem(PREFS_KEY)))}catch{return cleanPrefs()}
}
export function dailyGoal(){
  try{return loadDaily().goal}catch{return DEFAULT_GOAL}
}
export function applySize(size=preferences().size){
  if(globalThis.document?.documentElement?.dataset)document.documentElement.dataset.textSize=size;
}
export function practiceRate(toggle=false){
  const speed=preferences().speed;
  if(toggle)return speed==="slow"?1:speeds.slow;
  return speeds[speed];
}
export function translation(text){
  const mode=preferences().translation;
  if(mode==="both")return "<p>"+text+"</p>";
  return '<details class="pw-translation"><summary>'+(mode==="tap"?"看中文提示":"中文")+'</summary><p>'+text+'</p></details>';
}
export function listenLabel(){
  return {listen:"先聽一句",repeat:"聽一句，跟著說",record:"聽對方，練一句"}[preferences().mode];
}
applySize();
if(typeof window!=="undefined" && window.addEventListener){
  window.addEventListener("pageshow",e=>{if(e.persisted)applySize()});
  window.addEventListener("storage",e=>{if(!e.key || e.key===PREFS_KEY)applySize()});
}
