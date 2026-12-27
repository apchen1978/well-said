import test from 'node:test'
import assert from 'node:assert/strict'
import {table,reply} from '../codex/js/buyer-table.js'
import {publicPrompt,parseBuyer,askGemini} from '../codex/js/mia-engine.js'

const cases = {ae:'US$108',de:'261.9 cm',us:'US$140',sg:'0',jp:'450',uk:'54 days'}
for(const [id,metric] of Object.entries(cases)){
  test(id+' · buyer, objections, five rounds and private notes',async t=>{
    const c=table(id,(_,en)=>en)
    assert.equal(c.amount(0,c.r.start).metric,metric)
    assert.equal(reply(id,[],'No problem.').tag,'risk')
    assert.equal(reply(id,[],'No problem.').en,c.risk)
    assert.equal(reply(id,[],'Tell me more.').en,c.pressure)
    assert.equal(reply(id,[],c.counter).tag,'conditional')
    const trace=[]
    for(const q of c.suggest){
      const result=reply(id,trace,q)
      assert.ok(result.en&&result.zh&&result.commercial.every(Boolean))
      assert.ok(!result.en.includes('Mia'))
      trace.push({seller:q,...result,hold:'do-not-share'})
    }
    assert.equal(trace[4].en,c.end)
    const prompt=publicPrompt(trace.slice(0,1),'Could we check that?',{...c,hold:'do-not-share'})
    assert.ok(prompt?.includes(c.buyer)&&prompt.includes(c.opening.en))
    t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'local mock'}]}}]})}))
    assert.equal(await askGemini(prompt,'TEST-ONLY'),'local mock')
    assert.ok(!/do-not-share|Mia Lawson|spare lids/.test(prompt))
    assert.equal(parseBuyer('We agree to pay.\n我們會付款。',c),null)
    assert.equal(parseBuyer('Could you send 99999 units?\n可以寄來嗎？',c),null)
    assert.ok(parseBuyer('Could we review the proposal?\n能先看看提案嗎？',c))
  })
}
