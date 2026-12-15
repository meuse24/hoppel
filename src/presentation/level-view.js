import {resultsTime,visibleScore,worldCardTime} from '../application/level-progress.js'
import {player} from '../application/player.js'
import {owned} from '../application/rewards.js'
import {run,session} from '../application/session.js'
import {levelRecords,worlds} from '../application/worlds.js'
import {levelRules} from '../domain/level-rules.js'
import {gentle} from '../infrastructure/preferences.js'
import {bunny} from './characters.js'
import {collectible,pickup,stageTitle} from './collectibles.js'
import {H,PI,W,X,Y,at,blossom,box,c,cos,dream,end,gateImage,gold,hud,ink,label,oval,panel,path,pill,pink,sin,sprite,star,theme,velvet,white,winter} from './core.js'
import {baby,familyCelebration,familyHug} from './friends-view.js'
import {jewel} from './mirror-view.js'

function wideLevelHud(){
 return run.chain&&W/hud>=940
}
function levelMeter(m){
 const l=run.level,p=levelRules.fraction(l,player.dist)
 const w=Math.min(334,W/Math.min(1.65,hud)-420)
 const width=Math.max(224,w)
 box(m-width/2,84,width,53,24,'#40244f',white,3)
 label('LV '+l.number+'  •  '+stageTitle(l)+'   '+Math.floor(p*100)+'%',m,102,width<310?16:20,white)
 box(m-width/2+19,118,width-38,9,5,'#765682')
 if(p>0)box(m-width/2+19,118,(width-38)*p,9,5,gold)
}
function finishHop(){
 const f=run.finish,u=Math.min(1,f.time/.68)
 return f.height*(1-u)+(gentle?0:115*4*u*(1-u))
}
// Positions of highlights on each painted arch, relative to the image.
const gateLights={
 christmas:['#ffce44',.5,.08,.28,.31,.72,.31,.19,.68,.81,.68],
 classic:['#ffdf55',.5,.06,.15,.61,.85,.61,.16,.9,.84,.9],
 blossom:['#ff8baf',.5,.21,.12,.46,.88,.46,.22,.33,.78,.33],
 dream:['#79dcff',.54,.14,.27,.42,.73,.42,.16,.68,.84,.68],
 velvet:['#ff249d',.5,.225,.475,.32,.525,.32,.23,.6,.77,.6]
}
function drawLevelGate(){
 const f=run.finish
 const dx=run.level.finish-player.dist-(f&&!gentle?Math.min(1,f.time/.68)*95:0)
 if(dx>W-X+250)return
 at(X+dx,Y+7)
 const size=velvet?456:425
 const fit=Math.min(1,(Y-198*Math.min(1.65,hud))/size)
 c.scale(fit,fit)
 const lights=gateLights[theme.id],tint=lights[0]
 const burstLight=f&&!gentle?sin(PI*Math.min(1,f.time/.52)):0
 const glow=c.createRadialGradient(0,-123,0,0,-123,185)
 glow.addColorStop(0,tint+'cc');glow.addColorStop(1,tint+'00')
 c.save()
 c.globalAlpha=.4+burstLight*.6
 oval(0,-125,179,156,glow)
 end()
 if(gateImage.complete&&gateImage.naturalWidth){
  const w=size*gateImage.naturalWidth/gateImage.naturalHeight
  c.drawImage(gateImage,-w/2,-size,w,size)
  if(!gentle)for(let i=1;i<lights.length;i+=2){
   const shine=Math.max(0,cos(3*session.t+i*2))**4+burstLight
   if(shine<.03)continue
   const scaleLight=velvet&&(i===3||i===5)?.33:.72
   at((lights[i]-.5)*w,(lights[i+1]-1)*size,session.t*.45,shine*scaleLight)
   sprite('gate-shine',-16,-23,32,46,()=>{
    path('M0 -21 Q2 -2 14 0 Q2 2 0 21 Q-2 2 -14 0 Q-2 -2 0 -21',white,tint,1)
   })
   end()
  }
 }else{
  const arch='M-128 0 V-215 A128 128 0 0 1 128 -215 V0'
  path(arch,null,white,37);path(arch,null,theme.color,26)
 }
 if(!gentle)for(let i=0;i<16;i++){
  const u=(session.t*.53+i*.618)%1
  const x=(i%2?1:-1)*(65+24*sin(5*u+i)+burstLight*80)
  const y=-18-u*200
  at(x,y,i+session.t,Math.sin(PI*u)*(1+burstLight))
  sprite('gate-spark',-9,-10,18,20,()=>{
   if(blossom)oval(0,0,3,7,'#ffb4db',white,1)
   else path('M0 -8 L2 -2 L6 0 L2 2 L0 8 L-2 2 L-6 0 L-2 -2Z',white,tint,1.4)
  })
  end()
 }
 if(!f&&session.mode!=='demo'){
  const y=velvet?-243:dream||blossom?-213:-240
  box(-69,y-20,138,40,20,'#30143cea',tint,3)
  label('LEVEL '+run.level.number,0,y,23,white)
 }
 end()
}
function celebrationBits(time){
 if(gentle)return
 for(let i=0;i<36;i++){
  const u=(time-i%7*.035)/2.3
  if(u<0||u>1)continue
  const side=i%2?1:-1
  const x=W/2+side*(120+u*(260+i*23%500))
  const y=H*.49-u*(800+i*41%700)+u*u*1850
  if(y< -26||y>H+26||x< -26||x>W+26)continue
  at(x,y,u*8+3*i,1.2)
  c.globalAlpha=1-u
  // Only Classic needs all 12 combinations of shape and colour.
  const variant=i%(winter||velvet?3:blossom?1:dream?2:12)
  sprite('confetti-'+variant,-19,-17,38,34,()=>paintConfetti(variant))
  end()
 }
}
function paintConfetti(i){
  if(velvet&&i%3===0){
   path('M-16 -10 Q-6 -9 0 -2 Q7 -10 16 -10 L11 4 L5 2 L0 10 L-5 2 L-11 4Z','#281439','#ff96e5',2)
  }else if(velvet)path('M0 -14 L-9 2 L0 1 L-3 15 L10 -4 L3 -3Z','#ff75ca')
  else if(blossom)oval(0,0,6,13,'#ffb7d7',white,2)
  else if(winter&&i%3===0){
   box(-10,-9,20,18,3,pink,white,2)
   box(-2,-10,4,20,1,gold);box(-11,-2,22,4,1,gold)
  }else if(winter){
   for(let j=0;j<3;j++){c.rotate(PI/3);box(-11,-1.5,22,3,1,white)}
  }else if(dream||i%3===0)star(0,0,1.2,i%2?gold:white)
  else box(-5,-10,10,20,3,['#61efff',gold,pink,'#8cffb4'][i%4])
}
function featureIntro(next,time){
 const express=next.number===2
 const bounce=gentle?0:Math.abs(sin(time*4))*6
 box(-251,-198,502,365,45,'#341d48',white,7)
 box(-208,-224,416,58,29,theme.color,white,5)
 label('LEVEL '+next.number+'  •  '+stageTitle(next),0,-195,28,white)
 if(express){
  for(let i=-1;i<=1;i++){
   const hop=gentle?0:Math.abs(sin(time*5-i))*18
   baby(i*84,-54-hop,1.22,theme.id,0,false,true)
  }
 }else{
  box(-130,-95,260,6,3,'#9bfbff')
  bunny(0,-96-bounce,.39,true)
  at(0,-88+bounce,0,1,-1);bunny(0,0,.39,true);end()
  for(const k of [-1,1])jewel(k*88,-85-bounce)
 }
 label(express?'Hoppel Express!':'Mirror Magic!',0,-4,40,gold)
 label(express?'Bring all 3 friends home!':'Meet your magical twin!',0,47,28,white)
 label(express?'Touch them to lead the way.':'Jump at ↑ and land on ♥',0,91,23,'#ffc6dc')
 const best=levelRecords.stars[next.number]
 if(best)label('Best  '+'★'.repeat(best),0,133,22,gold)
}
function worldCard(world,f,time){
 const u=Math.min(1,time/.32)-1
 const fade=gentle?1:Math.min(1,(worldCardTime-time)/.16)
 const pop=gentle?1:1+2.7*u*u*u+1.7*u*u
 at(0,0,gentle?0:-.09*u*u,(.28+.72*pop)*(.9+.1*fade))
 c.globalAlpha*=fade
 box(-254,-161,508,359,38,'#321840')
 box(-254,-173,508,358,38,world.color)
 c.save();c.clip()
 const preview=f.thumbnail||f.preview
 if(preview.width&&preview.height){
  const fit=Math.max(508/preview.width,278/preview.height)
  const w=preview.width*fit,h=preview.height*fit
  c.drawImage(preview,-w/2,-34-h/2,w,h)
 }
 box(-260,99,520,93,0,world.color)
 c.fillStyle=white;c.fillRect(-254,96,508,5)
 end()
 box(-254,-173,508,358,38,null,white,8)
 pill(0,-168,419,68,gold)
 label('WORLD UNLOCKED!',0,-169,34,ink)
 label(world.name,0,139,world.id==='blossom'?45:53,white)
 const hop=gentle?0:Math.abs(sin(Math.min(1,time/.82)*2*PI))*24
 oval(0,82,62,10,'#31153766')
 baby(0,81-hop,2.95,world.id,0,true,true)
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const pulse=gentle?0:sin(time*7+i*2)
   star(side*[224,162,200][i],[-160,-44,38][i],(i===0?2.4:1.55)+.23*pulse,gold,side*(.25+.17*pulse))
  }
 }
 end()
}
function drawFinish(){
 const f=run.finish,l=run.level,b=f.bonus,time=f.time
 if(time<.36)return
 const m=W/2,h=H*.555,s=Math.min(panel,W/574,H/735)
 const alpha=Math.min(1,(time-.36)*5,(f.duration-time)*5)
 c.save()
 c.globalAlpha=alpha
 c.fillStyle='#26143688';c.fillRect(0,0,W,H)
 const partyTime=time-resultsTime
 const revealTime=partyTime-f.reunion
 const cardDuration=f.newWorld?worldCardTime:0
 const showingCard=revealTime>=0&&revealTime<cardDuration
 celebrationBits(showingCard?revealTime:partyTime>=0&&f.reunion?partyTime:time)
 at(m,h,0,s)
 if(time<resultsTime){
  box(-253,-202,506,410,44,'#341d48',white,7)
  box(-215,-226,430,68,33,theme.color,white,5)
  label('LEVEL '+l.number+' COMPLETE!',0,-193,34,white)
  for(let i=0;i<3;i++){
   const pop=gentle?0:Math.max(0,1-Math.abs(time-.65-i*.12)*7)
   star((i-1)*77,-107+(i===1?-10:0),3+pop*.8,i<b.stars?gold:'#84648f')
  }
  const lines=[[pickup().title+'  '+l.berries+' / '+l.available,b.fruit],['Hearts  '+player.life,b.health],
   ['No damage',b.perfect],['Best combo  '+l.combo,b.chain]]
  if(l.friendGoal)lines.push([l.friends===l.friendGoal?'Full family!':'Friends  '+l.friends+' / '+l.friendGoal,b.family])
  lines.forEach(([text,n],i)=>{
   const y=l.friendGoal?-58+i*33:-52+i*40
   c.font='700 '+(i===0?22:25)+'px Pop, sans-serif'
   c.fillStyle=n?white:'#c5aeca';c.textAlign='left';c.fillText(text,-184,y)
   c.textAlign='right';c.fillStyle=n?'#ffdf67':'#c5aeca';c.fillText('+'+n,184,y)
  })
  if(l.friends)familyHug(l.friends,time)
  box(-206,105,412,72,30,'#59346b')
  collectible(-158,140,.9)
  label('BONUS  +'+b.total,14,140,35,gold)
 }else if(partyTime<f.reunion){
  familyCelebration(l.friends,partyTime)
  if(f.honey&&owned.has(3)){
   pill(0,218,285,53,white)
   label('Honey outfit unlocked!',0,217,23,ink)
  }
 }else if(showingCard){
  worldCard(worlds[l.number],f,revealTime)
 }else if(l.number<=2){
  featureIntro(levelRules.create(l.number+1,l.finish),revealTime-cardDuration)
 }else{
  const next=levelRules.create(l.number+1,l.finish)
  box(-235,-100,470,180,45,theme.color,white,7)
  label('LEVEL '+next.number,0,-52,32,gold)
  label(stageTitle(next),0,7,47,white)
  const bestStars=levelRecords.stars[next.number]
  if(bestStars)label('Best  '+'★'.repeat(bestStars),0,54,23,gold)
 }
 end()
 const top=58*Math.min(hud,1.65)
 const pulse=gentle||!f.arrivals?0:Math.max(0,1-(time-1.14-(f.arrivals-1)*.112)*9)
 at(m,top,0,Math.min(hud,1.65)*(1+.12*pulse))
 pill(0,0,273,66,white)
 label(visibleScore(),0,0,43,theme.color)
 end()
 if(!gentle)for(let i=0;i<8;i++){
  const u=(time-.68-i*.112)/.46
  if(u<0||u>1)continue
  const x=m-s*(158*(1-u)+(200+i%4*18)*sin(PI*u))
  const y=top+(h+140*s-top)*(1-u)*(1+.17*sin(2*PI*u))
  star(x-10,y+13,1.6,gold)
  collectible(x,y,1.12*s,u*5)
 }
 end()
}

export {drawFinish,drawLevelGate,finishHop,levelMeter,wideLevelHud}
