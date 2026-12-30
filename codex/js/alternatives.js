// Bounded local exercises. Never include this worksheet in a buyer prompt.
import {summary,worksheetTerms} from './deal-ticket.js'
const usd=n=>'US$'+Number(n.toFixed(2)).toLocaleString('en-US')
const pct=n=>n.toFixed(2)+'%'
const cm=n=>Number(n.toFixed(2))+' cm'
const cases={
 ae:{
  title:['同一染批，分兩次提貨','One dye lot, two releases'], focus:/reserve|set aside|same (dye )?(lot|batch)|hold back/i,
  request:['走廊不能有色差，但不想多訂整批。','Consistent corridor colour without buying the whole run.'],
  probe:'How will your installer handle a damaged roll after the first delivery?',
  offer:'Could we reserve matching rolls from the same dye lot, subject to a deposit and a release date?',
  push:['What if the installer needs matching rolls after the mill has started a new batch?','下一批已經開機，現場才要補卷怎麼辦？'],
  catch:['Who owns the rolls if the architect changes the colour?','建築師改色的話，預留卷算誰的？'],
  ask:'Who could sign for the reserved rolls, and when would the balance fall due?',
  english:['用 reserve 指定保留，另寫 release date，別把保留說成已承購。','Use “reserve” for a hold. Specify a release date without implying a purchase.'],
  owner:['請採購簽認預留量、提貨期限和改色費。品管另核批號與現場燈光。','Get purchasing to sign quantity, expiry and colour-change costs. Have QA check lot and lighting.'],
  calc(p,t){
    const x=choice(t('另留同批卷','Reserve rolls'),[10,30,50]),y=choice(t('預留成本先付','Reserve prepayment'),[0,50,100],'%')
    return model(x,y,(q,f)=>{
      const unit=p.mill?20:18, made=Math.max(p.qty+q,p.mill?300:350), paid=q*unit*f/100
      const need=made*unit+2*p.qty-p.qty*p.price*p.deposit/100-paid
      return [t('尾款前墊款','Cash before balance'),usd(need),[[t('這次出貨','First shipment'),p.qty],[t('預留','Reserved'),q],[t('未分配','Unassigned'),made-p.qty-q]],
      t('另收預留款','Extra advance')+' '+usd(paid)+' · '+made+' × '+usd(unit)+' + '+usd(2*p.qty)+' − '+usd(p.qty*p.price*p.deposit/100)+' − '+usd(paid),
      p.fault?t('偏色卷仍須隔離。先核色才可算可用庫存。','Quarantine off-shade stock before counting usable rolls.'):t('只為首批計出口前費用。預留款可少墊錢，不能當新增利潤。','Export charges cover the first release only. An advance reduces funding, not the cost.')]
    })
  }
 },
 de:{
  title:['先洗整片，再決定裁長','Wash a pilot before cutting'],focus:/pilot|trial panel|test (a |the )?finished|full panel/i,
  request:['成品洗後要在 268 至 272 公分。','Finished length must be 268–272 cm after washing.'],
  probe:'Could we agree how the finished curtain will be washed and measured?',
  offer:'Could we wash a pilot panel before releasing the full cutting order?',
  push:['My installer measures from the hook. Where will you start your tape?','師傅從掛鉤量，你們從哪裡起尺？'],
  catch:['One panel passed. How will you check variation across the batch?','一片過關了，整批縮率不同怎麼辦？'],
  ask:'Could your inspector sign off the wash cycle and the measurement points before bulk cutting?',
  english:['用 target length 表達目標，再約定量測位置。避免直接保證每片。','Say “target length” and specify measuring points before any guarantee.'],
  owner:['品管按簽認洗程抽測整片，整段區間符合公差再送審。','QA to test full panels under the signed care protocol and review the entire range.'],
  calc(p,t){
   const rate=worksheetTerms('de',p).value
   return model(choice(t('試縫長度','Pilot length'),[270,278,279],' cm'),choice(t('縮率波動 ±','Spread ±'),[0,0.5,1],t(' 百分點',' pp')),(len,d)=>{
    const low=len*(100-rate-d)/100,high=len*(100-rate+d)/100
    return [t('洗後區間','After wash'),cm(low).replace(' cm','')+'–'+cm(high),[[t('最短','Shortest'),low],[t('目標','Target'),270],[t('最長','Longest'),high]],
    len+' cm × (100% − '+(rate-d)+'% … '+(rate+d)+'%) · '+t('驗收 268–272 cm','Accept 268–272 cm'),
    p.event?t('烘法已變，須按原洗標重測。','Drying changed. Retest to the agreed label.'):low<268||high>272?t('區間越界。平均值合格也不能放行整批。','Range outside tolerance. An acceptable average can hide short panels.'):t('區間落在公差內，仍要看同批實測報告。','Within tolerance on paper. Obtain actual batch measurements.')]
   })
  }
 },
 us:{
  title:['先備一批輪子，缺件再直寄','Stock locally, courier the gap'],focus:/local stock|spares?.*(hub|warehouse|local)|stock.*kit|emergency parcel/i,
  request:['希望免費補件直接送到消費者手上。','Free replacement kits sent directly to customers.'],
  probe:'Does free replacement include delivery and fitting at the customer’s address?',
  offer:'Could we stock wheel kits locally and use express parcels only when the hub runs out?',
  push:['The customer flies tomorrow. Who takes the call if a wheel breaks tonight?','客人明天搭機，今晚壞輪子要找誰？'],
  catch:['My warehouse can store kits. Who handles fitting and the last mile?','倉庫能放備件，誰負責安裝和末端配送？'],
  ask:'Could your service team quote local delivery and fitting separately?',
  english:['說清 parts only、delivery 和 fitting，別用一個 free 全包。','Separate “parts only”, “delivery” and “fitting” before using “free”.'],
  owner:['售後主管確認孔距、當地工資、分寄費和緊急件上限。','Service lead to confirm fit, labour, local shipping and the emergency cap.'],
  calc(p,t){
   const n=worksheetTerms('us',p).value
   return model(choice(t('先備輪組','Kits at hub'),[0,10,25]),choice(t('每件當地郵資','Local post'),[0,3,6],' USD'),(stock,fee)=>{
    const local=Math.min(stock,n),direct=n-local,parts=2*(stock+direct),ship=p.b?0:(stock?20:0)+12*direct
    return [t('我方已列支出','Our outlay'),usd(parts+ship+fee*local),[[t('當地寄','Local'),local],[t('補直寄','Courier'),direct],[t('庫存餘量','Unused'),stock-local]],
    t('輪組、國際郵資、當地郵資','Parts, international and local post')+' · '+[parts,ship,fee*local].map(usd).join(' + '),
    p.event?t('孔距不符，維修前先封存。','Hold incompatible kits before dispatch.'):t('首批到倉運費按一批算。沿用主案國際郵資負擔，工資與退件另計。','One bulk parcel if stocked. Keep the lead freight split. Labour and returns excluded.')]
   })
  }
 },
 sg:{
  title:['改內袋，不改整只背包','Change the insert, not the bag'],focus:/insert|removable|detachable/i,
  request:['想用現貨印標的起量，訂製平板口袋。','A custom pocket at a stock-print minimum.'],
  probe:'Could we test the tablet with its protective case before changing the pattern?',
  offer:'Could we fit a removable insert into the stock bag, subject to a trial with the actual tablet?',
  push:['The tablet has a thick case. Will the zip close without pressure?','平板有厚保護套，拉鍊能順利拉上嗎？'],
  catch:['Will the insert stay in place when the client carries the bag upright?','客戶直立背包時，內袋會不會滑動？'],
  ask:'Could we test a loaded sample and agree on the insert minimum before printing?',
  english:['用 subject to a fit test 保留實裝條件，分開談內袋與包體。','Qualify the insert with “subject to a fit test”. Separate its minimum from the bag run.'],
  owner:['打版師與客戶實裝簽樣，再核內袋固定方式與起訂量。','Pattern maker and client to approve a loaded sample, fastening and insert minimum.'],
  calc(p,t){
   const n=p.a?500:100
   return model(choice(t('假設袋口淨寬','Clear opening'),[25,26,28],' cm'),choice(t('內袋起訂','Insert MOQ'),[50,100,200]),(w,min)=>{
    const gap=Math.max(0,min-n)
    return [t('距內袋起訂','Insert shortfall'),t('差 ','Short ')+gap,[[t('現貨印標','Stock print'),50],[t('首批','Order'),n],[t('內袋起訂','Insert MOQ'),min]],
     t('假設帶套寬 25.5 cm。淨空 ','Assume 25.5 cm with sleeve. Clearance ')+cm(w-25.5),
     w<25.5||p.event?t('暫停印標，先解決拉鍊與轉角干涉。','Hold printing. Resolve the zip and corner fit first.'):gap?t('內袋也有起訂量，先談共用現成內袋。','The insert has its own minimum. Test a stock insert.'):t('尺寸只過第一關，還須裝機、負重並確認買方接受改版。','A width check is only a screen. Test under load and obtain customer approval for the change.')]
   })
  }
 },
 jp:{
  title:['兩色先賣，第三色先展示','Launch two, display the third'],focus:/pre.?orders?|display sample|display only/i,
  request:['三色各一百件，總共只想試三百件。','Three colours of 100 each, with a 300-unit trial.'],
  probe:'Is the third colour needed for display or for immediate sale?',
  offer:'Could we launch two colours and take preorders from a display sample of the third?',
  push:['Our display has three spaces. What can the store put in the third one?','貨架留了三格，第三格放什麼？'],
  catch:['What would we tell shoppers if preorders fall short of the minimum?','預購湊不到起訂量，要怎麼跟客人交代？'],
  ask:'Who can authorise the third colour, and how would we handle a shortfall or cancellation?',
  english:['把 on display 和 on order 分開。預購還須釐清取消條件。','Distinguish “on display” from “on order”. Clarify cancellations.'],
  owner:['買手先簽兩色配比，採購另簽第三色起量、退款與補貨日。','Buyer to sign the mix. Purchasing to confirm run minimum, refunds and replenishment.'],
  calc(p,t){
   const min=p.maker?100:150
   return model(choice(t('首批兩色','First two colours'),['150/150','180/120','200/100']),choice(t('第三色預購','Preorders'),[50,100,150]),(mix,n)=>{
    const [x,y]=mix.split('/').map(Number),extra=Math.max(0,min-y)
    return [t('首批生產量','First run'),String(300+extra),[[t('天藍','Sky'),x],[t('珊瑚','Coral'),y],[t('薄荷預購','Mint preorders'),n]],
    t('每色起訂 ','Minimum per colour ')+min+t(' · 第三色預購還差 ',' · Third colour short by ')+Math.max(0,min-n),
    extra?t('第二色未達門檻，先重配。第三色不能拿來補差額。','Rebalance the second colour first. Preorders cannot offset it.'):n<min?t('展示樣另議。預購不足，先別承諾第三色的到貨日。','Negotiate the display sample separately. Keep the third delivery open.'):t('數量碰到門檻，預購仍非採購單。先核取消條款。','The count fits. Preorders are not a PO. Verify cancellations.')]
   })
  }
 },
 au:{
  title:['把品牌色移到可換的套環','Put the brand colour on a sleeve'],focus:/sleeve|collar|removable band/i,
  request:['用年度預估爭取首批降價，餘蓋只代存。','A first-lot discount against a forecast, with storage only.'],
  probe:'If the brand colour changes, who pays for the unused lids?',
  offer:'Could we test a standard lid with a removable branded sleeve instead of banking custom lids?',
  push:['We can store the lids. Are you asking us to own them as well?','我們能保管瓶蓋。也要我們買下嗎？'],
  catch:['Would the sleeve stay secure after washing, and could we see the colour on a sample?','套環洗後會鬆嗎？能先看實際顏色嗎？'],
  ask:'Could your brand team approve a wash-tested sleeve before we revisit the discount?',
  english:['用 standard lid with a branded sleeve 說明改動，別把代存寫成買斷。','Specify a “standard lid with a branded sleeve”. Storage is not ownership.'],
  owner:['品牌方核色與洗測，採購確認套環起量、換色費和舊蓋責任。','Brand to approve colour and wash test. Purchasing to settle sleeve MOQ, changes and existing lids.'],
  calc(p,t){
   const discount=165*p.a
   return model(choice(t('套環單價','Sleeve cost'),[0.4,0.8,1.2],' USD'),choice(t('套環起訂','Sleeve MOQ'),[300,500,1000]),(price,n)=>{
    const spend=price*n,old=p.maker?0:560*(p.event?1:1-p.b/2)
    return [t('折讓與套環','Discount + sleeves'),usd(discount+spend),[[t('首批折讓','Discount'),discount],[t('套環總額','Sleeves'),spend],[t('原餘蓋淨額','Net spare lids'),old]],
     usd(discount)+' + '+n+' × '+usd(price)+' · '+t('餘套環 ','Extra sleeves ')+(n-300),
     t('投產前且通用蓋同價才可比，未計打樣費。','Before production only. Same lid cost assumed, samples excluded. ')+
     (spend<old?t('少支出 ','Spend falls by ')+usd(old-spend):t('未節省，差額 ','No saving. Difference ')+usd(spend-old))]
   })
  }
 },
 'tools-us':{
  title:['換報價條件，重算兩本帳','Requote FOB, check both sides'],focus:/\bFOB\b|forwarder|freight collect/i,
  request:['每組 DDP 28 美元，要求賣方分攤一半關稅。','US$28 DDP and a request for half the duty.'],
  probe:'Which costs should we compare before we agree on the duty split?',
  offer:'Could we compare an FOB quote using your forwarder with the current DDP proposal, subject to broker review?',
  push:['My team needs a landed figure. How long can you hold that quote?','團隊需要到倉成本。報價能保留多久？'],
  catch:['If we arrange freight, who checks the import costs before my team signs?','若由我們安排運輸，簽核前誰核對進口費用？'],
  ask:'Could your broker confirm the importer and charges before we set a quote validity window?',
  english:['用 compare an FOB quote 開啟比較。FOB 與 DDP 不能只看報價。','Say “compare an FOB quote”. Compare equivalent scope before discussing price.'],
  owner:['請報關行核對產地、稅則和進口人，財務確認匯率效期。','Broker to verify origin, classification and importer. Finance to confirm the FX window.'],
  calc(p,t){
   const fx=[32,30.5,29.5][worksheetTerms('tools-us',p).mode]
   return model(choice(t('試談 FOB','FOB proposal'),[18,20,22],' USD'),choice(t('買方另付／組','Buyer extras'),[7,9,11],' USD'),(price,extra)=>{
     const cost=470.4/fx,rate=(price-cost)/price*100
     return [t('FOB 示範貢獻率','FOB contribution'),pct(rate),[[t('製造＋出口前','Cost basis'),cost],[t('我方報價','FOB quote'),price],[t('買方估算','Buyer total'),price+extra]],
     'NT$470.40 ÷ '+fx+' = '+usd(cost)+' · '+t('買方另付含運、稅及當地費用假設。','Extras assume freight, duty and local costs.'),
     (rate<15?t('低於 15% 示範底線。','Below the 15% sample floor. '):t('達示範門檻，仍待核准。','Above the demo floor, pending approval. '))+t('請按同一交付地點核對，非實際稅率。','Match the delivery point. No actual tariff is assumed.')]
   })
  }
 }
}
const choice=(label,options,suffix='')=>({label,options,suffix})
const model=(x,y,calc)=>({x,y,calc})
export function caseC(room,trial,t){
 const c=cases[room.id],base=room[room.primary]
 const {x,y,calc}=c.calc(base,t)
 const i=trial.x??(room.id==='jp'?0:1),j=trial.y??1
 if(x.options[i]==null||y.options[j]==null)throw RangeError('Invalid scenario')
 const [label,value,bars,math,advice]=calc(x.options[i],y.options[j])
 const detail=[x,y].map((k,n)=>k.label+' '+k.options[n?j:i]+k.suffix).join(' · ')
 return {c,label,value,bars,math,advice,detail,x,y,day:value,note:'C · '+detail+' → '+label+' '+value+t('（試算，未核准）',' (simulation, not approved)')}
}
export function practice(id,round){
 const c=cases[id]
 return [c.probe,c.offer,c.ask,'What would need to be in writing before we proceed?', 'Let’s keep the outstanding points open for review.'][round]
}
export function judge(id,history,text,original){
 const c=cases[id],risk=original.tag==='risk'||/\b(guarantee|we will|no problem|we confirm|deal done)\b/i.test(text)&&!/cannot|subject to|not yet/i.test(text)
 const proposing=c.focus.test(text),seen=history.some(h=>c.focus.test(h.seller))
 const end=history.length===4
 if(!end&&!risk&&!proposing&&!seen&&original.tag==='check'&&id!=='ae'&&text!==c.probe)return original
 const line=end?['I’ll take this back for review. The terms are still open.','我會帶回去討論，條件還沒定案。']:risk?['Can I put that commitment in writing for our team?','我能把這項承諾寫進內部文件嗎？']:proposing?c.catch:seen?['Who should sign off before either of us proceeds?','雙方往下走之前，應該由誰簽核？']:c.push
 return {...original,en:line[0],zh:line[1],face:end?'neutral':risk?'skeptical':proposing?'open':'neutral',tag:risk?'risk':proposing?'conditional':'check',
 english:risk?['這句可能被當成承諾。先提出條件。','This can sound binding. Add a condition.']:c.english,commercial:c.owner,better:proposing||seen?c.ask:c.offer}
}
export function debrief(id,turns,t){
 const c=cases[id],spoken=turns.find(h=>c.focus.test(h.seller))
 return [[t('買家原先想要','Original request'),t(...c.request)],
 [t('你談到的交換','Your exchange'),spoken?spoken.seller:t('對話未辨識到第三案，試算仍屬私人筆記。','No third option detected in the conversation. Private calculations remain private.')],
 [t('尚未換到的條件','Still open'),t(c.catch[1],c.catch[0])],
 [t('下一步','Next step'),t(...c.owner)]]
}

