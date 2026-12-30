import test from 'node:test'
import assert from 'node:assert/strict'
import {validOhio,cue} from '../codex/js/ohio-coach.js'
test('Only bounded updates reach the coach and public lines exclude financial details',()=>{
  const d={type:'ohio',kind:'ohio',v:1,revision:1,requested:3,offer:2,pass:false,review:false,stage:2,delta:-19321}
  assert.ok(validOhio(d))
  for(const bad of [{offer:4},{offer:NaN},{pass:true},{review:'yes'},{delta:Infinity},{v:2}]){
    assert.ok(!validOhio({...d,...bad}))
  }
  assert.match(cue(d).ask,/2%/)
  assert.match(cue(d).reply,/two weeks/)
  assert.doesNotMatch(JSON.stringify(cue(d)),/19321|3%|TWD/)
  assert.doesNotMatch(cue({...d,offer:null}).ask,/%/)
  assert.match(cue({...d,review:true}).ask,/review the exchange rate/)
})