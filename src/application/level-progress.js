import {levelReward} from '../domain/level-rewards.js'
import {levelRules} from '../domain/level-rules.js'
import {levelStore} from '../infrastructure/level-store.js'
import {rememberFamily,startFriends} from './friends.js'
import {mirrorCourse} from './mirror.js'
import {player,resetMotion} from './player.js'
import {reward,unlockLook} from './rewards.js'
import {routeBerries} from './route.js'
import {feedback,runtime} from './runtime.js'
import {run,score,session} from './session.js'
import {levelRecords,worldCount,worlds} from './worlds.js'

const resultsTime=2.17
const worldCardTime=1.65
function beginLevel(number,start){
 feedback.levelStart()
 run.level={...levelRules.create(number,start),available:0,berries:0,combo:0,carried:run.chain,damage:0}
 run.finish=null
 startFriends()
 run.mirror=mirrorCourse(run.level)
}
function finishLevel(){
 const level=run.level
 const bonus=levelReward(level,player.life)
 if(level.friends&&!runtime.benchmark&&session.mode==='play')rememberFamily()
 const reunion=session.mode!=='demo'&&level.friendGoal&&level.friends===level.friendGoal?2.5:0
 const duration=(level.number<=2?4.5:2.9)+reunion
 run.finish={time:0,duration,reunion,bonus,arrivals:0,height:Math.max(0,player.z)}
 if(reunion&&unlockLook(3))run.finish.honey=true
 session.points+=bonus.total
 if(!runtime.benchmark&&session.mode==='play'){
  const before=worldCount()
  levelStore.finish(levelRecords,level.number,bonus.stars)
  if(worldCount()>before){
   const world=worlds[before],f=run.finish
   f.newWorld=world.name
   f.duration+=worldCardTime
   // Decode during the tally without changing the active sky or soundtrack.
   feedback.prepareWorldPreview(f,world)
  }
 }
 player.queued=0
 run.smile=.65
 if(session.mode!=='demo')feedback.gateSound()
}
function updateFinish(dt){
 const f=run.finish
 f.time+=dt
 if(f.reunion&&f.time-dt<resultsTime&&f.time>=resultsTime)feedback.familyCheer(run.level.friends)
 const reveal=resultsTime+f.reunion
 if(f.newWorld&&f.time-dt<reveal&&f.time>=reveal)feedback.worldChime()
 while(f.arrivals<8&&f.time>=1.14+.112*f.arrivals){
  feedback.levelChime(f.arrivals++)
  if(f.arrivals===8)feedback.levelJingle()
 }
 if(f.time+1e-8<f.duration)return
 const level=run.level
 beginLevel(level.number+1,level.finish)
 if(run.level.number===3&&unlockLook(2))reward('Grape outfit!')
 if(run.level.number===10&&unlockLook(5))reward('Golden Bunny unlocked!')
 run.level.available=routeBerries.get(run.level.number)||0
 routeBerries.delete(level.number)
 resetMotion()
 run.flip=0
 run.support=null
 run.trail.length=0
}
function visibleScore(){
 const f=run.finish
 return f?score()-f.bonus.total+Math.round(f.bonus.total*f.arrivals/8):score()
}

export {beginLevel,finishLevel,resultsTime,updateFinish,visibleScore,worldCardTime}
