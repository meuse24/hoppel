import {progress} from '../application/goals.js'
import {record} from '../application/play.js'
import {player} from '../application/player.js'
import {outfit,outfits} from '../application/rewards.js'
import {run,session} from '../application/session.js'
import {gentle} from '../infrastructure/preferences.js'
import {collectible} from './collectibles.js'
import {PI,at,blossom,box,c,dream,end,gold,grad,ink,oval,path,pink,sin,sprite,star,velvet,white,winter} from './core.js'
import {fabrics} from './journal-view.js'
import {party,shades} from './party.js'
import {batWing,velvetBow,velvetCollar,velvetEnemy} from './velvet.js'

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
 oval(ex,-67,4.6,session.t%3.8<.14?1:6.4,ink)
 if(session.t%3.8>=.14)oval(ex+1,-70,1.7,2,white)
 }
 path('M2 -61 Q7 -58 12 -61 Q11 -50 7 -52 Q3 -52 2 -61',pink,ink,2)
 if(party&&session.mode==='home')shades()
}
function bunny(x,y,size,preview=false,twin=false){
 if(!preview&&run.mirror?.glow>.26&&!player.z&&!gentle)return kissPose(x,y,size)
 const waving=session.mode==='bye'||twin&&run.mirror.end-player.dist<player.speed*.72,idle=preview||waving||run.rescue||session.mode==='home'||session.mode==='scores',a=idle?sin(session.t*3):player.z?1:sin(player.dist*.047),b=idle?3*a:Math.abs(a)*6
 const happy=preview||waving||run.smile>0||(session.mode==='over'&&record)||(gentle&&run.flip>0)
 at(x,y,0,size*(1+player.hit),size*(1-player.hit))
 if(run.flip&&!gentle&&!idle){
  c.translate(0,-54);c.rotate(2*PI*(1-run.flip/.46));c.translate(0,54)
 }
 if(!preview&&player.inv&&!run.rescue&&sin(session.t*32)<0&&!gentle)c.globalAlpha=.52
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
 if(session.mode!=='home'){
  const expression=happy?'happy':(wink?'wink':'open')+(session.t%3.8<.14?'-blink':'')
  sprite('face-'+expression,-46,-104,92,74,()=>paintFace(happy,wink),2)
 }else paintFace(happy,wink)
 if(waving){
  at(23,-31,.87+.38*sin(session.t*8))
  oval(0,-14,8,19,white,ink,3)
  oval(0,-29,12,13,white,ink,3)
  oval(0,-27,6,5,'#ff9aaa')
  for(let k=-1;k<=1;k++)oval(k*5,-34+Math.abs(k)*2,1.8,2.1,'#ff9aaa')
  end()
 }
 if(winter)santaHat(idle?a:sin(session.t*12)*.5+Math.max(-1,Math.min(1,player.v/800)))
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
 at(x,y,0,s,s*(1+.06*sin(session.t*8)))
 for(let k of [-1,1]){
 if(bird&&velvet)batWing(k,gentle?0:.46*sin(21*session.t))
 else if(bird)oval(32*k,-28,20,10,white,ink,3,k*sin(21*session.t))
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

export {bunny,enemy,santaHat}
