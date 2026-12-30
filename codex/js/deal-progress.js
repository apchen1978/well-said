// An orientation aid, not a record of completed work or an approval.
export function progress(step,zh){
  const labels=zh?['找買家','找工廠','談條件','算資金','守利潤','做決策']:['Buyer','Factory','Terms','Funding','FX','Brief']
  const label=zh?'交易旅程':'Deal journey'
  return `<div class="dj-rail" role="list" aria-label="${label}">${labels.map((text,i)=>
    `<div role="listitem" ${step===i+1?'aria-current="step"':''}><b>0${i+1}</b>${text}</div>`).join('')}</div>`
}