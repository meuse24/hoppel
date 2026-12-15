// Apply contact and ride decisions to the current run.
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

function resolveHazard(item,previousZ){
 const result=damageRules.contact(item.kind,item.y,previousZ,player.v,player.inv,player.shield)
 switch(result.type){
  case 'stomp':
   item.gone=true
   gameEvent('stomp',item.kind)
   player.v=result.velocity;player.jumps=1
   burst(item.x,item.y+26,gold)
   note(490,.17,160)
   break
  case 'block':
   player.shield=false;player.inv=result.protection
   burst(player.dist,player.z+45,'#49e5ff',18)
   note(850,.25,220)
   break
  case 'hit':
   player.inv=result.protection;player.v=result.velocity;player.jumps=1
   burst(player.dist,player.z,pink)
   note(245,.32,55,.09,0,'triangle')
   gameEvent('damage',item.kind)
   if(player.life===0)startCloudRide()
   break
 }
}

function startCloudRide(){
 run.rescue=damageRules.startRide(player.life,player.z,player.dist,lands)
 player.v=player.queued=run.flip=0
 run.support=null
 run.smile=run.rescue.sky?damageRules.farewellDuration:1.2
 note(392,.38,784,.05)
 note(659,.32,988,.04,.22)
}

function rideCloud(dt){
 const ride=run.rescue
 const next=damageRules.advanceRide(ride,dt,Y,gentle,player.life)
 ride.time=next.time
 player.z=next.z
 if(!ride.sky)player.dist=next.x
 if(next.transition==='fly')return
 if(next.chargeHeart)gameEvent('damage','gap')
 if(next.transition==='end')return die()
 run.rescue=null
 player.jumps=0
 player.inv=next.protection
 burst(player.dist,8,white,6)
}
