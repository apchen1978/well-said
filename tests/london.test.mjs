import test from 'node:test'
import assert from 'node:assert/strict'
import {checkedRoom,summary,ukWork,worksheetTerms} from '../codex/js/deal-ticket.js'
import {splitRun,londonReply,splitLine} from '../codex/js/london.js'
import {table,reply} from '../codex/js/buyer-table.js'
import {publicPrompt,parseBuyer} from '../codex/js/mia-engine.js'
const en=(z,e)=>e
const a={maker:0,a:1,b:0,event:0},b={...a,maker:1}
const offer={version:1,id:'uk',primary:'B',A:a,B:b}
test('Deal room · only whitelisted options on the right case can reach the coach',()=>{
  assert.deepEqual(checkedRoom('uk',{...offer,secret:'no',B:{...b,proof:[0],note:'no'}}),offer)
  for(const wrong of [{version:2},{id:'jp'},{primary:'C'},{B:null},{primary:'A',A:null},{A:{...a,event:2}},{B:{...b,maker:'1'}}])
    assert.equal(checkedRoom('uk',{...offer,...wrong}),null)
  assert.equal(checkedRoom('uk',{...offer,A:null}).A,null)
  assert.deepEqual(worksheetTerms('uk',b),{caseId:'uk',mode:2,value:50})
})
test('London · preserve A/B and price the delay only once',()=>{
  assert.equal(ukWork(a).ready,54)
  assert.equal(ukWork(b).ready,47)
  assert.equal(summary('uk',b,en).value,'Day 47')
  for(const [art,n,ready] of [[7,0,54],[7,3,51],[7,4,50],[7,7,47],[10,4,53],[14,7,54]]){
    assert.equal(splitRun(b,art,n).ready,ready)
    assert.equal(splitRun({...b,event:1},art,n).ready,ready+4)
  }
  assert.equal(splitRun(b,7,4).slack,0)
  assert.equal(splitRun({...b,a:0},7,7).slack,-2)
  assert.equal(splitRun(b,-1,3),null)
  assert.equal(splitRun(b,7,10),null)
  assert.equal(splitRun(b,14,4).ready,57)
})
test('London · pressure, conditional trade, rework and safe ending',()=>{
  const act=(q,h=[])=>londonReply(h,q,reply('uk',h,q))
  assert.equal(act('We guarantee delivery.').tag,'risk')
  assert.match(act('Could we approve the umbrella first?').en,/director/)
  assert.equal(act(splitLine).tag,'conditional')
  assert.match(act('Who pays for rework?',[{seller:splitLine}]).en,/procurement/)
  assert.equal(act(splitLine,Array(4).fill({seller:'Earlier'})).en,table('uk',en).end)
  const prompt=publicPrompt([],splitLine,{...table('uk',en),room:offer,check:'private-marker'})
  assert.ok(prompt.includes('Eleanor'))
  assert.doesNotMatch(prompt,/private-marker|Day 47|Day 54|primary|overlap/)
})
test('Ohio · Dave has the right buyer and keeps duty assumptions private',()=>{
  const c=table('tools-us',en)
  assert.equal(c.buyer,'Dave Miller')
  assert.deepEqual([0,1,2].map(m=>c.amount(m,50).metric),['17.21%','14.63%','12.77%'])
  assert.equal(reply('tools-us',[],'Yes.').tag,'risk')
  const prompt=publicPrompt([],'Could we discuss validity?',c)
  assert.match(prompt,/Dave Miller/)
  assert.doesNotMatch(prompt,/Mia Lawson|15%|spare lids/)
  assert.equal(parseBuyer('We agree to pay.\n我們會付款。',c),null)
})
