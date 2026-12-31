import { TRACKS, trackLevels, allLessons } from "./course.js";
import { dayKey, minutesOn, shownMinutes } from "./course-goal.js";
import { dueKeys, REVIEW_SIZE } from "./course-srs.js";
import { lessons, cityOf, cityLessons } from "./conversations.js";
import { nextLesson, recentCityVoice, dueVoiceLines } from "./conversation-progress.js";
import { dueTalks, TALK_SIZE } from "./conversation-review.js";
import { DEPTH } from "./lesson-depth.js";

const esc = value => String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const tracks = new Map(TRACKS.map(t => [t.id,t.title]));
const units = {vocab:"個",phrase:"組",grammar:"題",talk:"句"};
const talk = id => lessons.find(l => l.id === id);
function courseName(id, groups) {
  const track = id.split(".")[0];
  if (!tracks.has(track)) return "";
  return allLessons(trackLevels(track, groups)).find(l => l.id === id)?.title;
}

// Share the same destination between the cover, course shelf and course map.
export function courseReturn(progress, groups) {
  const last = progress.last;
  if (!tracks.has(last?.track) || !/^[\w.-]+$/.test(last.lesson ?? "")) return null;
  const {track, lesson} = last;
  const title = tracks.get(track);
  if (!progress[lesson]?.done) return {track, title:last.title || title, level:last.level, label:"繼續上次", hash:"#learn/"+track+"/"+lesson};
  const list = allLessons(trackLevels(track, groups));
  const index = list.findIndex(l => l.id === lesson);
  const next = [...list.slice(index+1), ...list.slice(0,index+1)].find(l => !progress[l.id]?.done);
  return next ? {track, label:"下一課", title:next.title, level:next.level.label, hash:"#learn/"+track+"/"+next.id}
    : {track, label:"回到課程", title:title+"課程地圖", hash:"#learn/"+track};
}

// Would home offer to say this lesson again at `now`? The lesson's last screen asks about tomorrow.
// Redoing a lesson never restarts its week; a review or a later-day redo ends it.
export function offersAgain(record, now) {
  if (!record?.done || record.reviewed) return false;
  const first = Date.parse(record.first), weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate()-7);
  return Boolean(first) && dayKey(first) < dayKey(now) && dayKey(first) >= dayKey(weekAgo) && dayKey(record.at) === dayKey(first);
}

