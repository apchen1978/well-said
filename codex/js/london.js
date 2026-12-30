import {summary,ukWork} from './deal-ticket.js'

// Pull forward at most the overlap authorised for unprinted work. The 45 days
// already include it. Day zero is today, and freight is outside the model.
export function splitRun(base,artDay,overlap){
  if(![7,10,14].includes(artDay)||![0,3,4,7].includes(overlap))return null
  const {target,pack}=ukWork(base)
  const headStart=Math.min(overlap,artDay)
  const umbrella=artDay+45-headStart
  const ready=Math.max(30,umbrella)+pack
  return {target,pack,ready,umbrella,headStart,slack:target-ready,need:Math.max(0,45+pack+artDay-target)}
}
export const splitLine='Could we approve the frame and fabric today and review the artwork next week, subject to factory confirmation?'
export const directorLine='Our creative director is away until next Thursday. What exactly could we approve today without signing off the artwork?'
export function londonReply(history,text,original){
  if(history.length>=4)return original
  const q=text.toLowerCase()
  const answer=(en,zh,tag,english,commercial,better)=>({en,zh,tag,face:tag==='risk'?'skeptical':tag==='conditional'?'open':'neutral',english,commercial,better})
  if(original.tag==='risk'||/\b(?:guarantee|will deliver|can still meet|will meet|definitely|no problem)\b/.test(q)&&!/(?:cannot|can’t|can't|not guarantee|subject to)/.test(q)){
    return answer('Can I put that in the event brief? Does it mean dispatch or delivery to our warehouse?',
      '我能寫進活動簡報嗎？你說的是出貨，還是送到倉庫？','risk',
      ['「We can meet」可能被當成保證。把目標寫成 “aim for dispatch, subject to…” 。','Use “aim for dispatch, subject to…” to qualify a date.'],
      ['她要拿去排活動。先分開備妥、出貨、到倉三個日期。','Separate readiness, dispatch and warehouse arrival before she circulates a date.'],
      'Could we treat that as a dispatch target, subject to the factory confirming capacity?')
  }
  const split=/artwork|frame|fabric|unprinted|print later|structure|components/.test(q)
  const earlier=history.some(h=>/artwork|frame|fabric|unprinted/i.test(h.seller))
  if(earlier&&/cost|scrap|cancel|change|rework|risk/.test(q))return answer(
    'I can ask procurement to review a cap. Would you hold off on cutting until we have written approval?',
    '我可以請採購評估費用上限。能否等書面核准再裁料？','check',
    ['用 “a cap on rework costs” 限定範圍。','Name the scope with “a cap on rework costs”.'],
    ['願意送審仍未核准。保留費用上限及停工點。','A review is not approval. Keep the cap and stop point open.'],
    'Could we record the cap and the stop point before any cutting starts?')
  if(split)return answer(
    earlier?'Who would pay for rework if the final logo changes the print area?':'What would the factory start, and what would stay on hold until our designer clears the artwork?',
    earlier?'如果最後商標改了印刷範圍，重工費誰出？':'工廠能先做什麼？設計師核准圖稿前，哪些工序會先停？','conditional',
    ['分開說 “clear the materials” 和 “release the artwork”。','Separate “clear the materials” from “release the artwork”.'],
    ['把能先做的工序、改版責任與停工點交給工廠和採購雙方核實。','Check the work split, rework liability and hold point with both sides.'],
    'Before we start, could we agree who covers rework if the artwork changes?')
  if(/umbrella|move .*review|earlier|approval first/.test(q))return answer(directorLine,
    '創意總監下週四才回來。不簽圖稿，今天到底能先核准什麼？','check',
    ['把 “approve it” 拆成材料與圖稿兩個請求。','Replace “approve it” with two specific requests.'],
    ['決策人沒有到場。按 Time Out 試方案 C，確認工廠能否拆工序。','The designer is away. Use Time Out to test a split release with the mill.'],splitLine)
  return original
}

export function handNotes(t,room,lab){
  const r=splitRun(room[room.primary],lab.art,lab.overlap)
  const chosen=lab.applied
  const day=t('第 '+r.ready+' 天','Day '+r.ready)
  const note=t(`C 試算 · 圖稿第 ${lab.art} 天，假設可先做 ${lab.overlap} 天，${day} 合包。待廠方確認工序、改版費及排程，不保證出貨或到貨。`,
    `Plan C estimate · Artwork day ${lab.art}, ${lab.overlap} days of assumed overlap, packed by day ${r.ready}. Confirm process, rework cost and capacity before committing to dispatch or arrival.`)
  return {note,chosen,day,...r}
}

export function planLine(key,p){
  if(key==='C')return splitLine
  const mode=p.b?1:p.maker*2
  return ['Could we review a later dispatch window if the umbrella proof has to wait a week?',
    'Could both samples be reviewed today, subject to your designer being available?',
    'Could we approve the umbrella first and the bag next week?'][mode]
}

export function planBoard(room,lab,t){
  const r=handNotes(t,room,lab)
  const day=v=>t('第 '+v+' 天','Day '+v)
  const badge=v=>v<0?t('晚 '+(-v)+' 天',(-v)+' days late'):t('餘 '+v+' 天',v+' days spare')
  const choices=key=>{
    const isC=key==='C'
    const x=isC?r:ukWork(room[key])
    const label=isC?t('先核材料','Materials first'):summary('uk',room[key],t).label
    return `<button data-lane="${key}" aria-pressed="${lab.focus===key}">
      <small>${key}　${isC?t('待廠核實','WHAT IF'):key===room.primary?t('主案','LEAD'):t('備案','RESERVE')}</small>
      <strong>${day(x.ready)}</strong><span>${label}</span>
      <em class="${x.slack<0?'late':''}">${badge(x.slack)} · ${t('目標 ','Target ')}${x.target}</em></button>`
  }
  const option=(kind,days)=>days.map(n=>`<button data-${kind}="${n}" aria-pressed="${lab[kind]===n}">${n}${t(' 天','d')}</button>`).join('')
  const max=Math.max(r.ready,r.target,60)
  const bar=(label,span,start,len,tone)=>`<div class="run-track"><span>${label}</span><svg role="img" aria-label="${label} ${span}" viewBox="0 0 ${max} 7" preserveAspectRatio="none">
    <rect x="0" width="${max}" y="2" height="3" fill="#dde4e1" />
    <rect x="${start}" width="${len}" y="2" height="3" fill="${tone}"/>
    <path d="M${r.target} 0v7" stroke="#983e25" stroke-width=".32"/>
    </svg><b>${span}</b></div>`
  return `<p class="pc-note">${t('等圖稿時，工廠能先做什麼？切換提前天數，看看何時會延誤。試算只有你能看見。','What could start while you wait for artwork? Change the overlap to see when the date slips. Only you see these figures.')}</p>
    <div class="pc-plans">${room.A?choices('A'):''}${choices('B')}${choices('C')}</div>
    <div class="pc-columns">
      <section><small>PLAN C　/　${t('拆開簽樣','SPLIT APPROVAL')}</small>
        <h3>${t('包樣今天簽，傘骨和布料能先備嗎？','Bag today. Can work on the frame and fabric start too?')}</h3>
        <div class="pc-pick"><b>${t('圖稿還要等','Artwork delay')}</b><div class="choices">${option('art',[7,10,14])}</div></div>
        <div class="pc-pick"><b>${t('假設能提前做','Assumed overlap')}</b><div class="choices">${option('overlap',[0,3,4,7])}</div></div>
        <div class="pc-graph" aria-live="polite">
        ${bar(t('先備料','Materials'),r.headStart+t(' 天','d'),0,r.headStart,'#b78036')}
        ${bar(t('製傘完成','Umbrella'),day(r.umbrella),lab.art,45-r.headStart,'#245575')}
        ${bar(t('背包','Bags'),day(30),0,30,'#578b81')}
        ${bar(t('合包完成','Packed'),day(r.ready),r.umbrella,r.pack,'#91632b')}
        <p>${t('紅線為主案出貨目標第 ','Target line · Day ')}${r.target}　·　${t('不含運輸','Transit excluded')}</p></div>
        <details><summary>${t('核對天數與假設','Check the assumptions')}</summary>
          <p>max(30, ${lab.art} + 45 − ${r.headStart}) + ${r.pack} = ${r.ready}</p>
          <p>${t('從今天算第 0 天。提前作業包含在製傘 45 天內。假設工廠與買方同意，僅提前不受圖稿影響的工序。合包 2 天，沿用原主案複驗條件。','Today is day zero. Early work counts inside the 45 days. Assume both parties clear artwork-independent work. Packing takes two days plus any reinspection from the original lead plan.')}</p></details>
      </section>
      <section class="pc-coach">
        <small>COMMERCIAL　/　${t('交換條件','TRADE-OFF')}</small>
        <h3>${r.need>7?t('提前七天也不夠','Even seven days fall short'):r.need===0?t('不用提前也能趕上','No overlap required'):t('至少要提前 '+r.need+' 天','Minimum overlap · '+r.need+' days')}</h3>
        <p>${r.slack<0?t('這組假設仍會逾期。先重談出貨日或請工廠重排。','This still misses the target. Renegotiate dispatch or ask the factory to reschedule.'):t('試算趕得上。先請工廠書面確認能提前幾天，再與買方談定哪些材料不能改、改稿費誰出。','The arithmetic fits. Get the factory sequence in writing. Agree what is frozen and who covers rework.')}</p>
        <small>ENGLISH　/　${t('試談','PROPOSAL')} ${lab.focus}</small>
        <blockquote lang="en">${lab.focus==='C'&&lab.art!==7?'Could we clear the frame and fabric first, while design reviews the artwork, subject to factory confirmation?':planLine(lab.focus,room[lab.focus])}</blockquote>
        <p>${t('用 “Could we…” 提議分段核准。別把備妥日說成送達日。','Use “Could we…” to propose a change without promising arrival.')}</p>
        <button id="usePlan" class="primary">${t('帶回草稿，不送出','Use as draft only')} →</button>
        <button id="otherAngles">${t('回雙教練與原試算','Open both coaches and worksheet')}</button>
      </section>
    </div>`
}
