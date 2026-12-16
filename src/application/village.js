import {goal,hearts,improve,nextPlot,paints,perHeart,restoreVillage} from '../domain/village.js'
import {villageStore} from '../infrastructure/progress-store.js'
import {book} from './buddies.js'
import {rescued} from './friends.js'
import {total} from './rewards.js'
import {runtime} from './runtime.js'
import {session} from './session.js'
import {levelRecords} from './worlds.js'

const village=restoreVillage(villageStore.load(),total)
let villageSaved=true,dirty=false,saveTimer
function villageHearts(){
 return hearts(village.pickups,levelRecords.total,book.count,rescued)
}
function readyToBuild(){
 return villageHearts()>=goal(village,nextPlot(village))
}
function saveVillage(){
 clearTimeout(saveTimer)
 saveTimer=undefined
 villageSaved=villageStore.save(village)
 dirty=!villageSaved
}
function flushVillage(){
 if(dirty)saveVillage()
}
function villagePickup(){
 if(session.mode!=='play'||runtime.benchmark)return
 village.pickups++
 dirty=true
 // Batch nearby pickups, but commit a new heart immediately.
 if(village.pickups%perHeart===0)saveVillage()
 else if(saveTimer===undefined)saveTimer=setTimeout(flushVillage,1000)
}
function buildHouse(i){
 if(!improve(village,i,villageHearts()))return false
 saveVillage()
 return true
}
function paintHouse(i){
 const house=village.houses[i]
 if(!house.stage)return
 house.paint=(house.paint+1)%paints.length
 saveVillage()
}
export {village,villageSaved,villageHearts,villagePickup,readyToBuild,flushVillage,saveVillage,buildHouse,paintHouse}
