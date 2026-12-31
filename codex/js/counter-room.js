import {factory,buyer,checkOffer,fields64,readTerm,printTerm} from './counter-wire.js'
import {tablePrompt,checkedReply,intent} from './two-tables.js'
import {askGemini} from './mia-engine.js'

const scripts={
 custom:['We buy the material in full rolls. If we cut the run, who absorbs the setup charge?','原料按整卷採購。縮小批量後，誰出開機費？','If we keep the standard colour, could you separate the setup fee from the unit price?','I could explore a middle lot. We would need a setup fee and more time.','可以討論折衷批量，但要加開機費、延長備貨。'],
 hotel:['The rush slot is tight. What can you freeze before we start?','加急檔期緊，開工前你能先定下哪些條件？','If we freeze the sizes today, could you expedite the first run without changing the laminate?','We could bring production forward for a rush premium. The wash test is a separate check.','可以討論加價趕工，水洗測試仍須另查。'],
 tea:['Small tea lots are possible. What about the unused printed film?','茶葉能做小批，剩下的印刷膜怎麼辦？','Could we use plain pouches and labels if you keep the tea lot traceable?','A short run may work with plain packs. We would quote packaging separately.','小批可討論素袋，包材要另外報價。'],
 bath:['Would you review a different yarn if it brought the price down?','若能降價，能否考慮換紗線？','Could you quote the original blend separately, subject to a fibre test?','The lower price assumes a different blend. We would need a new test.','低價以改配比為前提，必須重新檢測。']
}
const client=['An advance ties up our cash. How would you protect us if inspection fails?','預付會占用我們的資金。驗貨不過，如何保障我們？','If we reserve capacity, would you consider an advance against a signed inspection plan?','I could discuss a smaller advance with finance if we agree on a refund trigger.','若約定退款條件，我可以跟財務討論較低的預付比例。']
const demoUnit={hotel:1200,tea:320,bath:670}
export function counter(d){
 const a=d.ask
 if(d.side==='buyer')return {...a,deposit:Math.min(5000,Math.round(a.deposit*.8)),collection:Math.max(0,a.collection-5)}
 const next={...a,unit:a.unit??demoUnit[d.kind]}
 const more=(k,n,max=999999)=>{next[k]=Math.min(max,next[k]+n)}
 if(d.kind==='hotel'){more('unit',40,999999999);next.make=Math.max(0,a.make-3)}
 if(d.kind==='tea'){next.moq=d.qty;more('setup',8000,999999999)}
 if(d.kind==='bath'){next.unit=Math.max(1,next.unit-30);next.spec=1;more('make',2)}
 if(d.kind==='custom'){more('moq',Math.ceil(a.moq*.1));more('setup',15000,999999999);more('make',5)}
 if(a.credit>0)next.credit=Math.floor(a.credit*.6)
 return next
}
export function beginRound(source,origin,root,t){
 function start(e){
   if(e.source!==source||e.origin!==origin||e.data?.type!=='offer:start'||e.data.v!==1||e.ports.length!==1)return
   const offer=checkOffer(e.data)
   if(!offer)return
   window.removeEventListener('message',start)
   window.opener=null;source=null
   room(offer,e.ports[0],root,t)
 }
 window.addEventListener('message',start)
 source.postMessage({type:'offer:ready',v:1},origin)
}
function room(d,port,root,t){
 const mill=d.side==='factory',keys=mill?factory:buyer
 const [en,cn,suggest,reply,translation]=mill?scripts[d.kind]:client
 const $=s=>root.querySelector(s)
 const preset=counter(d)
 const names={hotel:t('飯店寢具','Hotel bedding'),tea:t('烏龍茶包','Oolong tea'),bath:t('浴巾','Bath towels'),custom:t('自訂商品','Custom product')}
 const show=(k,n)=>n===undefined?t('未揭露','Withheld'):k==='spec'?(n?t('要求改規格','Change requested'):t('維持','Unchanged')):printTerm(k,n)
 const label=k=>t(...fields64[k])
 let turns=[],move,mode='guided',done=false,req
 root.innerHTML=`<div class="mast"><div><small>THE COUNTEROFFER LAB　 /　 ${t('模擬練習','REHEARSAL')}</small>
 <h1>${names[d.kind]} · ${mill?t('工廠回談','Factory table'):t('買家回談','Buyer table')}</h1>
 <p>${t('本次僅談這一桌的條件。數字均為試談，未取得承諾。','One table only. All figures are proposals, not approvals.')}</p></div></div>
 <div class="layout"><section class="talk"><div class="bar"><small id="turn">01 / 05</small><button id="ai64">${t('用自己的 AI','Use your AI')}</button></div>
 <div class="speaker"><span class="portrait large p${mill?2:5}"></span><div><b>${mill?t('出口業務主管','Export manager'):t('採購主管','Purchasing manager')}</b>
 <small>${t('模擬對手 · 英文練習','SIMULATED COUNTERPART')}</small>
 <blockquote id="line" lang="en"></blockquote><p id="cn"></p></div></div>
 <details><summary>${t('本桌對話','Transcript')}</summary><div id="history"></div></details>
 <label for="said">${t('我的反提案','Your counteroffer')}</label><textarea id="said" rows="3" maxlength="500"></textarea>
 <div class="actions"><button id="suggest">${t('試一句交換條件','Try a trade')}</button><button id="lever">${mill?t('換交期','Trade timing'):t('換預付','Trade advance')}</button><button class="primary" id="speak">${t('預寫練習','Guided reply')} →</button></div>
 <div id="model64" hidden><p>${t('僅分享下列文字，不自動傳出條件表。請先移除敏感內容。','Review the text below. The worksheet is excluded. Remove sensitive details.')}</p>
 <textarea id="prompt64" readonly rows="6"></textarea><button id="copy64">${t('複製給 AI','Copy prompt')}</button>
 <label>Gemini API Key<input type="password" id="secret64" autocomplete="off"></label>
 <button id="ask64">${t('確認送到 Google · 可能計費','Send to Google · Charges may apply')}</button>
 <textarea id="answer64" aria-label="AI reply" placeholder="${t('英文、繁中各一行','English and Traditional Chinese, two lines')}" maxlength="510"></textarea>
 <button id="apply64">${t('核對並加入','Check reply')}</button></div>
 <p role="status" id="msg64"></p>
 <div class="coaches"><small>${t('私人雙教練','PRIVATE COACHES')}</small><h3>${t('英文','English')}</h3><p id="english64"></p>
 <h3>${t('商務','Commercial')}</h3><p>${mill?t('分開問單價、另費與交期。先問規格變動會否讓舊報告失效。','Separate unit price, fees and delivery. Check whether a spec change voids earlier evidence.'):t('預付與折扣分開談，先查驗貨與退款責任。','Separate the advance from a discount. Check inspection and refund terms.')}</p></div>
 </section>
 <aside><section class="private"><small>${t('我方公開提案 · 美元','DISCLOSED OFFER · USD')}</small><h2>${d.qty} ${t('件','units')}</h2>
 ${keys.map(k=>`<p>${label(k)}　<b>${show(k,d.ask[k])}</b></p>`).join('')}</section>
 <section class="coaches"><small>${t('還價紀錄 · 待核對','COUNTEROFFER · REVIEW')}</small>
 <p id="basis64">${t('先練一句，再逐項核對。','Rehearse a turn, then check the fields.')}</p>
 <div class="fields">${keys.map(k=>`<label>${label(k)}${k==='spec'?`<select data-term="spec"><option value="0">${show(k,0)}</option><option value="1">${show(k,1)}</option></select>`:`<input data-term="${k}" maxlength="12" inputmode="decimal">`}</label>`).join('')}</div>
 <button id="send64" class="review" disabled>${t('帶回雷達核對','Return to Radar')} →</button><p id="status64" role="status"></p></section></aside></div>
 <footer>${t('看懂讓步的代價，才知道這場談判究竟贏了什麼。','A concession is only valuable when you understand what it costs.')}</footer>`
 const initial={opening:{en}}
 const message=s=>$('#msg64').textContent=s
 $('#line').textContent=en;$('#cn').textContent=cn
 const input=$('#said')
 const coach=()=>{
   const type=intent(input.value)
   $('#english64').textContent=type==='promise'?t('這句聽起來像承諾。用 subject to approval 保留核准條件。','This sounds binding. Add “subject to approval”.'):type==='trade'?t('保留 if 後面的交換條件，別先說出最高價。','Keep the condition after “if”. Hold back your ceiling.'):t('用 Would you consider… 試探條件。','Try “Would you consider…” to test a term.')
 }
 function edit(){req?.abort();$('#model64').hidden=true;$('#answer64').value='';$('#secret64').value='';coach()}
 input.oninput=edit;coach()
 $('#suggest').onclick=()=>{input.value=suggest;edit();input.focus()}
 $('#lever').onclick=()=>{
   input.value=mill?'If we release the artwork today, could you protect the original dispatch date and list any extra fees?':'If we reserve capacity, could you increase the advance against an inspection report?'
   edit();input.focus()
 }
 function record(a,b,source){
   if(done||turns.length>=5||!input.value.trim())return
   const seller=input.value.trim()
   move=intent(seller);mode=source
   turns.push({seller,en:a})
   $('#line').textContent=a;$('#cn').textContent=b
   const p=document.createElement('p');p.textContent=seller+' → '+a;$('#history').append(p)
   if(turns.length===1||source==='external'){
     for(const k of keys)$('[data-term='+k+']').value=source==='external'||preset[k]===undefined?'':printTerm(k,preset[k])
   }
   $('#basis64').textContent=source==='external'?t('自行記下對方還價。未知先不要送回。','Enter the terms yourself. Do not return unknown values.'):(mill&&d.kind==='custom'&&d.hidden?t('請自行填入模擬廠價。其他數字為可修改假設。','Enter a trial unit price. Other figures are illustrative.'):t('示範還價，可修改。另費是原案以外的增額。','Editable sample. Fees are additional to original expenses.'))
   $('#send64').disabled=false
   input.value='';edit();message(t('請核對右方或下方的還價，再送回。','Review the counteroffer before returning.'))
   $('#turn').textContent=turns.length+' / 5'
   if(turns.length===5)input.disabled=$('#lever').disabled=$('#speak').disabled=$('#ai64').disabled=$('#suggest').disabled=true
 }
 $('#speak').onclick=()=>{
   if(!input.value.trim())return input.focus()
   const type=intent(input.value)
   if(type==='promise')record('Who authorised that commitment?','誰核准這個承諾？','guided')
   else if(type==='unclear')record('Which term could you change, and what would you need in return?','可以調整哪一項？希望換回什麼？','guided')
   else if(!turns.length&&type==='check')record('Which document would you need before revising the terms?','改條件之前，您需要看哪份文件？','guided')
   else if(!turns.length)record(reply,translation,'guided')
   else record(...[
    ['Could you separate the first release from any later commitment?','能把首批和後續承諾分開嗎？'],
    ['What evidence will trigger the next payment?','下次付款以哪份文件為準？'],
    ['Who would carry the risk if the schedule changed?','時程變更由誰承擔風險？'],
    ['Please summarise the open points for review.','請整理待核條件。']
   ][turns.length-1],'guided')
 }
 $('#ai64').onclick=()=>{
   const prompt=tablePrompt(d.kind,+mill,initial,turns,input.value)
   if(!prompt)return message(t('先填英文，並移除價格、聯絡或敏感文字。','Write a reply without prices, contacts or sensitive text.'))
   $('#model64').hidden=false;$('#prompt64').value=prompt
 }
 $('#copy64').onclick=async()=>{try{await navigator.clipboard.writeText($('#prompt64').value)}catch{$('#prompt64').select()}}
 $('#ask64').onclick=async()=>{
   const key=$('#secret64').value;$('#secret64').value=''
   if(!key.trim())return
   const job=req=new AbortController(),timer=setTimeout(()=>job.abort(),45000)
   $('#ask64').disabled=true
   try{const text=await askGemini($('#prompt64').value,key,job.signal);if(!job.signal.aborted)$('#answer64').value=text}
   catch{message(t('無法連線，請用預寫練習。','Unavailable. Use guided mode.'))}
   finally{clearTimeout(timer);$('#ask64').disabled=false}
 }
 $('#apply64').onclick=()=>{
   const r=checkedReply($('#answer64').value,initial)
   if(!r)return message(t('請核對兩行格式、數字與承諾措辭。','Review both lines, numbers and commitments.'))
   record(r.en,r.zh,'external')
 }
 $('#send64').onclick=()=>{
   if(!turns.length||done)return
   const terms={}
   for(const k of keys){
     const v=readTerm(k,$('[data-term='+k+']').value)
     if(v===null){$('#status64').textContent=t('請檢查','Check ')+label(k);return}
     terms[k]=v
   }
   $('#send64').disabled=true
   port.postMessage({type:'offer:return',v:1,terms,side:d.side,move,source:mode})
 }
 port.onmessage=({data})=>{
   if(done)return
   done=true;req?.abort();$('#send64').disabled=true
   $('#status64').textContent=data?.type==='received'?t('已送回，請回雷達核對。','Returned. Review in Radar.'):t('案件已變更或逾時。','Case changed or expired.')
 }
}