import {logoLayout} from './home-layout.js'
import {session} from '../application/session.js'
import {gentle} from '../infrastructure/preferences.js'
import {disco,note,partyMusic} from '../infrastructure/settings.js'
import {H,PI,W,box,c,hud,ink,oval,path,sin,star} from './core.js'

// Easter egg: type BUNNY or tap the m24 badge five times on the title screen.
// Purely cosmetic: rainbow logo, confetti, a spinning badge and a cool bunny.
const partyLength=20,partyWord='BUNNY'
let party=0,lastPosition=0,partyTyped='',partyTaps=[]
function startParty(){
 lastPosition=0;party=partyLength;session.idleTime=0
 partyMusic(true)
}
function stopParty(){
 party=0
 partyMusic(false)
}
disco.addEventListener('ended',stopParty)
disco.addEventListener('play',()=>{
 if(party&&Math.abs(partyLength-party-disco.currentTime)>.1)try{disco.currentTime=partyLength-party}catch{}
})
function partyKey(key){
 if(!/^[a-z]$/i.test(key))return
 session.idleTime=0
 partyTyped=(partyTyped+key.toUpperCase()).slice(-partyWord.length)
 if(partyTyped===partyWord){partyTyped='';startParty()}
}
function partyBadge(){
 const {x,y,scale:s,badgeY}=logoLayout(W,H,hud,session.t)
 return {x,y:y+badgeY*s,s}
}
function partyTap(x,y){
 const b=partyBadge()
 if(Math.abs(x-b.x)>85*b.s||Math.abs(y-b.y)>45*b.s)return false
 const now=performance.now()
 partyTaps=partyTaps.filter(time=>now-time<1600).concat(now)
 note(880+partyTaps.length*110,.08)
 session.idleTime=0
 if(partyTaps.length>=5){partyTaps=[];startParty()}
 return true
}
function updateParty(dt){
 if(!party)return
 if(session.mode!=='home')return stopParty()
 session.idleTime=0
 // Follow playback once loaded. Keep the animation timed even without audio.
 const position=disco.currentTime
 const advancing=!disco.paused&&position>lastPosition&&Number.isFinite(disco.duration)
 party=advancing?disco.duration-position:party-dt
 lastPosition=position
 if(party<=0)stopParty()
}
const partyColor=(i,shift=0)=>'hsl('+((i*47+session.t*220+shift)%360|0)+',92%,62%)'
function partyHop(size){
 if(gentle)return {y:0,r:0}
 const phase=(session.t*1.4)%1
 return {y:sin(phase*PI)*95*size,r:phase*2*PI}
}
function confetti(){
 c.save();c.globalAlpha=Math.min(1,party)
 for(let i=0;i<40;i++){
  const x=((i*.618034)%1)*W+(gentle?0:sin(session.t*2+i)*18)
  const y=gentle?((i*.381966)%1)*H:(((i*.381966)+session.t*(.12+.08*(i%5)/5))%1)*(H+60)-30
  star(x,y,.9+(i%4)*.25,partyColor(i),gentle?0:session.t*(i%2?3:-3)+i)
 }
 c.restore()
}
function shades(){
 for(const k of [-1,1])box(7+k*16-11,-74,22,14,6,'#26122d',ink,2)
 path('M12 -70 Q7 -74 2 -70',null,ink,3)
 oval(-12,-71,4,2,'#ffffffaa',null,0,-.4);oval(20,-71,4,2,'#ffffffaa',null,0,-.4)
}

export {confetti,party,partyColor,partyHop,partyKey,partyTap,shades,stopParty,updateParty}
