const percent=n=>Number.isFinite(n)&&n>=0&&n<=100&&Math.abs(n*100-Math.round(n*100))<1e-6
export function validOhio(d){
  return d?.v===1&&d.type==='ohio'&&d.kind==='ohio'&&[0,1,2].includes(d.stage)&&
    Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.review==='boolean'&&typeof d.pass==='boolean'&&
    Number.isSafeInteger(d.delta)&&Math.abs(d.delta)<=2000000&&percent(d.requested)&&
    (d.pass?d.offer===d.requested:d.offer===null||percent(d.offer)&&d.offer<d.requested)
}
export function cue(d){
  if(d.offer===null)return {
    ask:'Before we quote again, could we review the volume and socket specification together?',
    reply:'The range needs to stay the same. Would a larger order change the price?'
  }
  const term=d.offer?'a further '+d.offer+'% discount':'the current FOB price'
  if(d.review)return {
    ask:'Could we keep '+term+' for seven days, then review the exchange rate together before renewing the quote?',
    reply:'Please send that as a proposal. I’ll check the review date with purchasing before we confirm.'
  }
  return {
    ask:'Could we work with '+term+' if you confirm within seven days, subject to final approval and unchanged specifications?',
    reply:'Seven days might be tight. Could you hold that price for two weeks while our broker checks the landed cost?'
  }
}
export function ohioCoach(box,d,t,learn,extend,spoken,onSpeak){
  const {ask,reply}=cue(d)
  const money=(d.delta<0?'−':'+')+'NT$'+Math.abs(d.delta).toLocaleString('en-US')
  const action=d.offer===null?t('暫緩報價','Hold the quote'):d.offer===0?t('維持原價','Hold the price'):t('試提 ','Propose ')+d.offer+'%'
  const lesson=d.offer===null?t('原價也未達門檻，先談規格與數量。','Even full price misses a floor. Review volume and specifications.'):
    d.pass?t('試算達標，仍須核准。先把數量、規格與有效期寫清楚。','Within both limits, pending approval. Specify volume, scope and expiry.'):
    d.offer===0?t('按整個百分點試談，先守原價。七天後重核匯率，不把今天的條件延長到兩週。','At whole percentage points, hold the price. Review FX after seven days before extending the offer.'):
    t('再讓 '+d.requested+'% 會失守。用較小的讓步換取確認日期。','An extra '+d.requested+'% misses a floor. Tie any concession to a decision date.')
  box.innerHTML=`<section class="moneyCoach ohio-note">
    <small>OHIO　 /　 ${t('私人商務教練','PRIVATE BUSINESS COACH')}</small>
    <h3>${action}</h3><p>${t('原試算邊際貢獻變動 ','Tested change ')}${money} · ${lesson}</p>
    <small>${t('英文教練 · 只談對外條件','ENGLISH · PUBLIC TERMS ONLY')}</small>
    <blockquote lang="en">${ask}</blockquote>
    <button class="primary" id="oh-pitch">${t('向 Dave 提案','Ask Dave')} →</button>
    <div id="oh-answer"></div><button id="learn">${t('加入手冊草稿','Add to Playbook draft')}</button><p role="status" id="learnNote"></p></section>`
  const el=k=>box.querySelector('#'+k)
  function answer(){
    el('oh-pitch').hidden=true
    el('oh-answer').innerHTML=`<div class="counterName"><img alt="" src="images/tools-us-skeptical.webp">Dave Miller · ${t('預寫練習','Guided')}</div>
      <blockquote lang="en">${reply}</blockquote>
      ${!d.review&&d.offer!==null?'<button id="extend" class="primary">'+t('回《一碼之後》試 14 天效期','Recheck the 14-day request')+' →</button>':''}`
    if(el('extend'))el('extend').onclick=extend
  }
  if(spoken)answer()
  el('oh-pitch').onclick=()=>{onSpeak();answer();(el('extend')||el('learn')).focus()}
  el('learn').onclick=()=>learn(t('FOB 再讓價前，按收款匯率重算邊際貢獻。規格、數量或報價效期一變就重核，未核准不承諾。','Retest contribution at collection FX before another FOB discount. Recheck if specs, volume or validity change. No commitment without approval.'))
  box.scrollIntoView({block:'start'})
}