// Calendar anniversaries use device-local dates. A DST change isn't a missed day.
export const intervals=[7,30,90];
export const dayNumber=t=>{
  const d=new Date(t);
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
};
export const monthOf=t=>{
  const d=new Date(t);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
};
export function monthLabel(key){
  return key.slice(0,4)+" 年 "+Number(key.slice(5))+" 月";
}
export function reunionPlan(cards,now=Date.now()){
  const today=dayNumber(now);
  const groups=new Map();
  const eligible=cards.filter(c=>c.time<=+now).sort((a,b)=>a.time-b.time);
  for(const card of eligible){
    const key=JSON.stringify([card.kind,card.slot,card.prompt,card.model,card.script??1,card.role??"M"]);
    if(!groups.has(key))groups.set(key,{first:card});
    groups.get(key).latest=card;
  }
  const quiet=eligible.some(c=>c.reunionDay===today);
  const due=[],upcoming=[];
  for(const {first,latest} of groups.values()){
    const age=today-dayNumber(first.time);
    for(const days of intervals){
      const date=dayNumber(first.time)+days;
      // A new take of the same prompt is already practice for this milestone.
      if(dayNumber(latest.time)>=date || first.reviewedAtDay>=date)continue;
      const item={first,days,age,date,remaining:days-age};
      if(date>today){upcoming.push(item);break}
      if(today-date<7)due.push(item);
    }
  }
  // Prefer the exact anniversary, then a longer gap. Never present a backlog.
  due.sort((a,b)=>b.date-a.date || b.days-a.days || a.first.id.localeCompare(b.first.id));
  upcoming.sort((a,b)=>a.date-b.date || b.days-a.days);
  return {pick:quiet?null:due[0]??null,next:upcoming[0]??null,quiet};
}

export function reunionMessage(days){
  if(days===7)return "先不看提示，你還記得當時怎麼接話嗎？";
  if(days===30)return "聽聽那時候的停頓。今天，你想在哪裡換一口氣？";
  return "從這段錄音算起，已經走過九十天。今天，試著用自己的方式再說一次。";
}
