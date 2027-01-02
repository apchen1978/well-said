import {receiveStudy,studyPanel,studyAnswer} from './table-session.js'
import {caseNote,mobileGuide,metricLabel} from './deal-guide.js'
import {coachEvidence} from './coach-evidence.js'
import {progress as dealProgress} from './deal-progress.js'
import {orderDesk} from './order-coach.js'
import {fundingDesk} from './mia-funding.js'
import {table,reply,worksheet,adjust} from './buyer-table.js'
import {opening as miaOpening,answer as miaAnswer,publicPrompt,parseBuyer,askGemini,MODEL} from './mia-engine.js'
import {market,connect,radar,figures} from './mia-bridge.js'

import {summary,caption} from './deal-ticket.js'
import {example,caseC,board,titleC,judge,debrief,practice} from './alternatives.js'
import {planBoard,handNotes,londonReply,planLine} from './london.js'

if(!market){
  const cn=new URLSearchParams(location.search).get('lang')!=='en'
  document.title=cn?'案件無法辨識':'Unknown case'
  document.body.innerHTML='<main><h1>'+document.title+'</h1><a href="'+radar+'/prototype/trade-radar/?lang='+(cn?'zh':'en')+'">← TradeRadar</a></main>'
}else{
const $=id=>document.getElementById(id)
const txt=(id,value)=>{$(id).textContent=value}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const sourceParams=new URLSearchParams(location.search)
const fromStudy=sourceParams.get('table')==='1'
let study=null
const episode=sourceParams.get("ep")
const originalBuyer=sourceParams.get("person")
const sourceLesson=sourceParams.get("from")
const backQuery=/^[1-4]$/.test(episode)?"ep="+episode+(/^[0-5]$/.test(originalBuyer)?"&person="+originalBuyer:"")+
  (["quote","writing"].includes(sourceLesson)?"&from="+sourceLesson:""):""
let zh=new URLSearchParams(location.search).get('lang')!=='en'
const t=(cn,en)=>zh?cn:en
const finance=market==='au'?fundingDesk(radar,t):orderDesk(radar,t,()=>name)
const london=market==='uk'
const freshLab=()=>({focus:'C',art:7,overlap:4})
let lab=freshLab(),used=null,brief=null
const samplePlans=!fromStudy&&!london&&!window.opener?example(market):null
const context=()=>brief?.room??(!brief?samplePlans:null)
const expanded=()=>!london&&!!context()
const notesFor=(t,data,state)=>london?handNotes(t,data,state):caseC(data,state,t)
function buyer(t){
  const c=table(market,t)
  if(market==='ae'&&context())return {...c,hold:t('同批樣、測報與驗貨日都要核實。','Check batch, report and inspection date.'),title:t('走廊裡的第三卷','The third roll'),deck:t('核對批次和交付條件。','Check lots and dispatch terms.'),facts:[[t('卷寬','Width'),'106 cm'],[t('需求','Enquiry'),'300']],notes:[t('飯店走廊工程','Hotel corridor')],persona:'A hotel specifier who needs consistent shades and cannot sign a purchase order. Ask about inspection, reports and dispatch. Ask only about the specification and inspection.',
    opening:{en:'We need 300 rolls of 106 cm wallcovering. How will you check the shade across the hotel corridor?',zh:'我們需要 300 卷 106 公分壁布，整條飯店走廊怎麼核對色差？'}}
  return c
}
const team=()=>market==='au'?null:buyer(t)
let name=team()?.buyer||'Mia Lawson'
let opening=team()?.opening||miaOpening
function answer(items,msg){
  const response=team()?reply(market,items,msg):miaAnswer(items,msg)
  if(study)return studyAnswer(market,items,msg,response,study.current())
  if(expanded())return judge(market,items,msg,response)
  return london?londonReply(items,msg,response):response
}
const money=n=>(n<0?'−':'')+'US$'+Number((Math.abs(n)/100).toFixed(2))
const turns=[]
let mode=0,port=null,status=window.opener?'waiting':'demo',controller=null
let review=null, timer, translated=false
const modes=()=>[t('預寫練習','Guided'),t('複製貼回','Paste back'),'Gemini']
const holdDefault=()=>t('採購未書面確認餘蓋的付款人、金額和結清日，先不答應折扣。','Hold the discount until procurement confirms who pays for unused lids, how much and by when in writing.')
const rule=()=>brief||(market==='ae'&&context()?{when:t('飯店走廊工程','Hotel wallcovering'),check:t('核對同批實樣、卷號與留庫責任。','Check physical lot samples, numbers and reserve liability.'),hold:team().hold,question:'',mode:0,value:0}:team()?.demo)||{
  when:t('客戶願意代存訂製零件','A customer offers to store custom parts'),
  check:t('分開確認貨主、倉租與取消專案時的報廢成本。','Separate ownership, storage fees and disposal costs on cancellation.'),
  hold:holdDefault(),question:'',cut:'5',share:0
}
const examples=[
  'Thanks for offering storage. Who would pay for the 700 unused lids if the programme ends?',
  'Could procurement confirm the amount per lid and a settlement date in writing?',
  'If the brand colour changes, would the same terms apply to the unused stock?',
  'Could we review the discount once both sides have approved the terms in writing?',
  'Let’s keep the original price open while procurement reviews the remaining points.'
]
const hotel=()=>market==='ae'&&context()
const choice=()=>study?study.line():turns.length===0&&rule().question?rule().question:expanded()?practice(market,Math.min(turns.length,4)):london&&context()&&!turns.length?planLine(context().primary,context()[context().primary]):(team()?.suggest||examples)[Math.min(4,turns.length)]
const openingTip=()=>hotel()?t('先查同批卷號與送審資料。','Check lot numbers and submittals.'):team()?.notes[2]||t('先問清楚誰付錢，再決定讓不讓價。','Find out who pays before offering a discount.')
const toggle=(id,show)=>$(id).hidden=!show
function drawStatus(){
  const waiting=status==='waiting'
  toggle('connection',waiting||status==='lost'||status==='received')
  txt('connection',waiting?t('正在接收你的準則…','Receiving your rule…'):status==='lost'?
    t('交接未連線。可繼續練習，復盤後請複製筆記。','Not connected. Practise here and copy your notes after review.'):
    status==='received'?t('復盤已送回原 TradeRadar 分頁，請回去核對後另存。','Review delivered. Check and save a new rule in the original TradeRadar tab.'):'')
  $('send').disabled=waiting
  $('timeout').disabled=waiting
  $('suggest').disabled=waiting
  $('mode').disabled=waiting
}
// Editorial links carry public identities only, never a draft or negotiating terms.
const questions={
  de:['窗簾洗完短了八公分，誰的報告說了算？','Eight centimetres short after washing. Whose test counts?'],
  uk:['先簽背包還是雨傘，怎麼會差七天？','How can signing off the umbrella first save a week?'],
  ae:['對方付快遞費，六本壁紙樣冊就都寄嗎？','They pay the courier. Would you send all six wallpaper books?'],
  us:['輪組只要兩美元，為什麼郵費要花六倍？','Why spend six times the price of a wheel kit on postage?'],
  sg:['五十只能印標，一百只就能改背包內袋嗎？','You can print fifty bags. Can you recut a hundred pockets?'],
  jp:['水碗首批能混色，補貨能只買藍色嗎？','A mixed first order. Can the shop reorder just blue?'],
  au:['一年的銷量預估，能抵掉七百個餘蓋的成本嗎？','Can a forecast cover the cost of 700 spare lids?'],
  'tools-us':['工具報價鎖到季底，匯率和關稅變了誰吸收？','Who carries currency and duty risk on a fixed tool quote?']
}
function beyond(){
  if(!Object.hasOwn(questions,market))return
  const base=radar+'/?lang='+t('zh','en')+'&object='+market+'&via=buyer'
  txt('beyond-title',t(...questions[market]))
  const linked=!!study||!!brief
  $('object-trade').hidden=linked
  $('object-return').hidden=!linked
  $('object-return').textContent=study?$('back').textContent:t('← 回原交易桌','← My Radar desk')
  $('object-return').onclick=()=>$('back').click()
  txt('object-trade',t('另開標準示範','Open standard example')+' ↗')
  txt('object-art',t('看美學故事','See the art story')+' ↗')
  if(linked)$('object-trade').removeAttribute('href')
  else $('object-trade').href=base+'&lens=trade#signature-story'
  $('object-art').href=base+'&lens=art#signature-story'
  txt('beyond-note',linked?t('要保留草稿，請直接切回原分頁。藝術故事另開，不帶交易條件。','Switch tabs to keep drafts. Art opens separately without deal terms.'):t('另開物件誌的預設條件。這裡的練習與草稿會保留。','A separate study opens with default terms. Your work stays here.'))
  const box=$('beyond')
  box.hidden=false
  if(turns.length===5&&!box.dataset.completed){box.open=true;box.dataset.completed='true'}
  if(!turns.length&&box.dataset.completed){box.open=false;delete box.dataset.completed}
}
function render(){
  if(!$('studioRoute'))document.querySelector('.mast').insertAdjacentHTML('beforebegin','<div id="studioRoute"></div>')
  $('studioRoute').innerHTML=context()?dealProgress(3,zh):''
  document.documentElement.lang=t('zh-Hant','en')
  txt('lang',t('EN','中文'))
  txt('mode',mode?modes()[mode]+'　⌄':t('用自己的 AI　⌄','Use my AI　⌄'))
  const c=team()
  name=c?.buyer||'Mia Lawson'
  document.title=name+' · Negotiation Studio — Well Said'
  document.body.dataset.market=market
  $('face').alt=name
  if(!c){
    document.querySelector('.mast small').textContent='TRADE RADAR　 /　 SYDNEY'
    document.querySelector('.portrait small').textContent='WATTLE DISPATCH'
    document.querySelector('.portrait h2').textContent=name
  }
  if(c){
    document.querySelector('.mast small').textContent='TRADE RADAR　 /　 '+c.city.toUpperCase()
    document.querySelector('.portrait small').textContent=c.firm.toUpperCase()
    document.querySelector('.portrait h2').textContent=c.buyer
  }
  txt('headline',london?t('倫敦，五十天的約定','London · The 50-day brief'):c?.title||t('代存，算不算承購？','Storage or a purchase?'))
  txt('deck',london?t('客戶想先簽包樣。傘廠要等七天，還能如期出貨嗎？','The bag is ready for approval. Can the umbrella wait a week?'):c?.deck||t('客戶要首批降價 5%。七百個備蓋，最後由誰買單？','Mia wants 5% off the first order. Who pays for 700 spare lids?'))
  txt('buyerRole',c?.role||t('雪梨　·　禮贈品採購主管','Sydney · Merchandise buyer'))
  txt('room',t('談判桌','At the table'))
  txt('back',brief?t('← 回原交易桌','← My Radar desk'):'← TradeRadar')
  $('back').href=brief?'#beyond':radar+'/prototype/trade-radar/negotiation/?lang='+t('zh','en')+(c?'&case='+market:'')
  txt('round',t('回合 ','ROUND ')+String(Math.min(5,turns.length+1)).padStart(2,'0')+' / 05')
  $('ticks').innerHTML=Array.from({length:5},(_,i)=>i<=turns.length?'<i class="on"></i>':'<i></i>').join('')
  txt('reset',t('↺　重練','↺　Restart'))
  txt('history',t('對話紀錄','Transcript'))
  txt('close','×')
  $('close').setAttribute('aria-label',t('關閉','Close'))
  txt('your',t('你的英文回覆','Your reply'))
  if(context())$('timeout').textContent=t('Ⅱ 暫停想一想','Ⅱ Time Out')
  txt('suggest',turns.length===0&&rule().question?t('帶入我的追問','Use my question'):!turns.length?t('＋ 試填第一句','＋ Try a first line'):t('＋ 試填一句','＋ Try a line'))
  $('draft').placeholder=t('用英文回覆，或先按 Time Out。','Reply to '+(c?.first||'Mia')+' or take a Time Out first…')
  txt('send',t('預演回覆','Reply to '+(c?.first||'Mia'))+'　→')
  if(mode)txt('send',t('預覽指令　→','Review prompt　→'))
  txt('disclosure',[t('本機預寫示範，不會寄出。','Scripted locally. Nothing is sent.'),t('複製到常用 AI 後貼回。','Copy to your AI, then paste its reply.'),t('確認後才送至 Gemini，可能計費。','Confirm before sending to Gemini. Usage may cost money.')][mode])
  txt('seeCoach',t('查看私人教練','See my coach')+' ↓')
  txt('coachTitle',t('私人教練','Private coach'))
  txt('private',t('僅自己可見','PRIVATE'))
  txt('disclaimer',t('合成案例與 AI 示意肖像 · 成效未驗證 · 練習不構成報價或核准','Simulation · AI portrait · Outcomes unverified · No quote or approval'))
  txt('more',backQuery?t('回第 '+episode+' 場談判','Return to scene '+episode):t('其他談判情境','More negotiations')+' →')
  if(backQuery)$('more').href=document.querySelector('.brand').href='negotiation.html?'+backQuery
  $('deal').innerHTML=c?`<small>${t('買方來信與示範假設','BRIEF & ASSUMPTIONS')}</small><h3>${c.product}</h3><dl>${c.facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${c.notes[0]}</p>`:`<small>${t('買方來信','BUYER BRIEF')}</small><h3>${t('白馬保溫瓶','White Horse bottle')}</h3>
    <dl>${[[t('首批','First lot'),'300'],[t('年度預估','Forecast'),'1,200'],[t('代存備蓋','Spare lids'),'700']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p>${t('來信只提代存，沒有承諾承購。','Storage offered. No purchase commitment.')}</p>`
  drawStatus()
  drawTalk()
  coach()
  beyond()
}
const line=(turn,i)=>`<div class="turn"><small>${i+1}　/　${t('你的回覆','YOU')}</small><p lang="en">${esc(turn.seller)}</p><small>${name.toUpperCase()}　·　${turn.source}</small><p lang="en">${esc(turn.en)}</p>${zh?'<p>'+esc(turn.zh)+'</p>':''}</div>`
function drawTalk(){
  const previous=turns.at(-1),last=previous||opening,done=turns.length===5
  $('face').src='images/'+(team()?market:'mia')+'-'+(last.face||'neutral')+'.webp'
  $('talk').innerHTML=`${previous?`<div class="said"><small>${t('你','YOU')}</small> ${esc(previous.seller)}</div>`:''}
    <small>${name.toUpperCase()}　 /　 ${previous?last.source:t('開場','OPENING')}</small>
    <blockquote lang="en">“${esc(last.en)}”</blockquote>
    <button id="translate">${translated?t('收起翻譯','Hide translation'):t('看中文','Chinese translation')}</button>
    ${translated?'<p class="translation">'+esc(last.zh)+'</p>':''}`
  $('translate').onclick=()=>{translated=!translated;drawTalk();$('translate').focus({preventScroll:true})}
  toggle('compose',!done)
  toggle('end',done)
  if(done){
    $('end').innerHTML=`<h3>${t('五回合結束，哪些還沒談妥？','Five rounds. What remains open?')}</h3><button class="primary" id="review">${t('復盤與修訂準則','Review and revise my rule')} →</button>`
    if(study)$('review').textContent=t('復盤與比較提案','Review and compare')
    $('review').onclick=study?study.compare:recap
  }
}
const updateHint=mobileGuide(()=>{
  if(!context()||status==='waiting')return null
  const done=turns.length===5
  const typed=!!$('draft').value.trim()
  return {anchor:$('studioFile'),key:market+'-'+turns.length,target:done?$('review'):$(typed?'send':'suggest'),
    text:done?t('復盤與資金試算','Review & funding'):
      typed?t('查看回覆選項','Review your reply'):t('到回覆區試填一句','Find a sample reply')}
})
function coach(){
  if(study)return study.summary()
  const last=turns.at(-1),r=rule()
  const business=last?t(...last.commercial):expanded()?t(...caseC(context(),lab,t).c.owner):london&&context()?t('先問今天能不能簽傘樣。若設計師不在，按 Time Out 試試分開簽。','Ask whether the umbrella can be approved today. If design is away, test a split approval in Time Out.'):openingTip()
  const c=team()
  const english=last?t(...last.english):expanded()?t(...caseC(context(),lab,t).c.english):c?c.lesson:t('先接住對方的好意，再用 “Who would…” 問責任歸屬。','Acknowledge the offer, then use “Who would…” to ask about liability.')
  $('analysis').innerHTML=`<div><small>COMMERCIAL</small><p>${esc(business)}</p></div>
    <div><small>ENGLISH</small><p>${esc(english)}</p>${last?`<q lang="en">${esc(last.better)}</q>`:''}</div>`
  $('playbook').innerHTML=`<small>MY TRADE PLAYBOOK</small>
    <h3>${brief?t('我的暫緩條件','My hold rule'):t('示範準則','Sample rule')}</h3>
    <p>${esc(r.hold)}</p><details><summary>${t('看完整準則','View full rule')}</summary>
    <p>${esc(r.when)}</p><p>${esc(r.check)}</p><p>${esc(r.question)}</p>
    <p>${t('手冊快照','Saved scenario')} · ${c?c.modes[r.mode]+' · '+r.value+c.unit:`${r.cut}% ${t('讓價','off')} · ${r.share}% ${t('補償假設','assumed recovery')}`}</p></details>`
  const a=c?.amount(r.mode,r.value)
  $('ledger').innerHTML=c?`<small>${a.label} · ${t('試算','SCENARIO')}</small><div class="bar"><strong>${a.metric}</strong><button id="inspect">${t('私下試算','Model terms')} ↗</button></div><p>${a.delta}</p>`:`<small>${t('照來信讓價，若餘蓋全報廢','IF ALL SPARES ARE WRITTEN OFF')}</small><div class="bar"><strong>US$25</strong><button id="inspect">${t('私下試算','Model terms')} ↗</button></div><p>${t('讓 5% · 補償 0% · 未核准','5% off · 0% recovery · Unapproved')}</p>`
  if(context()){
    const data=context()
    const plans=['A','B'].filter(k=>data[k])
    $('ledger').innerHTML='<small>'+t('私人方案 · 買家不可見','YOUR PLANS · PRIVATE')+'</small>'+plans.map(key=>{
      const x=summary(market,data[key],t)
      return `<div class="plan-row"><b>${data.A?key:'●'}</b><div>${x.label}${key===data.primary?t(' · 主案',' · Lead'):''}<p>${x.note}</p></div><strong>${x.value}</strong></div>`
    }).join('')
    if(used)$('ledger').innerHTML+='<p>'+t('已試擬 C · ','C drafted · ')+notesFor(t,data,used).day+t('，未核准',' · Not approved')+'</p>'
    $('ledger').innerHTML+='<button id="inspect">'+t('試試方案 C →','Explore plan C →')+'</button>'
    $('playbook').querySelector('details p:last-child').textContent=caption(data,t)
    const main=summary(market,data[data.primary],t)
    const route=data.A?data.primary:t('本案','Current')
    caseNote($('studioFile'),{id:market,stage:3,zh,identity:name+' · '+route,
      headline:used?'C · '+notesFor(t,data,used).day:(brief?t('新分頁 · 請保留原雷達頁','New tab · Keep Radar open'):main.label+' · '+main.value),
      action:turns.length===5?{label:t('查看復盤','Review the conversation'),find:()=>$('review'),open:true}:
        {label:t('暫停，試方案 C','Time Out · Explore C'),find:()=>$('timeout'),open:true},
      proof:coachEvidence(market,zh),rows:[
        [t('模擬買家','Buyer'),team()?.firm||'Wattle Dispatch'],
        ...plans.map(k=>{const x=summary(market,data[k],t);return [data.A?k+(k===data.primary?t(' · 主案',' · Lead'):''):route,x.label+' · '+metricLabel(market,x.value,t)+' · '+x.note]}),
        [t('方案 C','Plan C'),used?notesFor(t,data,used).note:t('按「暫停想一想」試另一種談法。','Use Time Out to test another offer.')],
        [t('下一步','Next'),t('五回合後開復盤，帶 C 到資金試算。保留原分頁才能回存。','After five rounds, take C from the review to funding. Keep the original tab for saving.')]
      ]})
    $('planStrip').hidden=false
    $('planStrip').textContent=(brief?t('私人主案','Private lead'):t('示範主案','Demo lead'))+(data.A?' '+data.primary:'')+' · '+main.label+' · '+main.value+t('　試方案 C →','　Try C →')
  }
  updateHint()
  if($('inspect'))$('inspect').onclick=()=>{timeout();if(!london&&$('showCost'))$('showCost').click()}
}
function show(kicker,title,body){
  txt('eyebrow',kicker);txt('heading',title);txt('note','')
  $('body').innerHTML=body
  if(!$('modal').open)$('modal').showModal()
  $('modal').scrollTop=0
}
function close(){ $('modal').close() }
$('close').onclick=close
$('modal').onclose=()=>{
  controller?.abort();controller=null
  $('body').replaceChildren()
}
$('history').onclick=()=>show('TRANSCRIPT',t('對話紀錄','Conversation'),
  '<small>'+name.toUpperCase()+'</small><p>'+esc(opening.en)+'</p>'+turns.map(line).join(''))
$('back').onclick=e=>{
  if(!brief)return
  e.preventDefault()
  if(status==='lost'){alert(t('請切回原分頁核對。這裡的草稿仍保留。','Switch to the original tab. Your draft stays here.'));return}
  if(confirm(t('關閉此練習，返回原本的 TradeRadar 分頁？未送回的草稿會遺失。','Close this rehearsal and go back to TradeRadar? Unsent changes will be lost.')))window.close()
}
$('lang').onclick=()=>{
  zh=!zh
  history.replaceState(null,'','?lang='+t('zh','en')+(team()?'&buyer='+market:'')+(backQuery?'&'+backQuery:'')+(fromStudy?'&table=1':''))
  render()
}
function insert(text){
  if($('draft').value.trim()&&$('draft').value!==text&&!confirm(t('以這句替換目前的草稿？','Replace your current draft?')))return
  close()
  $('draft').value=text
  txt('notice','')
  $('draft').focus()
  return true
}
$('suggest').onclick=()=>insert(choice())
$('draft').oninput=()=>txt('notice','')
$('reset').onclick=()=>{
  if((turns.length||$('draft').value||review)&&!confirm(t('清除本次對話與草稿？手冊原文會保留。','Clear this rehearsal and drafts? Saved rules will stay intact.')))return
  study?.reset()
  finance?.stop()
  turns.length=0;review=null;translated=false;lab=freshLab();used=null;scenario=initialScenario()
  $('draft').value='';txt('notice','');render()
}

// Public dialogue stays on the buyer letter. The private worksheet uses the selected snapshot.
function initialScenario(){
  const r=rule()
  return team()?{mode:r.mode,value:r.value}:context()?{cut:r.cut,share:r.share}:{cut:'5',share:0}
}
let scenario=initialScenario()

// Match only concrete topics in the private note. A mention never proves acceptance.
function ruleCue(proposal){
  const {check,hold}=rule()
  if(team())return team().cue(rule(),[...turns.map(x=>x.seller),proposal].join(' '))
  const note=check+' '+hold
  const topics=[
    [/付款方|付款人|誰付|誰負|payer|who pays/i,/\bwho\b.{0,38}\b(pay|pays|cover|covers|bear|responsible)\b/i,t('誰付款','who pays')],
    [/結清|付款日|期限|due date|deadline|settlement/i,/\b(when|due|deadline|date|within)\b/i,t('結清日','payment date')],
    [/承購|貨主|所有權|ownership|commit/i,/\b(buy|purchase|commit|own|ownership|title)\b/i,t('誰承購','who buys the stock')],
    [/金額|單價|amount|rate/i,/\b(rate|amount|how much|per lid)\b/i,t('補償金額','compensation amount')],
    [/換色|取消|colour|cancel/i,/\b(cancel\w*|ends?|colou?r)\b/i,t('換色或取消','cancellation or a colour change')],
    [/書面|written|in writing/i,/\b(written|writing)\b/i,t('書面確認','written confirmation')]
  ].filter(([re])=>re.test(note))
  const spoken=[...turns.map(a=>a.seller),proposal].join(' ')
  const open=topics.filter(([,re])=>!re.test(spoken)).map(v=>v[2])
  if(!topics.length)return t('請對照原文，看看還缺誰的確認。','Check the rule for any missing approvals.')
  return open.length?t('依你的準則，還可追問','Your rule suggests asking about ')+open.slice(0,2).join(t('、',' and '))+t('。','.')
    :t('已提到準則中的關鍵詞，仍需對方書面確認。','You mentioned these points. Written confirmation is still needed.')
}
function timeout(){
  if(study)return study.compare()
  if(context())return explore()
  return strategy()
}
$('planStrip').onclick=timeout
function explore(){
  const data=context()
  const trial={...lab}
  const paint=focus=>{
    const top=$('modal').scrollTop
    if(london)show('TIME OUT　/　LONDON',t('第三條路，拆開簽樣','Plan C · Split the approval'),planBoard(data,trial,t))
    else show('TIME OUT　/　'+name.toUpperCase(),titleC(market,t),board(data,trial,t))
    if(focus){$('modal').scrollTop=top;$( 'body').querySelector(focus)?.focus({preventScroll:true})}
    $('body').querySelectorAll('[data-lane],[data-overlap],[data-art],[data-x],[data-y]').forEach(b=>b.onclick=()=>{
      const [field,value]=Object.entries(b.dataset)[0]
      if(field==='lane')trial.focus=value
      else{trial[field]=+value;trial.focus='C'}
      paint('[data-'+field+'="'+value+'"]')
    })
    $('otherAngles').onclick=strategy
    if(turns.length===5)$('usePlan').hidden=true
    $('usePlan').onclick=()=>{
      const sentence=$('body').querySelector('blockquote').innerText
      if(!insert(sentence))return
      lab={...trial}
      used=lab.focus==='C'?{...lab}:null
      coach()
    }
  }
  paint()
}
function strategy(){
  if(hotel()){
    show('TIME OUT',t('核色前','Before shade approval'),'<p>'+esc(caption(context(),t))+'</p><p>'+esc(rule().hold)+'</p><blockquote>Could we check adjacent drops under the specified lighting before release?</blockquote><button id="take" class="primary">'+t('只帶回草稿','Use as draft only')+'</button>')
    $('take').onclick=()=>insert($('body').querySelector('blockquote').textContent)
    return
  }
  const proposal=$('draft').value.trim()
  const feedback=proposal?answer(turns,proposal):turns.at(-1)
  const r=rule()
  const c=team()
  const suggestions=c?c.lines.map(line=>[line[0],line[2]]):[
    [t('問責任','Liability'),'Thanks for offering storage. If the colour changes, who would cover the unused lids?'],
    [t('談交換','Trade-off'),'Could we revisit the discount once your team confirms the terms for the spare lids in writing?'],
    [t('守住原價','Hold price'),'For now, could we keep the original price and review it once we have a firm release schedule?']
  ]
  show('PRIVATE　 /　 STRATEGY','Ⅱ　Time Out',`
    <p class="quiet">${t('談判暫停。這裡不連外，也不會替你送出回覆。','On pause. This desk works locally and never sends a reply.')}</p>
    <div class="switcher choices"><button id="showAngle" aria-pressed="true">${t('談判策略','Strategy')}</button><button id="showCost" aria-pressed="false">${t('私下試算','Figures')}</button></div>
    <div class="strategy" id="strategy"><div>
      <small>MY TRADE PLAYBOOK</small><h3>${t('先看自己的準則','Your rule first')}</h3>
      <p>${esc(r.check)}</p><p class="margin">${esc(r.hold)}</p>
      <p class="cue">${esc(ruleCue(proposal))}</p>
      <p class="fine">${t('本機關鍵詞提示，請對照準則原文。','Local keyword prompts. Review your original rule.')}</p>
      <small>ENGLISH COACH</small><h3>${t('換個談法','Try another angle')}</h3>
      <div class="choices" id="angle"></div>
      <blockquote id="sample" lang="en"></blockquote>
      <button class="primary" id="take">${t('帶回草稿，不送出','Use as draft only')} →</button>
    </div>
    <section class="worksheet">${c?worksheet(c,t):`
      <small>COMMERCIAL COACH</small>
      <h3>${t('這一步，值得讓嗎？','Is the concession worth it?')}</h3>
      <p>${esc(feedback?t(...feedback.commercial):openingTip())}</p>
      <div class="bar"><b>${t('試談折扣','Discount')}</b><div class="choices" id="cuts">${['0','5','10'].map(v=>`<button data-cut="${v}">${v}%</button>`).join('')}</div></div>
      <div class="bar"><label for="share">${t('假設收回的備蓋成本','Recovery assumption')}</label><output id="pct"></output></div>
      <input id="share" type="range" min="0" max="100" step="1">
      <div class="bar shortcuts"><button id="letter">${t('按來信','As offered')}</button><button id="thirty">${t('試 30%','Try 30%')}</button><button id="saved">${t('按準則快照','Saved figures')}</button></div>
      <div id="result" aria-live="polite"></div>
      <details><summary>${t('看試算依據','Calculation basis')}</summary><p>${t('首批 300 支 × US$11，已列成本 US$2,550。假設 700 個備蓋全報廢，每個 US$0.80。未計倉租、利息及稅費。','300 bottles at US$11 less US$2,550 in listed costs. Assume a full write-off of 700 lids at US$0.80 each. Excludes storage, interest and tax.')}</p></details>
      <p class="fine">${t('只供私下比較。補償、付款條件與折扣都未核准。','Private estimate. Recovery, payment terms and discount remain unapproved.')}</p>`}
    </section></div>`)
  const pane=cost=>{
    $('strategy').classList.toggle('cost',cost)
    $('showAngle').setAttribute('aria-pressed',String(!cost))
    $('showCost').setAttribute('aria-pressed',String(cost))
    $('modal').scrollTop=0
  }
  $('showAngle').onclick=()=>pane(false)
  $('showCost').onclick=()=>pane(true)
  if(feedback)suggestions.unshift([t('教練建議','Coach'),feedback.better])
  let angle=0
  $('angle').innerHTML=suggestions.map(([s],i)=>'<button data-angle="'+i+'">'+s+'</button>').join('')
  function select(i){
    angle=i
    for(const b of $('angle').children)b.setAttribute('aria-pressed',String(+b.dataset.angle===i))
    txt('sample',suggestions[i][1])
  }
  $('angle').onclick=e=>{if(e.target.dataset.angle)select(+e.target.dataset.angle)}
  $('take').onclick=()=>insert(suggestions[angle][1])
  select(0)
  if(turns.length>=5)toggle('take',false)
  if(context()){
    const note=document.createElement('p')
    note.className='fine'
    note.textContent=t('以下只重算單一條件，完整方案不變。','Single-term exercise only. Full plans stay intact.')
    $('strategy').querySelector('.worksheet').prepend(note)
    {
      const back=document.createElement('button')
      back.textContent=t('← 回方案 A／B／C','← Back to A / B / C')
      back.onclick=explore
      $('body').prepend(back)
    }
  }
  if(c)return adjust(c,t,scenario,r)
  if(context()&&market==='au'&&context()[context().primary].maker){
    $('strategy').querySelector('.worksheet').innerHTML='<h3>'+t('標準色方案','Standard lids')+'</h3><p>'+esc(caption(context(),t))+'</p><p>'+t('沒有多做瓶蓋，另核簽色與重打樣費。','No surplus lids. Review the colour and cost of resampling.')+'</p>'
    return
  }
  function update(){
    const {cut,share}=scenario
    const f=figures(cut,share)
    for(const b of $('cuts').children)b.setAttribute('aria-pressed',String(b.dataset.cut===cut))
    $('share').value=share
    txt('pct',share+'%')
    const delta=money(Math.abs(f.delta))
    const label=f.delta===0?t('與守價相同','Level with list price'):f.delta>0?t('比守價多留 ','Ahead by ')+delta:t('比守價少留 ','Behind by ')+delta
    $('result').innerHTML=`<div class="bar"><span>${t('報廢後剩餘','After write-off')}</span><strong>${money(f.left)}</strong></div>
      <b>${label}</b><p>${t('守價','Base')} ${money(f.base)} − ${money(f.discount)} + ${money(f.recovery)}</p>
      <p>${t('扣掉讓價，加回假設收到的補償。','Subtract discount, add assumed recovery.')}</p>`
  }
  $('cuts').onclick=e=>{if(e.target.dataset.cut){scenario.cut=e.target.dataset.cut;update()}}
  $('share').oninput=e=>{scenario.share=Number(e.target.value);update()}
  $('saved').onclick=()=>{scenario={cut:r.cut,share:r.share};update()}
  $('letter').onclick=()=>{scenario=team()?{mode:0,value:team().r.start}:{cut:'5',share:0};update()}
  $('thirty').onclick=()=>{scenario={cut:'5',share:30};update()}
  update()
}
$('timeout').onclick=timeout
$('mode').onclick=()=>{
  const notes=[
    t('五回合預寫對話，依關鍵詞回應，不需要帳號。','Five scripted rounds matched by keywords. No account needed.'),
    t('預覽指令，複製到新的 AI 對話，再貼回英文回應和繁中譯文。','Preview the prompt, use a fresh AI chat and paste back two lines in English and Traditional Chinese.'),
    t('每回合自行確認。金鑰只用於本次請求，可能產生費用。','Confirm each request. Your key is used once. Charges may apply.')+' '+MODEL
  ]
  show('WELL SAID',t('選擇練習方式','Choose your buyer mode'),`<div class="options">${modes().map((label,i)=>`<button data-mode="${i}" aria-pressed="${i===mode}"><b>${label}</b><span>${notes[i]}</span></button>`).join('')}</div>
    <p>${t('切換模式保留對話。外部 AI 會收到公開情境及雙方說過的話，請勿在回覆中填寫私密資料。手冊與私下試算不會自動加入。','Switching keeps the conversation. External AI sees the public case and spoken turns. Omit sensitive details. No automatic sharing of rules or private figures.')}</p>`)
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=+b.dataset.mode;close();render()}
}
function advance(text,external){
  const next=answer(turns,text)
  turns.push({...next,...external,seller:text,source:modes()[mode]})
  $('draft').value=''
  translated=false
  txt('notice','')
  render()
  $('talk').scrollIntoView({block:'nearest'})
  if(turns.length===5)$('review').focus({preventScroll:true})
  else $('timeout').focus({preventScroll:true})
}
async function copy(id){
  try{
    await navigator.clipboard.writeText($(id).value)
    if($(id))txt('note',t('已複製。','Copied.'))
  }catch{
    if(!$(id))return
    $(id).focus();$(id).select()
    txt('note',t('請手動複製選取文字。','Copy the selected text manually.'))
  }
}
function external(text){
  const publicCase=team()?buyer((_,english)=>english):null
  // The product card keeps the demo price. External requests omit prices.
  if(market==='tools-us')publicCase.opening={...publicCase.opening,en:'Can you quote DDP for 500 sets of 42-piece CR-V sockets from Taiwan and split the duty 50/50?'}
  const prompt=publicPrompt(turns,text,study?{buyer:name,product:market==='au'?'Insulated bottles':publicCase.product,persona:'Discuss only the public question. Ask who can confirm the next step.',opening:study.current().ask}:publicCase)
  if(!prompt){txt('notice',t('這段對話可能含報價、聯絡資訊或敏感資料，暫停外送。請移除或改用本機練習。','Potential price, contact or sensitive details. Remove them or switch to guided mode.'));return}
  show('AI　 /　 '+modes()[mode],t('先確認，再交給 AI 買家','Review before sharing'),`
    <p>${t('只分享示範背景和對話。請自行確認沒有把私人資料寫進回覆。教練留在本機。','Review the sample brief and transcript for private details. Coaching stays local.')}</p>
    <label for="prompt">${t('預覽完整指令','Full prompt')}</label><textarea id="prompt" readonly rows="6"></textarea>
    ${mode===2?`<label for="key">Gemini API Key · ${MODEL}</label><input type="password" id="key" autocomplete="off" maxlength="200">
      <p class="fine">${t('直接送到 Google，可能計費。此頁不儲存金鑰。','Sent directly to Google. Charges may apply. No key is saved.')}</p>`:`<p>${t('貼到新的 AI 對話，再把兩行回覆貼回下方。','Paste into a fresh AI chat, then paste the two lines below.')}</p>`}
    <button id="ask" class="primary">${mode===2?t('確認送至 Gemini','Send to Gemini'):t('複製指令','Copy prompt')}</button>
    <label for="answer">${t('買家回應 · 第一行英文，第二行繁中','Buyer reply · English first, then Traditional Chinese')}</label>
    <textarea id="answer" rows="4"></textarea>
    <div class="actions"><button id="local">${t('改用預寫示範','Use guided reply')}</button><button id="apply" class="primary">${t('確認加入回合','Use this reply')}</button></div>`)
  $('prompt').value=prompt
  $('local').onclick=()=>{mode=0;close();advance(text)}
  $('apply').onclick=()=>{
    const next=parseBuyer($('answer').value,publicCase)
    if(!next){txt('note',t('請核對格式或未授權承諾。保留原文，請 AI 只回兩行且不代為核准，或改用預寫練習。','Check formatting and possible commitments. Request two lines with no approval or use a guided reply.'));return}
    close();advance(text,next)
  }
  $('ask').onclick=async()=>{
    if(mode===1)return copy('prompt')
    const key=$('key').value.trim()
    if(!key){txt('note',t('請輸入金鑰，或改用預寫練習。','Enter your key or use guided mode.'));return}
    $('key').value=''
    const req=controller=new AbortController()
    const limit=setTimeout(()=>req.abort(),30000)
    $('ask').disabled=$('apply').disabled=true
    txt('note',t('等候買方回覆…','Waiting for the buyer…'))
    try{
      const raw=await askGemini(prompt,key,req.signal)
      if(controller!==req||!$('modal').open)return
      $('answer').value=raw
      txt('note',t('請先核對回覆，確認後才會加到對話。','Review the reply before adding it.'))
    }catch{
      if(controller===req)txt('note',t('沒有收到回覆。草稿仍在，可重試或改用預寫練習。','No reply. Draft kept. Retry or use guided mode.'))
    }finally{
      clearTimeout(limit)
      if(controller===req&&$('ask')){$('ask').disabled=$('apply').disabled=false;controller=null}
    }
  }
}
$('send').onclick=()=>{
  const text=$('draft').value.trim()
  if(turns.length>=5||status==='waiting')return
  if(!/[a-z]/i.test(text)){
    txt('notice',t('請用英文寫一句，或按 Time Out 挑選說法。','Write a line in English or use Time Out for ideas.'))
    $('draft').focus()
    return
  }
  if(mode)external(text)
  else advance(text)
}
function recap(){
  const risky=turns.find(turn=>turn.tag==='risk')
  const focus=risky||turns.find(h=>h.tag==='conditional')||turns.find(turn=>turn.tag==='check')||turns[0]
  const next=turns.find(turn=>turn.tag==='check'&&turn.seller.endsWith('?')&&turn.seller.length<=360)
  const third=used&&context()?notesFor(t,context(),used):null
  const splitSpoken=london&&turns.some(h=>/artwork|frame|fabric|unprinted/i.test(h.seller))
  const nextQuestion=expanded()?caseC(context(),lab,t).c.ask:'Could you confirm which materials can be signed off separately and who would cover rework?'
  const prior=rule().hold
  const revised=third&&!prior.includes(third.note)?prior+'\n'+third.note:prior
  review??={question:third?nextQuestion:hotel()?focus.better:next?.seller||team()?.counter||examples[0],hold:revised.length<=360?revised:prior}
  const actions=london?[
    [t('買家原先想要','Original request'),t('今天簽包樣，一週後簽傘，50 天內出貨。','Bag today, umbrella next week, dispatch within 50 days.')],
    [t('你提出的交換','Your trade-off'),splitSpoken?t('已談到拆分工序，買方與工廠都還沒核准。','Separate work stages mentioned. Neither party has signed off.'):t('還沒談到分開核准材料和圖稿。','No material and artwork split discussed yet.')],
    [t('尚未換到的條件','Still to secure'),t('誰能簽材料、工廠能提前幾天、改稿費誰付。','Material signatory, feasible overlap and rework liability.')],
    [t('下一步','Next step'),t('先拿到工廠書面排程，再請採購與設計各自確認。','Request a written factory schedule, then confirm with procurement and design.')]
  ]:expanded()?debrief(market,turns,t):[]
  show('AFTER ACTION REVIEW',t('把經驗留給下一次','A rule for next time'),`
    ${finance&&context()?'<div id="funding"></div>':''}
    ${actions.length?`<div class="pc-recap"><small>${london?'LONDON':esc(name.toUpperCase())}　/　${t('本輪復盤','DEBRIEF')}</small>
      ${context()?'<p>'+esc(caption(context(),t))+'</p>':''}
      ${third?'<p>'+esc(third.note)+'</p>':''}
      <dl>${actions.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+esc(value)+'</dd></div>').join('')}</dl></div>`:''}
    <div class="reviewgrid"><div><small>${risky?t('可能過度承諾的一句','A POSSIBLE COMMITMENT'):t('回看你的說法','YOUR WORDS')}</small>
    <blockquote lang="en">${esc(focus.seller)}</blockquote>
    <p>${esc(t(...focus.commercial))}</p>
    <details><summary>${t('重看買方當時的回應','Revisit the buyer’s reply')}</summary><p lang="en">${esc(focus.en)}</p></details>
    <small>${t('可以這樣說','TRY THIS')}</small><p class="quote" lang="en">${esc(focus.better)}</p>
    <h3>${t('保留待核','Still open')}</h3><p>${expanded()?esc(t(...caseC(context(),lab,t).c.owner)):team()?.hold||t('Mia 提出代存。餘蓋承購、結清日期、折扣與簽核都需要書面確認。','Mia offered storage only. Get written terms for the lids, settlement date, discount and approval.')}</p>
    <button id="download">${t('下載五回合筆記','Download review')} ↓</button></div>
    <section class="worksheet"><small>MY TRADE PLAYBOOK</small>
    <details><summary>${t('對照原本的準則','Compare the original rule')}</summary><p>${esc(rule().hold)}</p></details>
    <label for="next">${t('下次要問的話','Next question')}</label>
    <textarea id="next" maxlength="360" rows="3"></textarea>
    <label for="hold">${t('修訂我的暫緩條件','Revise my hold rule')}</label>
    <textarea id="hold" maxlength="360" rows="3"></textarea>
    <button id="improve">${t('參考更具體的條件','Try a more specific rule')}</button>
    <p class="fine">${t('只送回這兩欄，原試算不變。回到原分頁確認後才會另存。','Only these two fields return. Your original figures stay intact. Save a new rule in the original tab.')}</p>
    <button class="primary" id="return"></button><button id="copy">${t('複製復盤','Copy review')}</button></section></div>`)
  for(const [id,key] of [['next','question'],['hold','hold']]){
    $(id).value=review[key]
    $(id).oninput=()=>{review[key]=$(id).value}
  }
  if(finance&&context())finance.mount(context(),used||lab,{rounds:turns.length,risk:!!risky,fromRadar:!!brief?.room,drafted:!!used})
  $('improve').onclick=()=>{
    const suggestion=expanded()?t(...caseC(context(),lab,t).c.owner):team()?.hold||t('代存不代表承購。換色或取消時，誰付、付多少、哪天結清，都要採購書面確認。首批讓價另送主管核准。','Storage does not transfer cost. Require written terms for payer, amount and due date on colour change or cancellation. Escalate the discount separately.')
    if(review.hold!==rule().hold&&!confirm(t('取代編輯中的條件？','Replace the edited condition?')))return
    $('hold').value=review.hold=suggestion
  }
  const notes=()=>['Well Said × TradeRadar · '+t('模擬練習，未核准','Simulation, not approved'),opening.en,
    ...turns.map((a,i)=>[i+1+' · '+a.seller,name+' · '+a.source+' · '+a.en,a.zh,t(...a.english),a.better,t(...a.commercial)].join('\n')),
    ...actions.map(a=>a.join(' · ')),...(context()?[caption(context(),t)]:[]),...(third?[third.note]:[]),
    'My Trade Playbook',review.question,review.hold].join('\n\n')
  $('download').onclick=()=>{
    const a=document.createElement('a')
    a.download='Well-Said-'+market+'.txt'
    a.href=URL.createObjectURL(new Blob([notes()],{type:'text/plain;charset=utf-8'}))
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  $('copy').onclick=()=>{
    if(!$('backup'))$('copy').insertAdjacentHTML('afterend','<textarea id="backup" aria-label="Review" rows="4" readonly></textarea>')
    $('backup').value=notes();copy('backup')
  }
  $('return').onclick=()=>{
    if(!port||status!=='active')return
    if(!review.hold.trim()){txt('note',t('請填上暫緩條件。','Add a hold rule.'));return}
    port.postMessage({type:'mia:review',v:1,question:review.question.trim(),hold:review.hold.trim()})
    status='sending';syncReturn()
    timer=setTimeout(()=>state('lost'),8000)
  }
  syncReturn()
}
function syncReturn(){
  if(!$('return'))return
  $('return').disabled=status!=='active'
  txt('return',status==='received'?t('已送回原分頁','Review delivered'):status==='sending'?t('正在交接…','Returning…'):t('送回 TradeRadar 核對','Return for review')+' →')
  toggle('return',['received','active','sending'].includes(status))
  if(!port||status==='received'){
    txt('note',status==='received'?t('請切回原本的 TradeRadar 分頁，檢查後另存新版準則。','Switch back to your TradeRadar tab to check and save a new rule.'):t('未連接原分頁，請複製復盤或下載筆記。','No connection to the original tab. Copy or download the review.'))
  }
}
function state(next){
  clearTimeout(timer)
  status=next
  port?.close();port=null
  if(!brief)txt('back','← TradeRadar')
  drawStatus();syncReturn()
}
if(fromStudy){
  status='waiting'
  receiveStudy(market,radar,entry=>{
    status='demo'
    study=studyPanel(entry,{t,show,insert,turns,$,esc})
    opening=study.current().ask
    render()
  },()=>{
    document.querySelector('main')?.setAttribute('hidden','')
    document.body.replaceChildren()
    const link=document.createElement('a')
    link.href=radar+'/?lang='+t('zh','en')+'#signature-story'
    link.textContent=t('未收到有效條件，請回物件誌重新開啟。','No current trial received. Return to the collection.')
    document.body.append(link)
  })
}else connect((entry,channel)=>{
  brief=entry;port=channel;status='active';scenario=initialScenario();opening=team()?.opening||miaOpening;render()
},state)
window.addEventListener('pagehide',()=>{
  port?.postMessage({type:'mia:cancel',v:1})
  if(port)state('lost')
  controller?.abort()
  if($('key'))$('key').value=''
})
if(!fromStudy||$('studioFile'))render()
}
