import test from 'node:test'
import assert from 'node:assert/strict'
import {proposal,validCoach} from '../codex/js/mia-funding.js'
import {example,caseC} from '../codex/js/alternatives.js'
test('Mia exports only Plan C terms, matching both lead plans and all sleeve levels',()=>{
  assert.equal(proposal(example('jp'),{}),null)
  for(const primary of ['A','B'])for(const x of [0,1,2])for(const y of [0,1,2]){
    const room={...example('au'),primary,private:'private note'}
    const lot=proposal(room,{x,y,key:'secret'})
    const c=caseC(room,{x,y},z=>z)
    assert.equal(lot.qty*lot.cents/100,c.bars[1][1])
    assert.equal(lot.cut*33,c.bars[0][1])
    assert.equal(lot.maker,room[primary].maker)
    assert.deepEqual(Object.keys(lot).sort(),['base','cents','cut','id','maker','qty','type','v'])
  }
})
test('Only bounded numeric feedback returns to coaching',()=>{
  const d={type:'coach',v:1,gap:229.75,pct:15,min:22.4,revision:1}
  assert.ok(validCoach(d))
  for(const change of [{pct:-1},{pct:101},{min:'15'},{gap:NaN},{v:0},{revision:-1}])assert.ok(!validCoach({...d,...change}))
})