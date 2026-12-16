import {homeLayout,logoLayout} from './home-layout.js'
import {journal} from '../application/goals.js'
import {visibleScore} from '../application/level-progress.js'
import {enterMode,record} from '../application/play.js'
import {player} from '../application/player.js'
import {lookGoal,outfit,outfits,toast} from '../application/rewards.js'
import {run,score,scoreState,session} from '../application/session.js'
import {levelRecords,worldCount,worlds} from '../application/worlds.js'
import {levelRules} from '../domain/level-rules.js'
import {rewardRules} from '../domain/reward-rules.js'
import {gentle,prefs,stats,ui} from '../infrastructure/preferences.js'
import {appButton,installButton} from '../infrastructure/pwa.js'
import {best,board,boardOpenedAt,nameField,online,scores,stored} from '../infrastructure/scores.js'
import {snowNames,song} from '../infrastructure/settings.js'
import {world} from './art.js'
import {buddyHud,egg} from './buddies.js'
import {bunny} from './characters.js'
import {collectible,pickupCount,stageTitle} from './collectibles.js'
import {H,PI,S,W,Y,anchored,at,benchmark,blossom,box,c,cos,end,gold,grad,hud,hudCanvas,hudCtx,ink,isFull,label,mid,mobile,oval,panel,path,pill,pink,portrait,renderCache,screenCtx,sin,splitScores,sprite,star,tableScale,theme,useContext,velvet,white,winter} from './core.js'
import {demoFamilyX,familyHug} from './friends-view.js'
import {scoreFireworks} from './fireworks.js'
import {infoButton} from './guide.js'
import {journalView,nextGoal} from './journal-view.js'
import {drawFinish,levelMeter,wideLevelHud} from './level-view.js'
import {confetti,party,partyColor,stopParty} from './party.js'
import {sky} from './sky.js'
import {drawVillageButton} from './village.js'

// HUD, menus, high score table, results and other screens.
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

