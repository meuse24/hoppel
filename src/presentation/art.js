import {player} from '../application/player.js'
import {clouds} from '../application/route.js'
import {run,session} from '../application/session.js'
import {gentle} from '../infrastructure/preferences.js'
import {bunny,enemy} from './characters.js'
import {collectible} from './collectibles.js'
import {H,PI,W,X,Y,anchored,at,blossom,box,c,cacheCanvas,dream,end,gold,grad,hud,ink,label,oval,paint,path,pill,pink,scale,sin,sprite,star,tiles,useContext,velvet,white,winter} from './core.js'
import {drawCompanion} from './buddies.js'
import {baby,drawFriends,meadow} from './friends-view.js'
import {drawLevelGate,finishHop} from './level-view.js'
import {drawLake,kissHeart,lakeLift,mirrorHud} from './mirror-view.js'
import {drawParticles} from './particles.js'
import {party,partyHop} from './party.js'
import {sky} from './sky.js'
import {velvetCloud,velvetFloor} from './velvet.js'

// Keep a bounded set of rasterized terrain tiles at the current canvas scale.
function tile(key,x,y,w,h,paintTile){
 let img=tiles.get(key)
 if(!img){
  img=cacheCanvas(tiles,key)
  img.width=Math.ceil(w*scale);img.height=Math.ceil(h*scale)
  const previous=c
  useContext(img.getContext('2d'))
  c.scale(scale,scale);c.lineJoin=c.lineCap='round'
  try{paintTile()}finally{useContext(previous)}
  if(tiles.size>=28)tiles.delete(tiles.keys().next().value)
  tiles.set(key,img)
 }
 const offset=c.getTransform().f
 c.save();c.resetTransform()
 c.drawImage(img,Math.round(x*scale),Math.round(y*scale+offset))
 c.restore()
}
function platform(l,r){
 const w=Math.round(r-l)
 tile('land'+w,l-10,Y-30,w+20,H-Y+162,()=>{
 at(10,30)
 if(velvet){velvetFloor(w);end();return}
 box(2,8,w-4,H,24,grad(30,'#bf603e','#ffbc66',115),'#8e4c40',5)
 c.save();c.clip()
 for(let i=0;i<w+H-Y;i+=48){
 for(let k of [1,-1]){
 at(i,30,k*.8);box(0,0,6,H,3,'#97473036');end()
 }}
 c.restore()
 if(winter){
  box(-5,-4,w+10,45,19,'#aedcff','#64558f',4)
  for(let i=21;i<w-10;i+=38)oval(i,31,21,15+5*sin(i),'#c5e5ff','#64558f',4)
  box(-4,-6,w+8,43,20,grad(0,'#fff','#d4f1ff',37))
  for(let i=21;i<w-10;i+=38)oval(i,16,20,13+4*sin(i),'#fff')
  box(0,-5,w,21,10,'#fff')
  for(let i=12;i<w-12;i+=42)oval(i,11,6,2,'#d0ecff',null,0,-.4)
  for(let i=10;i+156<w;i+=156){
   at(i,44)
   path('M0 0 Q78 67 156 0',null,'#5e3a58',4)
   for(let j=0;j<4;j++){
    const u=(j+.5)/4,dx=156*u,dy=134*u*(1-u)+5
    oval(dx,dy,13,13,'#fff6bb55')
    oval(dx,dy,7,9,['#ff476e','#ffdc36','#37dfa2','#7ecfff'][j],white,2)
    oval(dx-2,dy-3,2,3,white)
   }
   end()
  }
 }else{
 if(dream){
  box(2,8,w-4,H,24,grad(30,'#504295','#a694fb',145),'#573d84',4)
  for(let i=40;i<w;i+=68)star(i,90+22*sin(i),.66,'#ffec8c',i)
 }
 box(-5,-3,w+10,45,21,dream?'#858ada':blossom?'#eb8ab7':'#78bc37',dream?'#5742a2':blossom?'#a8487a':'#467838',5)
 for(let i=20;i<w-10;i+=38)oval(i,32,21,15+6*sin(i),dream?'#858ada':blossom?'#eb8ab7':'#78bc37',dream?'#5742a2':blossom?'#a8487a':'#467838',4)
 box(-3,-4,w+6,43,20,dream?'#bce3ff':blossom?'#ffbdd5':'#a5e744')
 box(0,-3,w,15,8,dream||blossom?white:'#dcfa68')
 for(let i=25;i<w-20;i+=32){
 oval(i,21+6*sin(i),6,3,dream||blossom?white:'#79c73b',null,0,-.55)
 }
 }
 end()
 })
 if(winter||dream||velvet)return
 for(let i=25;i<w-20;i+=32){
 if(sin(i*88)>.78&&l+i>-18&&l+i<W+18){
 at(l+i,Y-6,sin(session.t*3+i)*.15)
 for(let j=0;j<5;j++){c.rotate(1.257);oval(0,-8,5,7,i%3?white:'#ff99bb')}
 oval(0,0,5,5,gold);end()
 }}
}
function cloudPlatform(x,y,w){
 w=Math.round(w)
 tile('cloud'+w,x-6,y-6,w+18,56,()=>{
 at(6,6)
 if(velvet)velvetCloud(w)
 else{
  box(0,0,w,36,18,'#c7c9ff','#7672b7',3)
  for(let i=22;i<w-10;i+=32)oval(i,26,19,16,'#c7c9ff')
  box(0,-2,w,26,13,white,'#88bded',3)
  for(let i=20;i<w-10;i+=32)oval(i,16,17,14,white)
  if(blossom){
   for(let i=16;i<w;i+=35)oval(i,7,14,9,'#ffb8d7',null,0,.4)
  }
 }
 if(!dream)for(let k of [-1,1])oval(w/2+k*8,12,2.4,4,ink)
 at(w/2,15);path('M-4 0 Q0 6 4 0',null,ink,2);end()
 end()
 })
}
function badge(kind,x,y,s=1){
 at(x,y,0,s)
 sprite(kind,-34,-34,68,68,kind==='shield'?paintShield:paintMagnet)
 end()
}
function paintShield(){paintBadge(true)}
function paintMagnet(){paintBadge(false)}
function paintBadge(blue){
 oval(0,0,29,29,blue?'#228ecb':'#9135be',white,4)
 if(blue){
 path('M0 -19 L17 -12 Q17 11 0 20 Q-17 11 -17 -12Z','#55edff',white,3)
 star(0,-1,.85,white)
 }else{
 path('M-12 -14 V2 A12 12 0 0 0 12 2 V-14',null,white,11)
 for(let k of [-1,1])box(k*12-5,-16,10,10,1,'#ff5777')
 }
}
function world(){
 sky()
 // The route stops after the gate hop. Keep the sky and overlays live.
 if(session.mode==='play'&&run.finish?.time>=.68){
  tile('finish',0,0,W,H,worldScene)
 }else worldScene()
}
function worldScene(){
 if(session.mode==='home'||session.mode==='scores'){
 platform(-20,W+25)
 let x=W*.21
 oval(x,Y,76,10,winter?'#7b84cd66':'#44642555')
 const size=Math.min(1.44,W/650)
 if(party){
  const hop=partyHop(size)
  at(x,Y-hop.y-54*size,hop.r);bunny(0,54*size,size);end()
 }else bunny(x,Y,size)
 enemy(W*.80,Y-22*Math.abs(sin(session.t*3)),false,1.28)
 for(let i=0;i<3;i++)collectible(W*.5+(i-1)*63,Y-(session.mode==='home'?106:72)-32*sin(i*PI/2)+6*sin(session.t*3+i),1.1,gentle?0:.24*sin(session.t+i),true)
 if(session.mode==='home')meadow()
 return
 }
 const skyRide=run.rescue?.sky
 at(0,skyRide?0:Math.max(0,player.z+230-Y)-lakeLift())
 for(const cl of clouds){
  const [a,b,h,kind]=cl
  if(a-player.dist>W||cl.broken||X+a-player.dist>W+12||X+b-player.dist< -24)continue
  const x=X+a-player.dist+(cl.timer&&!gentle?sin(session.t*60)*5:0),y=Y-h
  cloudPlatform(x,y,b-a)
  if(dream){
   const awake=player.dist>a-100&&player.dist<b+65
   for(const k of [-1,1])oval(x+(b-a)/2+k*9,y+11,4,awake?5:1.2,ink)
   if(awake)star(x+b-a-30,y+14,.95,gold,session.t)
   else label('z',x+b-a-26,y+8,20)
  }
  if(kind==='crack'){
   at(x+35,y)
   path('M0 0 L12 12 L4 20 L16 36',null,cl.timer?'#dd3355':'#89557b',4)
   if(cl.timer)label('!',b-a-68,16,30,pink,white)
   end()
  }else if(kind==='lift')label('↕',x+34,y+16,27,'#6550a0')
 }
 for(let [a,b,kind] of session.lands)if(a-player.dist<W&&X+a-player.dist<W+12&&X+b-player.dist> -12){
  if(kind==='mirror'){
   if(run.mirror?.start===a)drawLake()
   else platform(X+a-player.dist,X+a-player.dist+Math.ceil(W))
  }else platform(X+a-player.dist,X+b-player.dist)
 }
 if(session.mode==='demo'){
  const beyond=X+run.level.finish+580-player.dist
  if(beyond<W)platform(beyond,beyond+Math.ceil(W))
 }
 if(session.mode==='play'||session.mode==='pause'||session.mode==='demo')drawLevelGate()
 for(let o of session.items){
 let x=X+o.x-player.dist,y=Y-o.y
 if(x>W+60||x< -60)continue
 if(o.kind==='berry')collectible(x,y+(gentle?0:4*sin(session.t*4+x/90)),.93,gentle?0:.15*sin(session.t*5),true)
 else if(['shield','magnet'].includes(o.kind))badge(o.kind,x,y+5*sin(session.t*4),1+.06*sin(session.t*5))
 else if(o.kind==='spike'){
 at(x,y)
 for(let i=-1;i<=1;i++){at(i*26,0);path('M-16 0 L0 -44 L16 0Z',velvet?'#f62973':'#ad6aa3',velvet?'#fff0fe':ink);path('M-7 -12 L0 -34',null,'#ffd3fb',4);end()}
 end()
 }else if(o.kind==='pad'){
 box(x-20,y-29,40,30,10,white,ink)
 oval(x,y-34,44,21,pink,ink)
 for(let i=-1;i<=1;i++)oval(x+i*24,y-37,7,6,white)
 }else enemy(x,y,o.kind==='bird')
 }
 if(!skyRide&&player.z>=0&&session.lands.some(([a,b])=>player.dist>a&&player.dist<b))oval(X,Y,38,7,'#40682c50')
 const hop=run.finish?finishHop():skyRide&&run.rescue.time===1?Y+80:player.z
 if(player.shield)oval(X,Y-hop-54,61,64,'#56eaff44','#39c6ef',5)
 if(run.trail.length>1&&!gentle){
  const colors=['#ff5679','#ffb03d','#fff68a','#63fabb','#69dcff','#bc85ff']
  c.save();c.globalAlpha=.78
  colors.forEach((color,i)=>{
   c.beginPath()
   for(const [x,h] of run.trail)c.lineTo(X+x-player.dist,Y-h-50+i*6)
   paint(null,color,7)
  })
  end()
 }
 drawFriends()
 drawCompanion(hop)
 if(run.rescue){
  const {time}=run.rescue
  c.save()
  c.globalAlpha=skyRide?Math.min(1,time*16):Math.min(1,time*9,(1-time)*5)
  cloudPlatform(X-56,Y-hop,112)
  if(dream)for(const k of [-1,1])oval(X+k*8,Y-hop+12,2.4,4,ink)
  c.restore()
 }
 bunny(X,Y-hop,.89)
 kissHeart()
 if(player.shield)oval(X-37,Y-hop-95,12,4,white,null,0,-.8)
 drawParticles()
 end()
 mirrorHud()
 if(run.level.friendGoal&&!run.finish){
  at(74,H-34,0,1)
  pill(0,0,123,48,'#40244f')
  baby(-33,17,.75)
  label(run.level.friends+' / '+run.level.friendGoal,21,0,22,white)
  end()
 }
 anchored(0,0,hud)
 let y=118
 for(let kind of ['shield','magnet']){
  if(kind==='shield'?!player.shield:!player.magnet)continue
  pill(106,y,160,45)
  badge(kind,53,y,.69)
  label(kind==='shield'?'Shield':'Magnet '+Math.ceil(player.magnet)+'s',125,y,20)
  y+=56
 }
 end()
}

export {badge,world}
