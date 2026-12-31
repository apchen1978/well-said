import { cityRecord, guideButton } from "./city-guide.js";
import { chapters, lessons, cities, cityOf, cityHash, cityLessons, conversationRole } from "./conversations.js";

// A voice ID can identify a branch. Resolve only known city lessons and
// keep call / negotiation recordings out of the city recommendation.
export function recentCityVoice(done){
  for(const id of [...done].reverse()){
    const match=/^city:([a-z0-9-]+):/.exec(id);
    if(!match)continue;
    const lesson=lessons.find(l=>l.id===match[1] || l.branches?.some(b=>b.id===match[1]));
    if(lesson && cityOf(lesson.id))return lesson;
  }
}

export function dueVoiceLines(voice){
  return cities.flatMap(cityLessons).filter(l=>voice.again[l.id]<=voice.day)
    .sort((a,b)=>voice.again[a.id].localeCompare(voice.again[b.id]));
}

export const KEY = "wellsaid.conversations.v1";
export function inChapter(index) {
  const start = lessons.findIndex(item => item.id === chapters[index].first);
  const end = lessons.findIndex(item => item.id === chapters[index + 1]?.first);
  const original = lessons.slice(start, end < 0 ? undefined : end).filter(l => !l.area);
  return original.concat(lessons.filter(l => l.area === chapters[index].id));
}
export const chapterOf = item => chapters.find((_,i) => inChapter(i).includes(item));

export function progress() {
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch { /* Private browsing */ }
  const known = id => lessons.some(item => item.id === id);
  const done = Array.isArray(data?.done) ? [...new Set(data.done.filter(known))] : [];
  const current = known(data?.current) ? data.current : null;
  const step = current && [1, 2].includes(data?.step) ? data.step : 0;
  const revisit = Array.isArray(data?.revisit) ? [...new Set(data.revisit.filter(known))] : [];
  const last = known(data?.last) ? data.last : null;
  return { done, current, step, revisit, last };
}

export function remember(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}

// Both the lesson and City Mini Tape contribute to the same passport.
export function completeConversation(id) {
  if (!lessons.some(lesson => lesson.id === id)) throw new Error("Unknown lesson");
  const state = progress();
  const first = !state.done.includes(id);
  if (first) state.done.push(id);
  if (state.current === id) {
    state.current = null;
    state.step = 0;
  }
  state.last = id;
  return { state, first, saved: remember(state) };
}

// Stay with the chosen story, including when its scenes were played out of order.
export function nextLesson({ done, current, last }) {
  const resume=lessons.find(l=>l.id===current);
  if(resume)return resume;
  const city=cityOf(last);
  if(city){
    const start=cities.indexOf(city);
    for(let i=0;i<cities.length;i++){
      const next=cityLessons(cities[(start+i)%cities.length]).find(l=>!done.includes(l.id));
      if(next)return next;
    }
  }
  const offset = lessons.findIndex(item => item.id === last) + 1;
  return [...lessons.slice(offset), ...lessons.slice(0,offset)].find(item => !done.includes(item.id));
}

export function homeConversation(selected, state=progress(), {directLesson=false,preview,chosen,practiceLabel,task,phase}={}) {
  const requested = cities.find(city => city.lesson === selected);
  const record = requested && cityRecord(requested, state);
  const lesson = chosen ?? (requested ? record.next ?? cityLessons(requested)[0] : nextLesson(state));
  const location = cityOf(lesson?.id)?.name;
  const current = lesson && lesson.id===state.current;
  const destination = requested && !directLesson ? cityHash(requested) : lesson ? "#"+lesson.id : "#all";
  const action = requested && directLesson ? (current ? "繼續練習" : record.earned ? "再練一次" : preview ? "完整課程" : "練這一課") : requested ? "選"+requested.name+"話題"
    : !lesson ? "回顧全部會話" : current ? "繼續練習" : state.done.length ? "開始下一課" : "開始學習";
  const [en,zh] = preview && lesson ? preview(lesson) : lesson ? (lesson.branches?.[0].lines[0] ?? lesson.lines.find((_,i)=>conversationRole(lesson,i)==="M"))
    : ["Well said!","全部都練過了，挑一段再說一次。"];
  return `<div class="lesson-label">
      ${task?`<span>${phase} · ${location}</span><small>約 3 分鐘</small>`:lesson?`<span>${location && !lesson.title.includes(location)?location+" · ":""}${lesson.title}</span><small>約 3 分鐘</small>`:"已完成全部會話"}
    </div>
    ${task?`<p class="daily-task">${task}</p>`:""}
    <div class="cover-quote"><p lang="en">${en}</p><p>${zh}</p></div>
    <div class="cover-start">
      ${preview&&lesson?`<button type="button" class="quick-voice" data-quick="${lesson.id}">▶　${practiceLabel || "聽對方，練一句"}</button>`:""}
      <a href="conversation.html${destination}" class="cover-go">${action}<span aria-hidden="true">→</span></a>
      ${guideButton("passport")}
    </div>
    ${requested && !directLesson?`<a class="cover-index" href="conversation.html#${lesson.id}">${current?"繼續練習":record.earned?"再練一次":"直接開始"} · ${lesson.title} →</a>`:""}`;
}

export const chapterGoals = {
  cafe:"點餐、挑選和詢價", travel:"問路、搭車和約地點",
  friends:"聊近況和回應邀約", work:"寒暄和協調時間"
};
export function homeChapters() {
  const {done,revisit} = progress();
  return `<section class="life-shelf" aria-labelledby="life-heading">
    <div class="shelf-title"><h2 id="life-heading">生活會話 <i lang="en">Everyday English</i></h2><a href="conversation.html#all">全部 ${lessons.length} 課 →</a></div>
    <p class="life-progress">生活會話累計完成 ${done.length} / ${lessons.length} 課</p>
    <p>先聽一遍，再接一句。最後換個情境，試著自己說。</p>
    ${revisit.length ? '<a class="revisit" href="conversation.html#review">再練一次 · '+revisit.length+' 課 →</a>' : ""}
    <div class="life-volumes">${chapters.map((c,i)=>{
      const group = inChapter(i);
      return `<a href="conversation.html#${c.id}" class="volume">
        <span aria-hidden="true" class="scene scene-${i}"></span>
        <strong>${c.title}</strong><span lang="en">${c.en}</span>
        <span class="chapter-goal">${chapterGoals[c.id]}</span><q lang="en">${group[0].lines[0][0]}</q>
        <small>${group.filter(l=>done.includes(l.id)).length} / ${group.length} 課 <span aria-hidden="true">→</span></small></a>`;
    }).join("")}</div></section>`;
}
