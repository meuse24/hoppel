// Pure contact decisions. Terrain and item order belong to the simulation.
const damageRules=(()=>{
 const stomp=Object.freeze({type:'stomp',velocity:620})
 const block=Object.freeze({type:'block',protection:1.4})
 const hit=Object.freeze({type:'hit',velocity:470,protection:1.3})
 const ignore=Object.freeze({type:'ignore'})

 function contact(kind,height,previousZ,velocity,protection,shield){
  if(kind!=='spike'&&velocity<0&&previousZ>=height+18)return stomp
  if(protection)return ignore
  return shield?block:hit
 }

 function loseHeart(life,damage){
  return {life:life-1,damage:damage+1}
 }

 function startRide(life,bottom,x,lands){
  // Fall with one heart or contact with zero hearts remaining.
  const sky=life<=1
  const ride={bottom,time:0,sky}
  if(!sky){
   // At high speed the bunny may already be under the far bank.
   const [bank]=lands.find(([,end])=>end>x+80)
   ride.from=x
   ride.to=Math.max(bank+84,x+64)
  }
  return ride
 }

 const farewellDuration=1.8
 function advanceRide(ride,dt,groundY,gentle,life){
  const time=Math.min(1,ride.time+dt/(ride.sky?farewellDuration:.95))
  if(ride.sky){
   const z=ride.bottom+(groundY+80-ride.bottom)*time*time*(3-2*time)
   // A hazard took the heart at impact. A gap takes it on arrival.
   return {time,z,transition:time===1?'end':'fly',chargeHeart:time===1&&life>0}
  }
  const x=ride.from+(ride.to-ride.from)*time
  if(time===1)return {time,x,z:0,transition:'land',chargeHeart:true,protection:1.05}
  const lift=Math.min(1,time/.56)
  const z=ride.bottom*(1-lift*lift*(3-2*lift))+(gentle?32:78)*Math.sin(Math.PI*time)**2
  return {time,x,z,transition:'fly'}
 }
 return {contact,loseHeart,startRide,advanceRide,farewellDuration}
})()

export {damageRules}