function scoreTable(){
 const m=mid(),h=H/2
 c.fillStyle='#45204f91';c.fillRect(0,0,W,H)
 anchored(m,h,tableScale)
 const split=splitScores,half=split?534:282,top=split?-272:-364
 box(m-half,h+top,2*half,-2*top,48,white,'#ffb3c8',8)
 if(!gentle)scoreFireworks(board?(performance.now()-boardOpenedAt)/1000:session.idleTime,m,h+top,half)
 label('High Scores',m,h+top+53,52,pink)
 star(m-205,h+top+50,1.7);star(m+205,h+top+50,1.7)
 const global=online!==null&&!scoreState.useLocal
 const list=global?online:scores
 const heading=global?'Online Top 10':stored?'On this device':'This session only'
 label(heading+(board&&online!==null?'   >':''),m,h+top+100,23,'#8544ae')
 for(let col=0;col<(split?2:1);col++){
  const x=m+(split?(col?260:-260):0)
  const cols=[-213,-90,66,182]
  ;['Rank','Name','Items','Score'].forEach((text,i)=>label(text,x+cols[i],h+top+149,23,'#884c79'))
  for(let row=0;row<(split?5:10);row++){
   const i=col*5+row,r=list[i],y=h+top+193+row*(split?50:45)
   box(x-252,y-20,504,40,17,r===scoreState.lastRun?'#ffd1df':i%2?'#f7eef6':'#fff3e4')
   if(i<3)star(x-214,y,1.67,[gold,'#c6c8e3','#edab78'][i])
   label(i+1,x-214,y,23)
   if(!r){label('-',x-90,y,23,'#aa8c9a');continue}
   c.font='700 25px Pop'
   label(r.name,x-90,y,Math.min(25,174*25/Math.max(1,c.measureText(r.name).width)))
   label(r.berries??'-',x+66,y,24)
   label(r.points,x+182,y,25,r===scoreState.lastRun?'#b71750':ink)
  }
 }
 if(session.mode==='scores')button(m,h-top-62,'INSERT COIN',true)
 else button(m,h-top-62,'Back')
 end()
}
function results(){
 const m=mid(),h=H/2
 c.fillStyle='#45204f75';c.fillRect(0,0,W,H)
 anchored(m,h,panel)
 box(m-265,h-268,530,536,48,white,'#ffb3c8',8)
 if(record){
  const hop=gentle?0:Math.abs(sin(session.idleTime*6))
  bunny(m-211,h-183-hop*19,.61)
  star(m+205,h-210,1.9,gold,hop*.5)
 }
 label(record?'New best!':'Game Over',m,h-208,56,pink)
 label(score()+' points   •   '+pickupCount(session.count),m,h-145,27)
 if(scoreState.lastRun||scoreState.submission){
  label((scoreState.lastRun?'Rank '+(scores.indexOf(scoreState.lastRun)+1):'Best '+best)+'   •   Best combo '+run.longest,m,h-94,24)
  const style=nameField.style
  const unit=S*panel
  const visible=window.visualViewport
  const inputY=visible&&document.activeElement===nameField?Math.min(h*S-34*unit,visible.height-44):h*S-34*unit
  style.top=inputY+'px';style.width=318*unit+'px'
  style.height=60*unit+'px';style.fontSize=Math.max(16,28*unit)+'px'
 }else{
  label('Best combo '+run.longest+'   •   Top 10 needs '+(scores[9].points+1),m,h-65,23)
 }
 const percent=Math.min(99,Math.floor(levelRules.fraction(run.level,player.dist)*100))
 label('Level '+run.level.number+'   •   '+percent+'%   '+(percent>=90?'So close!':stageTitle(run.level)),m,h+13,23,theme.color)
 label(nextGoal(),m,h+41,18)
 if(scoreState.submission){
  pill(m-121,h+93,222,58,scoreState.submission.done?'#168474':'#126e92')
  label(scoreState.submission.status,m-121,h+92,scoreState.submission.status.length>16?17:24,white)
  pill(m+121,h+93,222,58,'#8544ae')
  label('High Scores',m+121,h+92,25,white)
 }else{
  pill(m,h+93,254,51,'#8544ae')
  label('High Scores',m,h+92,27,white)
 }
 pill(m-161,h+191,142,76,'#087e71')
 label('Home',m-161,h+190,28,white)
 pill(m-12,h+191,122,76,'#754399')
 label('Exit',m-12,h+190,28,white)
 pill(m+149,h+191,166,76,'#b52a53')
 box(m+69,h+153,160,67,34,grad(h+153,'#ff7493','#ff336a',67))
 label('Try Again',m+149,h+186,28,white)
 end()
}
async function exitGame(){
 nameField.blur()
 if(!enterMode('bye'))return
 prefs.music=ui.unlocked=session.credit=false
 if(party)stopParty()
 song.pause();song.currentTime=0
 if(prefs.ctx){prefs.ctx.close().catch(()=>{});prefs.ctx=null}
 player.hit=player.inv=player.v=0
 ui.coinPointer=ui.displayPointer=null
 try{screen.orientation?.unlock?.()}catch{}
 ui.lockState='idle'
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.webkitFullscreenElement)await document.webkitExitFullscreen()
 }catch{}
}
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
function paintGear(){
 pill(0,0,56,56)
 for(let i=0;i<8;i++){c.rotate(PI/4);box(-3,-18,6,9,2,ink)}
 oval(0,0,14,14,ink);oval(0,0,6,6,white)
}
function cachedScore(m){
 const value=visibleScore()
 if(!renderCache.scoreImage||renderCache.scoreValue!==value){
  if(!renderCache.scoreImage){
   renderCache.scoreImage=document.createElement('canvas')
   renderCache.scoreImage.addEventListener('contextrestored',()=>{renderCache.scoreValue=undefined})
   renderCache.scoreImage.width=960;renderCache.scoreImage.height=180
  }
  const previous=c
  useContext(renderCache.scoreImage.getContext('2d'))
  c.setTransform(3,0,0,3,0,0);c.lineJoin='round'
  c.clearRect(0,0,320,60)
  try{label(value,160,30,47,ink,white,9)}finally{useContext(previous)}
  renderCache.scoreValue=value
 }
 c.drawImage(renderCache.scoreImage,m-160,28,320,60)
}
const heartShape='M0 19 C-39 -7 -12 -27 0 -12 C12 -27 39 -7 0 19'
function heartSlot(slot){
 at(60+slot*46,56,0,.84)
}
function drawLostHeart({slot,time}){
 const grow=Math.min(1,time/.16)
 const split=Math.max(0,(time-.16)/.56)
 const size=gentle?1:1+.45*grow*(2-grow)-.25*split
 anchored(0,0,hud)
 heartSlot(slot)
 c.scale(size,size)
 if(!split)path(heartShape,pink)
 else{
  c.globalAlpha=1-split*split
  const gap=gentle?3:12*split
  const drop=gentle?0:18*split*split
  const tilt=gentle?0:.38*split
  const crack=' L-3 -3 L3 1 L-2 7 L0 19Z'
  at(-gap,drop,-tilt)
  path('M0 19 C-39 -7 -12 -27 0 -12'+crack,pink)
  end()
  at(gap,drop,tilt)
  path('M0 19 C39 -7 12 -27 0 -12'+crack,pink)
  end()
 }
 end();end()
}
function scoreHud(m,skipScore=false){
 anchored(0,0,hud)
 pill(106,56,162,52)
 for(let i=0;i<rewardRules.maxLife;i++){heartSlot(i);path(heartShape,i<player.life?pink:'#dbcbd7');end()}
 end();anchored(m,0,Math.min(1.65,hud))
 if(!skipScore)label(visibleScore(),m,58,47,ink,white,9)
 if(session.mode==='demo'){
  collectible(m-25,109,.72);label(session.count,m+14,109,26,ink,white)
 }else{
  at(wideLevelHud()?-113:0,49)
  pill(m,122,216,62)
  collectible(m-82,115,.65)
  const interval=rewardRules.bonusInterval
  const progressCount=session.count%interval
  const target=interval-progressCount
  const bonus=rewardRules.bonusFor(player.life,session.count+target)
  label(target+' left',m-22,114,21)
  label(bonus.hearts?'+1 heart':'+'+bonus.points,m+62,114,18,pink)
  box(m-91,135,182,9,5,'#eedcea')
  if(progressCount)box(m-91,135,182*progressCount/interval,9,5,pink)
  end()
 }
 end()
}
function hudControls(home,cached=false){
 anchored(W,0,hud)
 at(W-57,57)
 sprite('gear',-34,-34,68,72,paintGear)
 end()
 if(session.mode==='play'||session.mode==='pause'){
  at(W-209,57);pill(0,0,56,56)
  if(session.mode==='pause')path('M-8 -13 L13 0 L-8 13Z',ink)
  else for(let j of [-1,1])box(j*7-4,-12,8,24,3,ink)
  end()
 }
 if(!cached&&prefs.showFPS)label(stats.fps+' FPS',W-72,home?177:114,22,ink,white)
 end()
}
function draw(){
 try{drawScene()}finally{useContext(screenCtx)}
}
function drawScene(){
 const cacheHud=!portrait()&&!ui.settings&&!board&&!journal&&(session.mode==='play'||session.mode==='demo')
 appButton()
 const hideInfo=benchmark||session.mode==='bye'||portrait()||ui.settings||board||journal||session.mode==='scores'||session.mode==='over'
 if(infoButton.hidden!==hideInfo)infoButton.hidden=hideInfo
 const hide=portrait()||session.mode!=='over'||(!scoreState.lastRun&&!scoreState.submission)||ui.settings||board
 if(!hide)nameField.readOnly=!!(scoreState.submission?.sending||scoreState.submission?.done)
 if(nameField.hidden!==hide)nameField.hidden=hide
 if(session.mode==='bye')return goodbye()
 if(portrait())return rotateNotice()
 world()
 if(journal)return journalView()
 if(board||session.mode==='scores')return scoreTable()
 let m=mid(),home=session.mode==='home'
 const layout=home?homeLayout(W,H,Y,hud):null
 if(home){
  homeHeader(layout)
 }else{
 if(cacheHud){
  // The score changes every frame and is drawn from its own small cache.
  const key=session.mode+'-'+player.life+'-'+session.count+'-'+!!run.chain
  if(renderCache.hudKey!==key){
   useContext(hudCtx)
   try{
    c.clearRect(0,0,W,210*hud)
    scoreHud(m,true)
    hudControls(false,true)
    renderCache.hudKey=key
   }finally{useContext(screenCtx)}
  }
  c.save();c.resetTransform();c.drawImage(hudCanvas,0,0);c.restore()
  if(prefs.showFPS){anchored(W,0,hud);label(stats.fps+' FPS',W-72,114,22,ink,white);end()}
  anchored(m,0,Math.min(1.65,hud))
  cachedScore(m);end()
 }else scoreHud(m)
 if(session.mode!=='demo'){
  anchored(m,0,Math.min(1.65,hud))
  if(!run.finish)levelMeter(m)
 if(run.chain&&!run.finish){
  const comboX=wideLevelHud()?m+113:m
  const y=wideLevelHud()?170:230
  pill(comboX,y,212,42,run.fever?'#8443af':'#542e60')
  label((run.fever?'FEVER ×'+run.mult:'×'+run.mult+'  •  '+run.chain)+'    '+(Math.ceil(run.remaining*10)/10).toFixed(1)+'s',comboX,y-3,20,white)
  box(comboX-86,y+10,172*run.remaining/rewardRules.duration(run.fever),5,3,gold)
 }
 if(session.toastTime>0&&session.mode==='play'&&!run.finish){
   c.save();c.globalAlpha=Math.min(1,session.toastTime*4)
   if(run.level.finish-player.dist<1100&&W/hud>=940){
    const edge=W/(2*Math.min(hud,1.65))
    label(toast,m+edge-128,155,Math.min(24,365/toast.length),'#882563',white,7)
   }else label(toast,m,run.chain&&!wideLevelHud()?275:232,27,'#882563',white,8);end()
  }
  end()
 }
 }
 if(!cacheHud)hudControls(home)
 if(ui.settings)return options()
 if(session.mode==='over')results()
 buddyHud()
 if(run.lostHeart)drawLostHeart(run.lostHeart)
 if(session.mode==='play')return run.finish?drawFinish():undefined
 if(home||session.mode==='demo')return arcade(home,layout)
 if(session.mode==='over')return
 if(!home){
 c.fillStyle='#45204f65';c.fillRect(0,0,W,H)
 anchored(m,H*.49,panel)
 box(m-246,H*.49-196,492,390,50,white,'#ffb3c8',8)
 label('Paused',m,H*.49-135,56,pink)
 label(score()+(score()===1?' point':' points')+'   •   '+pickupCount(session.count),m,H*.49-74,28)
 label('Best: '+best,m,H*.49-28,25)
 collectible(m-137,H*.49+28,.66);label(lookGoal(),m+15,H*.49+28,24)
 }
 button(m,H*.49+113,'Resume');end()
}
function button(x,y,text,coin=false){
 at(x,y,0,((coin&&session.mode!=='scores')||text==='START'?Math.min(1.37,hud):1)*(1+.012*sin(session.t*4)))
 pill(0,0,320,78,'#b52a53')
 box(-157,-39,314,69,35,grad(-39,'#ff7493','#ff336a',69))
 if(coin){
  at(-114,-5,0,.24+.76*Math.abs(cos(session.t*3)),1)
  oval(0,0,23,23,'#ffa52c','#ffed95',4);star(0,0,1.35);end()
 }
 label(text,coin?27:0,-5,coin?33:36,white)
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

const settingsRows=()=>winter||blossom?7:6
const rowSpacing=()=>settingsRows()===7?48:52
function options(){
 const m=mid(),h=H/2
 c.fillStyle='#45204f80';c.fillRect(0,0,W,H)
 anchored(m,h,panel)
 box(m-265,h-260,530,536,48,white,'#ffb3c8',8)
 label('Settings',m-84,h-205,41,pink)
 pill(m+129,h-205,184,47,'#8544ae')
 label('Outfits  >',m+129,h-205,25,white)
 const flags=[prefs.music,!prefs.mute,prefs.showFPS,isFull(),false,prefs.starsOn,prefs.petalsOn]
 const names=['Music','Sound effects','Show FPS',ui.fullError?'Full screen unavailable':'Full screen','World','Stars']
 if(winter||blossom)names.push(winter?'Snow':'Petals')
 names.forEach((name,i)=>{
  const y=h-144+i*rowSpacing()
  box(m-225,y-22,450,44,20,ui.row===i?'#ffe2ec':'#f6eef1')
  c.save();c.translate(m-201,y);c.font=ui.fullError&&i===3?'700 22px Pop':'700 27px Pop';c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle';c.fillText(name,0,0);end()
  if(i===4){
   box(m-39,y-22,250,44,22,theme.color)
   label(theme.name+(worldCount()>1?'  >':''),m+86,y,23,white)
   return
  }
  if(i===6&&winter){
   box(m+48,y-20,163,40,20,prefs.snowLevel===2?'#886580':'#087e71')
   label('<   '+snowNames[prefs.snowLevel]+'   >',m+130,y,23,white)
   return
  }
  const on=flags[i]
  box(m+105,y-21,106,42,21,on?'#128575':'#886580')
  oval(m+(on?190:126),y,15,15,white)
  label(i===3&&mobile?'AUTO':on?'ON':'OFF',m+(on?143:172),y,i===3&&mobile?16:19,white)
 })
 button(m,h+217,'Back');end()
}

export {byeScale,draw,exitGame,rotateNotice,rowSpacing,settingsRows}
