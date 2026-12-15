// Use the height before gravity for one-way platforms, pads and stomps.
function resolveTerrain(previousZ){
 const ledge=clouds.find(cl=>!cl.broken&&dist>cl[0]-12&&dist<cl[1]+12&&previousZ>=cl[2]&&z<=cl[2])
 run.support=ledge
 if(ledge?.[3]==='crack'&&!ledge.timer)ledge.timer=.48

 const ground=previousZ>=0&&z<=0&&lands.some(([a,b])=>dist>a-16&&dist<b+16)
 if(ledge||ground){
  const height=ledge?.[2]||0
  if(v< -200){
   gameEvent('land',ledge)
   burst(dist,height,white,5)
   hit=.13
   note(154,.08,80,.035)
  }
  z=height
  v=jumps=0
  if(queued>0)jump()
 }else if(v< -150&&jumps===0){
  jumps=1
 }

 if(z< -130)startCloudRide(life===1)
}

function startCloudRide(sky){
 run.rescue={bottom:z,time:0,sky}
 if(!sky){
  // At high speed the bunny may already be under the far bank.
  const [bank]=lands.find(([,end])=>end>dist+80)
  run.rescue.from=dist
  run.rescue.to=Math.max(bank+84,dist+64)
 }
 v=queued=run.flip=0
 run.support=null
 run.smile=sky?1.8:1.2
 note(392,.38,784,.05)
 note(659,.32,988,.04,.22)
}

function rideCloud(dt){
 const ride=run.rescue
 if(ride.sky){
  ride.time=Math.min(1,ride.time+dt/1.8)
  const u=ride.time
  z=ride.bottom+(Y+80-ride.bottom)*u*u*(3-2*u)
  if(u===1){
   // Enemy hits already took the last heart at impact.
   if(life>0)gameEvent('damage','gap')
   die()
  }
  return
 }
 ride.time=Math.min(1,ride.time+dt/.95)
 const u=ride.time
 dist=ride.from+(ride.to-ride.from)*u
 const lift=Math.min(1,u/.56)
 z=ride.bottom*(1-lift*lift*(3-2*lift))+(gentle?32:78)*sin(PI*u)**2
 if(u===1){
  run.rescue=null
  z=jumps=0
  gameEvent('damage','gap')
  inv=1.05
  burst(dist,8,white,6)
 }
}

function collectPowerUp(item){
 item.gone=true
 if(item.kind==='shield')shield=true
 else magnet=6
 burst(item.x,item.y,white,16)
 note(620,.26,1240)
 note(930,.22,1480,.06,.12)
}

function resolveHazard(item,previousZ){
 if(item.kind!=='spike'&&v<0&&previousZ>=item.y+18){
  item.gone=true
  gameEvent('stomp',item.kind)
  v=620;jumps=1
  burst(item.x,item.y+26,gold)
  note(490,.17,160)
 }else if(!inv&&shield){
  shield=false;inv=1.4
  burst(dist,z+45,'#49e5ff',18)
  note(850,.25,220)
 }else if(!inv){
  inv=1.3;v=470;jumps=1
  burst(dist,z,pink)
  note(245,.32,55,.09,0,'triangle')
  gameEvent('damage',item.kind)
 }
}

function resolveItems(dt,previousZ){
 // Process in route order so pickups affect later contacts in this same step.
 for(const item of items){
  let dx=item.x-dist
  if(item.kind==='blob')item.y=Math.max(0,sin(run.seconds*4))*35
  if(item.kind==='bird')item.y=126+sin(run.seconds*3)*18
  if(magnet&&item.kind==='berry'&&Math.abs(dx)<330&&Math.hypot(dx,item.y-z-40)<330){
   item.x-=dx*dt*14
   item.y+=(z+40-item.y)*dt*14
   dx=item.x-dist
  }
  if(Math.abs(dx)>50)continue

  if(item.kind==='shield'||item.kind==='magnet'){
   if(Math.abs(item.y-z-40)<61)collectPowerUp(item)
  }else if(item.kind==='berry'){
   if(Math.abs(item.y-z-40)<56)gameEvent('berry',item)
  }else if(item.kind==='pad'){
   if(v<=0&&z<39&&previousZ>=-3){
    v=1010;jumps=1
    burst(dist,z,pink)
    note(190,.32,1150)
   }
  }else if(Math.abs(dx)<43&&z<item.y+44&&z+62>item.y){
   resolveHazard(item,previousZ)
   if(life===0)return
  }
 }
}
