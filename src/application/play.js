import {flushProgress} from './progress.js'
import {resetNotice} from './buddies.js'
import {damageRules} from '../domain/damage-rules.js'
import {loseFriend} from './friends.js'
import {canEnter,runPhase} from '../domain/flow.js'
import {dayKey,journalEvent} from './goals.js'
import {beginLevel} from './level-progress.js'
import {mirrorCourse,mirrorLanding} from './mirror.js'
import {player,resetPlayer} from './player.js'
import {collect,endCombo} from './rewards.js'
import {resetRoute} from './route.js'
import {feedback,runtime} from './runtime.js'
import {createRun,run,score,scoreState,session} from './session.js'
import {villagePickup} from './village.js'

// Game events, movement and simulation.
let record=false
function enterMode(next){
 if(!canEnter(session.mode,next))return false
 if(session.mode==='play')flushProgress()
 session.mode=next
 return true
}
function applyDamage(cause){
 const next=damageRules.loseHeart(player.life,run.level.damage)
 loseFriend()
 run.level.damage=next.damage
 player.life=next.life
 endCombo()
 run.safe=run.dailySafe=0
 run.cause=cause
 run.lostHeart={slot:player.life,time:0}
}
function gameEvent(type,object){
 if(type==='berry'){
  collect(object)
  villagePickup()
  run.level.berries++
  run.level.combo=Math.max(run.level.combo,run.chain-run.level.carried)
 }
 if(type==='stomp')session.points+=50
 if(type==='land'){run.flip=0;mirrorLanding()}
 if(type==='damage')applyDamage(object)
 if(runtime.benchmark)return
 if(type==='end')runtime.addScore()
 journalEvent(type,object)
}

function reset(seed=Math.floor(Math.random()*4294967296)){
 resetNotice()
 createRun(seed,dayKey)
 endCombo()

 scoreState.lastRun=null;scoreState.submission=null
 resetPlayer()
 session.toastTime=session.points=session.count=0;record=false
 feedback.resetParticles()
 beginLevel(1,0)
 if(session.mode==='demo')prepareDemo()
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

function jump(){
 if(runPhase(run)!=='running')return
 if(player.jumps>=2){player.queued=.13;return}
 player.queued=0
 gameEvent('jump')
 if(player.jumps)run.flip=.46
 player.v=player.jumps?710:760;player.jumps++;feedback.jump()
}
function die(){
 if(session.mode==='demo')return attract('scores')
 if(!enterMode('over'))return
 session.idleTime=0;session.deadAt=performance.now();record=score()>runtime.best
 gameEvent('end')
 feedback.gameOver()
}
function waitingForCoin(){
 return !session.credit&&['home','demo','scores'].includes(session.mode)
}
function attract(nextMode='home'){
 // Starting a fresh run or demo discards the previous run, even mid-demo.
 if(nextMode==='demo'||nextMode==='play')enterMode('home')
 if(!enterMode(nextMode))return
 reset();session.idleTime=0;session.credit=false
 if(session.mode==='scores'){scoreState.useLocal=false;runtime.refreshScores()}
}

export {attract,die,enterMode,gameEvent,jump,record,reset,waitingForCoin}
