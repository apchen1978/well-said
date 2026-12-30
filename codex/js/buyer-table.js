import {brief} from './radar-briefs.js'
import {character} from './buyers.js'
import {ranges,evaluate,products} from './radar-terms.js'

// A condition earns a specific counter-question, not an automatic yes.
const voices={
  ae:{
    follow:['If I send two pattern numbers today, could you reserve those books until our buyer calls?','我今天給兩個花號，你能把這兩本留到採購來電嗎？'],
    lesson:['把 “free samples” 拆成 “sample books” 與 “freight collect”，費用就能分開談。','Separate “sample books” from “freight collect” so the cost of each is explicit.'],
    revise:'If we set two books aside, could your buyer review the sample fee before dispatch?'
  },
  de:{
    follow:['The fitter measures from the hook. Which two points would you mark on the drawing?','安裝師傅從掛鉤量起。你會把哪兩個量測點標在圖上？'],
    lesson:['“After washing” 還要接上洗程與量測點，驗收時雙方才能重做。','Qualify “after washing” with the cycle and measuring points so the test can be repeated.'],
    revise:'May we mark both measuring points on the drawing and sign off on the wash cycle together?'
  },
  us:{
    follow:['My stores can hold the kits. If a wheel is fitted locally, who handles the repair bill?','門市可以放輪組。在當地換輪，維修帳單交給誰？'],
    lesson:['“Parts only” 限定零件範圍，接著單獨問 postage 和 fitting。','Use “parts only” to define coverage, then ask separately about postage and fitting.'],
    revise:'Could we quote parts only and agree on a labour cap with your service team?'
  },
  sg:{
    follow:['The client has a tablet in a thick case. Can I send you the outside dimensions before I update the brief?','客戶的平板有厚保護套。我改提案之前先傳外尺寸給你，好嗎？'],
    lesson:['用 “subject to a fit check” 先保留現貨方案，別急著答應改版。','Keep the stock option open with “subject to a fit check” before promising a redesign.'],
    revise:'Could we list the stock option subject to a fit check, with a separate quote for a new pocket?'
  },
  jp:{
    follow:['Could the third colour stay on display as a sample until we see the first sales figures?','第三色能不能先放展示樣，等第一批銷售數字出來再談？'],
    lesson:['“On display” 是陳列。“On order” 才是已訂購。問清楚第三色是哪一種。','Distinguish “on display” from “on order” when discussing the third colour.'],
    revise:'Would the third colour be a display sample only, with no stock commitment yet?'
  },
  'tools-us':{
    follow:['Could we agree on a review date if the exchange rate moves?','匯率變動時，可以約定哪一天重談嗎？'],
    lesson:['把有效期接在 “subject to review” 後面，說清楚誰覆核。','Follow “subject to review” with a named reviewer and date.'],
    revise:'Could we agree a validity window after the broker checks the duty basis?'
  },
  uk:{
    follow:['If I move the umbrella review to this afternoon, what is the latest the bag proof can wait?','要是今天下午先審傘，包樣最遲可以等到哪一天？'],
    lesson:['“Ready to ship” 說的是備妥，別把它寫成 “delivered by”。','“Ready to ship” is a production milestone. Avoid turning it into “delivered by”.'],
    revise:'May we set separate dates for sample approval, readiness to ship and delivery?'
  }
}
const cn=a=>a,en=(_,b)=>b
const pair=(id,i,k)=>[brief(id,cn).lines[i][k],brief(id,en).lines[i][k]]
const reminders={
  ae:[/approv|sign|buyer|採購|簽/i,/buyer|sign|purchas/i,/budget|費|額度/i,/fee|charges?|pay|cost/i],
  de:[/wash|洗/i,/wash|cycle|dry/i,/panel|整片/i,/panel|finished/i],
  us:[/運|freight|postage/i,/freight|postage|shipping/i,/工資|labou?r/i,/labou?r|repair/i],
  sg:[/尺寸|dimensions|fit/i,/fit|dimensions|size/i,/進口|import/i,/import/i],
  jp:[/配色|colour/i,/mix|colour|color/i,/餘|庫存|stock/i,/extra|surplus|excess/i],
  'tools-us':[/import|進口/i,/import|broker/i,/匯率|valid/i,/fx|currency|valid/i],
  uk:[/簽|approv/i,/approv|proof|first/i,/到貨|arrival/i,/arrival|delivery|transit/i]
}
export function table(id,t){
  const c=brief(id,t),p=character(id,t)
  const r=ranges[id]
  const opening={en:c.mail.replace(/<\/?mark>/g,''),zh:c.zh}
  return {...c,...p,id,r,opening,lesson:t(...voices[id].lesson),product:t(...products[id]),
    demo:{when:c.lines[0][5],check:c.lines[0][6],hold:c.lines[0][7],question:'',mode:0,value:r.start},
    amount:(m,v)=>evaluate(id,m,v,t),
    suggest:[...c.lines.map(line=>line[2]),p.counter,'I’ll recap the open points for review. No terms are final yet.'],
    cue(rule,spoken){
      const notes=rule.check+' '+rule.hold,pat=reminders[id]
      const missing=c.lines.find((line,i)=>i<2&&pat[i*2].test(notes)&&!pat[i*2+1].test(spoken))
      return missing?missing[6]:c.notes[1]+' '+p.hold
    }
  }
}

