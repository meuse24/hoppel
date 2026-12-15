import {session} from '../application/session.js'
import {gentle} from '../infrastructure/preferences.js'
import {note} from '../infrastructure/settings.js'
import {PI,at,blossom,c,dream,end,gold,grad,ink,oval,paintBerry,path,sin,sprite,theme,velvet,white,winter} from './core.js'
import {burst} from './particles.js'

// The route, saves and score API share one pickup type across worlds.
const pickups={
 christmas:{one:'candy cane',many:'candy canes',title:'Candy Canes',trail:'Candy Trails',color:'#b9faff'},
 classic:{one:'berry',many:'berries',title:'Berries',trail:'Berry Trails',color:gold},
 blossom:{one:'blossom',many:'blossoms',title:'Blossoms',trail:'Petal Trails',color:'#ff91bf'},
 dream:{one:'star',many:'stars',title:'Stars',trail:'Star Trails',color:'#fff29a'},
 velvet:{one:'bat heart',many:'bat hearts',title:'Bat Hearts',trail:'Heart Trails',color:'#ed86ff'}
}
function pickup(){return pickups[theme.id]}
function stageTitle(level){return level.number===2?pickup().trail:level.name}
function pickupCount(n){return n+' '+(n===1?pickup().one:pickup().many)}

function collectible(x,y,s=1,r=0,animate=false){
 const moving=animate&&!gentle
 at(x,y,r,s)
 if(winter){
  sprite('cane',-31,-31,62,62,paintCane)
 }else if(blossom){
  sprite('sakura',-30,-30,60,60,paintSakura)
 }else if(dream){
  const blink=moving&&(session.t+x*.0006)%3.7<.15
  sprite(blink?'star-asleep':'star-awake',-29,-29,58,58,()=>paintDreamStar(blink))
 }else if(velvet){
  const flap=moving?.33*sin(10*session.t+x*.004):0
  for(const k of [-1,1]){
   at(k*12,-3,k*flap,k,1)
   sprite('heart-wing',-3,-19,26,34,paintHeartWing)
   end()
  }
  sprite('bat-heart',-22,-24,44,49,paintBatHeart)
 }else sprite('berry',-26,-31,52,57,paintBerry)
 end()
}
function paintCane(){
 c.rotate(.39)
 const hook='M-6 22 V-11 C-6 -26 15 -26 15 -11'
 path(hook,null,'#7f2341',16)
 path(hook,null,white,10.5)
 c.lineCap='butt'
 path('M-6 22 V16 M-6 10 V4 M-6 -3 V-10 M-5 -15 Q-4 -18 0 -20 M6 -21 Q10 -21 12 -18 M15 -14 V-10',null,'#f4204e',10.5)
 c.lineCap='round'
 path('M-9 22 V-10 Q-8 -21 1 -23',null,'#ffffffaa',2)
 at(-5,0,-.27)
 for(const k of [-1,1]){
  at(0,0,0,k,1)
  path('M1 0 Q16 -16 15 -1 Q17 10 1 3Z','#30cd81','#185447',2.4)
  path('M5 0 L10 -3',null,'#a5ffae',2)
  end()
 }
 oval(0,0,5,5,gold,'#844525',2)
 end()
}
function paintSakura(){
 for(const k of [-1,1]){
  at(0,0,0,k,1)
  path('M2 9 Q10 26 25 19 Q24 4 2 9Z','#8bdc5a','#325c42',2.5)
  end()
 }
 const petal='M-4 0 C-22 -15 -9 -31 0 -21 C9 -31 22 -15 4 0Z'
 for(let i=0;i<5;i++){
  c.rotate(2*PI/5)
  path(petal,grad(-24,'#ffbada','#ff297b',22),'#842050',2.8)
  oval(-6,-17,2,4,white,null,0,.4)
 }
 oval(0,0,9,9,'#ffb71c','#993451',2.5)
 path('M0 5 C-12 -4 -3 -8 0 -4 C3 -8 12 -4 0 5Z','#fff68e')
}
function paintDreamStar(blink){
 path('M-8 -12 Q0 -37 8 -12 Q36 -12 14 6 Q23 32 0 17 Q-23 32 -14 6 Q-36 -12 -8 -12Z',grad(-20,'#fff686','#ffaf16',38),'#87421f',3)
 oval(-2,-14,2.4,4,white,null,0,.45)
 for(const k of [-1,1]){
  oval(k*11,5,4,2.7,'#ff8266')
  oval(k*6,0,2.4,blink?1:3.7,'#63284a')
  if(!blink)oval(k*6+.5,-1,1,1,white)
 }
 path('M-3 5 Q0 10 3 5',null,ink,2)
}
function paintHeartWing(){
 path('M0 1 Q6 -13 20 -12 Q15 -6 19 2 Q12 0 10 7 Q5 4 1 10Z','#271338','#f5aeff',2.3)
 path('M1 4 Q7 -5 14 -8',null,'#a05acd',2)
}
function paintBatHeart(){
 path('M0 -12 C-14 -27 -28 -5 -11 10 L0 21 L11 10 C28 -5 14 -27 0 -12Z',grad(-15,'#ff6cf5','#ae0a83',34),'#ffdcff',2.6)
 path('M-16 -4 L-8 7 L0 18 L8 7 L16 -4 L0 3Z','#8b0e88')
 path('M-14 -7 L-9 -14 L-3 -10 L-9 -5Z','#ffdeff')
 path('M-10 0 Q0 4 10 0 L6 11 L2 4 H-2 L-6 11Z',white,'#4e164b',1.5)
}
function pickupEffect(item,n){
 burst(item.x,item.y,pickup().color,6,theme.id)
 const f=660*2**((n%5)*.167)
 if(winter){
  note(f,.24,f,.045)
  note(f*2,.15,f*2,.016,.018)
 }else if(blossom)note(f*.88,.2,f,.043,0,'triangle')
 else if(dream)note(f,.32,f*1.5,.045)
 else if(velvet)note(f*.77,.18,f*.5,.043,0,'triangle')
 else note(f,.19)
}

export {collectible,pickup,pickupCount,pickupEffect,stageTitle}
