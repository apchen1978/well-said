const cases={
  ae:['Layla Haddad','核色可以等，付款日要另簽。','Separate shade sign-off from the payment clock.',
    'Could purchasing confirm the payment date separately from the shade inspection?',
    'What if the site inspection slips by a month? I can sign the shade card, not the payment schedule.',
    'Could we release the undisputed balance on time and document the affected rolls separately?',
    'I can identify the rolls. Please send the payment request to purchasing.',
    '晚收 30 天','30-day delay'],
  jp:['Haruka Sato','第三色預購不能替兩色訂單付款。','Do not fund a two-colour order with unconfirmed mint demand.',
    'Could we keep mint on display only until there is a separate order?',
    'Could you buy the minimum run of mint now? Our preorders can still be cancelled.',
    'Would you issue a separate firm order for mint before we reserve that colour?',
    'I can show the sample, but I still need the category manager to approve the mint order.',
    '第三色先備貨','Mint stock'],
  de:['Jens Albrecht','品質折讓和價格折扣要分開核，不讓同一張索賠扣兩次。','Reconcile a quality credit before applying a separate discount.',
    'Could we agree which panels qualify for a credit after the wash test?',
    'Our team may request a five percent credit on the invoice. Would the discount still apply?',
    'Could we check the full-panel report first and apply any agreed discount only to the remaining balance?',
    'Send the test cycle and both endpoint measurements. No credit has been agreed yet.',
    '品質扣款 5%','5% quality credit'],
  sg:['Marcus Tan','打樣預收抵貨款，每次改版另列責任。','Credit the sample advance once. Price each new revision separately.',
    'Can we freeze the insert size before printing and quote any further revision separately?',
    'My client just changed the laptop sleeve. Can you absorb one more prototype?',
    'Could you sign off the device dimensions and approve a separate prototype charge before we proceed?',
    'I’ll send the new measurements and ask the client to review the charge.',
    '再改版 US$120','US$120 revision'],
  us:['Ray Coleman','先談急件上限，再給折扣。美元郵資會減少能換回的台幣。','Cap emergency shipments before quoting. USD courier bills reduce conversion proceeds.',
    'Can we cap rush shipments separately from the spare parts warranty?',
    'Suppose we need five additional emergency parcels. Would you cover those as well?',
    'Could we agree on a local stock threshold and price excess parcels separately?',
    'I can confirm our hub stock. I still need service to approve an express cap.',
    '多寄五件','Five extra parcels'],
  uk:['Eleanor Shaw','別把到貨日和出貨日混為一談。急運費要在訂艙前分清。','Separate dispatch and arrival. Allocate the uplift before booking.',
    'Can we confirm dispatch separately from event delivery and agree who pays for expedited freight?',
    'The launch date is fixed. Can you cover the air freight difference if artwork runs late?',
    'Could we agree on an artwork deadline and have any uplift approved separately before booking?',
    'I’ll check the artwork date with design. The air budget still needs approval.',
    '空運差額','Air uplift'],
  au:['Mia Lawson','原折讓已算過。年度返利必須跟實際提貨量走。','The first discount is already included. Earn the rebate on actual releases.',
    'Could we tie the annual rebate to units actually released?',
    'Could you credit two percent of this invoice now against our annual forecast?',
    'Could we issue the credit only after the agreed release volume is reached, with no duplicate discount?',
    'I can send the forecast. The annual release commitment is still under review.',
    '提前返利 2%','Early 2% rebate']
}

export function validMarket(d,id,revision){
  return Object.hasOwn(cases,id)&&d?.type==='market'&&d.kind==='market'&&d.v===1&&d.id===id&&
    d.revision===revision&&Number.isSafeInteger(revision)&&revision>=0&&
    typeof d.event==='boolean'&&typeof d.review==='boolean'&&typeof d.hold==='boolean'&&
    Number.isSafeInteger(d.delta)&&Math.abs(d.delta)<=1e9&&
    (d.offer===null||!d.hold&&Number.isFinite(d.offer)&&d.offer>=0&&d.offer<=100&&Math.abs(d.offer*100-Math.round(d.offer*100))<1e-6)
}
export function terms(d){
  const c=cases[d.id]
  const prefix=d.offer===null?'':d.offer===0?'Subject to approval, we could hold the current price. ':
    'Subject to approval, we could offer '+d.offer+'% off the remaining balance. '
  return {ask:prefix+c[d.review?5:3],reply:c[d.review?6:4]}
}
export function marketCoach(box,d,t,learn,extend,spoken,onSpeak){
  const c=cases[d.id],{ask,reply}=terms(d)
  const el=id=>box.querySelector('#'+id)
  const amount=(d.delta<0?'−':'+')+'NT$'+Math.abs(d.delta).toLocaleString('en-US')
  const action=d.hold?t('先核履約條件','Resolve the hold'):d.offer===null?t('暫緩讓價','Pause concessions'):d.offer===0?t('維持原價','Hold price'):t('餘款試讓 ','Balance discount ')+d.offer+'%'
  box.innerHTML=`<section class="moneyCoach"><small>${t('一碼之後　 /　 私人商務教練','AFTER THE RATE DECISION　 /　 PRIVATE')}</small>
    <h3>${action}</h3><p>${t('試算邊際貢獻變動 ','Contribution change ')}${amount} · ${t(c[1],c[2])}</p>
    <small>${t('英文教練 · 下一句','ENGLISH · NEXT LINE')}</small>
    <blockquote lang="en">${ask}</blockquote><button id="mk-pitch" class="primary">${t('提出這句','Make the proposal')} →</button>
    <div id="mk-answer"></div><button id="learn">${t('加入手冊草稿','Add to Playbook draft')}</button><p id="learnNote" role="status"></p></section>`
  function answer(){
    el('mk-pitch').hidden=true
    el('mk-answer').innerHTML=`<div class="counterName"><img src="images/${d.id==='au'?'mia':d.id}-skeptical.webp" alt="">${c[0]} · ${t('預寫練習','Guided')}</div>
      <blockquote lang="en">${reply}</blockquote>${d.review?'':'<button id="mk-again" class="primary">'+t('重核 · ','Recheck · ')+t(c[7],c[8])+' →</button>'}`
    if(!d.review)el('mk-again').onclick=extend
  }
  if(spoken)answer()
  el('mk-pitch').onclick=()=>{onSpeak();answer();(el('mk-again')||el('learn')).focus()}
  el('learn').onclick=()=>learn(t(c[1],c[2])+t('收款日前，分開核對已換匯訂金與未收美元餘款。',' Separate converted deposits from open USD balances.'))
  box.scrollIntoView({block:'start'})
}