import {awardCount,day,goals,progress} from '../application/goals.js'
import {goalRules} from '../domain/goal-rules.js'
import {pickup} from './collectibles.js'
import {H,W,anchored,box,c,end,gold,ink,label,panel,pill,pink,star,white} from './core.js'

// Text, colors and canvas drawing for the journal and the result screen.
const goalLabels={
 get berries(){return 'Collect '+pickup().many},jump:'Jump',stomp:'Bounce on enemies',
 land:'Land on clouds',chain:'Best combo',safe:'Safe seconds'
}
const badgeLabels={
 fever:'Rainbow Fever',safe:'safe seconds',stomp:'enemy stomps',
 land:'cloud landings',get berries(){return pickup().many+' in one run'},days:'perfect days'
}
function nextGoal(){
 const next=goalRules.closestGoal(goals,day.values)
 if(!next)return 'All goals done!'
 const [k,n]=next
 return goalLabels[k]+'   '+(day.values[k]||0)+' / '+n
}
const scarves=['Outfit','Lime','Lilac','Candy','Sun','Ice','Peach','Rose']
const fabrics=['','#49d880','#ae7aff','#ed4266','#ffb629','#34bdec','#ff855b','#fb6dd1']
function journalView(){
 const x=W/2,h=H/2
 c.fillStyle='#45204f91';c.fillRect(0,0,W,H)
 anchored(x,h,panel)
 box(x-275,h-274,550,548,42,white,'#ffb3c8',7)
 label('Daily goals',x,h-233,41,pink)
 goals.forEach(([key,n],i)=>{
  const y=h-171+i*52,value=Math.min(n,day.values[key]||0)
  box(x-242,y-22,484,44,18,'#f7eaf3')
  if(value===n)star(x-217,y,1.1)
  label(goalLabels[key],x-48,y,24)
  label(value+' / '+n,x+172,y,23,value===n?'#087e71':ink)
 })
 label('Badges   '+awardCount()+' / '+goalRules.awards.length,x,h-13,25,'#8544ae')
 goalRules.awards.forEach(([key,n],i)=>{
  const sx=x+(i%2?122:-122),y=h+30+Math.floor(i/2)*38
  const won=progress.badges[key]>=n
  star(sx-105,y,1,won?gold:'#d5c9d8')
  label((n>1?n+' ':'')+badgeLabels[key],sx+12,y,key==='berries'?15:18,won?'#087e71':ink)
 })
 pill(x,h+162,324,44,fabrics[progress.scarf]||'#8544ae')
 label('Scarf: '+scarves[progress.scarf]+'  >',x,h+162,23,white,ink,3)
 label('New scarves for badges and your first perfect day',x,h+202,17)
 label('Back',x,h+241,29,pink)
 end()
}

export {fabrics,journalView,nextGoal}
