import {levelRules} from '../domain/level-rules.js'
import {rewardRules} from '../domain/reward-rules.js'
import {player} from './player.js'
import {reward,unlockLook} from './rewards.js'
import {feedback} from './runtime.js'
import {run,session} from './session.js'

// The same geometry drives route generation and the active level, independent of viewport.
function mirrorCourse(l,demoStart){
 if(!l.lake&&demoStart===undefined)return null
 const start=demoStart??(l.lake==='early'?l.start+900:l.finish-l.to*11)
 const pace=levelRules.speed(l,start+l.from*5)
 const end=start+pace*10,hearts=[],gems=[],berries=[]
 for(const time of [2.4,5.4,8.4]){
  const x=start+time*pace
  hearts.push({x})
  // Trace a single jump under the ice. Ground berries encourage a choice.
  for(let i=1;i<=5;i++){
   const u=i/6
   gems.push({x:x-pace*.8*(1-u),y:40+600*u*(1-u)})
  }
  for(const d of [-1.75,-1.53,-1.31,-.6,-.38,-.16,.38,.6,.82])berries.push(x+d*pace)
  gems.push({x:x+pace*.55,y:42})
 }
 return {start,end,pace,hearts,gems,berries,kisses:0,crystals:0,glow:0}
}
function mirrorLanding(){
 const m=run.mirror
 if(!m)return
 const target=m.hearts.find(h=>!h.hit&&Math.abs(h.x-player.dist)<m.pace*.16)
 if(!target)return
 target.hit=true
 m.kisses++
 m.glow=.62
 run.smile=.62
 session.points+=100
 feedback.kiss()
 if(m.kisses===3){
  const message=unlockLook(4)?'Sky outfit!':'3 kisses!'
  if(player.life<rewardRules.maxLife){player.life++;reward(message+'  +1 heart')}
  else{session.points+=500;reward(message+'  +500')}
 }
}
function updateMirror(dt){
 const m=run.mirror
 if(!m)return
 m.glow=Math.max(0,m.glow-dt)
 if(!m.farewell&&player.dist>m.end-35){
  m.farewell=true
  feedback.lakeExit()
 }
 if(player.dist<m.start||player.dist>m.end)return
 for(const gem of m.gems){
  if(gem.hit||Math.abs(player.dist-gem.x)>34||Math.abs(player.z+40-gem.y)>48)continue
  gem.hit=true;m.crystals++;session.points+=30
  feedback.crystal(gem,m.crystals)
 }
}

export {mirrorCourse,mirrorLanding,updateMirror}
