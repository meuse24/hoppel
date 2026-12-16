import {goal,hearts,improve,nextPlot,paints,restoreVillage} from '../domain/village.js'
import {villageStore} from '../infrastructure/village-store.js'
import {book} from './buddies.js'
import {rescued} from './friends.js'
import {total} from './rewards.js'
import {runtime} from './runtime.js'
import {session} from './session.js'
import {levelRecords} from './worlds.js'

const village=restoreVillage(villageStore.load(),total)
let villageSaved=true
function villageHearts(){
 return hearts(village.pickups,levelRecords.total,book.count,rescued)
}
function readyToBuild(){
 return villageHearts()>=goal(village,nextPlot(village))
}
function saveVillage(){villageSaved=villageStore.save(village)}
function villagePickup(){
 if(session.mode!=='play'||runtime.benchmark)return
 village.pickups++
 saveVillage()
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
export {village,villageSaved,villageHearts,villagePickup,readyToBuild,saveVillage,buildHouse,paintHouse}