export function reply(id,history,text){
  const c=table(id,en),z=table(id,cn)
  const q=text.toLowerCase().trim()
  const risk=/^(yes|sure|ok|agreed|deal|no problem)[.! ]*$|\b(?:i|we)(?: will|'ll|’ll| can| shall)? (?:promise|guarantee|confirm|agree|accept|pay|cover|deliver|ship|absorb|send|commit)\b|\b(?:guaranteed|no problem|free of charge)\b/i.test(q)&&!/(?:subject to|only if|can we|could we|cannot|not yet|until|before we)/i.test(q)
  const offer=q===c.counter.toLowerCase()||/provided|only if|subject to|in return|in exchange/i.test(q)
  const seen=history.some(h=>h.seller.trim().toLowerCase()===q)
  const exact=c.lines.findIndex(a=>a[2].toLowerCase()===q)
  const i=exact>=0?exact:c.lines.findIndex(a=>a[1].test(q))
  const voice=voices[id],tip=history.length%3
  const next=c.lines[(i+1)%3]
  let out
  if(risk)out={face:'skeptical',tag:'risk',en:c.risk,zh:c.riskZh,
    english:['這句聽起來像已經答應。改用 Could we… 並留出審核空間。','That sounds binding. Use “Could we…” and leave room for review.'],
    commercial:[z.hold,c.hold],better:c.counter}
  else if(offer)out={face:'open',tag:'conditional',en:voice.follow[0],zh:voice.follow[1],
    english:['條件說清楚後，再問由誰確認。','Keep the condition explicit and ask who can sign off.'],
    commercial:[z.hold,c.hold],better:voice.revise}
  else if(!seen&&i>=0)out={face:'open',tag:'check',en:c.lines[i][3],zh:c.lines[i][4],
    english:voice.lesson,
    commercial:pair(id,i,7),better:next[2]}
  else out={face:seen?'skeptical':'neutral',tag:'other',en:seen?voice.follow[0]:c.pressure,zh:seen?voice.follow[1]:c.pressureZh,
    english:seen?['換一個切入點，別重複同一句。','Change the angle instead of repeating the question.']:['把泛泛的回覆改成能回答的具體問題。','Turn a broad response into a specific question.'],
    commercial:pair(id,tip,6),better:c.lines[tip][2]}
  if(history.length===4)Object.assign(out,{face:'neutral',en:c.end,zh:c.endZh})
  return out
}

export function worksheet(c,t){
  return `<small>COMMERCIAL COACH</small><h3>${c.math}</h3>
    <p>${c.intro}</p><b>${c.setting}</b>
    <div id="routes" class="choices">${c.modes.map((s,i)=>`<button data-route="${i}">${s}</button>`).join('')}</div>
    <div class="bar"><label for="share">${c.slider}</label><output id="pct"></output></div>
    <input type="range" id="share" min="${c.r.min}" max="${c.r.max}" step="${c.r.step}">
    <div class="bar shortcuts"><button id="letter">${t('按來信','Original')}</button><button id="swap">${t('試另一案','Compare')}</button><button id="saved">${t('按準則快照','Saved figures')}</button></div>
    <div id="result" aria-live="polite"></div><p id="explain" class="fine"></p>
    <details><summary>${t('核對明細','Check breakdown')}</summary><dl id="detail"></dl></details>`
}
export function adjust(c,t,sim,r){
  const $=id=>document.getElementById(id)
  const alt={ae:[1,2],de:[2,3],us:[1,10],sg:[1,100],jp:[1,150],uk:[2,50],'tools-us':[1,50]}[c.id]
  function set(mode,value){
    Object.assign(sim,{mode,value})
    const a=c.amount(mode,value)
    for(const b of $('routes').children)b.setAttribute('aria-pressed',String(+b.dataset.route===mode))
    $('share').value=value
    $('pct').textContent=value+c.unit
    $('result').innerHTML=`<div class="bar"><span>${a.label}</span><strong>${a.metric}</strong></div><b>${a.delta}</b><p>${a.math}</p>`
    $('detail').innerHTML=a.rows.map(([label,v])=>`<div><dt>${label}</dt><dd>${v}</dd></div>`).join('')
    $('explain').textContent=a.lesson
  }
  $('routes').onclick=e=>{if(e.target.dataset.route)set(+e.target.dataset.route,sim.value)}
  $('share').oninput=e=>set(sim.mode,+e.target.value)
  $('saved').onclick=()=>set(r.mode,r.value)
  $('letter').onclick=()=>set(0,c.r.start)
  $('swap').onclick=()=>set(...alt)
  set(sim.mode,sim.value)
}
