import {scenes} from "./moment-scenes.js";
import {dayKey} from "./course-goal.js";
import {assess} from "./adaptive.js";

export const momentKey="wellsaid.events.v1";
export const events={
  travel:{title:"出國旅行",en:"Travel countdown",art:"life-milan-duomo",skill:"travel",roles:["自由行","第一次出國","陪家人旅行"],priority:[2,6,4,5,11,13,0,1,3,7,8,9,10,12],hint:"從機場碰面到餐廳點餐，練習把需求說清楚。"},
  interview:{title:"英文面試",en:"Interview studio",art:"home-library",skill:"work",roles:["應屆畢業生","初入職場","轉職","資深專業人員","管理職"],priority:[0,1,2,3,4,5,6],hint:"用自己的經歷回答，再接住面試官的追問。"},
  business:{title:"海外出差",en:"Business trip",art:"life-frankfurt-main",skill:"work",roles:["拜訪客戶","接待客戶","主持會議"],priority:[2,6,0,4,7,3,1,5],hint:"從議程到會後跟進，說清楚誰負責、何時回覆。"},
  show:{title:"展會談判",en:"Trade show",art:"home-negotiation",skill:"trade",roles:["參展業務","採購人員","業務主管","設計與產品"],priority:[1,3,4,6,7,0,2,5],hint:"從攤位開場到展後信件，練習追問與守住承諾。"}
};
export const groupOf=p=>p.type==="show"&&p.role===1?"buy":p.type;
export const outcomes=["有，我真的用到了","有點緊張，但我試了","有一句不知道怎麼說","這次沒有機會"];
const numberDate=s=>Date.parse(s+"T00:00:00Z")/86400000;
const dateOK=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(numberDate(s))&&new Date(numberDate(s)*86400000).toISOString().startsWith(s);
export const remaining=(p,now=new Date())=>numberDate(p.date)-numberDate(dayKey(now));
export function validPlan(p){
  return p&&typeof p.type==="string"&&Object.hasOwn(events,p.type)&&Number.isInteger(p.role)&&events[p.type].roles[p.role]&&dateOK(p.date)
    &&[3,5,10,15,20].includes(p.minutes)&&Number.isInteger(p.focus)&&p.focus>=0&&p.focus<scenes[groupOf(p)].length
    &&(!p.used||Number.isInteger(p.used)&&p.used>=0)&&Array.isArray(p.done)&&new Set(p.done).size===p.done.length&&p.done.every(i=>Number.isInteger(i)&&scenes[groupOf(p)][i]);
}
export function loadMoments(){
  let raw;
  try{raw=JSON.parse(localStorage.getItem(momentKey))}catch{}
  const pocket=Array.isArray(raw?.pocket)?raw.pocket.filter(id=>typeof id==="string"&&/^[a-z]+-\d+$/.test(id)&&Object.hasOwn(scenes,id.split("-")[0])&&scenes[id.split("-")[0]][+id.split("-")[1]]):[];
  const journal=Array.isArray(raw?.journal)?raw.journal.filter(p=>validPlan(p)&&dateOK(p.recorded)&&Number.isInteger(p.result)&&outcomes[p.result]):[];
  return {plan:validPlan(raw?.plan)?raw.plan:null,pocket:[...new Set(pocket)],journal};
}
export function itinerary(p,log,now=new Date()){
  const group=groupOf(p),list=scenes[group],days=remaining(p,now);
  const spec=events[p.type],info=log.off?null:assess(log,spec.skill,+now);
  const role=group==="buy"?[0,1,2,3,4]:({
    travel:[[2,6],[0,1],[4,5]],show:[[0,1],[],[6,4],[2,3]],
    business:[[1,2],[0,5],[2,6]],interview:[[1,2],[2,3],[5,1],[3,1],[1,3]]
  })[group][p.role];
  const priority=group==="buy"?role:spec.priority;
  const relevant=info?.due.flatMap(e=>list.flatMap((row,i)=>row[6]===e.id||group==="show"&&e.id==="biz.intermediate.quote"&&i===6?[i]:[]))||[];
  const order=[...new Set([p.focus,...relevant,...role,...priority])];
  const open=order.filter(i=>!p.done.includes(i));

  const today=dayKey(now);
  const limit=Math.max(1,Math.floor(p.minutes/5));
  const used=p.day===today?p.used||0:0;
  const count=days<=0?0:Math.max(0,days*limit-used);
  const upcoming=open.slice(0,count);
  return {days,order,relevant,upcoming,extra:open.slice(count),next:open[0],used,limit,light:!!info?.needs,
    rehearsal:(group==="travel"?order.slice(0,5).sort((a,b)=>a-b):group==="interview"?[0,1,2,3,4]:group==="business"?[0,2,3,6,7]:group==="buy"?role:[1,3,4,6,7])};
}
export function practiced(p,i,now=new Date()){
  if(p.done.includes(i))return p;
  const day=dayKey(now);
  return {...p,done:[...p.done,i],day,used:(p.day===day?p.used||0:0)+1};
}
export function countdown(days){
  return days>0?"倒數 "+days+" 天":days===0?"就在今天":"活動已過 "+(-days)+" 天";
}
export const cues={
  interview:["從實習、課堂或專題選一件你真的做過的事。","挑一項你在第一份工作親手解決的問題。","把前一份工作的技能連到新職務。","解釋一個專業取捨，說出可以核實的結果。","分享一次如何分工、做決定和承擔結果。"],
  travel:["說出你實際要去的地方。","不確定時，請對方寫下或指給你看。","換成全家同行，說明人數與需要的協助。"],
  business:["確認客戶最想解決的問題。","先確認來訪者的需求，再說明你能提供的協助。","重述共識，把責任人、日期與待決事項分開。"],
  show:["先問用途與決策流程，留一個可跟進的問題。","詢價不代表下單，不授權對方先排產。","讓價前確認交換條件和你的核准權限。","從材質與使用情境切入，測試結果以文件為準。"]
};
