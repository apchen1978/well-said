import {readTicket,calc,parse,fields,fieldNames,decimal,usd,risks} from './triangle-model.js'
import {role,answer,coach,intent,tablePrompt,checkedReply,proposalLine} from './two-tables.js'
import {askGemini} from './mia-engine.js'
const $=s=>document.querySelector(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const root=$('#desk'),panel=$('#panel')
let zh=new URLSearchParams(location.search).get('lang')!=='en'
const t=(a,b)=>zh?a:b
const local=location.origin==='http://127.0.0.1:48942'
const radar=local?'http://127.0.0.1:48941':'https://paulstradecraft.com'
const home=()=>radar+'/prototype/trade-radar/find/?lang='+t('zh','en')
let source=window.opener,port,x,terms,active=0,mode=0,closed=false,delivered=false,request
const desks=[0,1].map(()=>({draft:'',history:[],undo:null}))
const side=()=>desks[active]
const roles=i=>i?t('工廠','Factory'):t('買家','Buyer')
const start=()=>role(x,active)
const button=(id,title,cls='')=>`<button type="button" id="${id}" class="${cls}">${title}</button>`
const title=i=>roles(i)+(i?' '+x.lane:'')
const counts=()=>desks.map(d=>d.history.length)
function money(b){return calc(x.qty,b)}
function stat(label,v){return `<div><small>${label}</small><b>${v}</b></div>`}
function metrics(b){
 const m=money(b)
 return stat(t('收支差額','Balance'),usd(m.balance))+stat(t('餘貨占款','Excess stock'),usd(m.tied))+stat(t('到貨餘裕','Buffer'),(m.slack>0?'+':'')+m.slack+t(' 天','d'))
}
function portrait(i,large=false){
 const last=desks[i].history.at(-1)
 const face=last?intent(last.seller)==='promise'?'skeptical':intent(last.seller)==='trade'?'open':'':''
 const pos=({hotel:[5,2],tea:[3,0],bath:[2,1],custom:[1,4]})[x.kind][i]
 return `<span aria-hidden="true" class="portrait p${pos} ${large?'large':''} ${face}"></span>`
}
function render(){
 document.documentElement.lang=t('zh-Hant','en')
 $('#lang').textContent=t('EN','中文')
 if(!x){
   root.innerHTML=`<section class="empty"><small>THE NEGOTIATION TRIANGLE</small><h1>${t('從一筆交易開始','Start with one order')}</h1><p>${t('請從 TradeRadar 選一份工廠報價，核對後開啟談判室。','Select a quote in TradeRadar and review your brief first.')}</p><a href="${home()}">Product DNA →</a><p><a href="./#work">${t("← 回 Well Said 職場","← Well Said · Work")}</a></p></section>`
   return
 }
 const d=side(),n=d.history.length,r=start(),last=d.history.at(-1)
 const label=active?t('出口業務主管','Export manager'):t('採購主管','Purchasing manager')
 const en=last?.en||r.opening.en
 root.innerHTML=`<div class="mast">
 <div><small>${t('雙桌談判　 /　 模擬練習','TWO TABLES　 /　 SIMULATION')}</small>
 <h1>${esc(x.label)}</h1><p>${x.qty.toLocaleString('en-US')} ${t('件','units')}　·　${esc(active?x.offer:x.spec)}</p></div>
 <div class="switch" role="group" aria-label="${t('切換談判桌','Switch tables')}">${[0,1].map(i=>`<button data-role="${i}" aria-pressed="${i===active}">${portrait(i)}<span>${title(i)}<small>${counts()[i]} / 5</small></span></button>`).join('')}</div></div>
 <div class="layout"><section class="talk">
 <div class="bar"><small>${t('第','ROUND ')} ${Math.min(n+1,5)} / 5 · ${mode?mode===1?t('貼回 AI','AI paste'):'Gemini':t('預寫練習','Guided')}</small>${button('ai',t('用自己的 AI','Use your AI')+' ↗')}</div>
 <div class="speaker">${portrait(active,true)}<div><b>${label}</b><small>${active?t('產線、最低量與餘料','Capacity, minimums and materials'):t('上市時程、品質與預算','Launch, quality and budget')}</small>
 <blockquote lang="en">“${esc(en)}”</blockquote><p>${esc(last?.zh||r.opening.zh)}</p></div></div>
 ${n?`<details class="history"><summary>${t('本桌對話','This conversation')} · ${n}</summary><p>${esc(r.opening.en)}</p>${d.history.map(h=>`<p><b>${t('你','You')}</b>　${esc(h.seller)}</p><p>${esc(h.en)}</p>`).join('')}</details>`:''}
 ${n<5?`<div class="bar write"><label for="draft">${t('你的英文回覆','Your reply in English')}</label>${button('time',t('Ⅱ　暫停想一想','Ⅱ　Time Out'),'pause')}</div>
 <textarea rows="3" id="draft" maxlength="600" placeholder="${t('先寫一句，或用下方的建議開頭…','Write a line or try a suggestion below…')}">${esc(d.draft)}</textarea>
 <div class="actions">${button('exchange',t('試談交換條件','Trade terms'))}${button('check',t('先問證據','Ask for proof'))}${fields.some(k=>terms[k]!==x.base[k])?button('useC',t('用 C 起草','Draft from C'),'pause'):''}${d.undo!==null?button('undo',t('還原','Undo')):''}${button('send',mode?t('預覽傳出內容','Preview prompt'):t('送出練習','Rehearse')+' →','primary')}</div>`:
 `<p>${t('這桌的五回合結束。換桌或進入復盤。','Five rounds complete. Switch tables or review.')}</p>${button('time',t('私人策略室','Time Out'))}`}
 <p id="notice" role="status"></p></section>
 <aside><section class="private"><small>◇　${t('私人策略室　 /　 僅本頁','PRIVATE STRATEGY　 /　 LOCAL')}</small>
 <h2>${t('還有多少談判空間？','What can you trade?')}</h2>
 <div class="stats">${metrics(terms)}</div><p>${risks(x,terms,t)}</p>
 ${button('plan',t('試算方案 C','Model plan C')+' →','gold')}
 <p class="fine">${t('美元試算 · 差額非淨利。練習不會改寫報價。','USD scenario · Balance is not profit. Dialogue never updates your quote.')}</p></section>
 <section class="coaches"><small>${t('私人雙教練','PRIVATE COACHES')}</small>
 <h3>${t('英文表達','English')}</h3><p id="english"></p>
 <h3>${t('商務判斷','Commercial')}</h3><p>${esc(insight())}</p></section>
 ${button('review',t('復盤與帶回方案 C','Review & return plan C')+' →','review')}</aside></div>
 <footer><p>${t('好的貿易商找到商機，優秀的貿易商創造讓交易成立的條件。','Good traders find opportunities. Great traders create the conditions that make a deal possible.')}</p>
 <small>${t('示範／成效未驗證。未聯絡企業。請保留原分頁。','Simulation · Outcomes unverified. No external outreach. Keep Radar open.')}</small></footer>`
 English()
 if(closed||delivered)$('#notice').textContent=delivered?t('已送回原分頁，請回雷達核對。','Sent. Review in the original tab.'):t('原案已改變或離線，無法帶回。','Original case changed or disconnected. Return unavailable.')
}
function English(){
 const text=side().draft||side().history.at(-1)?.seller
 $('#english').textContent=text?coach(start(),text,t):t('先問一句具體問題。用 could 試探，避免先答應。','Ask a specific question. Use “could” before making commitments.')
}
function insight(){
 const m=money(terms)
 if(x.proof==='fail')return t('規格不符。先談替代規格，勿用降價掩蓋。','Resolve the spec mismatch before discussing price.')
 if(active&&m.tied)return t('還有 '+usd(m.tied)+' 壓在餘貨，先問拆批和取消責任。',usd(m.tied)+' remains in surplus. Clarify release and cancellation.')
 if(m.slack<0)return active?t('問清趕工費和能縮短的工序，別先下單。','Ask which process can be shortened and at what cost.'):t('差 '+(-m.slack)+' 天。先確認首批必到的數量。','Short by '+(-m.slack)+' days. Ask for the minimum opening lot.')
 if(m.balance<=0)return t('收支差額不足。先談單價或另付費用。','Revisit pricing or extras before committing.')
 if(x.proof!=='pass')return t('要求同款、同批的書面證明，再談放行。','Ask for written evidence on this model and lot.')
 return m.slack===0?t('交期沒有緩衝，先談驗貨時間。','No buffer. Ask for inspection time.'):t('下一步確認誰簽字、何時生效、變更誰負責。','Check who signs, when terms take effect and who owns changes.')
}
function modal(title,body){
 panel.innerHTML=`<div class="bar"><h2 id="panelTitle">${title}</h2>${button('close',t('關閉','Close')+' ×')}</div>${body}`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function worksheet(){
 modal(t('私人策略室 · 方案 C','Private strategy · Plan C'),`<p>${t('暫停兩桌。只有你按下保留，這裡的假設才會進入方案 C。','Both tables paused. Only the terms you keep enter C.')}</p>
 <small>${t('原案 · 美元','ORIGINAL · USD')}</small><div class="stats light">${metrics(x.base)}</div>
 <div class="fields">${fields.map(k=>`<label>${t(...fieldNames[k])}<input data-num="${k}" inputmode="decimal" maxlength="14" value="${decimal(k,terms[k])}"></label>`).join('')}</div>
 <div class="actions">${button('oneSide',t('只談工廠','Factory only'))}${button('try',t('兩邊都談','Both tables'),'gold')}${button('restore',t('還原原案','Restore original'))}</div>
 <p id="trade-note"></p><section id="math" aria-live="polite"></section>
 <p class="fine">${t('起訂量超出承購量的支出只計一次。運輸另費請列入整批另付。金額為美元。','Excess stock counted once. Include freight in extras. USD only.')}</p>
 ${button('keep',t('保留 C，回談判桌','Keep C & resume'),'primary')}`)
 update()
}
function read(){
 const b={}
 for(const e of panel.querySelectorAll('[data-num]')){
   const k=e.dataset.num,n=parse(k,e.value)
   e.setAttribute('aria-invalid',String(n===null))
   b[k]=n
 }
 return Object.values(b).includes(null)?null:b
}
function update(){
 const b=read()
 $('#keep').disabled=!b
 $('#math').innerHTML=b?`<b>${t('方案 C','Plan C')}</b><div class="stats">${metrics(b)}</div><p>${t('差額變動 ','Balance change ')}${usd(money(b).balance-money(x.base).balance)} · ${risks(x,b,t)}</p>`:t('請補齊有效數字。','Complete all fields.')
}
function adjust(reset,oneSide){
 const b={...x.base}
 let msg=t('已回到原始條件。','Original terms restored.')
 if(!reset){
   if(x.kind==='hotel'){
     b.make=Math.max(0,b.make-5);b.unit+=40;if(!oneSide)b.days+=2
     msg=t('備貨縮短 '+(x.base.make-b.make)+' 天，每件加 $0.40。','Production shortened by '+(x.base.make-b.make)+' days at $0.40 more per unit. ')+(oneSide?t('買方期限未動。','Deadline unchanged.'):t('試讓買方多給 2 天。','Try two extra days from the buyer.'))
   }else if(x.kind==='tea'){
     b.moq=Math.min(x.qty,b.moq);b.extra+=8000;if(!oneSide)b.price+=10
     msg=t('試改素袋貼標，起訂量降到承購量，整批多付 $80。批號另核。','Try plain packs for $80 extra. Check lot codes separately.')+(oneSide?'':t('試談買方每件分攤 $0.10。',' Ask the buyer for $0.10 more per unit.'))
   }else if(x.kind==='bath'){
     if(!oneSide)b.days+=3;b.extra+=9000
     msg=t('工廠安排成分檢驗，另付 $90。付費不代表通過。','Add $90 for a fibre test. Results still pending.')+(oneSide?'':t('試談多給 3 天。',' Ask for three more days.'))
   }else{
     b.unit=Math.max(1,Math.round(b.unit*0.98));if(!oneSide){b.days+=3;b.price=Math.round(b.price*0.99)}
     msg=t('試談廠價降 2%。','Ask for 2% off at the factory.')+(oneSide?'':t('再用 1% 讓價試換 3 天。',' Trade 1% for three more days.'))
   }
 }
 for(const e of panel.querySelectorAll('[data-num]'))e.value=decimal(e.dataset.num,b[e.dataset.num])
 $('#trade-note').textContent=msg
 update()
}
function review(){
 const a=money(x.base),b=money(terms)
 modal(t('談判復盤','Negotiation review'),`
 <p>${esc(x.label)}　·　${title(1)}　·　${t('模擬提案，雙方均未核准','Simulation only. Neither party has approved.')}</p>
 <table><thead><tr><th>USD</th><th>${t('原案','Original')}</th><th>C</th></tr></thead><tbody>
 ${[...fields.map(k=>[t(...fieldNames[k]),decimal(k,x.base[k]),decimal(k,terms[k])]),[t('收支差額','Balance'),usd(a.balance),usd(b.balance)],[t('到貨餘裕（天）','Buffer (days)'),a.slack,b.slack],[t('餘貨占款','Excess'),usd(a.tied),usd(b.tied)]].map(([k,v,w])=>`<tr><th>${k}</th><td>${v}</td><td>${v===w?w:'<strong>'+w+'</strong>'}</td></tr>`).join('')}
 </tbody></table><p>${risks(x,terms,t)}</p>
 <p>${t('收支差額變動 ','Balance change ')}${usd(b.balance-a.balance)} · ${t('到貨天數 ','Days to arrival ')}${a.arrival} → ${b.arrival}</p>
 ${desks.map((d,i)=>{const h=d.history.at(-1);return `<h3>${title(i)} · ${d.history.length}/5</h3><p>${h?esc(h.seller)+'<br>↳ '+esc(h.en):t('未練習','No turns yet')}</p><p>${t('下一問','Next question')} · ${esc(proposalLine(x,terms,i))}</p>`}).join('')}
 <p>${t('只送回 C 的七項試算條件，原案與對話不會被覆寫。','Only the seven C inputs return for review. Original terms and transcripts stay separate.')}</p>
 ${button('return',t('送回 TradeRadar 核對','Return to TradeRadar for review'),'primary')}<p id="status" role="status"></p>`)
 $('#return').disabled=closed||delivered||counts().some(n=>!n)||fields.every(k=>terms[k]===x.base[k])
 $('#status').textContent=delivered?t('已送回','Sent'):closed?t('原案連線已結束','Disconnected'):$('#return').disabled?t('兩桌至少各練一句，並在私人策略室保留有變動的 C。','Complete at least one turn per table and keep a changed C first.'):''
}
function finish(en,cn){
 const d=side()
 if(d.history.length>=5)return
 d.history.push({seller:d.draft.trim(),en,zh:cn})
 d.draft='';d.undo=null
 panel.close();render()
 $('.speaker').scrollIntoView({block:'nearest'})
}
function external(){
 const d=side(),r=start()
 const prompt=tablePrompt(x.kind,active,r,d.history,d.draft)
 if(!prompt){$('#notice').textContent=t('含敏感資訊或不適合外送的文字。請改寫或用預寫練習。','Possible sensitive details. Edit or use guided practice.');return}
 modal(t('逐輪核對 · '+title(active),'Preview · '+title(active)),`
 <p>${t('只有下方文字會交給 AI。請刪除敏感資訊，切換角色時使用全新對話。','Only this prompt is shared. Remove sensitive information. Use a fresh chat for each role.')}</p>
 <textarea id="prompt" rows="8" readonly></textarea>
 ${mode===2?`<label>Gemini API Key<input type="password" id="key" autocomplete="off"></label><p>${t('直接傳至 Google，可能收費。關閉即清除金鑰。','Sent directly to Google. Charges may apply. Closing clears the key.')}</p>`:''}
 ${button('ask',mode===2?t('確認送到 Gemini','Send to Gemini'):t('複製指令','Copy prompt'))}
 <label>${t('兩行回覆，英文在前、繁中在後','Response · English then Traditional Chinese')}<textarea id="response" rows="4" maxlength="510"></textarea></label>
 ${button('apply',t('核對並加入本桌','Check & add reply'),'primary')}<p id="status" role="status"></p>`)
 $('#prompt').value=prompt
 $('#ask').onclick=async()=>{
   if(mode===1){
     try{await navigator.clipboard.writeText(prompt);$('#status').textContent=t('已複製','Copied')}
     catch{$('#prompt').select()}
     return
   }
   if(!$('#key').value.trim())return $('#key').focus()
   const mine=request=new AbortController()
   const timeout=setTimeout(()=>mine.abort(),45000)
   $('#ask').disabled=$('#apply').disabled=true
   try{
     const output=await askGemini(prompt,$('#key').value,mine.signal)
     if(mine===request)$('#response').value=output
   }catch{if(request===mine)$('#status').textContent=t('連線失敗，草稿已保留。','Unavailable. Draft retained.')}
   finally{
     clearTimeout(timeout)
     if(request===mine){$('#key').value='';$('#ask').disabled=$('#apply').disabled=false}
   }
 }
 $('#apply').onclick=()=>{
   const next=checkedReply($('#response').value,r)
   if(!next){$('#status').textContent=t('請檢查格式、新數字或未授權承諾；也可改回預寫練習。','Check format, new figures and unauthorised promises, or switch to guided mode.');return}
   finish(next.en,next.zh)
 }
}
function resetPanel(){request?.abort();request=null;if(!panel.open)panel.replaceChildren()}
panel.addEventListener('close',resetPanel)
panel.addEventListener('input',e=>{if(e.target.hasAttribute('data-num')){$('#trade-note').textContent='';update()}})
panel.addEventListener('click',e=>{
 const el=e.target
 if(el.id==='close')panel.close()
 if(['try','restore','oneSide'].includes(el.id))adjust(el.id==='restore',el.id==='oneSide')
 if(el.id==='keep'&&read()){terms=read();panel.close();render();$('#draft')?.focus()}
 if(el.dataset.mode){mode=+el.dataset.mode;panel.close();render()}
 if(el.id==='return'&&!el.disabled){
   el.disabled=true
   port.postMessage({type:'proposal',v:1,terms})
   $('#status').textContent=t('等待原分頁接收…','Waiting for Radar…')
   setTimeout(()=>{if(!delivered&&!closed){closed=true;reviewIfOpen()}},5000)
 }
})
function reviewIfOpen(){if(panel.open&&$('#return'))review();else render()}
root.addEventListener('input',e=>{if(e.target.id==='draft'){side().draft=e.target.value;English()}})
root.addEventListener('click',e=>{
 if(!x)return
 const btn=e.target.closest('button')
 if(!btn)return
 if(btn.dataset.role!==undefined){active=+btn.dataset.role;render();$('[data-role="'+active+'"]').focus({preventScroll:true});return}
 const id=btn.id,d=side(),r=start()
 if(['time','plan'].includes(id))return worksheet()
 if(id==='review')return review()
 if(id==='ai'){
   modal(t('選擇練習方式','Practice mode'),[t('預寫練習 · 免金鑰','Guided · No key'),t('複製給自己的 AI','Copy to your AI'),t('自備 Gemini 金鑰','Your Gemini key')].map((s,i)=>`<button class="option" data-mode="${i}">${s}</button>`).join('')+`<p>${t('兩桌分開。外部 AI 只看這桌的開場與已預覽的對話。自訂產品使用代號，可在台詞加入公開的規格。','Separate conversations. AI sees only the previewed dialogue for this role. Custom products use an alias. Add public specs in your reply.')}</p>`)
 }
 if(['exchange','check','undo','useC'].includes(id)){
   if(id==='undo'){d.draft=d.undo;d.undo=null}
   else{d.undo=d.draft;d.draft=id==='useC'?proposalLine(x,terms,active):id==='exchange'?r.trade:r.check}
   render();$('#draft').focus()
 }
 if(id==='send'){
   if(!d.draft.trim())return $('#draft').focus()
   if(mode)return external()
   finish(...answer(r,active,d.history.length,d.draft))
 }
})
$('#lang').onclick=()=>{zh=!zh;render()}
render()
if(source&&new URLSearchParams(location.search).get('round')==='3'){
 $('#lang').hidden=true
 import('./counter-room.js').then(({beginRound})=>beginRound(source,radar,root,t))
}else if(source&&new URLSearchParams(location.search).get('round')==='2'){
 $('#lang').hidden=true
 import('./back-to-table.js').then(({returnRound})=>returnRound(source,radar,root,t))
}else if(source){
 const startUp=e=>{
  if(e.source!==source||e.origin!==radar||e.data?.type!=='triangle:start'||e.data.v!==1||e.ports.length!==1)return
  const packet=readTicket(e.data.ticket)
  if(!packet)return
  window.removeEventListener('message',startUp)
  port=e.ports[0]
  x=packet;terms={...x.base}
  port.onmessage=({data})=>{
    if(data?.type==='received')delivered=true
    else if(data?.type==='cancel')closed=true
    else return
    reviewIfOpen()
  }
  window.opener=null;source=null;render()
 }
 window.addEventListener('message',startUp)
 source.postMessage({type:'triangle:ready',v:1},radar)
}