import {test} from 'node:test'
import assert from 'node:assert/strict'
import {objects,initial,decision,validPick,samePick} from '../codex/js/table-model.js'
import {studyAnswer} from '../codex/js/table-session.js'
import {publicPrompt} from '../codex/js/mia-engine.js'
const en=(_,s)=>s
test('Only bounded scenario choices. Recalculate each quote, with the ledger kept private',()=>{
  assert.equal(validPick('__proto__',[0,0]),false)
  for(const {id,buyer} of objects){
    for(const bad of [null,[-1,0],[99,1],[0,0.5],['1',0],[0,1,2],[0,0,'secret'],Array(2)])assert.equal(validPick(id,bad),false)
    const {fields}=decision(id,initial[id],en)
    fields[0][1].forEach((_,a)=>fields[1][1].forEach((_,b)=>{
      const x=decision(id,[a,b],en)
      const prompt=publicPrompt([],x.reply,{buyer,product:id,opening:x.ask,persona:'Buyer'})
      assert.ok(prompt?.includes(x.ask.en),id+' '+x.reply)
      assert.ok(!prompt.includes(x.note))
      assert.ok(!prompt.includes(x.line))
      assert.ok(!prompt.includes('470.40'))
      assert.equal(samePick([a,b],[a,b]),true)
      const refused={tag:'risk',en:'Not agreed'}
      assert.equal(studyAnswer(id,[],'Guaranteed',refused,x),refused)
      assert.ok(studyAnswer(id,[],x.reply,{},x).en.endsWith('?'))
    }))
  }
})
