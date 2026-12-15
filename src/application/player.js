import {rewardRules} from '../domain/reward-rules.js'

// One stable reference for movement, health and temporary protection.
const player={}
function resetMotion(){
 player.z=player.v=player.jumps=player.hit=0
}
function resetPlayer(){
 resetMotion()
 player.dist=player.inv=player.magnet=player.queued=0
 player.shield=false
 player.life=rewardRules.maxLife
 player.speed=330
}

export {player,resetMotion,resetPlayer}
