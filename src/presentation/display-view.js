import {session} from '../application/session.js'
import {gentle,ui} from '../infrastructure/preferences.js'
import {bunny} from './characters.js'
import {H,PI,W,at,box,c,end,gold,grad,ink,isFull,label,mid,oval,path,pill,pink,sin,star,white} from './core.js'
import {sky} from './sky.js'
import {button} from './button.js'

function byeScale(){return Math.min(W/680,H/770,1.45)}
function goodbye(){
 sky()
 c.fillStyle='#54215a42';c.fillRect(0,0,W,H)
 at(W/2,H/2,0,byeScale())
 const bob=sin(session.t*3)*6
 // A strawberry-pink balloon heart with a stitched edge.
 path('M0 204 C-440 -25 -204 -337 0 -178 C204 -337 440 -25 0 204Z',grad(-206,'#ffe7ed','#ffabc6',400),white,13)
 c.save();c.setLineDash([6,12]);c.scale(.93,.93)
 path('M0 204 C-440 -25 -204 -337 0 -178 C204 -337 440 -25 0 204Z',null,'#f77ea5',4);end()
 for(let k of [-1,1]){
  star(k*212,-241+bob*k,1.9,gold,.4*k)
  for(let i=0;i<3;i++){
   const phase=gentle?.2+i*.24:(session.t*.38+i/3+(k+1)*.09)%1
   at(k*(125+68*phase+sin(phase*PI*2)*16),52-phase*202,k*(phase-.5),.52+.47*sin(phase*PI))
   c.globalAlpha=gentle?1:sin(PI*phase)
   path('M0 18 C-44 -9 -12 -30 0 -11 C12 -30 44 -9 0 18Z',pink,white,3)
   end()
  }
 }
 label('Bye-bye!',0,-267,84,'#bd2764',white,16)
 label('Bye-bye!',0,-274,84,pink,white,7)
 at(0,110+bob)
 path('M-177 52 C-266 48 -240 -55 -174 -43 Q-136 -115 -65 -64 Q0 -108 65 -64 Q136 -115 174 -43 C240 -55 266 48 177 52Z',grad(-52,white,'#ffe1ed',110),'#fff',8)
 for(let k of [-1,1]){
  const x=k*154
  for(let j of [-1,1]){
   oval(x+j*13,-20,3.8,6,ink)
   oval(x+j*24,-12,7,4,'#ff9aaa')
  }
  at(x,-15);path('M-5 0 Q0 8 5 0',null,ink,3);end()
 }
 oval(0,-8,83,10,'#edabc3')
 bunny(0,-10,1.96)
 end()
 pill(0,162,454,71)
 label('See you soon!',0,161,39,'#9b3374')
 button(0,284,'Home')
 end()
}
function rotateNotice(){
 sky()
 const m=mid(),h=H/2,time=performance.now()/1000
 at(m,h,0,Math.min(W/640,H/800,1.35))
 box(-270,-321,540,642,52,'#572b5540')
 box(-270,-330,540,642,52,white,'#ffb3c8',8)
 label('m24 Hoppelpop',0,-265,39,pink)
 const angle=-PI/4*(1-Math.cos(time*2.3))
 at(0,-95,angle)
 box(-57,-99,114,198,21,ink)
 box(-48,-89,96,178,15,'#79e5ff')
 box(-20,-85,40,8,4,ink)
 star(0,0,2.4,gold,-angle)
 end()
 path('M-108 -119 Q-104 -202 -42 -210 M-63 -224 L-39 -211 L-55 -188',null,pink,9)
 bunny(140,-2+5*sin(time*4),.84)
 label('Rotate your phone',0,64,47,ink)
 label(session.mode==='pause'?'Your game is paused.':'Play in landscape mode.',0,119,27)
 if(!isFull()&&!ui.fullError)button(0,223,'Full screen')
 else label('Turn your device sideways.',0,218,28,'#884c79')
 end()
}

export {byeScale,goodbye,rotateNotice}
