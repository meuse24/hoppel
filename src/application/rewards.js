import {rewardRules} from '../domain/reward-rules.js'
import {outfitStore} from '../infrastructure/outfit-store.js'
import {player} from './player.js'
import {feedback,runtime} from './runtime.js'
import {run,session} from './session.js'

// Connect the reward rules to the current run, saved outfits and feedback.
const outfits=[
 ['Berry','#ff4776','Starter outfit'],
 ['Mint','#14b8a6','Collect '+rewardRules.mintGoal+' pickups across runs'],
 ['Grape','#9954eb','Reach Level 3','Level 3'],
 ['Honey','#ffae14','Bring every baby home in one level','Save all babies'],
 ['Sky','#4288fa','Land on all 3 hearts in one mirror lake','3 hearts, 1 lake'],
 ['Golden Bunny','#ffcf33','Reach Level 10','Level 10']
].map(([name,color,goal,hint],id)=>({name,color,goal,hint,id}))
let {total,outfit,owned}=outfitStore.load()
let toast=''
function wearOutfit(id){outfit=id;return saveLook()}
owned=new Set(outfits.filter(o=>owned.has(o.id)).map(o=>o.id))
if(!owned.has(outfit))outfit=outfit>=outfits.length?Math.max(...owned):0

function saveLook(){return outfitStore.save(total,outfit,owned)}
function unlockLook(id){
 if(runtime.benchmark||session.mode!=='play'||owned.has(id))return false
 owned.add(id)
 outfit=id
 saveLook()
 return true
}
function resetLooks(){
 total=outfit=0
 owned=new Set([0])
 return saveLook()
}
function changeLook(){
 do{outfit=(outfit+1)%outfits.length}while(!owned.has(outfit))
 saveLook();session.idleTime=0
 feedback.outfit()
}
function reward(text){
 toast=text;session.toastTime=1.6
 feedback.bonus()
}

function collect(item){
 const earnProgress=session.mode==='play'&&!runtime.benchmark
 const result=rewardRules.collectBerry({combo:run,longest:run.longest,count:session.count,life:player.life,total,earnProgress})
 Object.assign(run,result.combo)
 run.longest=result.longest
 if(result.multiplierChanged){
  run.smile=.7
  reward((run.fever?'Rainbow Fever!  ':'')+'×'+run.mult+'  +'+result.berryPoints)
 }
 item.gone=true
 session.points+=result.berryPoints
 session.count=result.count
 feedback.pickupEffect(item,session.count)
 if(!earnProgress)return

 total=result.total
 const {bonus,unlockedOutfit}=result
 let message=''
 if(bonus){
  player.life+=bonus.hearts
  session.points+=bonus.points
  message=bonus.hearts?'+1 heart':'+'+bonus.points+' points'
 }
 if(unlockedOutfit!==-1&&unlockLook(unlockedOutfit)){
  message=outfits[outfit].name+' outfit!'+(message?'  '+message:'')
 }else saveLook()
 if(message)reward(message)
}

function lookGoal(){
 const next=outfits.find(o=>!owned.has(o.id))
 if(!next)return 'All outfits unlocked!'
 const task=next.hint||total+'/'+rewardRules.mintGoal+' pickups'
 return next.name+' · '+task
}

function endCombo(){
 if(run.level)run.level.carried=0
 Object.assign(run,rewardRules.emptyCombo)
 run.trail.length=0
}

function updateCombo(dt){
 if(!run.chain)return
 run.remaining=rewardRules.remainingAfter(run.remaining,dt)
 if(!run.remaining)endCombo()
}

export {changeLook,collect,endCombo,lookGoal,outfit,outfits,owned,resetLooks,reward,saveLook,toast,total,unlockLook,updateCombo,wearOutfit}
