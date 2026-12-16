import {worldCount,worlds} from '../application/worlds.js'

// Canvas, layout, adaptive resolution and drawing primitives.
const canvas=document.querySelector('canvas'), bg=new Image()
// ?bench runs a reproducible 30 s measurement of the regular game.
const params=new URLSearchParams(location.search)
const benchmark=params.has('bench')
// The sky is a CSS image behind a transparent game canvas.
const screenCtx=canvas.getContext('2d',{alpha:true}),tiles=new Map()
let c=screenCtx,scale,quality=1
function useContext(context){c=context}
bg.alt=''
bg.fetchPriority='high'
bg.id='sky-layer'
bg.style.cssText='position:absolute;left:0;pointer-events:none;will-change:transform'
canvas.before(bg)
canvas.style.position='relative'
// Score panel and controls are rendered off screen and redrawn only when they change.
const hudCanvas=document.createElement('canvas'),hudCtx=hudCanvas.getContext('2d')
const renderCache={hudKey:null,scoreImage:null,scoreValue:null,lastSkyX:undefined}
const sprites=new Map(),shapes=new Map()
const starShape=new Path2D()
for(let i=0;i<10;i++){
 const a=i*Math.PI/5,r=i%2?6:11
 starShape.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
}
starShape.closePath()
let theme=worlds[0],winter,blossom,dream,velvet
// Keep the snow benchmark reproducible without unlocking anything in play.
if(benchmark||params.has('card')&&worldCount()>1)theme=worlds[1]
else try{
 const saved=localStorage.hoppelSeason
 const selected=worlds.find((world,i)=>i<worldCount()&&world.id===saved)
 if(selected)theme=selected
 else if(saved)localStorage.removeItem('hoppelSeason')
}catch{}
// Retry only failed assets when connectivity returns. Never reset a running world.
const gateImage=new Image()
window.addEventListener('online',()=>{
 if(bg.complete&&!bg.naturalWidth)bg.src=theme.image
 if(gateImage.complete&&!gateImage.naturalWidth)gateImage.src=theme.gate
})
gateImage.decoding='async'
gateImage.fetchPriority='low'
function loadSeason(first=false){
 tiles.clear();sprites.clear();renderCache.hudKey=null
 winter=theme.id==='christmas';blossom=theme.id==='blossom';dream=theme.id==='dream';velvet=theme.id==='velvet'
 bg.src=theme.image
 if(first&&!bg.complete){
  const loadGate=()=>{
   bg.removeEventListener('load',loadGate)
   bg.removeEventListener('error',loadGate)
   if(!gateImage.src)gateImage.src=theme.gate
  }
  bg.addEventListener('load',loadGate)
  bg.addEventListener('error',loadGate)
 }else gateImage.src=theme.gate
}
function nextSeason(){
 theme=worlds[(worlds.indexOf(theme)+1)%worldCount()]
 try{localStorage.hoppelSeason=theme.id}catch{}
 loadSeason()
}
loadSeason(true)
const ink='#562e4a', white='#fffdf4', pink='#ff4776', gold='#ffce38', {sin,cos,PI}=Math
const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
// Textured flakes help the P52 and Samsung TV. Keep batched paths on phones.
const snowParam=benchmark?params.get('snow'):null
const bitmapSnow=snowParam==='bitmap'||snowParam!=='path'&&!mobile
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||navigator.standalone||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches)
const portrait=()=>mobile&&H>=W
let W,H,X,Y,S,hud,panel,splitScores,tableScale
function resize(){
 const width=canvas.clientWidth,height=canvas.clientHeight
 if(!width||!height)return
 S=Math.min(height/800,width/640)
 W=width/S; H=height/S; X=Math.min(300,W*.22);Y=H*.79
 // Keep touch controls readable without changing the world or its physics.
 hud=Math.max(1,Math.min(.64/S,2.1,W/940))
 document.body.style.setProperty('--unit',S*hud+'px')
 panel=Math.min(1.38,Math.max(1,.63/S),W/586,H/580)
 splitScores=height<495&&W>1150
 tableScale=splitScores?Math.min(W/1110,1.36):1
 tiles.clear()
 const fullScale=Math.min(S*devicePixelRatio,Math.sqrt(1920*1080/(W*H)))
 const d=scale=fullScale*quality
 bg.style.width=Math.max(width*1.05,height*1.78)+'px'
 const skyHeight=Math.max(height,width*.51)
 bg.style.height=skyHeight+'px'
 bg.style.top=(height-skyHeight)/2+'px'
 renderCache.lastSkyX=undefined
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 c.lineJoin=c.lineCap='round'
 hudCanvas.width=canvas.width;hudCanvas.height=Math.ceil(210*hud*d)
 hudCtx.setTransform(d,0,0,d,0,0)
 hudCtx.lineJoin=hudCtx.lineCap='round';renderCache.hudKey=null
}
resize()
// Estimate the available cadence from recent intervals. A stable 30 or 50 Hz
// stream is healthy. Mixed single and double intervals expose a faster cadence.
function resolutionPolicy(){
 let gaps=[],total=0,slow=0,trial=null,cooldown=0,stable=0
 function clear(){gaps.length=0;total=0}
 return function sampleResolution(dt,q,active){
  if(!active||dt<=0||dt>200){
   clear();slow=stable=0
   if(trial){q=trial.from;trial=null;cooldown=12000}
   return q
  }
  cooldown=Math.max(0,cooldown-dt)
  gaps.push(dt);total+=dt
  if(total<1800||gaps.length<24)return q
  gaps.sort((a,b)=>a-b)
  const median=gaps[gaps.length>>1],quick=gaps[Math.floor(gaps.length*.1)]
  const interval=Math.max(1000/60,quick<median*.78?quick:median)
  const rate=1000*gaps.length/total
  const overloaded=rate<.91*1000/interval
  const span=total
  clear()
  if(trial){
   // A downshift must earn its cost. Undo failed experiments and back off.
   const good=trial.up?rate>=trial.rate*.95:rate>=trial.rate*1.07
   if(!good)q=trial.from
   cooldown=good?6000:30000
   trial=null;slow=stable=0
   return q
  }
  slow=overloaded?slow+1:0
  stable=overloaded?0:stable+span
  if(!cooldown&&((slow>=2&&q>.75)||(stable>=12000&&q<1))){
   const up=stable>=12000
   trial={from:q,rate,up}
   return up?Math.min(1,q+.125):Math.max(.75,q-.125)
  }
  return q
 }
}
let chooseResolution=resolutionPolicy()
function adaptResolution(dt,active){
 const next=chooseResolution(dt,quality,active)
 if(next!==quality){quality=next;resize()}
}
function resetResolution(){
 chooseResolution=resolutionPolicy()
 quality=1
}
document.fonts.load('700 36px Pop').then(()=>{renderCache.hudKey=null;renderCache.scoreValue=undefined},()=>{})
function at(x,y,r=0,s=1,h=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)}
function anchored(x,y,factor){
 at(x,y,0,factor);c.translate(-x,-y)
}
function end(){c.restore()}
function paint(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function oval(x,y,a,h,f,b,w=4,r=0){c.beginPath();c.ellipse(x,y,a,h,r,0,PI*2);paint(f,b,w)}
function box(x,y,a,h,r,f,b,w=4){c.beginPath();c.roundRect(x,y,a,h,r);paint(f,b,w)}
function path(p,f,b,w=4){
 let q
 if(!p.includes('.')&&p.length<180){
  q=shapes.get(p)
  if(!q&&shapes.size<96){q=new Path2D(p);shapes.set(p,q)}
 }
 q??=new Path2D(p)
 if(f){c.fillStyle=f;c.fill(q)}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(q)}}
