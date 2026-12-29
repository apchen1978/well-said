import {dayKey} from "./course-goal.js";

// Only prompt identifiers and local dates. Neither audio nor learner text is stored.
// Rerecording the same prompt never inflates today's count or a passport stamp.
export const VOICE_DAY="wellsaid.voice-day.v1";
const valid=id=>typeof id==="string" && /^[a-z0-9][a-z0-9:-]{0,100}$/i.test(id);
export function voiceDay(now=new Date()) {
  const day=dayKey(now);
  let saved;
  try { saved=JSON.parse(localStorage.getItem(VOICE_DAY)); } catch {}
  const done=saved?.day===day && Array.isArray(saved.done)?[...new Set(saved.done.filter(valid))]:[];
  const again=Object.fromEntries(Object.entries(saved?.again||{}).filter(([id,d])=>
    valid(id) && typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d)));
  return {day,done,again};
}

function save(state) {
  try { localStorage.setItem(VOICE_DAY,JSON.stringify(state));return true; } catch { return false; }
}
export function markVoice(id,now=new Date(),reminder=id) {
  if(!valid(id))return "";
  const state=voiceDay(now);
  if(!state.done.includes(id))state.done.push(id);
  if(state.again[reminder]<=state.day)delete state.again[reminder];
  return save(state)?todayText(state):"這段已錄好，這台裝置無法保存次數。";
}
export const todayText=(state=voiceDay())=>state.done.length?`今天錄好了 ${state.done.length} 段`:"";
export function remindVoice(id,now=new Date()) {
  if(!valid(id))return false;
  const state=voiceDay(now);
  const tomorrow=new Date(now);
  tomorrow.setDate(tomorrow.getDate()+1);
  state.again[id]=dayKey(tomorrow);
  return save(state);
}
export function clearReminder(id,now=new Date()) {
  const state=voiceDay(now);
  delete state.again[id];
  return save(state);
}
export const voiceActions={hear:"聽對方",record:"錄下我的回答",finish:"停止錄音",play:"回聽",redo:"重錄"};

// A learner can finish by reading aloud. Keep only the latest self-confirmed
// line and date. Never award recording, course, timer or passport credit.
const READ_ALONG="wellsaid.read-along.v1";
export function lastRead(now=new Date()){
  try {
    const entry=JSON.parse(localStorage.getItem(READ_ALONG));
    return entry?.day===dayKey(now)&&valid(entry.id)?entry.id:null;
  } catch {return null;}
}
export function markRead(id,now=new Date()){
  if(!valid(id))return false;
  const state=voiceDay(now);
  try {localStorage.setItem(READ_ALONG,JSON.stringify({id,day:state.day}));}
  catch {return false;}
  return !(state.again[id]<=state.day) || clearReminder(id,now);
}
