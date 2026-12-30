import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewContext} from '../codex/js/review-brief.js'

test('Only completed practice with bounded plans reaches the executive brief',()=>{
  const p={a:1,b:0,event:0,maker:1}
  const room={id:'jp',primary:'B',version:1,A:null,B:{...p,key:'private',approval:true},memo:'private'}
  const status={rounds:5,fromRadar:true,drafted:true,risk:false,draft:'private'}
  assert.deepEqual(reviewContext(room,status),{type:'brief:review',v:1,room:{version:1,id:'jp',primary:'B',A:null,B:p},
    rounds:5,fromRadar:true,drafted:true,risk:false})
  assert.equal(reviewContext(room,{...status,rounds:4}),null)
  assert.equal(reviewContext(room,{...status,risk:'false'}),null)
  assert.equal(reviewContext({...room,primary:'A'},status),null)
  assert.equal(reviewContext({...room,B:{...p,maker:3}},status),null)
})