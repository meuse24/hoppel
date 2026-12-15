const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

// Exercise the real 120 Hz loop with a small fixed route and silent effects.
const scripts=['reward-rules','level-rules','player','flow','damage-rules','damage','collisions','play','debug']
const source=scripts.map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join(';\n')
function game(){
 const noop=()=>{}
 const context=vm.createContext({
  mode:'play',dayKey:'today',benchmark:false,simulationBlocked:()=>false,
  matchMedia:()=>({matches:false}),performance:{now:()=>1000},idleTime:0,t:0,best:0,
  X:300,Y:632,PI:Math.PI,sin:Math.sin,white:'white',pink:'pink',gold:'gold',
  clouds:[],lands:[[-500,1000]],items:[],ends:0,
  resetRoute:noop,updateParty:noop,calendar:noop,syncRunDay:noop,
  updateCombo:noop,extend:noop,updateFriends:noop,updateMirror:noop,
  events:[],feedback:new Proxy({},{get:(_,key)=>()=>context.events.push(key)}),journalEvent:noop,loseFriend:noop
 })
 vm.runInContext(source+`
 function beginLevel(){run.level={...levelRules.create(1,0),damage:0}}
 function endCombo(){run.chain=0}
 function addScore(){ends++}
 function steps(n=1){for(let i=0;i<n;i++)tick(1/120)}
 function place(...kinds){items=kinds.map(kind=>({kind,x:3,y:kind==='shield'?40:0}))}
 `,context)
 return expression=>vm.runInContext(expression,context)
}

test('a new run resets motion, buffered input and protection',()=>{
 const read=game()
 read('life=1;shield=true;magnet=4;queued=.1;inv=1;dist=500;z=60;v=-70;jumps=2;hit=.1;speed=500;reset(5)')
 assert.equal(read('life===3&&!shield&&!magnet&&!queued&&!inv'),true)
 assert.equal(read('!dist&&!z&&!v&&!jumps&&!hit&&speed===330'),true)
})

test('pause preserves the finish and results cannot be submitted twice',()=>{
 const read=game()
 read("run.finish={time:.2};enterMode('pause');steps(10)")
 assert.equal(read("run.finish.time===.2&&runPhase(run)==='finish'"),true)
 assert.equal(read("enterMode('over')"),false)
 read("enterMode('play');die();die()")
 assert.equal(read('ends'),1)
 assert.equal(read("enterMode('play')"),true)
})

test('contact order determines whether the shield absorbs the hit',()=>{
 const read=game()
 read("place('shield','spike','blob');steps()")
 assert.equal(read('life===3&&!shield&&inv===1.4&&!run.lostHeart'),true)
 read("reset();place('spike','shield','blob');steps()")
 assert.equal(read('life===2&&shield&&inv===1.3&&run.lostHeart.slot===2'),true)
 assert.equal(read('run.level.damage'),1)
})

test('the last hit cues the cloud and the result in order without audio or canvas',()=>{
 const read=game()
 read("life=1;place('blob');steps(225)")
 assert.equal(read("events.filter(e=>e!=='updateParticles').join()"),'resetParticles,hit,ride,gameOver')
})

test('stomping a blob bounces and scores without consuming a heart',()=>{
 const read=game()
 read("place('blob');z=32;v=-200;steps()")
 assert.equal(read('v===620&&life===3&&points===50&&items.length===0'),true)
})

test('a gap costs one heart on landing, preserves pickups and blocks jumps in transit',()=>{
 const read=game()
 read("lands=[[-500,0],[150,1000]];dist=100;z=-131;count=8;shield=true;steps()")
 read("mode='pause';steps(60);mode='play';jump()")
 assert.equal(read('run.rescue.time===0&&v===0&&queued===0'),true)
 read('steps(57)')
 assert.equal(read('z>50&&life===3&&run.level.damage===0'),true)
 read('steps(60)')
 assert.equal(read('!run.rescue&&dist>=234&&z===0&&inv>0&&life===2&&count===8&&shield'),true)
 assert.equal(read('run.level.damage'),1)
 assert.equal(read('jump();v'),760)
})

for(const kind of ['blob','bird','spike','gap']){
 test('last heart via '+kind+' freezes the run and ends exactly once',()=>{
  const read=game()
  read("life=1;"+(kind==='gap'?'z=-131':"place('"+kind+"','berry');z="+(kind==='bird'?100:0)))
  read('steps();const x0=dist,y0=z,elapsed=run.seconds;jump()')
  assert.equal(read('life'),kind==='gap'?1:0)
  read('steps(108)')
  assert.equal(read("mode==='play'&&z>y0&&z<Y&&dist===x0&&run.seconds===elapsed&&ends===0"),true)
  read('steps(96)')
  assert.equal(read("mode==='play'&&z>Y+50"),true)
  read('steps(24)')
  assert.equal(read("mode==='over'&&life===0&&run.level.damage===1&&count===0"),true)
  assert.equal(read('run.cause'),kind)
  assert.equal(read('steps(100);ends'),1)
  assert.equal(read('run.lostHeart'),null)
 })
}
