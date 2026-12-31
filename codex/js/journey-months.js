import {cities,cityLessons,cityOf} from "./conversations.js";
import {monthOf} from "./reunion.js";

export const MONTHS_KEY="wellsaid.journey.months.v1";
const cityStops=cities.flatMap(cityLessons);
const stops=new Map(cityStops.map(l=>[l.id,l]));
const scripts=new Map(cityStops.flatMap(l=>[l,...(l.branches||[])].map(s=>[s.id,l])));
export function citySource(card){
  if(card.kind!=="city")return null;
  return scripts.get(card.slot.split(":")[0]) || null;
}
function readMonths(){
  try{
    const data=JSON.parse(localStorage.getItem(MONTHS_KEY));
    if(data && typeof data==="object" && !Array.isArray(data))return data;
  }catch{}
  return {};
}

// Keep only a set of lesson IDs per local month. Never store diary metadata,
// audio, text, scores or a second completion counter here.
export function noteMonth(id,time,previous){
  if(!stops.has(id))return;
  try{
    const data=readMonths();
    let changed=false;
    for(const t of [previous,time]){
      if(!Number.isFinite(t)||t<=0||t>time)continue;
      const month=monthOf(t);
      const ids=Array.isArray(data[month])?data[month]:[];
      if(ids.includes(id))continue;
      data[month]=[...ids,id];
      changed=true;
    }
    if(changed)localStorage.setItem(MONTHS_KEY,JSON.stringify(data));
  }catch{ /* Failure here must not affect course progress or review. */ }
}

export function travelMonths(model,cards,history=readMonths()){
  const months=new Map(),latest=monthOf(model.now);
  function page(key){
    if(!months.has(key))months.set(key,{key,lessons:new Set(),cities:new Map(),voices:0});
    return months.get(key);
  }
  function place(p,l){
    const city=cityOf(l.id);
    if(!p.cities.has(city.lesson))p.cities.set(city.lesson,{city,lessons:new Set(),voices:0});
    return p.cities.get(city.lesson);
  }
  function add(key,l){
    if(!l||!model.done.has(l.id))return;
    const p=page(key);
    p.lessons.add(l);
    place(p,l).lessons.add(l);
  }
  for(const [key,ids] of Object.entries(history)){
    if(!/^\d{4}-(0[1-9]|1[012])$/.test(key)||key>latest||!Array.isArray(ids))continue;
    for(const id of ids)add(key,stops.get(id));
  }
  // For pre-v287 activity, the latest dated review is the only known month.
  for(const n of model.notes)add(monthOf(n.time),n.lesson);
  for(const c of cards){
    if(c.time>+model.now)continue;
    const l=citySource(c);
    if(!l)continue;
    const p=page(monthOf(c.time));
    p.voices++;
    place(p,l).voices++;
  }
  return [...months.values()].sort((a,b)=>b.key.localeCompare(a.key));
}
