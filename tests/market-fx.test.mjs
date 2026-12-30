import test from 'node:test'
import assert from 'node:assert/strict'
import {validMarket,terms} from '../codex/js/market-fx.js'
test('Market and revision binding, distinct second turns, no private thresholds',()=>{
 const replies=new Set()
 for(const id of ['sg','ae','uk','de','au','us','jp']){
  const d={kind:'market',type:'market',v:1,id,revision:12,review:false,hold:false,event:false,delta:-17432,offer:2}
  assert.ok(validMarket(d,id,12))
  assert.ok(!validMarket(d,id,13))
  assert.ok(!validMarket(d,'tools-us',12))
  assert.ok(!validMarket({...d,offer:101},id,12))
  assert.ok(!validMarket({...d,hold:true},id,12))
  const a=terms(d)
  assert.match(a.ask,/2%/)
  assert.doesNotMatch(JSON.stringify(a),/17432|TWD|NT\$/)
  assert.notEqual(a.ask,terms({...d,review:true}).ask)
  assert.doesNotMatch(terms({...d,offer:null,hold:true}).ask,/%/)
  replies.add(a.reply)
 }
 assert.equal(replies.size,7)
})