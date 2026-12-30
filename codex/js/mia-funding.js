import {reviewContext,briefButton} from './review-brief.js'
import {marketCoach,validMarket} from './market-fx.js'
// A private exercise after the five turns. Never append financial data to buyer prompts.
export function proposal(room,trial){
  if(room?.id!=='au')return null
  const base=room.primary, p=room[base]
  return {type:'mia:lot',v:1,id:'au',base,cut:p.a*5,maker:p.maker,
    cents:[40,80,120][trial.x??1],qty:[300,500,1000][trial.y??1]}
}
export function validCoach(d){
  const rate=n=>Number.isFinite(n)&&n>=0&&n<=100&&Number.isInteger(n*10)
  return d?.v===1&&d.type==='coach'&&rate(d.pct)&&(d.min===null||rate(d.min))&&
    Number.isFinite(d.gap)&&d.gap>=0&&d.gap<=1010000&&Number.isSafeInteger(d.revision)&&d.revision>=0
}
export function fundingDesk(radar,t){
  let win,channel,timer,receive,last,asked,answer,revision=0
  const el=id=>document.getElementById(id)
  const note=text=>{if(el('fundNote'))el('fundNote').textContent=text}
  let supportsBrief=false
  function stop(){
    supportsBrief=false
    window.removeEventListener('message',receive)
    clearTimeout(timer)
    channel?.postMessage({type:'end',v:1})
    channel?.close()
    channel=last=asked=answer=null
    revision=0
    if(el('privateMoney'))el('privateMoney').replaceChildren()
  }
  window.addEventListener('pagehide',stop)
  function open(ticket,context){
    stop()
    win=window.open(radar+'/prototype/before-sailing/mia.html?lang='+t('zh','en'),'_blank')
    if(!win){note(t('請允許開啟試算分頁後重試。','Allow a new tab and try again.'));return}
    note(t('請在《離港之前》核對並帶回條件。','Review and return terms from Before Sailing.'))
    receive=e=>{
      if(e.source!==win||e.origin!==radar||e.data?.v!==1||e.data?.type!=='mia:ready')return
      window.removeEventListener('message',receive)
      clearTimeout(timer)
      const pair=new MessageChannel()
      channel=pair.port1
      channel.onmessage=({data:d})=>{
        if(d?.v!==1)return
        if(d.type==='brief:ready'){supportsBrief=true;return}
        if(d.type==='end'){stop();note(t('試算已關閉，可重新開啟。','Worksheet closed. Reopen to start over.'));return}
        if(d.type==='invalidate'&&Number.isSafeInteger(d.revision)&&d.revision>revision){
          revision=d.revision;last=asked=answer=null
          el('privateMoney')?.replaceChildren()
          note(t('數字有變，請從試算頁重新帶回。','Figures changed. Return the updated terms.'))
        }
        if(validMarket(d,'au',revision)){
          last=d;asked=answer=null;paint();return
        }
        if(!validCoach(d)||d.revision<revision)return
        if(!asked||d.pct!==asked.counter||![asked.revision+1,revision].includes(d.revision))asked=null
        revision=d.revision;last=d;answer=null
        paint()
      }
      win.postMessage(ticket,radar,[pair.port2])
      if(context)channel.postMessage(context)
      timer=setTimeout(()=>{stop();note(t('試算已到期，請重開。','Expired. Reopen the worksheet.'))},1200000)
    }
    window.addEventListener('message',receive)
    timer=setTimeout(()=>{stop();note(t('交接未完成，請重新開啟。','No connection. Please reopen.'))},12000)
  }
  function paint(){
    const box=el('privateMoney')
    if(!last||!box)return
    note('')
    if(last.type==='market'){
      marketCoach(box,last,t,rule=>{
        const field=el('hold')
        if(!field.value.includes(rule)){
          const next=(field.value.trim()+'\n'+rule).trim()
          if(next.length>field.maxLength){el('learnNote').textContent=t('請先精簡手冊草稿。','Shorten your draft first.');return}
          field.value=next;field.dispatchEvent(new Event('input'))
        }
        field.focus()
      },()=>{
        if(!channel||win.closed){note(t('請重新開啟試算。','Reopen the worksheet.'));return}
        channel.postMessage({type:'extend',v:1,revision})
        win.focus()
      },answer,()=>{answer=true})
      if(supportsBrief)briefButton(box,t,()=>{
        if(!channel||win.closed){note(t('請重開試算。','Reopen the worksheet.'));return}
        channel.postMessage({v:1,type:'brief:open',revision,spoken:!!answer})
        win.focus()
        note(t('請切回試算分頁查看主管簡報。','Switch to the worksheet to see the brief.'))
      })
      return
    }
    const {pct,min,gap}=last
    const money=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2})
    const target=gap&&min!==null?Math.ceil(min/5)*5:null
    const question=asked?(min===null?
      'Could we revisit the sleeve quantity and price before committing to production?':
      target?'Could you take '+target+'% back to finance for review, payable after sample approval and before production?':
      'Could you confirm the payment dates in writing, subject to final sample and price approval?'):pct?'Could your team arrange a '+pct+'% deposit before production, subject to sample approval?':'Could we discuss payment timing before we finalise the sleeve order?'
    const counter=pct>15?15:pct>0?0:15
    const line=asked?(target?
      'I can take that to finance, but please send the sample schedule first. I can’t approve it today.':
      'Please send the revised terms. I’ll review them with finance before we commit.'):pct>15?'That much up front is difficult for finance. Could we start with 15% after sample approval?':pct?'Our usual terms are payment on delivery. Would you consider no deposit?':'Would 15% after sample approval help? I’d need to check with finance.'
    box.innerHTML=`<section class="moneyCoach"><small>TIME OUT　 /　 ${t('私人雙教練','PRIVATE COACHES')}</small>
      <h3>${asked?asked.pct+'% → ':''}${pct}%　·　${gap?t('仍缺 ','Gap ')+money(gap):t('可免短借','No loan needed')}</h3>
      <p>${min===null?t('即使全額預付仍有缺口，先重談成本。','Even full prepayment falls short. Revisit costs.'):t('免借款至少需預付 ','To avoid borrowing, ask for at least ')+min+t('%。','%.')}
      ${asked&&target?t('用 5 個百分點為一檔，試回提 '+target+'%，保留議價空間。','Round up to a five-point step. Try '+target+'% to leave room for negotiation.'):t('先談付款時點，保留核樣和核價條件。','Keep sample and price approval open.')}</p>
      ${asked?'<p>'+t('上一案缺口 ','Previous gap ')+money(asked.gap)+' · '+t('還價仍待書面確認。','Counter still subject to written approval.')+'</p>':''}
      <small>${t('英文教練 · 先問可行性','ENGLISH · CHECK FEASIBILITY')}</small>
      <blockquote lang="en">${question}</blockquote>
      <button class="primary" id="pitch">${t('向模擬買家提出這句','Ask the simulated buyer')} →</button>
      <div id="miaCounter"></div>
      <button id="learn">${t('把付款查核加入手冊草稿','Add payment check to draft')}</button>
      <p id="learnNote" role="status"></p></section>`
    function respond(){
      answer=true
      el('miaCounter').innerHTML='<div class="counterName"><img alt="" src="images/mia-'+(asked?'review':'skeptical')+'.webp">Mia Lawson · '+t('預寫還價','Guided counter')+'</div><blockquote lang="en">'+line+'</blockquote>'+(asked?'<p>'+t('仍待財務回覆，保留上次試算。','Finance review pending. Keep the last calculation.')+'</p>':'<button class="primary" id="reprice">'+t('按還價重算 ','Recalculate at ')+counter+'% →</button>')
      el('pitch').hidden=true
      if(asked)return
      el('reprice').onclick=()=>{
        if(!channel||win.closed){note(t('請重開試算。','Reopen the worksheet.'));return}
        asked={...last,counter}
        channel.postMessage({type:'counter',v:1,pct:counter,revision})
      }
    }
    if(answer)respond()
    el('pitch').onclick=()=>{respond();(el('reprice')||el('learn')).focus()}
    el('learn').onclick=()=>{
      const field=el('hold')
      const rule=t('投產前確認預付比例、實際到帳日及尾款日。若仍有缺口，先取得財務核可。','Verify deposit, receipt date and balance date before production. Get finance sign-off on any gap.')
      const next=(field.value.trim()+'\n'+rule).trim()
      if(!field.value.includes(rule)){
        if(next.length>field.maxLength){el('learnNote').textContent=t('請先精簡手冊草稿，原文已保留。','Shorten the draft first. Existing text preserved.');return}
        field.value=next;field.dispatchEvent(new Event('input'))
      }
      field.focus()
      note(t('已加入草稿，核對後再另存。','Draft updated. Review before saving.'))
    }
    box.scrollIntoView({block:'start'})
    el('pitch').focus({preventScroll:true})
  }
  function mount(room,trial,review){
    const ticket=proposal(room,trial)
    if(!ticket)return
    const panel=el('funding')
    panel.innerHTML=`<div id="privateMoney"></div><section class="fundCard"><small>BEFORE SAILING　 /　 SYDNEY</small>
    <h3>${t('談完方案 C，這筆錢墊得起嗎？','Can we fund Plan C?')}</h3>
    <p>${t('試算草稿','Illustration')} · ${ticket.base} → C · ${t('折讓 ','Discount ')}${ticket.cut}% · ${t('套環','Sleeves')} ${ticket.qty} × US$${(ticket.cents/100).toFixed(2)}</p>
    <button id="capital">${t('帶方案 C 進入《離港之前》','Open Plan C in Before Sailing')} ↗</button>
    <p id="fundNote" role="status"></p></section>`
    el('capital').onclick=()=>{
      if(channel&&win&&!win.closed){win.focus();note(t('試算仍在原分頁，可繼續調整。','Continue in the open worksheet.'));return}
      open(ticket,reviewContext(room,review))
    }
    paint()
  }
  return {stop,mount}
}