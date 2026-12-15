import {levelRules} from '../domain/level-rules.js'
import {generator} from '../domain/random.js'
import {mirrorCourse} from './mirror.js'
import {player} from './player.js'
import {runtime} from './runtime.js'
import {run,session} from './session.js'

// Seeded route generation. The simulation owns movement and collisions.
let clouds,routeRandom,sectionIndex,routeLevel,routeBerries,upcomingLake

function resetRoute(seed){
 routeRandom=generator(seed)
 sectionIndex=0
 routeLevel=run.level
 upcomingLake=run.mirror
 routeBerries=new Map()
 clouds=[]
 session.lands=[[-1000,1160]];session.items=[]
 for(let i=0;i<5;i++)session.items.push({x:280+i*72,y:i<2?60+68*i:55,kind:'berry'})
 skyPath(395,'magnet')
 countRouteBerries(0)
 session.items.push({x:790,y:0,kind:'blob'})
 extend()
}

function skyPath(x,kind){
 clouds.push([x,x+238,130],[x+275,x+505,245])
 session.items.push({kind,x:x+126,y:182})
 for(let i=0;i<4;i++)session.items.push({kind:'berry',x:x+298+i*61,y:302})
}

// Each section starts and ends at ground level. Cloud offsets are relative
// to the start of the section, including any island before the main landing.
const patterns=[
 // First climb, then a continuous stretch with two small hurdles.
 {gap:128,length:1100,hazards:[[560,'blob']],sky:[[195,208,112],[460,256,217]]},
 {gap:0,length:1420,hazards:[[390,'spike'],[970,'blob']],sky:[[155,160,119],[395,320,213],[855,208,115]]},
 // Ride an elevator, or stay below the bird.
 {gap:154,length:1160,hazards:[[640,'bird']],sky:[[220,256,124,'lift'],[590,208,224]]},
 {gap:132,length:1320,hazards:[[510,'pad']],sky:[[665,208,209,'crack'],[945,110,120]]},
 // Two gaps with a short landing in the middle.
 {gap:138,island:420,second:152,length:1660,hazards:[[1120,'spike']],sky:[[172,160,109],[428,320,203],[854,208,125,'lift']]},
 {gap:0,length:1500,hazards:[[440,'blob'],[1020,'spike']],sky:[[140,208,121],[430,160,222,'crack'],[671,160,222,'crack'],[910,256,222,'crack']]},
 // A low tunnel with a choice of two paths.
 {gap:164,length:1200,hazards:[[600,'bird']],sky:[[200,160,125],[414,416,239],[905,160,124]]},
 {gap:0,spring:480,length:1680,hazards:[[480,'pad']],sky:[[726,208,209,'lift'],[1010,256,126]]},
 // High staircase, long leap, stepping stones and a descending bridge.
 {gap:180,length:1370,hazards:[[580,'spike']],sky:[[190,160,110],[417,208,215],[693,208,310],[978,160,186,'lift']]},
 {gap:165,spring:520,length:1680,hazards:[[520,'pad']],sky:[[710,320,220,'crack'],[1100,208,126]]},
 {gap:150,island:390,second:175,length:1700,hazards:[[1170,'blob']],sky:[[150,160,118,'lift'],[410,160,209],[656,160,209,'crack'],[910,160,209],[1165,160,122]]},
 {gap:188,length:1440,hazards:[[570,'spike'],[1100,'blob']],sky:[[211,160,119],[441,256,224,'lift'],[791,208,187,'crack'],[1050,160,110]]}
]
function appendSection(id){
 const {gap,length,hazards,sky:steps,island,second,spring}=patterns[id]
 const bounce=hazards[0][1]==='pad'
 const edge=session.lands.at(-1)[1],start=edge+gap
 const fruit=(x,y)=>session.items.push({kind:'berry',x:start+x,y})
 function arc(center,width,base,rise,n){
  for(let i=0;i<n;i++){
   const u=2*i/(n-1)-1
   fruit(center+u*width/2,base+rise*(1-u*u))
  }
 }
 if(gap)arc(-gap/2,gap+92,66,100,5)
 else for(let i=0;i<3;i++)fruit(40+i*66,45)
 if(island){
  session.lands.push([start,start+island,id])
  arc(island+second/2,second+94,66,105,5)
  for(let i=0;i<4;i++)fruit(105+i*64,45)
 }
 if(spring){
  // The pad carries even the slowest runner past the far lip.
  session.lands.push([start,start+spring+85,id])
  for(let i=0;i<4;i++)fruit(spring+365+i*68,44)
 }
 session.lands.push([start+(island?island+second:spring?spring+271:0),start+length,id])
 for(const [x,kind] of hazards){
  session.items.push({kind,x:start+x,y:kind==='bird'?126:0})
  if(kind==='bird')for(let i=-3;i<=3;i++)fruit(x+i*65,44)
  else if(kind==='pad'){
   // Trace the ascent, then guide the player onto the first cloud.
   for(const [dx,y] of [[48,133],[102,204],[162,270],[222,302]])fruit(x+dx,y)
   if(spring)fruit(x+282,295)
  }else{
   for(const k of [-1,1])for(let i=1;i<=3;i++)fruit(x+k*70*i,44)
  }
 }
 for(const [i,[offset,width,height,kind='step']] of steps.entries()){
  const cl=[start+offset,start+offset+width,height,kind]
  if(kind==='lift')cl.base=height
  clouds.push(cl)
  if(i===0){
   session.items.push({kind:id%2?'shield':'magnet',x:cl[0]+(bounce?158:width/2),y:height+55})
  }else{
   const n=Math.floor(width/54)
   arc(offset+width/2,(n-1)*54,height+52,14,n)
  }
 }
}
function countRouteBerries(first){
 const n=routeLevel.number
 let available=routeBerries.get(n)||0
 for(let i=first;i<session.items.length;i++)if(session.items[i].kind==='berry')available++
 routeBerries.set(n,available)
 if(n===run.level.number)run.level.available=available
}
function extend(){
 while(routeLevel&&session.lands.at(-1)[1]<player.dist+runtime.width+800){
  let id=sectionIndex
  if(sectionIndex>=4){
   // Draw without replacement. Keep similar jumps apart across cycles.
   if(!run.pool?.length)run.pool=Array.from({length:sectionIndex===4?4:patterns.length-4},(_,i)=>i+4)
   const prev=patterns[session.lands.at(-1)[2]]
   const choices=run.pool.filter(i=>patterns[i]!==prev&&!(prev?.spring&&patterns[i].spring)&&!(prev?.island&&patterns[i].island))
   const pool=choices.length?choices:run.pool
   id=pool[Math.floor(routeRandom()*pool.length)]
   run.pool.splice(run.pool.indexOf(id),1)
  }
  const last=session.lands.at(-1),first=session.items.length
  const {finish,number}=routeLevel
  const sectionEnd=last[1]+patterns[id].gap+patterns[id].length
  if(upcomingLake&&sectionEnd>upcomingLake.start-180){
   if(sectionIndex>=4)run.pool.push(id)
   const lake=upcomingLake
   for(let x=last[1]+95;x<lake.start-70;x+=100)session.items.push({kind:'berry',x,y:50})
   session.lands.push([last[1],lake.start],[lake.start,lake.end,'mirror'],[lake.end,lake.end+420])
   for(const x of lake.berries)session.items.push({kind:'berry',x,y:45})
   countRouteBerries(first)
   upcomingLake=null
   continue
  }
  // Leave a clear approach and room to react after the celebration.
  if(sectionEnd>finish-320){
   if(sectionIndex>=4)run.pool.push(id)
   for(let x=last[1]+90;x<finish-75;x+=100)session.items.push({kind:'berry',x,y:50})
   countRouteBerries(first)
   last[1]=finish+580
   if(session.mode==='demo'){routeLevel=null;return}
   routeLevel=levelRules.create(number+1,finish)
   // Outside magnet range until play resumes, close enough to keep the chain.
   session.items.push({kind:'berry',x:finish+380,y:50},{kind:'berry',x:finish+480,y:50})
   countRouteBerries(session.items.length-2)
   upcomingLake=mirrorCourse(routeLevel)
  }else{
   appendSection(id);sectionIndex++
   countRouteBerries(first)
  }
 }
}

export {clouds,extend,resetRoute,routeBerries}
