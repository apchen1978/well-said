import {test} from 'node:test'
import assert from 'node:assert/strict'
import {example,caseC,practice,judge,debrief} from '../codex/js/alternatives.js'
import {plan,summary} from '../codex/js/deal-ticket.js'
import {table} from '../codex/js/buyer-table.js'
import {publicPrompt} from '../codex/js/mia-engine.js'
const en=(_,e)=>e
const expected={ae:'US$5,190',de:'268.27–271.05 cm',us:'US$70',sg:'Short 0',jp:'300',au:'US$565','tools-us':'22.89%'}
for(const [id,value] of Object.entries(expected)){
 test('Scenario C · '+id+' · switch assumptions without modifying the base or leaking notes',()=>{
  const room=example(id),before=JSON.stringify(room)
  assert.deepEqual(plan(id,room.A),room.A)
  assert.equal(caseC(room,{},en).value,value)
  for(const primary of ['A','B'])for(let x=0;x<3;x++)for(let y=0;y<3;y++){
    const selected={...room,primary}
    const r=caseC(selected,{x,y},en),z=caseC(selected,{x,y},a=>a)
    assert.ok(r.bars.every(b=>Number.isFinite(b[1])))
    assert.deepEqual(r.value.match(/[\d.]+/g),z.value.match(/[\d.]+/g))
    assert.doesNotMatch(r.note,/NaN|undefined/)
  }
  assert.equal(JSON.stringify(room),before)
  assert.ok(summary(id,room.B,en))
  const h=[]
  for(let i=0;i<5;i++){
    const seller=practice(id,i),r=judge(id,h,seller,{})
    if(i===1)assert.equal(r.tag,'conditional')
    h.push({...r,seller})
  }
  assert.match(h[4].en,/still open/)
  assert.equal(debrief(id,h,en)[1][1],practice(id,1))
  const prompt=publicPrompt([],practice(id,1),id==='au'?null:table(id,en))
  assert.ok(prompt)
  assert.ok(!prompt.includes(caseC(room,{},en).note))
 })
}
test('One case: hub freight can cost more for just one claim',()=>{
 const base=example('us');base.A.a=0
 assert.equal(caseC(base,{x:0,y:1},en).value,'US$14')
 assert.equal(caseC(base,{x:1,y:1},en).value,'US$43')
})
test('The second colour cannot borrow from the third',()=>{
 const r=caseC(example('jp'),{x:2,y:2},en)
 assert.equal(r.value,'350')
 assert.match(r.advice,/Rebalance/)
})
