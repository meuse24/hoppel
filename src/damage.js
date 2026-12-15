// Apply contact and ride decisions to the current run.
function applyDamage(cause){
 const next=damageRules.loseHeart(life,run.level.damage)
 loseFriend()
 run.level.damage=next.damage
 life=next.life
 endCombo()
 run.safe=run.dailySafe=0
 run.cause=cause
 run.lostHeart={slot:life,time:0}
}

function resolveHazard(item,previousZ){
 const result=damageRules.contact(item.kind,item.y,previousZ,v,inv,shield)
 switch(result.type){
  case 'stomp':
   item.gone=true
   gameEvent('stomp',item.kind)
   v=result.velocity;jumps=1
   burst(item.x,item.y+26,gold)
   note(490,.17,160)
   break
  case 'block':
   shield=false;inv=result.protection
   burst(dist,z+45,'#49e5ff',18)
   note(850,.25,220)
   break
  case 'hit':
   inv=result.protection;v=result.velocity;jumps=1
   burst(dist,z,pink)
   note(245,.32,55,.09,0,'triangle')
   gameEvent('damage',item.kind)
   if(life===0)startCloudRide()
   break
 }
}

function startCloudRide(){
 run.rescue=damageRules.startRide(life,z,dist,lands)
 v=queued=run.flip=0
 run.support=null
 run.smile=run.rescue.sky?damageRules.farewellDuration:1.2
 note(392,.38,784,.05)
 note(659,.32,988,.04,.22)
}

function rideCloud(dt){
 const ride=run.rescue
 const next=damageRules.advanceRide(ride,dt,Y,gentle,life)
 ride.time=next.time
 z=next.z
 if(!ride.sky)dist=next.x
 if(next.transition==='fly')return
 if(next.chargeHeart)gameEvent('damage','gap')
 if(next.transition==='end')return die()
 run.rescue=null
 jumps=0
 inv=next.protection
 burst(dist,8,white,6)
}
