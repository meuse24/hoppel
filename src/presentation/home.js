import {player} from '../application/player.js'
import {lookGoal,outfit,outfits} from '../application/rewards.js'
import {run,session} from '../application/session.js'
import {levelRecords,worldCount,worlds} from '../application/worlds.js'
import {gentle} from '../infrastructure/preferences.js'
import {installButton} from '../infrastructure/pwa.js'
import {best} from '../infrastructure/scores.js'
import {egg} from './buddies.js'
import {collectible} from './collectibles.js'
import {H,S,W,Y,anchored,at,blossom,c,end,gold,grad,hud,ink,label,mid,oval,pill,sin,star,theme,velvet,white,winter} from './core.js'
import {demoFamilyX,familyHug} from './friends-view.js'
import {confetti,party,partyColor} from './party.js'
import {drawVillageButton} from './village.js'
import {button} from './button.js'
import {logoLayout} from './home-layout.js'

function logo(){
 const layout=logoLayout(W,H,hud,session.t)
 at(layout.x,layout.y,0,layout.scale)
 at(0,layout.badgeY,party&&!gentle?-.06+sin(session.t*9)*.35:-.06)
 pill(0,0,146,63,party?partyColor(0,180):winter||velvet?theme.color:'#8243bb')
 label('m24',0,-2,50,white)
 end()
 let word='Hoppelpop',size=158
 c.font='700 '+size+'px Pop'
 let widths=[...word].map(a=>c.measureText(a).width-3),total=widths.reduce((a,b)=>a+b)
 for(let layer=0;layer<4;layer++){
 let x=-total/2
 widths.forEach((w,i)=>{
 x+=w/2;at(x,x*x*.00027-(party&&!gentle?Math.abs(sin(session.t*7+i*.7))*26:0),x*.00053)
 let color=i<6?grad(-54,'#ff859a','#ff2865',106):grad(-44,'#ffef64','#ffa418',90)
 if(velvet)color=i<6?grad(-54,'#803890','#1e102b',106):grad(-44,'#ff78ae','#b4064f',90)
 if(party)color=partyColor(i)
 label(word[i],0,[13,6,6,0][layer],size,layer===3?color:white,[white,white,'#8e3457',null][layer],[32,30,14,0][layer])
 end();x+=w/2
 })
 }
 if(winter){
  for(const [x,y,w] of [[-total/2+27,-18,27],[-total/2+98,-28,24],[total/2-45,-7,34]]){
   oval(x,y,w,8,'#fff')
   oval(x+w*.6,y+4,5,11,'#fff')
  }
 }
 star(-total/2-24,-36,1.8,gold,-.3);star(total/2+19,-30,1.45,gold,.3)
 collectible(total/2-58,-60,1.5,winter?.08:.3,true)
 end()
}

function homeHeader({header}){
 const {top,second,outfit:lookX}=header
 if(party)confetti()
 logo()
 anchored(W,0,hud)
 pill(W-header.scores,top,202,54,'#8544ae')
 label('High Scores',W-header.scores,top,25,white)
 pill(W-header.world,second,220,48,theme.color)
 label(theme.name+(worldCount()>1?'  >':''),W-header.world,second,blossom?20:23,white)
 const nextWorld=worlds[worldCount()]
 if(nextWorld){
  label('Clear Level '+worldCount()+' for',W-header.world,second+44,20,ink,white,6)
  label(nextWorld.name,W-header.world,second+68,23,ink,white,6)
 }
 end()
 anchored(0,0,hud)
 pill(header.best,top+1,188,54)
 star(header.best-61,top,1.45,'#ffb517')
 label('Best: '+best,header.best+17,top+1,22)
 pill(lookX,second,220,48)
 oval(lookX-88,second,13,13,outfits[outfit].color,ink,2)
 label((outfit===5?'':'Outfit: ')+outfits[outfit].name+'  >',lookX+14,second,21)
 const goal=lookGoal()
 label(goal,lookX,second+42,Math.min(20,422/goal.length),ink,white,6)
 if(levelRecords.highest>1){
  pill(137,211,216,40,theme.color)
  label('Best level '+levelRecords.highest,106,211,20,white)
  star(174,211,1,gold)
  label(levelRecords.total,207,211,19,white)
 }
 end()
}

function arcade(home,layout){
 const m=mid()
 if(!home){
  const lake=run.mirror&&player.dist>=run.mirror.start-270&&player.dist<=run.mirror.end
  const caption=run.finish?'Family reunited!':lake?'Mirror Magic':'Hoppel Express'
  const y=lake?243*Math.min(1.4,hud):185*Math.min(1.65,hud)
  pill(m,y,324,44,ink)
  label('DEMO  •  '+caption,m,y,22,gold)
  if(run.finish){
   at(demoFamilyX(),Y-290)
   familyHug(run.level.friends,run.finish.time+.42)
   end()
  }
 }
 button(m,home?H*.512:Y+(H-Y)*.55,session.credit?'START':'INSERT COIN',!session.credit)
 if(home){
  const {scale:scaleGoal,y,goals,exit,friends}=layout
  pill(goals,y,205*scaleGoal,47*scaleGoal,'#8544ae')
  label('Daily goals',goals,y,24*scaleGoal,white)
  // After the coin, Exit mirrors Daily goals on the right.
  if(session.credit){
   pill(exit,y,140*scaleGoal,47*scaleGoal,'#754399')
   label('Exit',exit,y,24*scaleGoal,white)
  }
  at(friends,y,0,scaleGoal)
  pill(0,0,183,47,'#087e71')
  at(-59,0,-.2,.65);egg(0);end()
  label('Friends',17,0,24,white)
  end()
  drawVillageButton(layout)
  label('Tap or press Space  •  Twice to double jump',installButton.hidden?m:m-65/S,Y+(H-Y)*.72,Math.min(25*hud,(W-(installButton.hidden?0:145/S))/24),ink,white,8)
 }
}

export {homeHeader,arcade}
