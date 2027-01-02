import {decision,validPick,samePick,objects} from './table-model.js'

// Only a verified opener and a one-use channel can supply this session.
export function receiveStudy(id,origin,accept,failed){
  const source=window.opener
  if(!source)return failed()
  function detach(){
    window.removeEventListener('message',receive)
    clearTimeout(timer)
    window.opener=null
  }
  function receive(e){
    if(e.origin!==origin||e.source!==source||e.data?.type!=='table:start')return
    detach()
    const {pick,token}=e.data
    const channel=e.ports[0]
    if(!channel||e.data.id!==id||e.data.v!==1||!validPick(id,pick)||typeof token!=='string'||token.length!==36)return failed()
    accept({id,pick,token,channel,desk:e.data.desk===true})
  }
  const timer=setTimeout(()=>{detach();failed()},12000)
  window.addEventListener('message',receive)
  source.postMessage({type:'table:ready',v:1,id},origin)
}

const follow={
  de:['Which wash cycle and drying method should our inspector repeat?','驗貨員要重做哪個洗程與烘乾方式？'],
  uk:['What’s the latest collection time your carrier can confirm in writing?','貨代能書面確認的最晚取貨時間是何時？'],
  ae:['Who will approve the sample costs before you dispatch the books?','寄出樣冊前由誰核准樣品費？'],
  us:['If the wheels don’t fit, who pays for the second shipment?','輪子不合時，第二次運費誰付？'],
  sg:['Can we test the zip with the tablet still in its protective case?','可以連同平板保護殼一起試拉鍊嗎？'],
  jp:['What happens to the unused colours if only blue sells?','如果只有藍色暢銷，其他顏色的餘量誰處理？'],
  au:['How would a colour change affect our next release?','換品牌色會如何影響下批叫貨？'],
  'tools-us':['Which date triggers a review if the duty changes?','稅率變動時以哪一天為準重議？']
}
export function studyAnswer(id,turns,msg,base,trial){
  if(base.tag==='risk')return base
  const check=/\?|could|would|subject to|confirm|review|check/i.test(msg)
  const lines=[follow[id],['Who can sign off on that point?','這一項由誰簽核？'],['What evidence could you send before we decide?','決定前能先提供哪份佐證？'],['If that falls through, what is your fallback?','條件不成立時，備案是什麼？'],['Please send the revised terms for review. Nothing is approved yet.','請送修訂條件供審查，目前尚未核准。']]
  const [en,zh]=lines[turns.length]
  return {...base,en,zh,face:check?'open':'skeptical',english:check?['把確認人和時點放進下一句。','Name the reviewer and timing next.']:['試用 Could we… 留下核對空間。','Try “Could we…” to leave room for verification.'],better:trial.reply}
}
export function studyPanel(session,ctx){
  const {id,pick,channel,token}=session
  const {t,show,insert,turns,$,esc}=ctx
  const product=objects.find(o=>o.id===id)
  let draft=pick,status='active',ack
  const current=()=>decision(id,pick,t)
  const result=()=>decision(id,draft,t)
  const text=()=>({
    active:t('只送回兩項示範選擇，原分頁核對後才改。','Only two demo choices return. Review in the original tab.'),
    sending:t('等待原分頁回應…','Waiting for confirmation…'),
    sent:t('提案已送回。請切回原分頁比較，尚未採用。','Proposal returned. Switch to the original tab to compare.'),
    lost:t('原分頁已離開或條件已改，請從原案重開。','Disconnected or terms changed. Reopen from the original.')
  })[status]
  function summary(){
    const d=current()
    $('headline').textContent=t(product.zh,product.en)+' · '+product.buyer
    $('deck').textContent=d.line+'　/　'+d.metric
    $('deal').innerHTML=`<small>THE DEAL MEMORY</small><h3>${d.title}</h3><p>${d.intro}</p><p>${t('來自物件誌 · 僅供試談','From the collection · Rehearsal only')}</p>`
    $('analysis').innerHTML=`<div><small>COMMERCIAL</small><p>${d.note}</p></div><div><small>ENGLISH</small><p>${d.tip}</p><q>${d.reply}</q></div>`
    const last=turns.at(-1)
    $('playbook').hidden=!last
    $('playbook').innerHTML=last?`<small>${t('上一句','LAST TURN')}</small><p>${esc(t(...last.english))}</p>`:''
    $('ledger').innerHTML=`<small>TAKE IT TO THE TABLE</small><p>${text()}</p><button class="primary" id="compareStudy">${t('比較與回傳提案','Compare & return')} →</button>`
    $('compareStudy').onclick=compare
    $('suggest').textContent=t('＋ 試填一句','＋ Try a line')
    $('timeout').textContent='Ⅱ Time Out'
    if(turns.length===5)$('review').onclick=compare
    $('back').textContent=session.desk?t('← 回原交易桌','← My Radar desk'):t('← 回我的方案','← My proposal')
    $('back').href='#beyond'
    $('back').setAttribute('role','button')
    $('back').onclick=e=>{e.preventDefault();if(status==='lost'){alert(t('連線已結束。請切回原分頁核對條件，這裡的草稿仍保留。','Disconnected. Switch to the original tab to check terms. Your draft stays here.'));return}
      if((!$('draft').value.trim()&&(status==='sent'||(!turns.length&&samePick(draft,pick))))||confirm(t('關閉試談並回原分頁？未送回的草稿和提案會遺失。要保留，請取消後直接切換分頁。','Close this rehearsal? Unsent drafts and proposals will be lost. Cancel and switch tabs to keep them.')))window.close()}
  }
  function compare(){
    const d=result(),old=current()
    const locked=status!=='active'
    show('THE DEAL MEMORY　 /　 TIME OUT',t('改哪一項，值得再談？','What would you change?'),`
      <div class="ot-private"><small>${t('私人教練 · 不會告知買家','PRIVATE COACH · NOT SHARED WITH BUYER')}</small>
      <p>${old.line}　·　${old.metric}</p>
      ${d.fields.map(([label,vs],i)=>`<fieldset><legend>${label}</legend>${vs.map((v,j)=>`<button data-option="${i}-${j}" aria-pressed="${draft[i]===j}" ${locked?'disabled':''}>${v}</button>`).join('')}</fieldset>`).join('')}
      <div class="ot-balance"><small>${t('目前 → 試談提案','CURRENT → PROPOSAL')}</small><h3>${old.metric} → ${d.metric}</h3><p>${d.note}</p></div>
      <p>${d.tip}</p><q>${d.reply}</q>
      <p>${turns.length?text():t('先練習回覆一輪，再送回試談方案。','Practise a reply before returning a proposal.')}</p>
      ${turns.length<5?`<button id="useLine">${t('放入草稿','Use this line')}</button>`:''}
      <button id="sendStudy" class="primary" ${locked||!turns.length||samePick(draft,pick)?'disabled':''}>${t('送回比較','Return proposal')} →</button>
      ${status==='sent'?`<button id="closeStudy">${t('回原分頁','Return to original tab')}</button>`:''}</div>`)
    for(const btn of $('body').querySelectorAll('[data-option]'))btn.onclick=()=>{
      const [a,b]=btn.dataset.option.split('-').map(Number)
      draft=draft.map((v,i)=>i===a?b:v)
      compare()
      $('body').querySelector('[data-option="'+a+'-'+b+'"]').focus()
    }
    if($('useLine'))$('useLine').onclick=()=>insert(d.reply)
    if($('closeStudy'))$('closeStudy').onclick=()=>$('back').click()
    $('sendStudy').onclick=()=>{
      if(locked||!turns.length||samePick(draft,pick))return
      status='sending';compare()
      ack=setTimeout(()=>finish('lost'),6000)
      channel.postMessage({type:'table:return',v:1,id,token,pick:draft})
    }
  }
  function finish(s){
    clearTimeout(ack)
    channel.close()
    status=s
    summary()
    if($('modal').open&&$('sendStudy'))compare()
  }
  channel.onmessage=({data})=>{if(data?.v===1&&data.token===token)finish(data.type==='table:ok'?'sent':'lost')}
  window.addEventListener('pagehide',()=>channel.close(),{once:true})
  return {summary,compare,current,reset:()=>{draft=pick},line:()=>[
    result().reply,
    'Could we put that point in writing before either side commits?',
    'Who on your team can sign off on the revised terms?',
    'Would a documented trial be enough for your review?',
    'I’ll summarise the open items and wait for written approval.'
  ][turns.length]}
}
