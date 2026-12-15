import {player} from './player.js'
import {clouds} from './route.js'
import {feedback,runtime} from './runtime.js'
import {run,session} from './session.js'
import {worlds} from './worlds.js'

// Sample the bunny's actual path at fixed physics steps, including cloud rides.
const footprints=Array.from({length:100},()=>({}))
let footIndex=0
// Two residents per world. The old unlock flag "1" counts as one rescue.
const rescued={}
for(const {id} of worlds){
 rescued[id]=0
 try{
  const saved=Number(localStorage.getItem('hoppelFamily-'+id))
  if(Number.isInteger(saved)&&saved>0)rescued[id]=Math.min(3,saved)
 }catch{}
}
function rememberFamily(){
 const id=runtime.theme.id
 rescued[id]=Math.min(3,rescued[id]+run.level.friends)
 try{localStorage.setItem('hoppelFamily-'+id,String(rescued[id]))}catch{}
}
function startFriends(){
 run.level.friends=0
 run.found=0
 run.waiting=[]
 footIndex=0
 for(const p of footprints)p.y=p.flip=0
}
function loseFriend(){
 if(!run.level.friends)return
 run.level.friends--
 run.waiting.push({x:Math.min(run.level.finish-35,player.dist+player.speed*.98),y:175,lost:true})
}
function updateFriends(){
 const l=run.level
 if(!l.friendGoal)return
 footIndex=(footIndex+1)%footprints.length
 const p=footprints[footIndex]
 p.y=player.z;p.flip=run.flip
 // Only choose perches once the terrain around the target is generated.
 while(run.found<l.friendGoal){
  const i=run.found
  let x=l.start+290
  const lake=run.mirror
  const onLake=l.lake==='early'&&(i===1||i===2)
  if(onLake)x=lake.start+lake.pace*(i===1?3.46:6.46)
  else if(i){
   const end=l.lake==='late'?lake.start:l.finish
   x=l.start+(end-l.start)*.88*i/(l.friendGoal-1)
  }
  if(x>player.dist+runtime.width+300)break
  let y=31
  if(i&&!onLake){
   const perch=clouds.filter(a=>a[0]>l.start&&a[1]<l.finish&&Math.abs(a[1]-x)<480)
    .sort((a,b)=>Math.abs(a[1]-x)-Math.abs(b[1]-x))[0]
   if(l.number>=4&&i%2&&perch){
    x=perch[1]-36;y=perch[2]+38
   }else{
    // Stay clear of gaps, power-ups and hazards.
    for(let d=0;d<=460;d+=20){
     const safe=[x+d,x-d].find(a=>session.lands.some(([b,e])=>a>b+65&&a<e-65)&&
      !session.items.some(o=>o.kind!=='berry'&&Math.abs(a-o.x)<145&&o.y<100))
     if(safe!==undefined){x=safe;break}
    }
   }
  }
  run.found++
  run.waiting.push({x,y})
 }
 for(let i=run.waiting.length-1;i>=0;i--){
  const a=run.waiting[i],dx=a.x-player.dist
  if(dx< -58){run.waiting.splice(i,1);continue}
  if(Math.abs(dx)>55||Math.abs(a.y-player.z-40)>65)continue
  run.waiting.splice(i,1)
  l.friends++
  feedback.friend(a,l.friends)
  run.smile=.34
 }
}

export {footIndex,footprints,loseFriend,rememberFamily,rescued,startFriends,updateFriends}
