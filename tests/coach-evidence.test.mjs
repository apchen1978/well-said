import test from 'node:test'
import assert from 'node:assert/strict'
import {coachEvidence} from '../codex/js/coach-evidence.js'

test('Each supported negotiation has a distinct bilingual decision check',()=>{
  for(const zh of [true,false]){
    const prompts=new Set()
    for(const id of ['uk','jp','ae','sg','us','de','au','tools-us']){
      const {question,answer}=coachEvidence(id,zh)
      assert.match(question,zh?/？$/:/\?$/)
      assert.ok(answer.length>16)
      prompts.add(answer)
    }
    assert.equal(prompts.size,8)
  }
})