import {record} from '../application/play.js'
import {player} from '../application/player.js'
import {run,score,scoreState,session} from '../application/session.js'
import {levelRules} from '../domain/level-rules.js'
import {gentle} from '../infrastructure/preferences.js'
import {best,board,boardOpenedAt,nameField,online,scores,stored} from '../infrastructure/scores.js'
import {bunny} from './characters.js'
import {pickupCount,stageTitle} from './collectibles.js'
import {H,S,W,anchored,box,c,end,gold,grad,ink,label,mid,panel,pill,pink,sin,splitScores,star,tableScale,theme,white} from './core.js'
import {scoreFireworks} from './fireworks.js'
import {nextGoal} from './journal-view.js'
import {button} from './button.js'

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

export {scoreTable,results}
