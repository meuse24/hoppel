const {test}=require('node:test')
const assert=require('node:assert/strict')

// Exercise the real 120 Hz loop with a small fixed route and silent effects.
globalThis.localStorage={}
const {connectGame}=require('../src/application/runtime.js')
const {enterMode,die,jump,reset}=require('../src/application/play.js')
const {player}=require('../src/application/player.js')
const route=require('../src/application/route.js')
const {session}=require('../src/application/session.js')
const state=require('../src/application/session.js')
const {tick}=require('../src/application/simulation.js')
const {runPhase}=require('../src/domain/flow.js')

const Y=632
let ends=0
const events=[]
connectGame({
 benchmark:false,blocked:()=>false,gentle:false,best:0,
 addScore(){ends++},refreshScores(){},
 // A width of -Infinity keeps the fixed route: no new sections or friend perches.
 width:-Infinity,playerX:300,groundY:Y,theme:{id:'meadow'}
},new Proxy({},{get:(_,key)=>()=>events.push(key)}))

const run=()=>state.run
function steps(n=1){for(let i=0;i<n;i++)tick(1/120)}
function place(...kinds){session.items=kinds.map(kind=>({kind,x:3,y:kind==='shield'?40:0}))}
function game(seed=5){
 session.mode='play'
 reset(seed)
 route.clouds.length=0
 session.lands=[[-500,1000]]
 session.items=[]
 ends=0
 events.length=0
}

test('a new run resets motion, buffered input and protection',()=>{
 game()
 Object.assign(player,{life:1,shield:true,magnet:4,queued:.1,inv:1,dist:500,z:60,v:-70,jumps:2,hit:.1,speed:500})
 reset(5)
 const p=player
 assert.equal(p.life===3&&!p.shield&&!p.magnet&&!p.queued&&!p.inv,true)
 assert.equal(!p.dist&&!p.z&&!p.v&&!p.jumps&&!p.hit&&p.speed===330,true)
})

test('pause preserves the finish and results cannot be submitted twice',()=>{
 game()
 run().finish={time:.2}
 enterMode('pause')
 steps(10)
 assert.equal(run().finish.time===.2&&runPhase(run())==='finish',true)
 assert.equal(enterMode('over'),false)
 enterMode('play');die();die()
 assert.equal(ends,1)
 assert.equal(enterMode('play'),true)
})

test('contact order determines whether the shield absorbs the hit',()=>{
 game()
 place('shield','spike','blob');steps()
 assert.equal(player.life===3&&!player.shield&&player.inv===1.4&&!run().lostHeart,true)
 game()
 place('spike','shield','blob');steps()
 assert.equal(player.life===2&&player.shield&&player.inv===1.3&&run().lostHeart.slot===2,true)
 assert.equal(run().level.damage,1)
})

test('the last hit cues the cloud and the result in order without audio or canvas',()=>{
 game()
 player.life=1
 place('blob');steps(225)
 assert.equal(events.filter(e=>!['updateParticles','updateParty'].includes(e)).join(),'hit,ride,gameOver')
})

test('stomping a blob bounces and scores without consuming a heart',()=>{
 game()
 place('blob');player.z=32;player.v=-200;steps()
 assert.equal(player.v===620&&player.life===3&&session.points===50&&session.items.length===0,true)
})

test('a gap costs one heart on landing, preserves pickups and blocks jumps in transit',()=>{
 game()
 session.lands=[[-500,0],[150,1000]]
 Object.assign(player,{dist:100,z:-131,shield:true})
 session.count=8
 steps()
 session.mode='pause';steps(60);session.mode='play';jump()
 assert.equal(run().rescue.time===0&&player.v===0&&player.queued===0,true)
 steps(57)
 assert.equal(player.z>50&&player.life===3&&run().level.damage===0,true)
 steps(60)
 assert.equal(!run().rescue&&player.dist>=234&&player.z===0&&player.inv>0&&player.life===2&&session.count===8&&player.shield,true)
 assert.equal(run().level.damage,1)
 jump()
 assert.equal(player.v,760)
})

for(const kind of ['blob','bird','spike','gap']){
 test('last heart via '+kind+' freezes the run and ends exactly once',()=>{
  game()
  player.life=1
  if(kind==='gap')player.z=-131
  else{place(kind,'berry');player.z=kind==='bird'?100:0}
  steps()
  const x0=player.dist,y0=player.z,elapsed=run().seconds
  jump()
  assert.equal(player.life,kind==='gap'?1:0)
  steps(108)
  assert.equal(session.mode==='play'&&player.z>y0&&player.z<Y&&player.dist===x0&&run().seconds===elapsed&&ends===0,true)
  steps(96)
  assert.equal(session.mode==='play'&&player.z>Y+50,true)
  steps(24)
  assert.equal(session.mode==='over'&&player.life===0&&run().level.damage===1&&session.count===0,true)
  assert.equal(run().cause,kind)
  steps(100)
  assert.equal(ends,1)
  assert.equal(run().lostHeart,null)
 })
}
