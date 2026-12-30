import {accepts,concedes,promisesDate} from './negotiation-rules.js'
import {publicPrompt,parseBuyer} from './mia-engine.js'

const roles={
 hotel:[
  ['Our rooms open on a fixed date. How will you protect the first check-in?','開幕日已定。第一批住客入住前，怎麼確保房間備好？','If we prioritise the opening floor, could the remaining rooms follow later?','Which sizes do you need before the first guests arrive?','Give me the room list by size. Who will pay for the second delivery?','請按尺寸給我房間清單。第二批運費誰付？'],
  ['The lamination line is booked. What can you freeze today?','貼合線已排滿。你今天能先定下哪些規格？','If we use stock white fabric, could you bring the first run forward?','Could you send the wash report for this exact laminate?','Stock white may help. Would you freeze the sizes before we reserve a slot?','庫存白布或許可行。排產前能先鎖定尺寸嗎？']],
 tea:[
  ['Our cafés want a small launch. Can we reorder the same blend?','門市想先小量試賣。補貨時能維持同一配方嗎？','If we retain a reference sample, could you commit to a first release?','Who signs off on the blend and the printed pouch?','We could test a short run. What happens if the next lot tastes different?','可以討論短批試賣。下一批風味有差異，怎麼處理？'],
  ['The tea is available. The printed film is the constraint.','茶葉有貨，卡在印刷包材。','If we switch to plain pouches with labels, could you reduce the minimum?','Can you link each packing run to its original tea lot?','Plain pouches could work. Who would own any unused labels?','可以考慮素袋加貼標。剩餘標籤由誰承接？']],
 bath:[
  ['Our label has to match the yarn. How will you document the blend?','標籤要和紗線一致。你會怎麼證明混紡成分？','If we send a fibre breakdown first, could you allow time for inspection?','Would you accept bamboo viscose blended with cotton?','Show me the exact fibre wording. Can I see a washed sample before sign-off?','請給我確切的成分名稱。核准前能看水洗樣嗎？'],
  ['A different yarn changes the weaving schedule. Which specification takes priority?','換紗線會影響排織。哪項規格優先？','If we keep the current yarn, could you hold a loom slot pending our test?','Can you document the fibre ratio and washed weight for this lot?','I can check the loom schedule. When will you release the approved lab sample?','我可以查排織時間。你何時能提供核准的實驗室樣品？']],
 custom:[
  ['What can you offer without putting our launch at risk?','在不影響上市的前提下，你能提出什麼方案？','If we reserve the first batch, could you give us a delivery window?','Which specification needs written approval first?','What would arrive first, and what can you put in writing?','哪一批先到？哪些能寫進條款？'],
  ['Small runs take line time too. What flexibility do you have?','小單也占產線。你能彈性調整哪個條件？','If we standardise the packaging, could you lower the minimum run?','Which operation controls your lead time?','What can you standardise, and who covers unused materials?','可以統一哪些規格？餘料由誰負擔？']]
}
export function role(x,i){
 const [en,zh,trade,check,reply,translation]=roles[x.kind][i]
 const qty=i?x.base.moq:x.qty,days=i?x.base.make:x.base.days
 const intro=i?'Our minimum is '+qty+' units. Production takes '+days+' days. ':'We need '+qty+' units within '+days+' days. '
 return {opening:{en:intro+en,zh:(i?'起訂 '+qty+' 件，備貨 '+days+' 天。':'我們要 '+qty+' 件，限 '+days+' 天內到貨。')+zh},trade,check,reply,translation}
}
export function intent(text){
 const firm=/\b(?:we|i)(?:'ll| will| shall)\s+(?:deliver|ship|dispatch|pay|cover|guarantee)\b/i.test(text)&&!/\b(?:if|subject to|provided|unless|cannot|can't|not)\b/i.test(text)
 if(firm||accepts(text)||concedes(text)||promisesDate(text)||/保證|沒問題|我同意|we guarantee/i.test(text))return 'promise'
 if(/\b(if|provided|subject to|in exchange|in return)\b|假如|如果|前提/i.test(text))return 'trade'
 if(/\?|？|evidence|certificate|report|證明|查核/i.test(text))return 'check'
 return 'unclear'
}
export function answer(r,i,count,text){
 const type=intent(text)
 if(type==='promise')return ['Please put that promise in writing. Who authorised it?','請把這項承諾寫下來。誰核准的？']
 if(count===4)return ['Let’s record the open points. We still need written approval.','先記下未決事項，還需要書面核准。']
 if(type==='unclear')return ['I need a concrete next step. What can you verify, and by when?','我需要具體下一步。你能查什麼、何時回覆？']
 if(type==='check')return i?['I can ask production. Which document should I request for this lot?','我可以問生產部。這一批要調哪份文件？']:['I need to check with purchasing. What would change in your offer?','我要跟採購確認。這會怎麼影響你的方案？']
 if(count===0)return [r.reply,r.translation]
 return (i?[
  ['Would you freeze the design before we order material?','下單買料前能先鎖定設計嗎？'],
  ['What happens to the excess material if you cancel?','若取消，剩餘材料怎麼處理？'],
  ['Which inspection must we pass before shipment?','出貨前要通過哪項驗收？']
 ]:[
  ['Can you separate the first delivery from the balance?','首批和餘量能分開交貨嗎？'],
  ['Who covers the extra charge if the schedule slips?','延誤造成的額外支出誰負責？'],
  ['What will you submit for our final review?','你會提供哪些資料給我們做最後審查？']
 ])[count-1]
}
export function coach(r,text,t){
 const type=intent(text)
 return type==='promise'?t('這句可能被當成承諾。試用 “subject to written approval” 保留核准條件。','This may sound binding. Add “subject to written approval”.'):
 type==='trade'?t('交換條件清楚。下一句只問一件能核對的事。','Clear exchange. Follow it with one verifiable question.'):
 type==='check'?t('先查明條件，再用 “If …, could you …?” 換取讓步。','Now frame an exchange with “If …, could you …?”'):
 t('說清楚你能做什麼，以及要對方交換什麼。','Name your offer and what you need in return.')
}
// Only the selected table's public conversation reaches this function.
export function tablePrompt(kind,i,r,turns,text){
 if([text,...turns.map(turn=>turn.seller)].some(s=>/[$€£¥]|\d[.,]\d|\b(?:usd|ntd|twd|quote is|supplier price|buyer cap|profit)\b|報價|售價|上限|出廠價|利潤/i.test(s.normalize('NFKC'))))return null
 const actor=i?'factory export manager':'purchasing manager'
 const product=['hotel mattress protectors','Taiwan oolong tea bags','bath towels','an unnamed product. Ask for public specs before discussing changes'][['hotel','tea','bath','custom'].indexOf(kind)]
 const p=publicPrompt(turns,text,{buyer:actor,product,opening:r.opening,persona:'English negotiation rehearsal. You are the '+actor+'. '+(i?'Protect capacity and ask for a concession.':'Protect the launch date and request evidence.')})
 return p?.replaceAll('Buyer: ',actor+': ').replaceAll('Seller: ','Trader: ')||null
}
export function checkedReply(raw,r){
 const result=parseBuyer(raw,{opening:r.opening})
 if(!result||/we (?:will|can) (?:ship|deliver|produce|meet)|保證|確認出貨|接受訂單/i.test(raw))return null
 return result
}

export function proposalLine(x,terms,i){
 const b=x.base
 if(i){
  if(b.moq!==terms.moq)return 'If we simplify the packaging, could you quote a minimum of '+terms.moq+' units and itemise the setup fee?'
  if(b.make!==terms.make)return 'Could you check a '+terms.make+'-day production slot and quote the rush fee separately, subject to sample approval?'
  if(b.unit!==terms.unit)return 'If we keep the specification unchanged, could you review your unit price and confirm how long it would hold?'
  if(x.kind==='bath')return 'Could you send the fibre test scope and confirm whether the fee includes a retest?'
  return 'Could you itemise the extra charges and confirm what needs to be signed off before production?'
 }
 if(terms.days!==b.days)return 'If we prioritise the first release, could you allow '+terms.days+' days for final delivery, subject to inspection?'
 if(terms.price!==b.price)return 'If we keep the initial lot small, could you share the setup charge on the first release?'
 return 'Could you confirm which items must arrive first and who can sign off on a revised schedule?'
}