// The examples are explicit on standalone links. A real handoff always wins.
export function example(id){
 const values={de:[0,1,0],us:[0,1,0],sg:[1,0,0],jp:[0,0,0],au:[0,1,0],'tools-us':[0,1,1]}
 const [maker,a,b]=values[id]??[]
 const A=id==='ae'?{mill:0,qty:300,price:24,deposit:20,delay:0,fault:0}:{maker,a,b,event:0}
 const B=id==='ae'?{...A,mill:1}:{...A,maker:1-maker}
 return {version:1,id,primary:'A',A,B}
}

function alternative(id,p){
 switch(id){
 case 'jp':return 'Could you confirm the minimum for each colour before we settle the mix?'
 case 'au':return p.maker?'Would a standard lid be acceptable after colour approval?':'Who would pay for the unused lids if the programme ends?'
 case 'ae':return p.mill?'Could we review a shorter run before committing to a date?':'Could we clarify responsibility for any surplus rolls?'
 case 'sg':return p.maker?'Could we pool firm orders using the same pattern?':'Could we check the stock pocket with your tablet first?'
 case 'de':return 'Could we test a '+(p.maker?279:270)+' cm panel after washing before committing to a length?'
 case 'tools-us':return p.maker?'Could we set a validity window for a dollar quote?':'How would we review the currency risk if the rate moves?'
 case 'us':return p.maker?'Could your warehouse accept a single batch of wheel kits?':'How would we verify each claim before sending a kit?'
 }
}
export function board(room,trial,t){
 const id=room.id,{c,x,y,label,value,detail,bars,math,advice}=caseC(room,trial,t)
 const chosen=trial.focus
 const planCard=key=>{
   const item=key==='C'?{label,value,note:t('尚待核實','Unverified')}:summary(id,room[key],t)
   return `<button data-lane="${key}" aria-pressed="${key===chosen}"><small>${key}　${key==='C'?t('試談','WHAT IF'):key===room.primary?t('主案','LEAD'):t('備案','RESERVE')}</small><strong>${item.value}</strong><span>${item.label}</span><em>${item.note}</em></button>`
 }
 const group=(key,k)=>`<div class="pc-pick"><b>${k.label}</b><div class="choices" role="group" aria-label="${k.label}">${k.options.map((opt,i)=>`<button data-${key}="${i}" aria-pressed="${i===(trial[key]??(id==='jp'&&key==='x'?0:1))}">${opt}${k.suffix}</button>`).join('')}</div></div>`
 const minimum=room[room.primary].maker?100:150
 const max=Math.max(...bars.map(b=>b[1]),id==='jp'?minimum+15:0)
 const range=(v)=>Number(((v-250)*8).toFixed(2))
 const figures=id==='de'?`<div class="pc-scale"><div>250 cm <b>${t('允收','Accept')} 268–272</b> 287.5 cm</div>
   <svg viewBox="0 0 300 27" preserveAspectRatio="none" aria-hidden="true">
    <rect x="144" width="32" height="27" fill="#98cfc0"/>
    <path d="M0 20H300" stroke="#889898"/>
    ${Array.from({length:38},(_,n)=>`<path d="M${8*n} 20v${n%5?3:7}" stroke="#6e8485"/>`).join('')}
    <rect x="${range(bars[0][1])}" y="8" height="8" rx="1" width="${Math.max(1,range(bars[2][1])-range(bars[0][1]))}" fill="#994726"/>
    <path d="M160 0V27" stroke="#13443f" stroke-width="1.3"/>
   </svg><p>${t('綠底是公差，銅線是試算結果。','Green is tolerance. Copper is the estimated range.')}</p></div>`:bars.map(([title,v],i)=>`<div class="pc-row"><span>${title}</span><svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="9" rx="2" fill="#d8e0df"/><rect width="${200*v/max}" height="9" rx="2" fill="${(id==='jp'?['#3b98bf','#cb6657','#25907c']:['#1a6962','#bf8741','#325573'])[i]}"/>${id==='jp'?`<path d="M${200*minimum/max} 0v10" stroke="#092d38" stroke-width="2"/>`:''}</svg><b>${id==='tools-us'?usd(v):id==='de'?cm(v):v}</b></div>`).join('')
 const sentence=chosen==='C'?c.offer:alternative(id,room[chosen])
 const inherited=room[room.primary].event||room[room.primary].fault
 return `<p class="pc-note">${t('改一項條件，看看能換回什麼。只有你看得到試算。','Change a term and see what you gain. Only you can see these figures.')}</p>
  <div class="pc-plans pc-seven">${room.A?planCard('A'):''}${planCard('B')}${planCard('C')}</div>
  <div class="pc-columns"><section>
    <small>PLAN C　/　${t('換個條件試試','CHANGE A TERM')}</small>
    <h3>${t(...c.title)}</h3>
    ${group('x',x)}${group('y',y)}
    <div class="pc-graph" aria-live="polite">${figures}<p>${math}</p></div>
    <div class="pc-result"><b>${label}　${value}</b><p>${advice}</p></div>
    ${inherited?`<p class="fine">${t('主案異常仍待另查，此試算不能解除。','The original exception still requires separate review.')}</p>`:''}
  </section><section class="pc-coach">
   <small>COMMERCIAL　/　${t('先問清楚','ASK FIRST')}</small><h3>${t(c.catch[1],c.catch[0])}</h3>
   <p>${t(...c.owner)}</p>
   <small>ENGLISH　/　${t('試談','PROPOSAL')} ${chosen}</small>
   <blockquote lang="en">${sentence}</blockquote>
   <p>${chosen==='C'?t(...c.english):t('先確認這一案的限制。改選 C 可試另一種交換。','Test this option first. Select C to practise an alternative.')}</p>
   <button class="primary" id="usePlan">${t('帶回草稿，不送出','Use as draft only')} →</button>
   <button id="otherAngles">${t('回到教練與原試算','Coaches & original figures')}</button>
  </section></div>`
}
export const titleC=(id,t)=>t(...cases[id].title)
