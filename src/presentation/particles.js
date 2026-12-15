import {player} from '../application/player.js'
import {gentle} from '../infrastructure/preferences.js'
import {PI,W,X,Y,at,box,c,end,oval,path,sprite,star,white} from './core.js'

// Short-lived stars from jumps, landings, rewards and collisions.
const dust=[],unusedDust=[]
const particleLimit=60
const dreamDust=['#ff8abb','#ffa952','#fff38c','#8affc5','#6fdcff','#de99ff']
let effectsRandom=Math.random
function setEffectsRandom(random){effectsRandom=random}

function resetParticles(){
 while(dust.length)unusedDust.push(dust.pop())
}

function burst(x,y,color,count=9,shape=''){
 const amount=gentle?2:count
 for(let i=0;i<amount&&dust.length<particleLimit;i++){
  const p=unusedDust.pop()||{}
  p.x=x
  p.y=y
  p.vx=effectsRandom()*300-150
  p.vy=effectsRandom()*260+50
  p.f=shape==='dream'?dreamDust[i%dreamDust.length]:color
  p.shape=shape
  p.life=.45
  dust.push(p)
 }
}

function updateParticles(dt){
 // Compact in place to preserve draw order without allocating a new array.
 let kept=0
 for(const p of dust){
  p.life-=dt
  p.x+=p.vx*dt
  p.y+=p.vy*dt
  p.vy-=850*dt
  if(p.life>0)dust[kept++]=p
  else unusedDust.push(p)
 }
 dust.length=kept
}

function drawParticles(){
 for(const p of dust){
  const x=X+p.x-player.dist,y=Y-p.y
  if(x< -14||x>W+14)continue
  if(p.shape==='christmas'){
   at(x,y,p.life*6,p.life*2)
   sprite('flake-'+p.f,-10,-10,20,20,()=>{
    for(let i=0;i<3;i++){c.rotate(PI/3);box(-8,-1.3,16,2.6,1,p.f)}
   })
   end()
  }else if(p.shape==='blossom')oval(x,y,p.life*9,p.life*17,p.f,white,1,p.life*9)
  else if(p.shape==='velvet'){
   at(x,y,p.life*6,p.life*2)
   path('M0 -10 L5 0 L0 10 L-5 0Z',p.f,white,1.3)
   end()
  }else{
   at(x,y,p.life*9,p.life*1.45)
   sprite('dust-'+p.f,-14,-14,28,28,()=>star(0,0,1,p.f))
   end()
  }
 }
}

export {burst,drawParticles,resetParticles,setEffectsRandom,updateParticles}
