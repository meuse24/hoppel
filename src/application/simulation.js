import {walkBuddies} from './buddies.js'
import {runPhase} from '../domain/flow.js'
import {levelRules} from '../domain/level-rules.js'
import {resolveItems,resolveTerrain} from './collisions.js'
import {rideCloud} from './damage.js'
import {updateFriends} from './friends.js'
import {calendar,syncRunDay} from './goals.js'
import {finishLevel,updateFinish} from './level-progress.js'
import {updateMirror} from './mirror.js'
import {attract,gameEvent,jump} from './play.js'
import {player} from './player.js'
import {updateCombo} from './rewards.js'
import {clouds,extend} from './route.js'
import {feedback,runtime} from './runtime.js'
import {run,scoreState,session} from './session.js'

function moveClouds(dt){
 for(const cloud of clouds){
  const before=cloud[2]
  if(cloud[3]==='lift')cloud[2]=(cloud.base??=before)+17*Math.sin(run.seconds*3+cloud[0])
  if(cloud.timer>0){
   cloud.timer-=dt
   if(cloud.timer<=0){cloud.broken=true;feedback.cloudBreak((cloud[0]+cloud[1])/2,before)}
  }
  if(cloud===run.support&&player.v===0)player.z+=cloud[2]-before
 }
}
function demoJump(){
 if(player.jumps)return
 if(session.mode==='demo'&&run.mirror?.hearts.some(h=>!h.hit&&h.x>player.dist&&h.x-player.dist<=player.speed*.8)){
  jump()
  return
 }
 if(player.z>0){
  if(player.z<=150&&run.support&&run.support[1]-player.dist<70&&
     clouds.some(cl=>cl[0]>player.dist&&cl[0]-player.dist<190&&cl[2]>player.z))jump()
  return
 }
 const edge=session.lands.find(([a,b],i)=>a<=player.dist&&player.dist<=b&&session.lands[i+1]?.[0]!==b)?.[1]
 const ahead=session.items.find(o=>o.x>player.dist&&['blob','spike'].includes(o.kind))
 if(edge-player.dist<player.speed*.145 || (ahead && ahead.x-player.dist<player.speed*.37) ||
    (session.lands[0]?.[0]===-1000&&player.dist<300&&player.dist>220))jump()
}
function runSpeed(x){return levelRules.speed(run.level,x)}
function tick(dt){
 if(session.mode==='bye'){if(!runtime.gentle)session.t+=dt;return}
 if(session.mode==='pause'||runtime.blocked())return
 session.idleTime+=dt
 if(run.lostHeart){
  run.lostHeart.time+=dt
  if(run.lostHeart.time>=.72)run.lostHeart=null
 }
 if(session.mode==='over'){
  if(!scoreState.submission?.sending&&session.idleTime>(scoreState.submission?.done?4:15))attract()
  return
 }
 session.t+=dt*(run.finish&&run.finish.time<.68&&!runtime.gentle?.32:1)
 feedback.updateParty(dt)
 if(session.mode==='home'){
  if(!session.credit&&session.idleTime>=8)attract('demo')
  return
 }
 if(session.mode==='scores'){
  if(session.idleTime>=8)attract()
  return
 }
 if(session.mode==='demo'&&run.seconds+(run.finish?.time||0)>=20)return attract('scores')
 const phase=runPhase(run)
 switch(phase){
  case 'finish':return updateFinish(dt)
  case 'farewell':
   feedback.updateParticles(dt)
   return rideCloud(dt)
 }
 advanceRun(dt,phase==='rescue')
}
function advanceRun(dt,riding){
 if(runtime.benchmark||session.mode==='demo')demoJump()
 run.seconds+=dt;run.safe+=dt;run.dailySafe+=dt
 if(Math.floor(run.seconds)!==Math.floor(run.seconds-dt))calendar()
 syncRunDay(run)
 if(Math.floor(run.safe+1e-8)>Math.floor(run.safe-dt+1e-8))gameEvent('second')
 updateCombo(dt)
 if(run.fever&&!runtime.gentle){
  const point=run.trail.length===42?run.trail.shift():[]
  point[0]=player.dist;point[1]=player.z
  run.trail.push(point)
 }
 run.smile=Math.max(0,run.smile-dt)
 run.flip=Math.max(0,run.flip-dt)
 player.queued=Math.max(0,player.queued-dt);session.toastTime=Math.max(0,session.toastTime-dt)
 player.speed=runSpeed(player.dist)
 if(riding)rideCloud(dt)
 else{
  const before=player.dist
  player.dist=Math.min(run.level.finish,player.dist+player.speed*dt)
  walkBuddies(player.dist-before,run.seed)
 }
 player.inv=Math.max(0,player.inv-dt);player.hit=Math.max(0,player.hit-dt)
 extend()
 const cutoff=player.dist-runtime.playerX-100
 while(session.lands.length&&session.lands[0][1]<=cutoff)session.lands.shift()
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
 for(const o of session.items)if(!o.gone&&o.x>player.dist-runtime.playerX-70)session.items[kept++]=o
 session.items.length=kept
 feedback.updateParticles(dt)
}

export {demoJump,runSpeed,tick}
