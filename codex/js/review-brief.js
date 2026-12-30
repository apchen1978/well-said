import {checkedRoom} from './deal-ticket.js'

// Carry only enumerated room options. Never forward the five messages or notes.
export function reviewContext(room,{rounds,risk,fromRadar,drafted}){
  const clean=checkedRoom(room?.id,room)
  if(!clean||rounds!==5||![risk,fromRadar,drafted].every(v=>typeof v==='boolean'))return null
  return {type:'brief:review',v:1,room:clean,rounds,risk,fromRadar,drafted}
}
export function briefButton(box,t,open){
  const button=document.createElement('button')
  button.id='openDecision'
  button.textContent=t('查看一頁主管簡報','View executive brief')+' ↗'
  button.onclick=open
  box.querySelector('#learn').before(button)
}