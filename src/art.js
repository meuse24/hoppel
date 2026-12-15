// Characters, terrain, sky effects and the scrolling world.
function santaHat(sway){
 at(-3,-93,-.12)
 const x=-52-4*sway,y=-15+7*sway
 path('M-32 1 Q-30 -25 -19 -28 Q-35 -32 '+x+' '+y+' Q-48 -57 -15 -48 Q13 -43 34 1Z',grad(-46,'#ff616b','#d90843',46),ink,3.3)
 path('M-9 -41 Q6 -35 15 -18',null,'#ff9193',3)
 oval(x,y,12,12,white,ink,3)
 oval(x-2,y-2,9,8,'#fff')
 sprite('hat-trim',-46,-15,92,32,()=>{
  path('M-34 -6 Q0 -16 35 -5 C46 2 38 14 29 10 Q0 3 -30 11 C-44 13 -46 -3 -34 -6Z',grad(-7,'#ffffff','#cce6ff',18),ink,3)
  for(let i=-2;i<=2;i++)oval(i*12,-2+i*i,9,6,'#fff')
 })
 end()
}
// Draw the complete character in one context, including its expression.
function paintFace(happy,wink=false){
 oval(1,-67,41,33,grad(-65,'#fffef9','#ffdcc9',32),ink)
 for(let k of [-1,1]){
 oval(7+k*25,-58,7,4,'#ff9aaa')
 let ex=7+k*16
 if(happy||wink&&k===1){at(ex,-66);path('M-6 1 Q0 -10 6 1',null,ink,3);end();continue}
 oval(ex,-67,4.6,t%3.8<.14?1:6.4,ink)
 if(t%3.8>=.14)oval(ex+1,-70,1.7,2,white)
 }
 path('M2 -61 Q7 -58 12 -61 Q11 -50 7 -52 Q3 -52 2 -61',pink,ink,2)
 if(party&&mode==='home')shades()
}
function bunny(x,y,size,preview=false,twin=false){
 if(!preview&&run.mirror?.glow>.26&&!player.z&&!gentle)return kissPose(x,y,size)
 const waving=mode==='bye'||twin&&run.mirror.end-player.dist<player.speed*.72,idle=preview||waving||run.rescue||mode==='home'||mode==='scores',a=idle?sin(t*3):player.z?1:sin(player.dist*.047),b=idle?3*a:Math.abs(a)*6
 const happy=preview||waving||run.smile>0||(mode==='over'&&record)||(gentle&&run.flip>0)
 at(x,y,0,size*(1+player.hit),size*(1-player.hit))
 if(run.flip&&!gentle&&!idle){
  c.translate(0,-54);c.rotate(2*PI*(1-run.flip/.46));c.translate(0,54)
 }
 if(!preview&&player.inv&&!run.rescue&&sin(t*32)<0&&!gentle)c.globalAlpha=.52
 for(let k of [-1,1])oval(k*(12+(idle?0:a*12)),-8-(idle?0:6+k*a*6),13,9,white,ink,3,k*a*.4)
 at(0,-b, idle?.035*a:player.z?-player.v*.00024:.08)
 sprite('body-'+outfit,-45,-56,76,55,()=>{
  oval(-29,-25,12,12,white,ink,3)
  oval(0,-29,26,23,outfits[outfit].color,ink,4)
  oval(4,-23,14,12,'#fff5cd')
 })
 for(let k of (waving?[-1]:[-1,1]))oval(25*k,happy?-45:-31+(idle?2*a:k*a*7),9,12,white,ink,3,k*a)
 path('M-16 -45 Q-42 -52 -57 '+(-46+a*6+player.v*.011-player.hit*45)+' L-47 -37 L-53 -30 Q-33 -30 -16 -37Z',fabrics[progress.scarf]||outfits[outfit].color,ink,3)
 for(let k of [-1,1]){
 at(14*k,-83,k*.23+(idle?.1*a:-.56+.21*a+player.v*.00035)+(winter&&k===1?.37:0))
 sprite('ear',-16,-64,32,80,()=>{
  oval(0,winter?-25:-19,12,winter?35:30,white,ink)
  oval(0,winter?-27:-21,6,winter?26:21,'#ffa6b7')
 })
 end()
 }
 if(velvet)velvetCollar()
 const wink=twin&&player.dist-run.mirror.start<player.speed*.6
 if(mode!=='home'){
  const expression=happy?'happy':(wink?'wink':'open')+(t%3.8<.14?'-blink':'')
  sprite('face-'+expression,-46,-104,92,74,()=>paintFace(happy,wink),2)
 }else paintFace(happy,wink)
 if(waving){
  at(23,-31,.87+.38*sin(t*8))
  oval(0,-14,8,19,white,ink,3)
  oval(0,-29,12,13,white,ink,3)
  oval(0,-27,6,5,'#ff9aaa')
  for(let k=-1;k<=1;k++)oval(k*5,-34+Math.abs(k)*2,1.8,2.1,'#ff9aaa')
  end()
 }
 if(winter)santaHat(idle?a:sin(t*12)*.5+Math.max(-1,Math.min(1,player.v/800)))
 if(outfit===5){
  at(winter?18:-17,winter?-100:-97,winter?.25:-.23)
  path('M-16 5 L-22 -15 L-9 -8 L0 -23 L9 -8 L22 -15 L16 5Z',gold,ink,3)
  box(-17,1,34,8,4,'#ffb32f',ink,2)
  oval(0,-6,4,5,pink,white,1.5)
  end()
 }else if(velvet)velvetBow(-21,-95,-.35,1,outfits[outfit].color)
 else if(!outfit)collectible(winter?21:-24,winter?-94:-91,winter ? .47 : .63,winter?.48:-.52)
 else{
  at(-24,-91,-.4)
  for(let i=0;i<5;i++){c.rotate(2*PI/5);oval(0,-8,6,8,outfits[outfit].color,ink,1.7)}
  oval(0,0,6,6,gold,white,2);end()
 }
 end();end()
}
function enemy(x,y,bird=false,s=1){
 at(x,y,0,s,s*(1+.06*sin(t*8)))
 for(let k of [-1,1]){
 if(bird&&velvet)batWing(k,gentle?0:.46*sin(21*t))
 else if(bird)oval(32*k,-28,20,10,white,ink,3,k*sin(21*t))
 else oval(k*18,-6,10,6,'#ef89ae',ink,3)
 }
 paintEnemy(bird)
 end()
}
function paintEnemy(bird){
 if(velvet)return velvetEnemy(bird)
 box(-35,-51,70,48,22,blossom?'#ffd04a':bird?'#ffbf35':grad(-51,'#d7adff','#9260ed',44),ink)
 if(blossom){
 for(const k of [-1,1]){
  oval(k*23,-44,8,11,'#764362')
  oval(k*21,-58,7,10,white,ink,2,k*.6)
 }
}else if(dream){
 star(4,-54,1.3,gold,.3)
}else if(winter&&!bird){
 for(const k of [-1,1]){
  at(k*17,-48,0,k,1)
  for(const [color,width] of [[ink,10],['#ffbc74',5]])path('M0 0 L6 -12 L4 -25 M6 -12 L17 -18',null,color,width)
  oval(15,-3,10,5,'#c38fff',ink,2,-.55)
  end()
 }
}else if(!bird){
 path('M0 -51 Q-25 -50 -21 -66 Q-3 -69 0 -51 Q5 -73 22 -67 Q21 -52 0 -51','#9bec50','#426343',3)
 }
 for(let k of [-1,1]){
 oval(k*13-4,-32,7,9,white)
 oval(k*13-6,-30,3.8,5,ink)
 oval(k*23-4,-20,5,3,'#ff8aaa')
 }
 oval(-5,-19,8,6,bird?'#ff7255':ink,ink,2)
 if(!bird)oval(-5,-14,5,5,'#ff759b')
 if(winter){
  oval(-5,-24,7,5,'#ff2954',ink,2)
  oval(-7,-26,2,1.3,white)
  if(bird){box(-25,-60,50,12,6,'#e32848',ink,3);oval(0,-65,8,8,white,ink,2)}
 }
}
// Keep a bounded set of rasterized terrain tiles at the current canvas scale.
function tile(key,x,y,w,h,paintTile){
 let img=tiles.get(key)
 if(!img){
  img=cacheCanvas(tiles,key)
  img.width=Math.ceil(w*scale);img.height=Math.ceil(h*scale)
  const previous=c
  c=img.getContext('2d')
  c.scale(scale,scale);c.lineJoin=c.lineCap='round'
  try{paintTile()}finally{c=previous}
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
 at(l+i,Y-6,sin(t*3+i)*.15)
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
const snowColors=['#ffffff97','#ffffffde','#fffdf4ee']
const flakes=bitmapSnow?document.createElement('canvas'):null
function paintFlakes(){
 flakes.width=108;flakes.height=36
 const pen=flakes.getContext('2d')
 snowColors.forEach((color,i)=>{
  pen.beginPath();pen.arc(18+36*i,18,3*(1.6+i*1.25),0,2*PI)
  pen.fillStyle=color;pen.fill()
 })
}
if(flakes){
 paintFlakes()
 flakes.addEventListener('contextrestored',paintFlakes)
}
// Immutable sources are optional. Older browsers retain the canvas source.
let starImage=sparkle,snowImage=flakes
async function freezeImage(source){
 try{return await createImageBitmap(source)}catch{return source}
}
const frozen=Promise.all([
 freezeImage(sparkle).then(img=>{starImage=img}),
 bitmapSnow&&freezeImage(flakes).then(img=>{snowImage=img})
])
const drift=Array.from({length:258},(_,i)=>11*sin(i))
function snowfall(){
 const span=W+100,step=snowLevel===1?2:1,limit=Math.min(86,W/20)
 for(let layer=0;layer<3;layer++){
  const r=1.6+layer*1.25
  c.beginPath()
  for(let i=0;i<limit;i+=step){
   const k=i*3+layer
   const x=((k*971.7+24*sin(k+t*.86)-t*(9+layer*8)-player.dist*(.09+.13*layer))%span+span)%span-50
   const y=(k*143.91+t*(35+layer*26+drift[k]))%(Y+10)-5
   if(bitmapSnow)c.drawImage(snowImage,layer*36,0,36,36,x-6,y-6,12,12)
   else{c.moveTo(x+r,y);c.arc(x,y,r,0,PI*2)}
  }
  if(!bitmapSnow)paint(snowColors[layer])
 }
}
function sky(){
 c.clearRect(0,0,W,H)
 const extra=Math.max(W*1.05,H*1.78)-W
 const x=Math.round((-0.5-.44*sin(player.dist*.00026))*extra*scale)*S/scale
 if(x!==lastSkyX){
  bg.style.transform='translate3d('+x+'px,0,0)'
  lastSkyX=x
 }
 if(winter&&snowLevel!==2&&!gentle)snowfall()
 if(blossom&&petalsOn&&!gentle)for(let i=0;i<36;i++){
  const x=((i*941-t*36-player.dist*.17)%W+W)%W
  oval(x+14*sin(i+t),((i*129+t*62)%Y),7,3,'#ff97bfbb',null,0,t+i)
 }
 if(!starsOn||gentle)return
 // Rotate prepared stars with one transform each, then restore the base scale.
 for(let i=0;i<(dream?42:24);i++){
  const x=((i*319-player.dist*.23-t*17)%W+W)%W
  const y=(i*137)%(Y-50)+10*sin(t+i),size=.29+.15*sin(t*2+i)
  const a=cos(t+i)*scale*size,b=sin(t+i)*scale*size
  c.setTransform(a,b,-b,a,x*scale,y*scale)
  c.drawImage(starImage,-14,-14,28,28)
 }
 c.setTransform(scale,0,0,scale,0,0)
}
function world(){
 sky()
 // The route stops after the gate hop. Keep the sky and overlays live.
 if(mode==='play'&&run.finish?.time>=.68){
  tile('finish',0,0,W,H,worldScene)
 }else worldScene()
}
function worldScene(){
 if(mode==='home'||mode==='scores'){
 platform(-20,W+25)
 let x=W*.21
 oval(x,Y,76,10,winter?'#7b84cd66':'#44642555')
 const size=Math.min(1.44,W/650)
 if(party){
  const hop=partyHop(size)
  at(x,Y-hop.y-54*size,hop.r);bunny(0,54*size,size);end()
 }else bunny(x,Y,size)
 enemy(W*.80,Y-22*Math.abs(sin(t*3)),false,1.28)
 for(let i=0;i<3;i++)collectible(W*.5+(i-1)*63,Y-(mode==='home'?106:72)-32*sin(i*PI/2)+6*sin(t*3+i),1.1,gentle?0:.24*sin(t+i),true)
 if(mode==='home')meadow()
 return
 }
 const skyRide=run.rescue?.sky
 at(0,skyRide?0:Math.max(0,player.z+230-Y)-lakeLift())
 for(const cl of clouds){
  const [a,b,h,kind]=cl
  if(a-player.dist>W||cl.broken||X+a-player.dist>W+12||X+b-player.dist< -24)continue
  const x=X+a-player.dist+(cl.timer&&!gentle?sin(t*60)*5:0),y=Y-h
  cloudPlatform(x,y,b-a)
  if(dream){
   const awake=player.dist>a-100&&player.dist<b+65
   for(const k of [-1,1])oval(x+(b-a)/2+k*9,y+11,4,awake?5:1.2,ink)
   if(awake)star(x+b-a-30,y+14,.95,gold,t)
   else label('z',x+b-a-26,y+8,20)
  }
  if(kind==='crack'){
   at(x+35,y)
   path('M0 0 L12 12 L4 20 L16 36',null,cl.timer?'#dd3355':'#89557b',4)
   if(cl.timer)label('!',b-a-68,16,30,pink,white)
   end()
  }else if(kind==='lift')label('↕',x+34,y+16,27,'#6550a0')
 }
 for(let [a,b,kind] of lands)if(a-player.dist<W&&X+a-player.dist<W+12&&X+b-player.dist> -12){
  if(kind==='mirror'){
   if(run.mirror?.start===a)drawLake()
   else platform(X+a-player.dist,X+a-player.dist+Math.ceil(W))
  }else platform(X+a-player.dist,X+b-player.dist)
 }
 if(mode==='demo'){
  const beyond=X+run.level.finish+580-player.dist
  if(beyond<W)platform(beyond,beyond+Math.ceil(W))
 }
 if(mode==='play'||mode==='pause'||mode==='demo')drawLevelGate()
 for(let o of items){
 let x=X+o.x-player.dist,y=Y-o.y
 if(x>W+60||x< -60)continue
 if(o.kind==='berry')collectible(x,y+(gentle?0:4*sin(t*4+x/90)),.93,gentle?0:.15*sin(t*5),true)
 else if(['shield','magnet'].includes(o.kind))badge(o.kind,x,y+5*sin(t*4),1+.06*sin(t*5))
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
 if(!skyRide&&player.z>=0&&lands.some(([a,b])=>player.dist>a&&player.dist<b))oval(X,Y,38,7,'#40682c50')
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
