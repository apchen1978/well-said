import {mixTape} from "./mini-tape.js";

// One database per origin. Static lessons and browser caches never hold learner audio.
const DB="wellsaid.voice-diary.v1";
const takes=new WeakMap();
const kinds=["city","call","business","rehearsal"];

export function samePrompt(a,b){
  return ["kind","slot","prompt","model"].every(k=>a[k]===b[k]) && (a.script??1)===(b.script??1) && (a.role??"M")===(b.role??"M");
}
export function validEntry(entry){
  return entry && kinds.includes(entry.kind) && typeof entry.id==="string" && /^[a-f0-9-]{36}$/.test(entry.id)
    && ["slot","title","prompt","model","version","art"].every(k=>typeof entry[k]==="string" && entry[k].length<800)
    && entry.slot && entry.title && (entry.model||entry.prompt)
    && Number.isSafeInteger(entry.time) && entry.time>0 && entry.time<8640000000000000
    && Number.isFinite(entry.seconds) && entry.seconds>0 && entry.seconds<180
    && Number.isSafeInteger(entry.bytes) && entry.bytes>44 && Array.isArray(entry.peaks)
    && entry.peaks.length===56 && entry.peaks.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
}
export function errorText(error){
  if(error?.name==="QuotaExceededError")return "儲存空間不足。請先下載備份，騰出空間再試。既有收藏不會被自動刪除。";
  if(error?.name==="ConstraintError")return "這段已收藏。重錄後可以另存新版本。";
  if(error?.name==="DataError")return "這段聲音無法讀取。請重錄，或用原練習頁的下載功能。";
  return "這個瀏覽器目前無法讀寫日記。請檢查網站儲存權限或退出私密模式，再重試。";
}

function openDB(existingOnly=false){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    let expired=false;
    const timer=setTimeout(()=>{expired=true;reject(Error("Storage timeout"))},10000);
    req.onupgradeneeded=()=>{
      if(existingOnly){req.transaction.abort();return}
      req.result.createObjectStore("cards",{keyPath:"id"});
      req.result.createObjectStore("audio");
    };
    req.onsuccess=()=>{clearTimeout(timer);if(expired)req.result.close();else resolve(req.result)};
    req.onerror=()=>{clearTimeout(timer);reject(req.error)};
    req.onblocked=()=>{expired=true;clearTimeout(timer);reject(Error("Storage blocked"))};
  });
}
async function transaction(names,mode,run,existingOnly=false){
  const db=await openDB(existingOnly);
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(names,mode);
      let result;
      tx.oncomplete=()=>resolve(result?.result);
      tx.onabort=()=>reject(tx.error);
      try{result=run(tx)}catch(e){tx.abort();reject(e)}
    });
  }finally{db.close()}
}
const both=["cards","audio"];
export async function library(existingOnly=false){
  if(existingOnly && indexedDB.databases && !(await indexedDB.databases()).some(db=>db.name===DB))return [];
  const rows=await transaction(["cards"],"readonly",tx=>tx.objectStore("cards").getAll(),existingOnly);
  return rows.filter(validEntry).sort((a,b)=>b.time-a.time);
}
export async function readClip(id){
  const blob=await transaction(["audio"],"readonly",tx=>tx.objectStore("audio").get(id));
  if(!(blob instanceof Blob) || blob.type!=="audio/wav" || blob.size<45)throw new DOMException("Missing clip","DataError");
  return blob;
}
function notify(){
  try{
    const channel=new BroadcastChannel("wellsaid.diary.changed");
    channel.postMessage("refresh");
    channel.close();
  }catch{ /* Readers also check on return when cross-tab messaging is unavailable. */ }
}
export async function erase(ids){
  await transaction(both,"readwrite",tx=>{
    for(const id of ids)for(const name of both)tx.objectStore(name).delete(id);
  });
  notify();
}
// Mark the original card only. Deleting it also removes its review history.
export function markReunion(id,day,heard){
  return transaction(["cards"],"readwrite",tx=>{
    const cards=tx.objectStore("cards"),req=cards.get(id);
    req.onsuccess=()=>{
      if(!req.result)return;
      const card=req.result;
      card.reunionDay=day;
      if(heard)card.reviewedAtDay=day;
      cards.put(card);
    };
  });
}
export function star(id){
  return transaction(["cards"],"readwrite",tx=>{
    const cards=tx.objectStore("cards"),req=cards.get(id);
    req.onsuccess=()=>{if(req.result)cards.put({...req.result,starred:!req.result.starred})};
  });
}
export async function saveClip(info,take){
  if(!take?.blob?.size)throw new DOMException("Empty","DataError");
  if(!takes.has(take))takes.set(take,crypto.randomUUID());
  const id=takes.get(take);
  const timeline=[];
  let wav;
  try{wav=await mixTape([take.blob],timeline,true)}
  catch{throw new DOMException("Decode","DataError")}
  const {kind,slot,title,prompt,model,art,version}=info;
  const peaks=Array.from(timeline[0].peaks,n=>Math.min(1,n));
  const card={id,kind,slot,title,prompt,model,art,version,script:info.script??1,role:info.role??"M",eventId:info.eventId??null,starred:false,time:take.recordedAt??Date.now(),
    seconds:timeline[0].end,bytes:wav.size,peaks};
  if(!validEntry(card)||card.seconds<.08||!peaks.some(p=>p>.00001))throw new DOMException("Unusable","DataError");
  await transaction(both,"readwrite",tx=>{
    tx.objectStore("cards").add(card);
    tx.objectStore("audio").add(wav,id);
  });
  notify();
  return card;
}
