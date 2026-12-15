// Game events, movement and simulation.
let record=false
let gentle=matchMedia("(prefers-reduced-motion: reduce)").matches
let run
function enterMode(next){
 if(!canEnter(mode,next))return false
 mode=next
 return true
}
function gameEvent(type,object){
 if(type==='berry'){
  collect(object)
  run.level.berries++
  run.level.combo=Math.max(run.level.combo,run.chain-run.level.carried)
 }
 if(type==='stomp')points+=50
 if(type==='land'){run.flip=0;mirrorLanding()}
 if(type==='damage')applyDamage(object)
 if(benchmark)return
 if(type==='end')addScore()
 journalEvent(type,object)
}

function reset(seed=Math.floor(Math.random()*4294967296)){
 run={seed,seconds:0,safe:0,dailySafe:0,day:dayKey,longest:0,smile:0,flip:0,trail:[]}
 endCombo()

 lastRun=null;submission=null
 resetPlayer()
 toastTime=points=count=0;record=false
 resetParticles()
 beginLevel(1,0)
 if(mode==='demo')prepareDemo()
 resetRoute(seed)
}

// Keep the familiar opening, then fit a complete lake and reunion into 20 seconds.
function prepareDemo(){
 player.speed=360
 Object.assign(run.level,{name:'Demo',from:player.speed,to:player.speed,finish:18.75*player.speed,friendGoal:5})
 const m=run.mirror=mirrorCourse(run.level,7.5*player.speed)
 run.waiting=[{x:155,y:31},{x:790,y:283},{x:2280,y:31},
  {x:m.start+3.46*player.speed,y:31},{x:m.start+6.46*player.speed,y:31}]
 run.found=run.waiting.length
}

function moveClouds(dt){
 for(const cloud of clouds){
  const before=cloud[2]
  if(cloud[3]==='lift')cloud[2]=(cloud.base??=before)+17*sin(run.seconds*3+cloud[0])
  if(cloud.timer>0){
   cloud.timer-=dt
   if(cloud.timer<=0){cloud.broken=true;burst((cloud[0]+cloud[1])/2,before,white)}
  }
  if(cloud===run.support&&player.v===0)player.z+=cloud[2]-before
 }
}
reset()
function jump(){
 if(runPhase(run)!=='running')return
 if(player.jumps>=2){player.queued=.13;return}
 player.queued=0
 gameEvent('jump')
 if(player.jumps)run.flip=.46
 player.v=player.jumps?710:760;player.jumps++;burst(player.dist,player.z+6,player.jumps===2?gold:white)
 note(player.jumps===1?310:510,.21,player.jumps===1?820:1150)
}
function score(){return Math.floor(player.dist/40)+points}
function die(){
 if(mode==='demo')return attract('scores')
 if(!enterMode('over'))return
 idleTime=0;deadAt=performance.now();record=score()>best
 gameEvent('end')
 ;[494,392,262].forEach((a,i)=>note(a,.34,a*.8,.08,i*.13))
}
function waitingForCoin(){
 return !credit&&['home','demo','scores'].includes(mode)
}
function attract(nextMode='home'){
 // Starting a fresh run or demo discards the previous run, even mid-demo.
 if(nextMode==='demo'||nextMode==='play')enterMode('home')
 if(!enterMode(nextMode))return
 reset();idleTime=0;credit=false
 if(mode==='scores'){useLocal=false;refreshScores()}
}
function demoJump(){
 if(player.jumps)return
 if(mode==='demo'&&run.mirror?.hearts.some(h=>!h.hit&&h.x>player.dist&&h.x-player.dist<=player.speed*.8)){
  jump()
  return
 }
 if(player.z>0){
  if(player.z<=150&&run.support&&run.support[1]-player.dist<70&&
     clouds.some(cl=>cl[0]>player.dist&&cl[0]-player.dist<190&&cl[2]>player.z))jump()
  return
 }
 const edge=lands.find(([a,b],i)=>a<=player.dist&&player.dist<=b&&lands[i+1]?.[0]!==b)?.[1]
 const ahead=items.find(o=>o.x>player.dist&&['blob','spike'].includes(o.kind))
 if(edge-player.dist<player.speed*.145 || (ahead && ahead.x-player.dist<player.speed*.37) ||
    (lands[0]?.[0]===-1000&&player.dist<300&&player.dist>220))jump()
}
function runSpeed(x){return levelRules.speed(run.level,x)}
function tick(dt){
 if(mode==='bye'){if(!gentle)t+=dt;return}
 if(updating||guide.open||wardrobe.open||journal||portrait()||board||settings||mode==='pause'||document.activeElement===nameField)return
 idleTime+=dt
 if(run.lostHeart){
  run.lostHeart.time+=dt
  if(run.lostHeart.time>=.72)run.lostHeart=null
 }
 if(mode==='over'){
  if(!submission?.sending&&idleTime>(submission?.done?4:15))attract()
  return
 }
 t+=dt*(run.finish&&run.finish.time<.68&&!gentle?.32:1)
 updateParty(dt)
 if(mode==='home'){
  if(!credit&&idleTime>=8)attract('demo')
  return
 }
 if(mode==='scores'){
  if(idleTime>=8)attract()
  return
 }
 if(mode==='demo'&&run.seconds+(run.finish?.time||0)>=20)return attract('scores')
 const phase=runPhase(run)
 switch(phase){
  case 'finish':return updateFinish(dt)
  case 'farewell':
   updateParticles(dt)
   return rideCloud(dt)
 }
 advanceRun(dt,phase==='rescue')
}
function advanceRun(dt,riding){
 if(benchmark||mode==='demo')demoJump()
 run.seconds+=dt;run.safe+=dt;run.dailySafe+=dt
 if(Math.floor(run.seconds)!==Math.floor(run.seconds-dt))calendar()
 syncRunDay(run)
 if(Math.floor(run.safe+1e-8)>Math.floor(run.safe-dt+1e-8))gameEvent('second')
 updateCombo(dt)
 if(run.fever&&!gentle){
  const point=run.trail.length===42?run.trail.shift():[]
  point[0]=player.dist;point[1]=player.z
  run.trail.push(point)
 }
 run.smile=Math.max(0,run.smile-dt)
 run.flip=Math.max(0,run.flip-dt)
 player.queued=Math.max(0,player.queued-dt);toastTime=Math.max(0,toastTime-dt)
 player.speed=runSpeed(player.dist)
 if(riding)rideCloud(dt)
 else player.dist=Math.min(run.level.finish,player.dist+player.speed*dt)
 player.inv=Math.max(0,player.inv-dt);player.hit=Math.max(0,player.hit-dt)
 extend()
 const cutoff=player.dist-X-100
 while(lands.length&&lands[0][1]<=cutoff)lands.shift()
 while(clouds.length&&clouds[0][1]<=cutoff)clouds.shift()
 player.magnet=Math.max(0,player.magnet-dt)
 moveClouds(dt)
 const previousZ=player.z
 if(!riding){
  player.v-=1900*dt;player.z+=player.v*dt
  resolveTerrain(previousZ)
  if(!run.rescue)resolveItems(dt,previousZ)
 }
 if(!run.rescue?.sky){
  updateFriends()
  updateMirror(dt)
  if(player.dist>=run.level.finish)finishLevel()
 }

 let kept=0
 for(const o of items)if(!o.gone&&o.x>player.dist-X-70)items[kept++]=o
 items.length=kept
 updateParticles(dt)
}
