import test from 'node:test'
import assert from 'node:assert/strict'
import {routeTicket,lines} from '../codex/js/order-coach.js'
import {example} from '../codex/js/alternatives.js'

test('Seven buyer tickets retain the selected lead and exclude notes and approvals',()=>{
  const asks=new Set()
  for(const id of ['uk','jp','sg','us','de','ae','tools-us']){
    const room=id==='uk'?{id,A:{a:1,b:1,maker:0,event:0},B:{a:0,b:1,maker:1,event:1}}:example(id)
    for(const primary of ['A','B']){
      const source={...room,primary,[primary]:{...room[primary],key:'private',approved:true}}
      const choice=routeTicket(source,{art:10,overlap:3,x:2,y:0,hold:'sensitive'})
      assert.deepEqual(choice.p,room[primary])
      assert.deepEqual([choice.x,choice.y],id==='uk'?[10,3]:[2,0])
      assert.deepEqual(Object.keys(choice).sort(),['base','id','p','type','v','x','y'])
      const talk=lines(choice,z=>z)
      asks.add(talk.ask)
      assert.notEqual(talk.next,talk.ask)
      assert.notEqual(talk.rule,lines(choice,(z,e)=>e).rule)
    }
  }
  assert.equal(asks.size,7)
  assert.equal(routeTicket(example('au'),{}),null)
  assert.equal(routeTicket({...example('de'),primary:'B',B:null},{}),null)
})