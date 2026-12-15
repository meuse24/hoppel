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
 const id=theme.id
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
  if(x>player.dist+W+300)break
  let y=31
  if(i&&!onLake){
   const perch=clouds.filter(a=>a[0]>l.start&&a[1]<l.finish&&Math.abs(a[1]-x)<480)
    .sort((a,b)=>Math.abs(a[1]-x)-Math.abs(b[1]-x))[0]
   if(l.number>=4&&i%2&&perch){
    x=perch[1]-36;y=perch[2]+38
   }else{
    // Stay clear of gaps, power-ups and hazards.
    for(let d=0;d<=460;d+=20){
     const safe=[x+d,x-d].find(a=>lands.some(([b,e])=>a>b+65&&a<e-65)&&
      !items.some(o=>o.kind!=='berry'&&Math.abs(a-o.x)<145&&o.y<100))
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
  burst(a.x,a.y,'#ffadd8',10)
  note(680+l.friends*80,.12,1150)
  note(1020,.14,1480,.04,.09)
  run.smile=.34
 }
}

function baby(x,y,size,id=theme.id,turn=0,hug=false,wave=false){
 const flap=gentle?0:sin(t*12+x*.019)
 at(x,y,turn,size)
 // Keep rotation continuous. Share waving poses across the train, lake and podium.
 if(size<=1.36){
  const pose=Math.round(flap*6)
  const key='kid-'+id+(wave?'-wave':'-run')+(hug?'-hug':turn?'-flip':'')+pose
  const radius=id==='velvet'?42:id==='christmas'?36:30
  const top=id==='christmas'?67:55
  sprite(key,-radius,-top,2*radius,top+8,()=>paintBaby(id,turn,hug,wave,pose/6),hug?3:2)
 }else paintBaby(id,turn,hug,wave,flap)
 end()
}
function paintBaby(id,turn,hug,wave,flap){
 const penguin=id==='christmas',fox=id==='blossom',bat=id==='velvet',sheep=id==='dream'
 const fur=penguin?'#424979':fox?'#ff8eaf':bat?'#9875ea':sheep?'#fff5ff':'#ffce42'
 for(const k of [-1,1]){
  oval(k*9,-3,6,4,penguin||id==='classic'?'#ff9636':fur,ink,2)
  at(k*15,-16,k*(wave?.8+.35*flap:.26*flap),k,1)
  if(bat)path('M0 0 Q7 -14 20 -11 Q15 -6 19 2 Q11 -2 9 6 Q5 1 0 7Z','#6940af',ink,2)
  else oval(3,0,6,10,fur,ink,2,-.55)
  end()
  if(fox||bat){
   at(k*12,-32,0,k,1)
   path('M-9 0 Q0 -15 7 -18 Q10 -9 7 6Z',fur,ink,2.6)
   path('M-4 0 L5 -12 L5 0Z','#ffd4e7');end()
  }
 }
 oval(0,-21,20,20,fur,ink,2.8)
 if(sheep){
  for(let i=0;i<10;i++)oval(17*cos(i*.628),-21+17*sin(i*.628),8,8,fur,ink,2)
  oval(0,-21,20,20,fur)
  oval(0,-19,16,14,'#dbc7fa')
 }else if(penguin||fox){
  for(const k of [-1,1])oval(k*6,-19,11,15,white,null,0,k*.3)
 }else if(!bat)path('M-4 -40 Q-12 -54 1 -44 Q10 -53 6 -40',fur,ink,2)
 for(const k of [-1,1]){
  const ex=2+k*8
  oval(2+k*12,-16,3.8,2.5,'#ff849f')
  if(hug){at(ex,-22);path('M-3 1 Q0 -5 3 1',null,ink,2.4);end()}
  else{
   oval(ex,-22,turn?4.6:3.3,4.7,ink)
   oval(ex+1,-24,1.3,1.5,white)
  }
 }
 if(penguin||id==='classic')path('M-3 -17 Q2 -21 7 -17 L2 -13Z','#ffa226',ink,1.4)
 else path('M-2 -17 Q2 -19 6 -17 Q2 -11 -2 -17',ink)
 if(penguin){at(0,1,.14,.41);santaHat(flap);end()}
 if(fox||sheep)star(-13,-36,.6,gold)
 if(bat)for(const k of [-1,1])oval(k*9,-40,3,7,gold,ink,1.6,k*.4)
}
function drawFriends(reflected=false){
 const l=run.level
 if(!l.friendGoal)return
 if(run.finish&&l.friends&&(mode==='demo'||run.finish.time>.46))return
 if(!reflected){
  for(const a of run.waiting){
   const x=X+a.x-player.dist,y=Y-a.y+24
   if(x>W+50)continue
   oval(x,y-23,31,31,'#fff9dcbb',white,3)
   baby(x,y+(gentle?0:3*sin(t*5)),1.12,theme.id,0,false,true)
   label(a.lost?'!':'♥',x,y-80,26,pink,white,5)
  }
  const home=(mode==='demo'?demoFamilyX()+147:X+88)+l.finish-player.dist
  if(home<W+60){
   at(home,Y,0,-1,1);baby(0,0,1.75,theme.id,0,!!l.friends,true);end()
  }
 }
 const spacing=Math.min(46,(X-38)/5)
 for(let i=l.friends;i>0;i--){
  const lag=Math.round(i*spacing*120/player.speed)
  const p=footprints[(footIndex+footprints.length-lag)%footprints.length]
  const angle=p.flip&&!gentle?2*PI*(1-p.flip/.46):0
  const hop=gentle?0:Math.abs(sin(t*11-i))*9
  const y=Math.max(0,p.y)+hop+6
  const size=Math.min(.9,spacing/44)
  if(reflected){
   // Only babies above the water need a reflection.
   const x=X-14-i*spacing
   if(x<reflected.left-40||x>reflected.right+40)continue
   at(x,Y+y*.65,0,.81,-.81)
   baby(0,0,size,theme.id,angle,false,true)
   end()
  }else baby(X-14-i*spacing,Y-y,size,theme.id,angle)
 }
}
function demoFamilyX(){return Math.max(W/2,X+235)}
function familyHug(n,time){
 for(let i=0;i<n;i++){
  const u=gentle?1:Math.min(1,Math.max(0,(time-.46-i*.08)*1.6))
  baby(94-39*i-190*(1-u),290-46*sin(PI*u),.95,theme.id,0,u===1,true)
 }
 at(147,291,0,-1,1);baby(0,0,1.35,theme.id,0,true,true);end()
}
function familyCelebration(count,time){
 const hop=(start,length)=>gentle?0:sin(PI*Math.min(1,Math.max(0,(time-start)/length)))
 const together=hop(1.22,.6)
 const cuddle=gentle?1:(1-cos(PI*Math.min(1,Math.max(0,(time-1.42)/.55))))/2
 const mum=hop(.65,.5)+together
 box(-254,-184,508,364,54,'#341d48',white,7)
 box(-211,-212,422,68,34,theme.color,white,5)
 label('Family reunited!',0,-180,40,white)
 oval(0,116,41+(count-1)/2*(90-30*cuddle),39,'#59346b')
 at(0,34-39*mum+23*cuddle,.13*mum,-2.36,2.36)
 baby(0,0,1,theme.id,0,true,true)
 end()
 for(let i=0;i<count;i++){
  const side=i-(count-1)/2
  const jump=hop(i*.48/(count-1),.42)+together
  const x=side*(90-31*cuddle)
  const y=130-Math.abs(side)*10-48*jump+(side===0?21*hop(.24,.42):0)
  oval(x,134-Math.abs(side)*10,26-9*jump,7,'#28143988')
  baby(x,y,1.36,theme.id,-side*(.14*jump-.09*cuddle),true,true)
  const love=gentle?1:Math.max(jump,cuddle)*(side?1:Math.max(0,1-4*mum))
  if(love){
   const hx=side*95,hy=-117+Math.abs(side)*37
   label('♥',hx,hy,Math.max(1,love*(side?34:49)),pink,white,4*love)
  }
 }
}
function meadow(){
 const count=2+rescued[theme.id]
 const gap=Math.min(66,W*.35/5)
 for(let i=0;i<count;i++){
  const x=W/2+(i-(count-1)/2)*gap
  baby(x,Y-3-(gentle?0:5*Math.abs(sin(4*t+i))),Math.min(.94,gap/65),theme.id,0,false,true)
 }
}
