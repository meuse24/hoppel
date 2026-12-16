const {test}=require('node:test')
const assert=require('node:assert/strict')
const {goal,hearts,improve,nextPlot,restoreVillage}=require('../src/domain/village.js')

test('legacy pickups count once and remain independent of outfit resets',()=>{
 const village=restoreVillage(null,74)
 assert.equal(hearts(village.pickups,5,2,{classic:3,dream:1}),13)
 village.pickups++
 for(const total of [0,75,750]){
  const loaded=restoreVillage(JSON.parse(JSON.stringify(village)),total)
  assert.equal(hearts(loaded.pickups,0,0,{}),3)
 }
})
test('building requires the threshold, uses no hearts and upgrades each home once',()=>{
 const v=restoreVillage(null,0)
 assert.equal(nextPlot(v),1)
 assert.equal(improve(v,1,1),false)
 assert.equal(improve(v,1,2),true)
 assert.equal(nextPlot(v),0)
 assert.equal(improve(v,0,4),true)
 assert.equal(improve(v,0,100),false)
 assert.equal(nextPlot(v),2)
 for(let i=0;i<7;i++)assert.equal(improve(v,nextPlot(v),35),true)
 assert.equal(goal(v,nextPlot(v)),Infinity)
 assert.equal(improve(v,nextPlot(v),35),false)
 assert.deepEqual(v.houses.map(h=>h.stage),[2,2,2,2,2])
})
test('invalid paint and stages cannot remove the cottage or corrupt other plots',()=>{
 const v=restoreVillage({pickups:-1,houses:[{stage:0,paint:4},{stage:9,paint:34},{stage:2,paint:0}]},25)
 assert.equal(v.pickups,25)
 assert.deepEqual(v.houses.slice(0,3),[{stage:1,paint:4},{stage:0,paint:1},{stage:2,paint:0}])
})
test('demo and benchmark cannot earn village pickups',()=>{
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem(){return null},setItem(){}}})
 const {session}=require('../src/application/session.js')
 const {connectGame}=require('../src/application/runtime.js')
 const {village,villagePickup}=require('../src/application/village.js')
 const before=village.pickups
 session.mode='demo'
 connectGame({benchmark:false},{})
 villagePickup()
 session.mode='play'
 connectGame({benchmark:true},{})
 villagePickup()
 assert.equal(village.pickups,before)
 connectGame({benchmark:false},{})
 villagePickup()
 assert.equal(village.pickups,before+1)
})
