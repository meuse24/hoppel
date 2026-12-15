// The same geometry drives route generation and the active level, independent of viewport.
function mirrorCourse(l,demoStart){
 if(!l.lake&&demoStart===undefined)return null
 const start=demoStart??(l.lake==='early'?l.start+900:l.finish-l.to*11)
 const pace=levelRules.speed(l,start+l.from*5)
 const end=start+pace*10,hearts=[],gems=[],berries=[]
 for(const time of [2.4,5.4,8.4]){
  const x=start+time*pace
  hearts.push({x})
  // Trace a single jump under the ice. Ground berries encourage a choice.
  for(let i=1;i<=5;i++){
   const u=i/6
   gems.push({x:x-pace*.8*(1-u),y:40+600*u*(1-u)})
  }
  for(const d of [-1.75,-1.53,-1.31,-.6,-.38,-.16,.38,.6,.82])berries.push(x+d*pace)
  gems.push({x:x+pace*.55,y:42})
 }
 return {start,end,pace,hearts,gems,berries,kisses:0,crystals:0,glow:0}
}
function mirrorLanding(){
 const m=run.mirror
 if(!m)return
 const target=m.hearts.find(h=>!h.hit&&Math.abs(h.x-player.dist)<m.pace*.16)
 if(!target)return
 target.hit=true
 m.kisses++
 m.glow=.62
 run.smile=.62
 points+=100
 burst(player.dist,30,pink,16)
 note(784,.19,988)
 note(1175,.3,1568,.07,.11)
 if(m.kisses===3){
  const message=unlockLook(4)?'Sky outfit!':'3 kisses!'
  if(player.life<rewardRules.maxLife){player.life++;reward(message+'  +1 heart')}
  else{points+=500;reward(message+'  +500')}
 }
}
function updateMirror(dt){
 const m=run.mirror
 if(!m)return
 m.glow=Math.max(0,m.glow-dt)
 if(!m.farewell&&player.dist>m.end-35){
  m.farewell=true
  burst(player.dist,-.65*player.z-42,'#94faff',16)
  note(1047,.25,1568,.04)
 }
 if(player.dist<m.start||player.dist>m.end)return
 for(const gem of m.gems){
  if(gem.hit||Math.abs(player.dist-gem.x)>34||Math.abs(player.z+40-gem.y)>48)continue
  gem.hit=true;m.crystals++;points+=30
  note(920+55*(m.crystals%6),.17,1420,.04)
  burst(player.dist,-.65*gem.y,'#84ffff',5)
 }
}
function lakeLift(){
 const m=run.mirror
 return m?Math.max(0,Math.min(1,(player.dist-m.start+340)/340,(m.end+340-player.dist)/340))*127:0
}
function jewel(x,y){
 at(x,y,0,.92)
 sprite('jewel',-23,-20,46,42,paintJewel)
 end()
}
function paintJewel(){
 path('M-19 -5 L-10 -16 H10 L19 -5 L0 18Z','#31ddff','#302458',4)
 path('M-18 -5 H18 L0 17Z','#5381ef')
 path('M-8 -5 L0 -15 L8 -5 L0 16Z','#90ffff')
 path('M-16 -5 L-9 -14 H8 L-7 -5Z',white)
}
// Both bunnies bend towards the surface. The nose is anchored to the waterline.
function kissPose(x,y,size){
 at(x,y,0,size)
 oval(-32,-13,15,10,white,ink,3)
 oval(-22,-29,26,22,outfits[outfit].color,ink,3)
 oval(-46,-33,11,11,white,ink,3)
 oval(4,-11,11,9,white,ink,3)
 for(const k of [-1,1]){
  at(13+k*14,-50,-.9+k*.39)
  oval(0,-23,11,31,white,ink,3)
  oval(0,-23,5,24,'#ffa6b7');end()
 }
 at(24,-32,.29)
 oval(0,0,37,29,'#fff5ee',ink,4)
 for(const k of [-1,1]){
  oval(k*23,8,7,4,'#ff9aaa')
  at(k*14,4);path('M-6 -2 Q0 6 6 -2',null,ink,3);end()
 }
 if(winter){at(0,48,0,.82);santaHat(0);end()}
 else collectible(-25,-20,.52)
 end()
 oval(24,-2,6,4,pink,ink,2)
 end()
}
// Gradient and light rays repeat every W+300 units. One opaque strip replaces
// a gradient fill and up to 18 translucent shapes per frame.
const lakeLayers=new Map()
function lakeWater(light,dark){
 const span=W+300,key=[theme.id,W,H,scale].join('|')
 let img=lakeLayers.get('water')
 if(img?.key!==key){
  img=cacheCanvas(lakeLayers,'water');img.key=key
  // The camera lifts the world by at most 127 units over the lake.
  const h=H-Y+140
  img.width=Math.round(span*scale);img.height=Math.ceil(h*scale)
  const previous=c
  c=img.getContext('2d')
  c.scale(img.width/span,scale);c.lineJoin=c.lineCap='round'
  try{
   c.fillStyle=grad(0,light,dark,300);c.fillRect(0,0,span,h)
   for(let i=0;i<9;i++)for(const shift of [-span,0,span]){
    at(i*311%span+shift,0)
    path('M0 0 L-105 285 L88 0Z','#ffffff10')
    if(winter)path('M-140 0 Q-50 30 0 145 Q80 17 130 0Z','#b6faff26')
    end()
   }
  }finally{c=previous}
  lakeLayers.set('water',img)
 }
 const m=c.getTransform()
 const x=Math.round((((-player.dist*.19)%span+span)%span-150)*scale+m.e)
 const y=Math.round(Y*scale+m.f)
 c.save();c.resetTransform()
 if(x>0)c.drawImage(img,x-img.width,y)
 if(x<canvas.width)c.drawImage(img,x,y)
 c.restore()
}
function drawLake(){
 const m=run.mirror
 if(!m||m.start-player.dist>W-X||m.end-player.dist< -X)return
 const left=X+m.start-player.dist,right=X+m.end-player.dist
 const [light,dark]=winter?['#58cce1','#36358d']:blossom?['#f88bba','#703d86']:
  dream?['#9b93ff','#352472']:velvet?['#a041ad','#230d42']:['#ff809b','#8b1757']
 c.save()
 c.beginPath();c.rect(left,Y-100,right-left,H);c.clip()
 lakeWater(light,dark)
 const ripples=winter||velvet
 if(ripples)c.beginPath()
 for(let i=0;i<32;i++){
  const x=((i*317-player.dist*.52)%W+W)%W,y=Y+25+i*79%270
  if(blossom)oval(x,y,5,11,'#ffd7e8aa',null,0,i+t)
  else if(ripples)c.roundRect(x,y,40+i%5*20,3,2)
  else if(dream){at(x,y,i+t,.65);c.drawImage(starImage,-14,-14,28,28);end()}
  else oval(x,y,7,7,'#ffffff19','#ffffff73',2)
 }
 if(ripples)paint('#ffffff3b')
 box(left,Y-6,right-left,12,6,white,light,3)
 for(const gem of m.gems){
  const x=X+gem.x-player.dist
  if(!gem.hit&&x> -30&&x<W+30)jewel(x,Y+.65*gem.y)
 }
 for(const h of m.hearts){
  const x=X+h.x-player.dist
  if(h.hit||x< -100||x>W+550)continue
  const w=m.pace*.16
  box(x-w,Y-7,2*w,14,7,pink,white,3)
  for(const k of [-1,1]){
   at(x+k*4,Y,0,k,1)
   path('M0 -11 C9 -34 40 -17 22 4 L0 24Z',pink,white,3)
   end()
  }
  const takeoff=x-m.pace*.8
  oval(takeoff,Y-28,22,22,'#542c80',white,3)
  label('↑',takeoff,Y-30,34,white)
 }
 // Compress depth below the surface so even a double jump remains visible.
 c.save()
 c.globalAlpha=.83
 drawFriends({left,right})
 end()
 if(X>left-60&&X<right+60){
  at(X,Y+.65*player.z,0,.81,-.81)
  c.globalAlpha=.88
  bunny(0,0,.89,false,true)
  end()
 }
 end()
}
function kissHeart(){
 const m=run.mirror
 if(m?.glow>0){
  const u=1-m.glow/.62
  at(X+69,Y-15-90*u,0,1+u)
  c.globalAlpha=Math.min(1,3*(1-u))
  label('♥',0,0,49,pink,white,6)
  end()
 }
}
function mirrorHud(){
 const m=run.mirror
 if(!m||player.dist<m.start-270||player.dist>m.end)return
 const s=Math.min(hud,1.4)
 at(W/2,mode==='demo'?180*s:H-32*s,0,s)
 pill(0,0,350,46,'#301943')
 if(player.dist<m.start+m.pace*1.25)label('Jump at ↑  •  Land on ♥',0,0,23,white)
 else{
  jewel(-139,0)
  label(m.crystals,-99,0,23,white)
  label('♥ '+m.kisses+' / 3',-2,0,23,'#ffb0ca')
  label(Math.ceil((m.end-player.dist)/m.pace)+'s',121,0,23,white)
 }
 end()
}
