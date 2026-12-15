import {generator} from './random.js'

// Daily goals use local calendar days. All inputs are read-only.
const goalRules=(()=>{
 const pool=[
  [['berries',100],['jump',40]],
  [['stomp',5],['land',8]],
  [['chain',10],['safe',25]]
 ]
 const awards=[
  ['fever',1],['safe',60],['stomp',15],['land',30],['berries',75],['days',3]
 ]

 function localDay(date){
  return String(date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate())
 }

 function goalsFor(key){
  const random=generator(Math.imul(Number(key),0x9e3779b1))
  return pool.map(options=>options[Math.floor(random()*options.length)])
 }

 function completedDays(days){
  return Object.values(days).filter(day=>day.perfect).length
 }

 function awardCount(badges){
  return awards.filter(([key,target])=>badges[key]>=target).length
 }

 function scarfCount(progress){
  return 1+awardCount(progress.badges)+Number(completedDays(progress.days)>0)
 }

 // Prefer the first goal on ties. A completed day has no remaining goal.
 function closestGoal(goals,values){
  let best=null,ratio=-1
  for(const goal of goals){
   const [key,target]=goal
   const fraction=(values[key]||0)/target
   if(fraction<1&&fraction>ratio){best=goal;ratio=fraction}
  }
  return best
 }

 // Copy only today's counters and the badge totals, even with years of history.
 function record(progress,key,goals,event){
  const previous=progress.days[key]
  const values={...previous.values}
  const badges={...progress.badges}
  const {type}=event
  if(type==='berry'){
   values.berries=(values.berries||0)+1
   values.chain=Math.max(values.chain||0,event.chain)
   badges.berries=Math.max(badges.berries||0,event.count)
   if(event.fever)badges.fever=1
  }else if(type==='second'){
   values.safe=Math.max(values.safe||0,Math.floor(event.dailySafe+1e-8))
   badges.safe=Math.max(badges.safe||0,Math.floor(event.safe+1e-8))
  }else if(type==='jump'||type==='stomp'||(type==='land'&&event.onCloud)){
   values[type]=(values[type]||0)+1
   if(type!=='jump')badges[type]=(badges[type]||0)+1
  }else return null

  const justCompleted=!previous.perfect&&!closestGoal(goals,values)
  if(justCompleted)badges.days=completedDays(progress.days)+1
  return {day:{values,perfect:previous.perfect||justCompleted},badges,justCompleted}
 }

 return {localDay,goalsFor,awards,completedDays,awardCount,scarfCount,closestGoal,record}
})()

export {goalRules}
