import test from 'node:test'
import assert from 'node:assert/strict'
import {calc,readTicket,amounts} from '../codex/js/triangle-model.js'
import {role,intent,tablePrompt,checkedReply,answer,proposalLine} from '../codex/js/two-tables.js'
const ticket={label:'PrivateAlias',spec:'PrivateSpec',offer:'PrivateOffer',base:{price:1600,days:35,unit:1200,moq:300,make:32,transit:10,extra:24000},lane:'B',qty:300,proof:'unknown',kind:'hotel'}
test('Triangle · capped sales, excess once, unchanged proof and strict units',()=>{
 assert.deepEqual(calc(300,ticket.base),{arrival:42,balance:96000,tied:0,slack:-7})
 assert.equal(calc(300,{...ticket.base,moq:500}).tied,240000)
 assert.equal(calc(300,{...ticket.base,moq:500}).balance,-144000)
 assert.equal(readTicket({...ticket,other:'PRIVATE'}).other,undefined)
 for(const n of ['1',0,-1,NaN,1.2,Infinity,1000000])assert.equal(readTicket({...ticket,qty:n}),null)
 assert.equal(amounts({...ticket.base,make:-1}),null)
 assert.equal(amounts({...ticket.base,unit:2.5}),null)
})
test('Public prompt takes only one role and current dialogue. No quotes or private fields.',()=>{
 for(const kind of ['hotel','tea','bath','custom'])for(const i of [0,1]){
  const r=role({...ticket,kind},i)
  const prompt=tablePrompt(kind,i,r,[],r.check)
  assert.ok(prompt?.includes(r.opening.en))
  assert.ok(!prompt.includes(role({...ticket,kind},1-i).opening.en))
  assert.doesNotMatch(prompt,/PrivateAlias|PrivateSpec|PrivateOffer|1200|1600|24000/)
  for(const secret of ['USD 33','our price is 12.40','private note','a@example.org','our margin','api key','工廠底價'])assert.equal(tablePrompt(kind,i,r,[],secret),null)
  assert.equal(checkedReply('We guarantee delivery.\n保證明天交貨。',r),null)
  assert.equal(checkedReply('We need 9999.\n要 9999 個。',r),null)
  assert.ok(checkedReply('Which sizes come first?\n請問哪些尺寸優先？',r))
 }
})
test('Guided mode distinguishes firm commitments, conditional exchanges and questions',()=>{
 assert.equal(intent('We will deliver within 35 days.'),'promise')
 assert.equal(intent('If you approve the sample, could we split the shipment?'),'trade')
 assert.equal(intent('Could you confirm the date?'),'check')
 const r=role(ticket,0)
 assert.equal(new Set(['We will deliver within 35 days.','If you agree, could we split the shipment?','We will see.'].map(s=>answer(r,0,0,s)[0])).size,3)
 const c={...ticket.base,days:37,make:27}
 assert.match(proposalLine(ticket,c,1),/27-day/)
 assert.doesNotMatch(proposalLine(ticket,c,1),/37/)
 assert.match(proposalLine(ticket,c,0),/37 days/)
 assert.doesNotMatch(proposalLine(ticket,c,0),/27/)
})