export function returnPlan({progress, srs, conversation, daily, previousVoice, voice, read, recent, opened, groups, now = Date.now()}) {
  const yesterday = new Date(now), tomorrow = new Date(now);
  yesterday.setDate(yesterday.getDate()-1);
  tomorrow.setHours(24,0,0,0);
  const today = dayKey(now), prior = dayKey(yesterday);
  const completed = Object.entries(progress).filter(([id,p]) => p?.done && tracks.has(id.split(".")[0]) && Number.isFinite(Date.parse(p.at)))
    .sort((a,b) => Date.parse(b[1].at)-Date.parse(a[1].at));
  const course = courseReturn(progress, groups);
  const prev = completed.find(([,p]) => dayKey(p.at) === prior);
  const last = course && progress.last;
  const courseTitle = id => {
    const name = (id === last?.lesson && last.title) || courseName(id,groups);
    return [tracks.get(id.split(".")[0]), name].filter(Boolean).join(" · ");
  };
  const priorTalk = conversation.done.map(id => [id,srs["talk:"+id]?.last]).filter(([,at]) => at && dayKey(at) === prior)
    .sort((a,b) => b[1]-a[1])[0];
  const before = minutesOn(daily,yesterday);
  const voiceLesson=recentCityVoice(previousVoice.done);
  const resumeCity=cityOf(conversation.current);
  const spokenDue=voice ? dueVoiceLines(voice)[0] : null;
  const recap = [];
  if (prev) recap.push(courseTitle(prev[0]));
  if (priorTalk) recap.push(talk(priorTalk[0])?.title);
  if (read && !priorTalk) recap.push("跟讀「"+read.title+"」");
  if (previousVoice.done.length) recap.push((voiceLesson && !priorTalk && voiceLesson!==read ? voiceLesson.title+" · ":"")+"錄了 "+previousVoice.done.length+" 段");
  const openedYesterday = recent && dayKey(recent.at) === prior ? recent : opened;
  if (!recap.length && before > 0) recap.push("學習 "+shownMinutes(before)+" 分鐘");
  if (!recap.length) {
    const seen = Object.keys(units).find(id=>Object.entries(srs).some(([k,v])=>k.startsWith(id+":") && v?.last && dayKey(v.last)===prior));
    if (seen) recap.push("練了"+(tracks.get(seen) || "會話"));
  }
  const onlyOpened = !recap.length && openedYesterday;
  if (onlyOpened) recap.push(onlyOpened.title);
  const lastTalk = talk(conversation.last);
  const nextTalk = nextLesson(conversation);
  const latestCourse = Date.parse(completed[0]?.[1].at) || 0;
  const latestTalk = srs["talk:"+conversation.last]?.last || 0;
  // Unfinished work takes precedence over a new lesson. Older conversation records
  // lack a date, so only compare timestamps we actually have.
  const unfinished = course && !progress[last.lesson]?.done;
  const resumeTool = recent && !unfinished && recent.at > Math.max(latestCourse,latestTalk);
  let next = resumeTool ? recent : course;
  if (nextTalk && (conversation.current || (lastTalk && (!next || (!unfinished && !resumeTool && latestTalk > latestCourse))))) {
    next = {label:conversation.current?"接著說":"下一課", title:(resumeCity?resumeCity.name+" · ":"")+nextTalk.title, href:"conversation.html#"+nextTalk.id};
  }

  const review = [];
  const later = [];
  let reviewed = 0;
  for (const id of Object.keys(units)) {
    const keys = id === "talk" ? dueTalks(srs,conversation.done,now).map(l=>"talk:"+l.id) : dueKeys(srs,id,now);
    const count = keys.length;
    if (count) {
      const first = keys[0].slice(id.length+1);
      const hint = id === "talk" ? (priorTalk?.[0] === first ? "試著不看例句說一次" : talk(first)?.title) : id === "grammar" ? courseName(first.split("#")[0],groups)
        : keys.slice(0,2).map(key=>key.slice(id.length+1)).join("、");
      const size = Math.min(count, id==="talk"?TALK_SIZE:REVIEW_SIZE);
      review.push({id, count, hint, label:(tracks.get(id)||"會話")+" "+size+" "+units[id],
        ...(id==="talk"?{href:"conversation.html#recall"}:{hash:"#learn/"+id+"/review"})});
    }
    for (const [key,v] of Object.entries(srs)) {
      if (!key.startsWith(id+":") || (id==="talk" && !conversation.done.includes(key.slice(5)))) continue;
      if (v?.due > now && v.due < +tomorrow) later.push({id,due:v.due});
      if (v?.seen > 1 && v.last && dayKey(v.last) === today) reviewed++;
    }
  }
  review.sort((a,b)=>b.count-a.count);
  later.sort((a,b)=>a.due-b.due);
  const due = later[0];
  const time = due && new Date(due.due);
  const waiting = due ? (tracks.get(due.id)||"會話")+" "+later.filter(v=>v.id===due.id).length+" "+units[due.id]+" · "+String(time.getHours()).padStart(2,"0")+":"+String(time.getMinutes()).padStart(2,"0")+" 起可練" : "";
  const past = onlyOpened ? "昨天開啟" : recap.length ? "昨天練過" : "上次";
  const summary = recap.length ? recap.join("、") :
    (resumeTool && recent.title) || (latestTalk > latestCourse && lastTalk?.title) ||
    (last?.lesson && courseTitle(last.lesson)) || lastTalk?.title || recent?.title;
  if (!next && opened?.action) next = opened;
  if (!next && (read || priorTalk || voiceLesson)) {
    const from = read || talk(priorTalk?.[0]) || voiceLesson;
    const place = cityOf(from?.id);
    const lesson = place ? cityLessons(place).find(l=>!conversation.done.includes(l.id)) : nextTalk;
    if (lesson) next = {label:"練會話", title:lesson.title, href:"conversation.html#"+lesson.id};
  }
  // Lessons without a review queue come back as "say it again" for a week, from the day after.
  // Two at a time, oldest first, so a busy day never fills the home page with them.
  const again = Object.entries(DEPTH).filter(([id,d]) => d.again && offersAgain(progress[id], now))
    .sort(([a],[b]) => Date.parse(progress[a].first)-Date.parse(progress[b].first)).slice(0,2)
    .map(([id,d]) => ({title:d.again, hash:"#learn/"+id.split(".")[0]+"/again."+id}));
  if(spokenDue && !conversation.current && next?.href?.startsWith("conversation.html#"))next=null;
  const show = Boolean(spokenDue || summary || review.length || waiting || conversation.current || reviewed || again.length);
  const idle = reviewed ? "已複習 "+reviewed+" 項，這輪完成了" : "目前沒有到期項目";
  return {past,summary,review,waiting,next,again,show,idle,spokenDue,refreshAt:due?.due ?? +tomorrow};
}

export function planHtml(plan, compact=false) {
  if (!plan.show) return "";
  const {past,summary,review,waiting,next,again=[]} = plan;
  const cue=plan.spokenDue;
  const link = (item, label, text) => {
    const attrs = item.action ? 'type="button" data-action="'+esc(item.action)+'"' : item.href ? 'href="'+esc(item.href)+'"' : item.hash ? 'type="button" data-action="course-go" data-hash="'+esc(item.hash)+'"' : 'type="button" data-action="resume-go"';
    const tag = item.href ? "a" : "button";
    return '<'+tag+' '+attrs+(item===next?' data-other-next':'')+'><span>'+esc(label)+'</span><b>'+esc(text)+'</b><i aria-hidden="true">→</i></'+tag+'>';
  };
  const reviews = review.map(r => link(r, "今日複習", r.label + (r.hint ? " · "+r.hint : ""))).join("");
  const links=reviews+again.map(a=>link(a,"再說一次",a.title)).join("");
  const queue=compact&&links?'<details class="ae-queue"><summary>今日複習 · '+(review.length+again.length)+' 組　＋</summary>'+links+'</details>':links;
  return '<section class="return-plan"'+(cue?' data-voice-due':'')+' aria-label="今天的學習安排">'+
    '<div class="return-note"><span>'+esc(summary?past:cue?"今天先練":"今天")+'</span><b>'+esc(summary || (cue?cue.title:"從這裡開始"))+'</b></div>'+
    queue+(waiting || (!review.length && !plan.spokenDue && !next?.href) ? '<p><span>今日複習</span>'+esc(waiting || plan.idle)+'</p>' : "")+

    (next ? link(next,next.label,next.title) : "")+'</section>';
}
