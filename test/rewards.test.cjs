const {test}=require('node:test')
const assert=require('node:assert/strict')
const {connectGame}=require('../src/application/runtime.js')
const {session,createRun}=require('../src/application/session.js')
const {player}=require('../src/application/player.js')
let instance=0
async function game(storage,options={}){
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
 createRun(42,'today')
 Object.assign(session,{mode:options.mode||'play',count:49,points:0})
 player.life=2
 connectGame({benchmark:options.benchmark},{bonus(){},pickupEffect(){}})
 const model=await import('../src/application/rewards.js?case='+instance++)
 model.endCombo()
 return model
}

test('existing saves retain the selected outfit and clamp locked selections',async()=>{
 assert.equal((await game({popTotal:'350',popLook:'1'})).outfit,1)
 assert.equal((await game({popTotal:'90',popLook:'8'})).outfit,2)
 assert.equal((await game({popTotal:'-10',popLook:'-1'})).total,0)
 assert.equal((await game({popTotal:'invalid',popLook:'invalid'})).outfit,0)
})

test('combined rewards update the display and save the new outfit',async()=>{
 const storage={popTotal:'99',popLook:'0',popOutfits:'[0]'}
 const model=await game(storage)
 model.collect({x:0,y:0})
 assert.equal(model.toast,'Mint outfit!  +1 heart')
 assert.equal(player.life,3)
 assert.equal(session.points,10)
 assert.equal(model.outfit,1)
 assert.equal(storage.popTotal,100)
 assert.equal((await game(storage)).lookGoal(),'Grape · Level 3')
})

test('independent goals survive reload, legacy thresholds stop applying after reset',async()=>{
 const storage={popTotal:'350',popLook:'4',popBest2:'777'}
 const model=await game(storage)
 assert.equal(model.owned.size,5)
 model.resetLooks()
 assert.equal(storage.popBest2,'777')
 assert.equal((await game(storage)).owned.size,1)
 model.unlockLook(3)
 for(let i=0;i<90;i++)model.collect({})
 const reload=await game(storage)
 assert.equal([...reload.owned].join(),'0,3')
 assert.equal(reload.outfit,3)
 assert.equal(reload.lookGoal(),'Mint · 90/100 pickups')
})

test('blocked storage still allows in-memory progress',async()=>{
 const blocked=()=>{throw Error('Storage unavailable')}
 const model=await game(new Proxy({},{get:blocked,set:blocked}))
 model.collect({x:0,y:0})
 assert.equal(model.total,1)
 assert.equal(model.outfit,0)
 assert.equal(player.life,3)
})

test('demo and benchmark never write progress',async()=>{
 for(const options of [{mode:'demo'},{benchmark:true}]){
  let writes=0
  const model=await game(new Proxy({},{set(){writes++;return true}}),options)
  model.collect({x:0,y:0})
  assert.equal(model.unlockLook(4),false)
  assert.equal(writes,0)
  assert.equal(model.total,0)
  assert.equal(session.count,50)
  assert.equal(player.life,2)
 }
})
