// Game events, movement and simulation.
let queued=0,record=false
let gentle=matchMedia("(prefers-reduced-motion: reduce)").matches
let shield,magnet,run
function gameEvent(type,object){
 if(type==='berry'){
  collect(object)
  run.level.berries++
  run.level.combo=Math.max(run.level.combo,run.chain-run.level.carried)
 }
 if(type==='stomp')points+=50
 if(type==='land'){run.flip=0;mirrorLanding()}
 if(type==='damage'){
  loseFriend()
  run.level.damage++;life--;endCombo();run.safe=run.dailySafe=0;run.cause=object
  run.lostHeart={slot:life,time:0}
 }
 if(benchmark)return
 if(type==='end')addScore()
 journalEvent(type,object)
}

function reset(seed=Math.floor(Math.random()*4294967296)){
 run={seed,seconds:0,safe:0,dailySafe:0,day:dayKey,longest:0,smile:0,flip:0,trail:[]}
 endCombo()

 lastRun=null;submission=null
 shield=false;magnet=queued=toastTime=0;record=false
 dist=z=v=jumps=inv=points=count=hit=0;life=rewardRules.maxLife;speed=330
 resetParticles()
 beginLevel(1,0)
 if(mode==='demo')prepareDemo()
 resetRoute(seed)
}

// Keep the familiar opening, then fit a complete lake and reunion into 20 seconds.
function prepareDemo(){
 speed=360
 Object.assign(run.level,{name:'Demo',from:speed,to:speed,finish:18.75*speed,friendGoal:5})
 const m=run.mirror=mirrorCourse(run.level,7.5*speed)
 run.waiting=[{x:155,y:31},{x:790,y:283},{x:2280,y:31},
  {x:m.start+3.46*speed,y:31},{x:m.start+6.46*speed,y:31}]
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
  if(cloud===run.support&&v===0)z+=cloud[2]-before
 }
}
reset()
function jump(){
 if(run.finish||run.rescue)return
 if(jumps>=2){queued=.13;return}
 queued=0
 gameEvent('jump')
 if(jumps)run.flip=.46
 v=jumps?710:760;jumps++;burst(dist,z+6,jumps===2?gold:white)
 note(jumps===1?310:510,.21,jumps===1?820:1150)
}
function score(){return Math.floor(dist/40)+points}
function die(){
 if(mode==='demo')return attract('scores')
 idleTime=0;mode='over';deadAt=performance.now();record=score()>best
 gameEvent('end')
 ;[494,392,262].forEach((a,i)=>note(a,.34,a*.8,.08,i*.13))
}
function waitingForCoin(){
 return !credit&&['home','demo','scores'].includes(mode)
}
function attract(nextMode='home'){
 mode=nextMode;reset();idleTime=0;credit=false
 if(mode==='scores'){useLocal=false;refreshScores()}
}
function demoJump(){
 if(jumps)return
 if(mode==='demo'&&run.mirror?.hearts.some(h=>!h.hit&&h.x>dist&&h.x-dist<=speed*.8)){
  jump()
  return
 }
 if(z>0){
  if(z<=150&&run.support&&run.support[1]-dist<70&&
     clouds.some(cl=>cl[0]>dist&&cl[0]-dist<190&&cl[2]>z))jump()
  return
 }
 const edge=lands.find(([a,b],i)=>a<=dist&&dist<=b&&lands[i+1]?.[0]!==b)?.[1]
 const ahead=items.find(o=>o.x>dist&&['blob','spike'].includes(o.kind))
 if(edge-dist<speed*.145 || (ahead && ahead.x-dist<speed*.37) ||
    (lands[0]?.[0]===-1000&&dist<300&&dist>220))jump()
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
 if(run.finish)return updateFinish(dt)
 // Only animate the farewell. No extra pickups or survival time.
 if(run.rescue?.sky){
  updateParticles(dt)
  return rideCloud(dt)
 }
 if(benchmark||mode==='demo')demoJump()
 run.seconds+=dt;run.safe+=dt;run.dailySafe+=dt
 if(Math.floor(run.seconds)!==Math.floor(run.seconds-dt))calendar()
 syncRunDay(run)
 if(Math.floor(run.safe+1e-8)>Math.floor(run.safe-dt+1e-8))gameEvent('second')
 updateCombo(dt)
 if(run.fever&&!gentle){
  const point=run.trail.length===42?run.trail.shift():[]
  point[0]=dist;point[1]=z
  run.trail.push(point)
 }
 run.smile=Math.max(0,run.smile-dt)
 run.flip=Math.max(0,run.flip-dt)
 queued=Math.max(0,queued-dt);toastTime=Math.max(0,toastTime-dt)
 speed=runSpeed(dist)
 const riding=!!run.rescue
 if(riding)rideCloud(dt)
 else dist=Math.min(run.level.finish,dist+speed*dt)
 inv=Math.max(0,inv-dt);hit=Math.max(0,hit-dt)
 extend()
 const cutoff=dist-X-100
 while(lands.length&&lands[0][1]<=cutoff)lands.shift()
 while(clouds.length&&clouds[0][1]<=cutoff)clouds.shift()
 magnet=Math.max(0,magnet-dt)
 moveClouds(dt)
 const previousZ=z
 if(!riding){
  v-=1900*dt;z+=v*dt
  resolveTerrain(previousZ)
  if(!run.rescue)resolveItems(dt,previousZ)
 }
 if(life===0)startCloudRide(true)
 if(!run.rescue?.sky){
  updateFriends()
  updateMirror(dt)
  if(dist>=run.level.finish)finishLevel()
 }

 let kept=0
 for(const o of items)if(!o.gone&&o.x>dist-X-70)items[kept++]=o
 items.length=kept
 updateParticles(dt)
}
