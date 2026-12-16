const {test}=require('node:test')
const assert=require('node:assert/strict')
const writes=[]
let blocked=false
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
 getItem(){return null},
 setItem(key,value){
  if(blocked)throw Error('Storage unavailable')
  writes.push([key,JSON.parse(value).pickups])
 }
}})
const {session}=require('../src/application/session.js')
const {connectGame}=require('../src/application/runtime.js')
const {enterMode}=require('../src/application/play.js')
const {flushProgress}=require('../src/application/progress.js')
const village=require('../src/application/village.js')
connectGame({benchmark:false},{})

test('village batches pickups, saves hearts immediately and flushes once on pause',()=>{
 session.mode='play'
 for(let i=0;i<24;i++)village.villagePickup()
 assert.deepEqual(writes,[])
 village.villagePickup()
 assert.deepEqual(writes,[['hoppelVillage1',25]])
 village.villagePickup()
 assert(enterMode('pause'))
 flushProgress()
 assert.deepEqual(writes,[['hoppelVillage1',25],['hoppelVillage1',26]])
})
test('failed save remains pending until storage recovers',()=>{
 session.mode='play'
 const previous=writes.length
 blocked=true
 village.villagePickup()
 flushProgress()
 assert.equal(village.villageSaved,false)
 assert.equal(writes.length,previous)
 blocked=false
 flushProgress()
 assert.equal(village.villageSaved,true)
 assert.equal(writes.length,previous+1)
 assert.equal(writes.at(-1)[1],village.village.pickups)
})

test('a short burst of pickups has a single one-second deadline',t=>{
 session.mode='play'
 const previous=writes.length
 const timer=t.mock.method(globalThis,'setTimeout',()=>123)
 village.villagePickup()
 village.villagePickup()
 assert.equal(timer.mock.callCount(),1)
 const [save,delay]=timer.mock.calls[0].arguments
 assert.equal(delay,1000)
 assert.equal(writes.length,previous)
 save()
 flushProgress()
 assert.equal(writes.length,previous+1)
 assert.equal(writes.at(-1)[1],village.village.pickups)
})
