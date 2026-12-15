const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

const source=['reward-rules','outfit-store','rewards']
 .map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join(';\n')

function game(localStorage,options={}){
 const context=vm.createContext({
  localStorage,mode:'play',benchmark:false,pink:'pink',gold:'gold',
  run:{longest:0,chain:0,fever:false,mult:1},count:49,player:{life:2,dist:0,z:0},points:0,
  feedback:{bonus(){},pickupEffect(){}},...options
 })
 vm.runInContext(source,context)
 return expression=>vm.runInContext(expression,context)
}

test('existing saves retain the selected outfit and clamp locked selections',()=>{
 assert.equal(game({popTotal:'350',popLook:'1'})('outfit'),1)
 assert.equal(game({popTotal:'90',popLook:'8'})('outfit'),2)
 assert.equal(game({popTotal:'-10',popLook:'-1'})('total'),0)
 assert.equal(game({popTotal:'invalid',popLook:'invalid'})('outfit'),0)
})

test('combined rewards update the display and save the new outfit',()=>{
 const storage={popTotal:'99',popLook:'0',popOutfits:'[0]'}
 const read=game(storage)
 read('collect({x:0,y:0})')
 assert.equal(read('toast'),'Mint outfit!  +1 heart')
 assert.equal(read('player.life'),3)
 assert.equal(read('points'),10)
 assert.equal(read('outfit'),1)
 assert.equal(storage.popTotal,100)
 assert.equal(game(storage)('lookGoal()'),'Grape · Level 3')
})

test('independent goals survive reload, legacy thresholds stop applying after reset',()=>{
 const storage={popTotal:'350',popLook:'4',popBest2:'777'}
 const read=game(storage)
 assert.equal(read('owned.size'),5)
 read('resetLooks()')
 assert.equal(storage.popBest2,'777')
 assert.equal(game(storage)('owned.size'),1)
 read('unlockLook(3);for(let i=0;i<90;i++)collect({})')
 const reload=game(storage)
 assert.equal(reload('[...owned].join()'),'0,3')
 assert.equal(reload('outfit'),3)
 assert.equal(reload('lookGoal()'),'Mint · 90/100 pickups')
})

test('blocked storage still allows in-memory progress',()=>{
 const blocked=()=>{throw Error('Storage unavailable')}
 const read=game(new Proxy({},{get:blocked,set:blocked}))
 read('collect({x:0,y:0})')
 assert.equal(read('total'),1)
 assert.equal(read('outfit'),0)
 assert.equal(read('player.life'),3)
})

test('demo and benchmark never write progress',()=>{
 for(const options of [{mode:'demo'},{benchmark:true}]){
  let writes=0
  const read=game(new Proxy({},{set(){writes++;return true}}),options)
  read('collect({x:0,y:0})')
  assert.equal(read('unlockLook(4)'),false)
  assert.equal(writes,0)
  assert.equal(read('total'),0)
  assert.equal(read('count'),50)
  assert.equal(read('player.life'),2)
 }
})