function label(t,x,y,size,f=ink,b,w=6){
 c.font='700 '+size+'px Pop, sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(t,x,y)}
 c.fillStyle=f;c.fillText(t,x,y)
}
const gradients=new WeakMap()
function grad(y,a,b,h){
 let cache=gradients.get(c)
 if(!cache){cache=new Map();gradients.set(c,cache)}
 const key=y+'|'+a+'|'+b+'|'+h
 if(cache.has(key))return cache.get(key)
 const g=c.createLinearGradient(0,y,0,y+h)
 g.addColorStop(0,a);g.addColorStop(1,b)
 if(cache.size<32)cache.set(key,g)
 return g
}
const sparkle=document.createElement('canvas')
function paintSparkle(){
 sparkle.width=sparkle.height=84
 const pen=sparkle.getContext('2d')
 pen.setTransform(3,0,0,3,42,42)
 pen.fillStyle=pen.strokeStyle=white;pen.lineWidth=2.4;pen.lineJoin='round'
 pen.fill(starShape);pen.stroke(starShape)
}
paintSparkle()
sparkle.addEventListener('contextrestored',paintSparkle)
function star(x,y,s,f=gold,r=0){
 at(x,y,r,s)
 c.fillStyle=f;c.fill(starShape)
 c.strokeStyle=white;c.lineWidth=2.4;c.stroke(starShape)
 end()
}
// A restored 2D context has a blank bitmap and default drawing state.
function cacheCanvas(cache,key){
 const img=document.createElement('canvas')
 const invalidate=()=>{
  if(cache.get(key)===img)cache.delete(key)
  renderCache.hudKey=null
 }
 img.addEventListener('contextlost',invalidate)
 img.addEventListener('contextrestored',invalidate)
 return img
}
function resetRenderCaches(){
 sprites.clear()
 tiles.clear()
 renderCache.scoreImage=renderCache.scoreValue=renderCache.hudKey=null
}
canvas.addEventListener('contextrestored',()=>{
 resetRenderCaches()
 resize()
})
hudCanvas.addEventListener('contextrestored',()=>{
 hudCtx.setTransform(scale,0,0,scale,0,0)
 hudCtx.lineJoin=hudCtx.lineCap='round'
 renderCache.hudKey=null
})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)resetRenderCaches()
})
// Small animated poses use 2x to bound mobile memory. Rotate in world space.
function sprite(key,left,top,width,height,paintSprite,density=3){
 let img=sprites.get(key)
 if(!img){
  img=cacheCanvas(sprites,key)
  img.width=width*density;img.height=height*density
  const previous=c
  useContext(img.getContext('2d'))
  c.scale(density,density);c.translate(-left,-top);c.lineJoin=c.lineCap='round'
  try{paintSprite()}finally{useContext(previous)}
  sprites.set(key,img)
 }
 c.drawImage(img,left,top,width,height)
}
function paintBerry(){
 path('M0 -14 C-31 -24 -20 11 -4 19 Q0 22 5 18 C24 4 25 -22 0 -14Z',grad(-15,'#ff8380','#ff235c',34),'#942e53',3)
 for(let [a,b] of [[-9,-3],[2,-3],[11,-4],[-4,7],[6,6]])oval(a,b,1.8,2.6,'#fff291')
 oval(-12,-7,4,2,white,null,0,-.7)
 path('M-16 -14 Q-11 -22 -4 -19 Q1 -32 5 -19 Q15 -20 16 -14 L6 -13 Q1 -2 -3 -13Z','#91df47','#356f45',2.6)
}

const mid=()=>W/2
function pill(x,y,w,h,f=white){
 box(x-w/2,y-h/2+5,w,h,h/2,'#63315e44')
 box(x-w/2,y-h/2,w,h,h/2,f,white,5)
}

export {H,PI,S,W,X,Y,adaptResolution,anchored,at,benchmark,bg,bitmapSnow,blossom,box,c,cacheCanvas,canvas,cos,dream,end,gateImage,gold,grad,hud,hudCanvas,hudCtx,ink,isFull,label,mid,mobile,nextSeason,oval,paint,paintBerry,panel,params,path,pill,pink,portrait,quality,renderCache,resetResolution,resize,scale,screenCtx,sin,sparkle,splitScores,sprite,star,tableScale,theme,tiles,useContext,velvet,white,winter}
