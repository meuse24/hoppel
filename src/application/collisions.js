import {resolveHazard,startCloudRide} from './damage.js'
import {gameEvent,jump} from './play.js'
import {player} from './player.js'
import {clouds} from './route.js'
import {feedback} from './runtime.js'
import {run,session} from './session.js'

// Use the height before gravity for one-way platforms, pads and stomps.
function resolveTerrain(previousZ){
 const ledge=clouds.find(cl=>!cl.broken&&player.dist>cl[0]-12&&player.dist<cl[1]+12&&previousZ>=cl[2]&&player.z<=cl[2])
 run.support=ledge
 if(ledge?.[3]==='crack'&&!ledge.timer)ledge.timer=.48

 const ground=previousZ>=0&&player.z<=0&&session.lands.some(([a,b])=>player.dist>a-16&&player.dist<b+16)
 if(ledge||ground){
  const height=ledge?.[2]||0
  if(player.v< -200){
   gameEvent('land',ledge)
   player.hit=.13
   feedback.land(height)
  }
  player.z=height
  player.v=player.jumps=0
  if(player.queued>0)jump()
 }else if(player.v< -150&&player.jumps===0){
  player.jumps=1
 }

 if(player.z< -130)startCloudRide()
}

function collectPowerUp(item){
 item.gone=true
 if(item.kind==='shield')player.shield=true
 else player.magnet=6
 feedback.powerUp(item)
}

function resolveItems(dt,previousZ){
 // Process in route order so pickups affect later contacts in this same step.
 for(const item of session.items){
  let dx=item.x-player.dist
  if(item.kind==='blob')item.y=Math.max(0,Math.sin(run.seconds*4))*35
  if(item.kind==='bird')item.y=126+Math.sin(run.seconds*3)*18
  if(player.magnet&&item.kind==='berry'&&Math.abs(dx)<330&&Math.hypot(dx,item.y-player.z-40)<330){
   item.x-=dx*dt*14
   item.y+=(player.z+40-item.y)*dt*14
   dx=item.x-player.dist
  }
  if(Math.abs(dx)>50)continue

  if(item.kind==='shield'||item.kind==='magnet'){
   if(Math.abs(item.y-player.z-40)<61)collectPowerUp(item)
  }else if(item.kind==='berry'){
   if(Math.abs(item.y-player.z-40)<56)gameEvent('berry',item)
  }else if(item.kind==='pad'){
   if(player.v<=0&&player.z<39&&previousZ>=-3){
    player.v=1010;player.jumps=1
    feedback.pad()
   }
  }else if(Math.abs(dx)<43&&player.z<item.y+44&&player.z+62>item.y){
   resolveHazard(item,previousZ)
   if(player.life===0)return
  }
 }
}

export {resolveItems,resolveTerrain}
