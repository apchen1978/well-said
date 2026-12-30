import {ranges,validScenario} from './radar-terms.js'
import {checkedRoom,worksheetTerms} from './deal-ticket.js'
const wanted=new URLSearchParams(location.search).get('buyer')
export const market=wanted===null||wanted==='au'?'au':Object.hasOwn(ranges,wanted)?wanted:null
// Only the explicit opener gets a readiness signal. Detach it after the one-off transfer.
const local=location.origin==='http://127.0.0.1:49742'
export const radar=local?'http://127.0.0.1:49741':'https://paulstradecraft.com'
export function checked(b){
  if(!market||!b)return null
  const other=market!=='au'
  if(other?(!validScenario(b)||b.caseId!==market):b.caseId!==undefined||!['0','5','10'].includes(b.cut)||!Number.isInteger(b.share)||b.share<0||b.share>100)return null
  const copy=other?{caseId:b.caseId,mode:b.mode,value:b.value}:{cut:b.cut,share:b.share}
  for(const key of ['when','check','hold','question']){
    if(typeof b[key]!=='string'||b[key].length>360||(key!=='question'&&!b[key].trim()))return null
    copy[key]=b[key]
  }
  if(b.room!==undefined){
    const room=checkedRoom(market,b.room)
    if(!room||Object.entries(worksheetTerms(market,room[room.primary])).some(([k,v])=>copy[k]!==v))return null
    copy.room=room
  }
  return copy
}
export function connect(onStart,onStatus){
  const source=window.opener
  if(!source)return
  function detach(){
    clearTimeout(timer)
    window.removeEventListener('message',receive)
    window.opener=null
  }
  function receive(e){
    if(e.origin!==radar||e.source!==source||e.data?.v!==1||e.data.type!=='mia:start'||e.ports.length!==1)return
    detach()
    const port=e.ports[0], brief=checked(e.data.brief)
    if(!brief){port.close();onStatus('lost');return}
    port.onmessage=({data})=>{
      if(data?.v!==1||!['mia:received','mia:cancel'].includes(data.type))return
      onStatus(data.type==='mia:received'?'received':'lost')
      port.close()
    }
    onStart(brief,port)
  }
  const timer=setTimeout(()=>{detach();onStatus('lost')},6500)
  window.addEventListener('message',receive)
  source.postMessage({type:'mia:ready',v:1,deal:1},radar)
}

// Fixed synthetic AU label order. Cents, same rounding as the TradeRadar reference.
// 300 × $11, included first-lot costs $2,550, 700 unused lids at $0.80 each.
export function figures(cut,share){
  const price=1100,qty=300,writeOff=700*80
  const base=qty*price-255000-writeOff
  const discount=qty*(price-Math.round(price*(100-Number(cut))/100))
  const recovery=Math.round(writeOff*share/100)
  return {base,discount,recovery,left:base+recovery-discount,delta:recovery-discount}
}
