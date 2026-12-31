import {askGemini} from './mia-engine.js'
import {tablePrompt,checkedReply,intent} from './two-tables.js'

export function returnRound(source,radar,root,t){
 const $=s=>root.querySelector(s)
 function connect(e){
   const d=e.data
   if(!source||e.source!==source||e.origin!==radar||d?.type!=='terms:start'||d.v!==1||e.ports.length!==1)return
   const {kind,action,value}=d
   const factory=action==='credit',cut=action==='cut'
   const valid=n=>Number.isFinite(n)&&(factory?Number.isInteger(n)&&n>=0&&n<=365:/^\d+(\.\d{1,2})?$/.test(String(n))&&n<=100)
   if(!['hotel','tea','bath','custom'].includes(kind)||!['credit','cut','deposit'].includes(action)||!valid(value))return
   window.removeEventListener('message',connect)
   window.opener=null;source=null
   const port=e.ports[0]
   const product={hotel:t('飯店防水保潔墊','Hotel bedding'),tea:t('台灣烏龍茶','Oolong tea'),bath:t('竹纖維浴巾','Bath towels'),custom:t('自訂產品','Custom product')}[kind]
   const title=factory?t('出貨後付款天數','Days after dispatch'):cut?t('尾款折讓 %','Discount on balance %'):t('買方預付 %','Buyer advance %')
   const en=factory?'You want '+value+' days after dispatch for the balance. What security can you offer?':cut?'You propose a '+value+'% discount on the balance. What do you need in exchange?':'Why should we advance '+value+'% before production?'
   const cn=factory?'尾款延到出貨後 '+value+' 天，你能提供什麼保障？':cut?'尾款讓 '+value+'%，你希望換取什麼？':'為何在生產前要先付 '+value+'%？'
   const draft=factory?'Would you consider payment '+value+' days after dispatch if we provide a signed release schedule?':cut?'Could we limit the discount on the balance to '+value+'% if we keep the delivery window?':'Would you consider a '+value+'% advance in exchange for a reserved production slot and an inspection report?'
   const suggestion=factory?t('先核對出貨日的定義和付款文件，避免兩邊起算日不同。','Define the dispatch date and payment documents before moving the due date.'):cut?t('只談未收尾款，寫清楚折讓有效期限與適用範圍。','Limit the discount to the unpaid balance. State what it covers and when it expires.'):t('退還訂金的條件、驗貨方式和期限要一起談。','Discuss the refund trigger, inspection method and deadline together.')
   const line=factory?'I can raise that with finance. Which shipment documents will trigger the payment?':cut?'How long would the offer stay open, and what is excluded?':'Finance will ask what happens to our advance if inspection fails.'
   const zh=factory?'我可以送財務審查。尾款以哪份裝運文件起算？':cut?'提案有效多久？哪些費用不參與折讓？':'若驗貨未通過，財務會追問預付款如何處理。'
   root.innerHTML=`<div class="mast"><div><small>BACK TO THE TABLE · ${t('回談練習','REHEARSAL')}</small><h1>${product} · ${factory?t('工廠桌','Factory'):t('買家桌','Buyer')}</h1></div></div>
   <div class="layout"><section class="talk">
   <div class="speaker"><span class="portrait large p${factory?2:5}"></span><div><small>${t('第二輪 · 模擬提問','ROUND TWO · SIMULATION')}</small><blockquote>${en}</blockquote><p>${cn}</p></div></div>
   <div class="bar write"><label for="proposal">${t('你的英文反提案','Your counteroffer')}</label></div>
   <textarea id="proposal" rows="4"></textarea>
   <div class="actions"><button id="local">${t('預寫練習','Guided reply')}</button><button class="primary" id="ai-round">${t('用自己的 AI','Use your AI')}</button></div>
   <div id="responseBox" hidden><p>${t('只送出預覽文字。請刪除敏感資料。使用 Gemini 可能計費。','Only the preview will be shared. Remove sensitive details. Gemini charges may apply.')}</p>
   <textarea id="reviewPrompt" readonly rows="6"></textarea>
   <button id="copyPrompt">${t('複製指令','Copy prompt')}</button>
   <label>Gemini API Key<input type="password" autocomplete="off" id="api"></label>
   <button id="generate">${t('確認傳送','Send to Gemini')}</button>
   <label>${t('貼回兩行，英文和繁中','Paste two lines, English and Traditional Chinese')}<textarea id="response"></textarea></label>
   <button id="applyReply">${t('核對回覆','Check reply')}</button></div>
   <div id="reply" role="status" class="counter-reply"></div></section>
   <aside><section class="private"><small>${t('私人策略室','PRIVATE STRATEGY')}</small><h2>${t('想試哪個條件？','What would you test?')}</h2>
   <label>${title}<input id="proposed" inputmode="decimal" maxlength="7" value="${value}"></label>
   <p>${t('請先練習一句，再自行填入想試算的還價。只帶回這個數字，仍待書面核准。','Rehearse first. Enter the term to model. Only this number returns. Written approval still required.')}</p>
   <button id="back" class="gold" disabled>${t('帶回核對','Return for review')} →</button>
   <p id="feedback" role="status"></p></section><section class="coaches"><h3>${t('商務教練','Commercial coach')}</h3><p>${suggestion}</p><h3>${t('英文教練','English coach')}</h3><p id="english"></p></section></aside></div>`
   $('#proposal').value=draft
   let expired=false,practised=false,controller
   const coach=()=>{
     const firm=intent($('#proposal').value)==='promise'
     $('#english').textContent=firm?t('這句可能構成承諾，改用 subject to approval。','Avoid a commitment. Add “subject to approval”.'):t('用 Would you consider… 提出交換，讓核准權留在對方。','Use “Would you consider…” to leave room for approval.')
     return firm
   }
   coach()
   const reply=(a,b)=>{
     $('#reply').textContent=a+' '+b
     practised=true;$('#back').disabled=expired
   }
   $('#proposal').oninput=()=>{
     controller?.abort();practised=false;$('#back').disabled=true;$('#responseBox').hidden=true
     $('#reply').textContent='';$('#api').value='';$('#response').value='';coach()
   }
   $('#local').onclick=()=>{
     if(!$('#proposal').value.trim())return
     if(coach())return reply('Who approved that commitment?',t('誰核准這個承諾？','Please verify authority.'))
     reply(line,t(zh,''))
   }
   const role={opening:{en}}
   $('#ai-round').onclick=()=>{
     const prompt=tablePrompt(kind,+factory,role,[],$('#proposal').value)
     if(!prompt){$('#reply').textContent=t('請移除敏感資訊或改用預寫練習。','Remove sensitive details or use guided mode.');return}
     $('#reviewPrompt').value=prompt;$('#responseBox').hidden=false
   }
   $('#copyPrompt').onclick=async()=>{try{await navigator.clipboard.writeText($('#reviewPrompt').value)}catch{$('#reviewPrompt').select()}}
   $('#generate').onclick=async()=>{
     const key=$('#api').value;$('#api').value=''
     if(!key.trim())return
     $('#generate').disabled=true
     controller=new AbortController()
     const timer=setTimeout(()=>controller.abort(),45000)
     try{const data=await askGemini($('#reviewPrompt').value,key,controller.signal)
       if(!controller.signal.aborted)$('#response').value=data
     }catch{$('#reply').textContent=t('無法連線，草稿已保留。','Unavailable. Draft retained.')}
     finally{clearTimeout(timer);$('#generate').disabled=false}
   }
   $('#applyReply').onclick=()=>{
     const answer=checkedReply($('#response').value,role)
     if(!answer){$('#reply').textContent=t('核對格式、數字與核准措辭。','Check the format, numbers and approval language.');return}
     reply(answer.en,answer.zh)
   }
   $('#back').onclick=()=>{
     const s=$('#proposed').value.trim()
     if(expired||!practised)return
     if(!/^\d+(\.\d{1,2})?$/.test(s)||!valid(+s)){$('#feedback').textContent=t('條件超出範圍。','Outside the permitted range.');return}
     $('#back').disabled=true
     $('#feedback').textContent=t('正在交回原案…','Returning to the original order…')
     setTimeout(()=>{if(!expired)$('#feedback').textContent=t('原案未回應。請回雷達確認。','No response. Please check Radar.')},6000)
     port.postMessage({type:'terms:trial',v:1,action,value:+s})
   }
   port.onmessage=({data})=>{
     if(expired)return
     expired=true;$('#back').disabled=true
     $('#feedback').textContent=data?.type==='received'?t('已送回原分頁，請切回雷達核對試算。','Returned. Switch back to Radar to review.'):t('原案已變更或逾時，請重新開啟。','Case changed or expired. Please reopen.')
   }
 }
 window.addEventListener('message',connect)
 source.postMessage({type:'terms:ready',v:1},radar)
}