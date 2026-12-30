import {reviewContext,briefButton} from './review-brief.js'
import {marketCoach,validMarket} from './market-fx.js'
import {validOhio,ohioCoach} from './ohio-coach.js'
import {plan} from './deal-ticket.js'

// Only scenario switches make the trip. No transcript, API key or private notes.
export function routeTicket(room,trial){
  if(!room||room.id==='au'||!['A','B'].includes(room.primary))return null
  const {id,primary:base}=room,p=plan(id,room[base])
  if(!p)return null
  const [x,y]=id==='uk'?[trial.art,trial.overlap]:[trial.x??(id==='jp'?0:1),trial.y??1]
  return {v:1,type:'route:lot',id,base,p,x,y}
}
export function lines(d,t){
  const z=(a,b)=>t(a,b)
  const {p,x,id}=d
  switch(id){
    case 'ae':return {
      ask:'Could procurement approve a '+(p.deposit+20)+'% deposit on the first release, separate from the reserve advance?',
      reply:'I can only approve the shade. Could you model '+(p.deposit+10)+'% for purchasing if the rolls are tagged by lot?',
      next:'Could you introduce the purchasing lead to agree the release dates and cancellation terms in writing?',
      lesson:z('把核色與核款分開。預留款能減少墊款，不能多算一次收入。','Separate shade approval from payment authority. A reserve advance is not extra revenue.'),
      rule:z('核對同批卷號、預留截止日和取消責任，另取得採購的訂金確認。','Check lot numbers, reservation expiry and cancellation liability. Obtain a deposit decision from purchasing.')}
    case 'de':return {
      ask:'After the full panel passes the agreed wash test, could you release 30% before cutting?',
      reply:'Finance might consider 10% after a signed test report. What happens if the shortest panel falls outside tolerance?',
      next:'Could we agree to repeat the same wash and drying cycle before either side authorises cutting?',
      lesson:z('先看最短和最長，平均合格也可能整批返工。把付款節點綁在整片驗收。','Check both endpoints. A good average can hide rework. Link release to a finished-panel test.'),
      rule:z('同洗程整片報告、允收上下限與返工責任未簽妥前不裁大貨。','No bulk cutting until the wash cycle, tolerance and rework terms are signed.')}
    case 'jp':return {
      ask:'Would a 30% deposit work for the first two colours, with mint for display only?',
      reply:'Could we start at 15% on two colours? Our mint preorders are still cancellable.',
      next:'Could you confirm the split by colour and issue a separate purchase order for mint once demand is firm?',
      lesson:z('把預購留在需求表。沒到每色起訂量，先調配色，再談預付。','Keep preorders out of sales. Rebalance each colour against its minimum before pricing credit.'),
      rule:z('逐色核對起訂量。第三色等承購單和取消條款，展示樣分開議價。','Check each colour minimum. Price display samples separately and wait for a firm third-colour order.')}
    case 'sg':return {
      ask:'Could you advance $120 for the prototype, fully credited against the first order?',
      reply:'Could we pay $60 now and review the insert fit before we commit to printing?',
      next:'Could we agree on the fit test and who pays for another sample if the device changes?',
      lesson:z('用 credited against 說明抵扣。預收樣費只能改善時間差，不能重複賺一次。','“Credited against” describes timing. An advance against the invoice is not a second sale.'),
      rule:z('實機試裝、內袋起訂、樣費抵扣與改版費分開確認，再授權印標。','Check device fit, insert MOQ, sample credits and revision fees before printing.')}
    case 'us':return {
      ask:'Could you advance 10% of the invoice for service stock, with local labour agreed separately?',
      reply:'We could review a 2% advance. Would you still cover emergency shipments if the hub runs out?',
      next:'Could we set a cap on emergency parcels and agree who covers local labour before signing?',
      lesson:z('把備件、直寄、工資拆開。預付不會消除保固義務。','Separate parts, courier and labour. An advance does not extinguish warranty liability.'),
      rule:z('先核輪座相容性，再寫明備件數、急寄上限和當地人工負擔。','Verify wheel fit and agree kit counts, emergency shipment limits and local labour liability.')}
    case 'uk':return {
      ask:'Would you release 30% against signed blank materials, with artwork approval kept separate?',
      reply:'Could we do 10% against materials? I still need the dispatch date for the event team.',
      next:'Could we agree a dispatch window after artwork sign-off and confirm who covers any air uplift?',
      lesson:z('承諾出貨日和承諾抵達日，風險不同。未簽圖稿前只談材料。','Dispatch and arrival carry different risks. Limit early approval to blank materials.'),
      rule:z('材料、圖稿拆簽。出貨與到貨日分列，另核急運差額與改稿責任。','Separate material and artwork approvals, dispatch and arrival dates, rush freight and rework.')}
    case 'tools-us':{
      const price=[18,20,22][x]
      return {ask:'Could you review $'+(price+1)+' FOB per set against your landed budget at the same destination?',
        reply:'Could we meet at $'+(price+0.5)+' FOB? Our broker still needs to confirm the local charges.',
        next:'Could we compare both offers at the same destination and agree a quote expiry before locking the rate?',
        lesson:z('FOB 提價可能改善貢獻，卻不會自動縮小投產前的缺口。兩邊要算到同一地點。','A higher FOB price improves contribution without funding production. Compare at the same destination.'),
        rule:z('用同一交付地點比較落地價，分開核匯率、報價效期與費用負擔。','Compare landed costs at one destination. Verify FX, quote validity and cost ownership separately.')}
    }
  }
}
export function orderDesk(radar,t,name){
  const el=id=>document.getElementById(id)
  let ticket,win,receive,timer,port,last,revision=0,spoken=false
  const status=text=>{if(el('fundNote'))el('fundNote').textContent=text}
  function clear(){
    last=null;spoken=false
    el('privateMoney')?.replaceChildren()
  }
  let supportsBrief=false
  function stop(){
    supportsBrief=false
    clearTimeout(timer)
    window.removeEventListener('message',receive)
    port?.postMessage({v:1,type:'end'})
    port?.close();port=null
    clear()
    revision=0
  }
  window.addEventListener('pagehide',stop)
  function open(context){
    if(port&&!win.closed){win.focus();status(t('請切回試算分頁。','Switch to the worksheet tab.'));return}
    stop()
    win=window.open(radar+'/prototype/before-sailing/orders.html?lang='+t('zh','en'),'_blank')
    if(!win){status(t('請允許開啟試算分頁。','Allow a new tab to continue.'));return}
    receive=e=>{
      if(e.source!==win||e.origin!==radar||e.data?.type!=='route:ready'||e.data.v!==1)return
      window.removeEventListener('message',receive)
      clearTimeout(timer)
      const pair=new MessageChannel()
      port=pair.port1
      port.onmessage=({data:r})=>{
        if(r?.v!==1)return
        if(r.type==='brief:ready'){supportsBrief=true;return}
        if(r.type==='end'){stop();status(t('試算已關閉。','Worksheet closed.'));return}
        if(!Number.isSafeInteger(r.revision)||r.revision<revision)return
        if(r.type==='invalidate'){
          revision=r.revision;clear()
          status(t('試算已變更，請重新帶回。','Return the updated figures.'));return
        }
        if(validMarket(r,ticket.id,revision)||(ticket.id==='tools-us'&&validOhio(r)&&r.revision===revision)){
          last=r;spoken=false;paint();return
        }
        if(r.type!=='result'||![0,1,2].includes(r.stage)||typeof r.hold!=='boolean'||
           !Number.isFinite(r.gap)||r.gap<0||r.gap>1500000||!Number.isFinite(r.after)||Math.abs(r.after)>2000000)return
        revision=r.revision;last=r;spoken=false;paint()
      }
      win.postMessage(ticket,radar,[pair.port2])
      if(context)port.postMessage(context)
      timer=setTimeout(()=>{stop();status(t('試算已到期。','Worksheet expired.'))},1200000)
    }
    window.addEventListener('message',receive)
    timer=setTimeout(()=>{stop();status(t('未接通，請重試。','Connection failed. Retry.'))},10000)
  }
  function paint(){
    const box=el('privateMoney')
    if(!box||!last)return
    status('')
    function learn(rule){
      const field=el('hold'),next=(field.value.trim()+'\n'+rule).trim()
      if(!field.value.includes(rule)){
        if(next.length>field.maxLength){el('learnNote').textContent=t('請先精簡草稿，原文已保留。','Shorten your draft first.');return}
        field.value=next;field.dispatchEvent(new Event('input'))
      }
      field.focus()
    }
    if(['market','ohio'].includes(last.type)){
      (last.type==='ohio'?ohioCoach:marketCoach)(box,last,t,learn,()=>{
        if(!port||win.closed){status(t('請重開試算。','Reopen the worksheet.'));return}
        port.postMessage({type:'extend',revision,v:1})
        win.focus()
        status(t('請切回《一碼之後》試算新匯率。','Return to After the Rate Decision to test a new rate.'))
      },spoken,()=>{spoken=true})
      if(supportsBrief)briefButton(box,t,()=>{
        if(!port||win.closed){status(t('請重開試算。','Reopen the worksheet.'));return}
        port.postMessage({v:1,type:'brief:open',revision,spoken:!!spoken})
        win.focus()
        status(t('請切回試算分頁查看主管簡報。','Switch to the worksheet to see the brief.'))
      })
      return
    }
    const {gap,after,hold,stage}=last
    const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'})
    const c=lines(ticket,t)
    const closing={
      ae:'I can mark the rolls on the finish schedule. Purchasing must sign the release dates.',
      de:'Send the shortest and longest measurements with the wash report before we release cutting.',
      jp:'I can review the two colours now. Mint would need its own purchase order.',
      sg:'Bring the actual device to the fitting. We can review revision costs after that.',
      us:'Send me the service cap and a photo of the wheel mount before I sign off.',
      uk:'Please show dispatch and warehouse arrival separately on the event schedule.',
      'tools-us':'Send the landed comparison to Ohio with a validity date. I need the broker’s figures too.'
    }[ticket.id]
    box.innerHTML=`<section class="moneyCoach"><small>TIME OUT　 /　${t('私人雙教練','PRIVATE COACHES')}</small>
      <h3>${[t('原案','Initial'),t('試提','Offer'),t('還價','Counter')][stage]} · ${gap?t('缺 ','Gap ')+money(gap):t('資金足夠','Funded')}</h3>
      <p>${t('扣息後貢獻 ','After interest ')+money(after)} · ${hold?t('暫緩重核','Hold for review'):gap?t('待財務確認','Finance review'):t('仍待核准','Approval pending')}</p>
      <p>${c.lesson}</p><small>${t('英文教練 · 下一句','ENGLISH · NEXT LINE')}</small>
      <blockquote lang="en">${stage===1?c.ask:c.next}</blockquote>
      <button id="pitch" class="primary">${t('向模擬買家提出這句','Ask the simulated buyer')} →</button>
      <div id="miaCounter"></div><button id="learn">${t('把查核重點加入手冊草稿','Add check to draft')}</button>
      <p id="learnNote" role="status"></p></section>`
    function speak(){
      spoken=true
      el('pitch').hidden=true
      el('miaCounter').innerHTML=`<div class="counterName"><img alt="" src="images/${ticket.id}-skeptical.webp">${name()} · ${t('預寫練習','Guided')}</div>
        <blockquote lang="en">${stage===1?c.reply:closing}</blockquote>
        ${stage===1?'<button class="primary" id="reprice">'+t('按還價重算','Recalculate counter')+' →</button>':''}`
      if(stage===1)el('reprice').onclick=()=>{
        if(!port||win.closed){status(t('請重開試算。','Reopen the worksheet.'));return}
        port.postMessage({type:'counter',revision,v:1})
      }
    }
    if(spoken)speak()
    el('pitch').onclick=()=>{speak();(el('reprice')||el('learn')).focus()}
    el('learn').onclick=()=>learn(c.rule)
    box.scrollIntoView({block:'start'})
  }
  function mount(room,trial,review){
    ticket=routeTicket(room,trial)
    if(!ticket)return
    el('funding').innerHTML=`<div id="privateMoney"></div><section class="fundCard">
      <small>BEFORE SAILING　 /　 ${ticket.base} → C</small>
      <h3>${t('換了條件，還值得接嗎？','Do the new terms still work?')}</h3>
      <p>${name()} · ${t('先算首批資金，再回來談。','Check funding before you counter.')}</p>
      <button id="capital">${t('帶方案 C 進入《離港之前》','Open Plan C in Before Sailing')} ↗</button>
      <p id="fundNote" role="status"></p></section>`
    el('capital').onclick=()=>open(reviewContext(room,review))
    paint()
  }
  return {stop,mount}
}