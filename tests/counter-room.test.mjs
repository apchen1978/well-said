import test from 'node:test'
import assert from 'node:assert/strict'
import {counter} from '../codex/js/counter-room.js'
import {checkOffer,checkReply,project,readTerm} from '../codex/js/counter-wire.js'
const ask={unit:1450,moq:500,setup:0,make:22,credit:0,spec:0,deposit:6000,collection:30,days:38,margin:40000}
test('Separate roles and hide the private target',()=>{
 const d=checkOffer({ask,hidden:true,qty:500,side:'factory',kind:'custom',guard:12345})
 assert.deepEqual(d.ask,{moq:500,setup:0,make:22,credit:0,spec:0})
 assert.equal(d.guard,undefined)
 assert.deepEqual(project('buyer',ask),{deposit:6000,collection:30,days:38})
 assert.equal(counter(d).unit,undefined)
 assert.equal(counter(d).moq,550)
 assert.equal(counter(d).setup,15000)
 assert.equal(counter(d).make,27)
 assert.equal(checkReply({terms:counter(d),move:'trade',source:'guided'},'factory'),null)
 assert.equal(project('factory',ask).unit,1450)
})
test('Changes reflect category leverage, never a real authorisation',()=>{
 const x={side:'factory',ask,qty:450}
 assert.equal(counter({...x,kind:'hotel'}).make,19)
 assert.equal(counter({...x,kind:'tea'}).moq,450)
 assert.equal(counter({...x,kind:'bath'}).spec,1)
 assert.equal(counter({...x,side:'buyer'}).deposit,4800)
 for(const value of ['-1','0','1.3','1e3',''])assert.equal(readTerm('moq',value),null)
 assert.equal(readTerm('deposit','100.01'),null)
 assert.equal(readTerm('setup','14.51'),1451)
 assert.equal(checkOffer({...x,kind:'bath',hidden:false,qty:-100}),null)
})