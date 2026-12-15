import {player} from '../application/player.js'
import {session} from '../application/session.js'
import {gentle,prefs} from '../infrastructure/preferences.js'
import {H,PI,S,W,Y,bg,bitmapSnow,blossom,c,cos,dream,oval,paint,renderCache,scale,sin,sparkle,winter} from './core.js'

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
 const span=W+100,step=prefs.snowLevel===1?2:1,limit=Math.min(86,W/20)
 for(let layer=0;layer<3;layer++){
  const r=1.6+layer*1.25
  c.beginPath()
  for(let i=0;i<limit;i+=step){
   const k=i*3+layer
   const x=((k*971.7+24*sin(k+session.t*.86)-session.t*(9+layer*8)-player.dist*(.09+.13*layer))%span+span)%span-50
   const y=(k*143.91+session.t*(35+layer*26+drift[k]))%(Y+10)-5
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
 if(x!==renderCache.lastSkyX){
  bg.style.transform='translate3d('+x+'px,0,0)'
  renderCache.lastSkyX=x
 }
 if(winter&&prefs.snowLevel!==2&&!gentle)snowfall()
 if(blossom&&prefs.petalsOn&&!gentle)for(let i=0;i<36;i++){
  const x=((i*941-session.t*36-player.dist*.17)%W+W)%W
  oval(x+14*sin(i+session.t),((i*129+session.t*62)%Y),7,3,'#ff97bfbb',null,0,session.t+i)
 }
 if(!prefs.starsOn||gentle)return
 // Rotate prepared stars with one transform each, then restore the base scale.
 for(let i=0;i<(dream?42:24);i++){
  const x=((i*319-player.dist*.23-session.t*17)%W+W)%W
  const y=(i*137)%(Y-50)+10*sin(session.t+i),size=.29+.15*sin(session.t*2+i)
  const a=cos(session.t+i)*scale*size,b=sin(session.t+i)*scale*size
  c.setTransform(a,b,-b,a,x*scale,y*scale)
  c.drawImage(starImage,-14,-14,28,28)
 }
 c.setTransform(scale,0,0,scale,0,0)
}

export {frozen,sky,starImage}
