// Distances stay identical across seeds, devices and themes.
const levelRules=(()=>{
 const names=['First Hops','Berry Trails','Cloud Runner','Double Trouble','Hop Fever',
  'Sky Rush','Wild Ride','Bunny Chaos','Overdrive','Legendary Hop']
 const durations=[25,25,30,30,35,35,40,40,45,45]
 const speeds=[330,383,430,465,490,510,528,543,557,570,580]
 function create(number,start){
  const i=number-1
  const from=speeds[i]??580,to=speeds[i+1]??580
  const seconds=durations[i]??Math.min(90,45+2*(number-10))
  const length=Math.round(seconds*(from+to)/2)
  const friendGoal=number===1?0:number===2?3:5
  const lake=number===3?'early':number>=5&&(number%5===0||number%5===3)?'late':null
  return {number,name:names[i]??'Endless',start,finish:start+length,from,to,friendGoal,lake}
 }
 function fraction(level,x){
  return Math.max(0,Math.min(1,(x-level.start)/(level.finish-level.start)))
 }
 function speed(level,x){
  return level.from+(level.to-level.from)*fraction(level,x)
 }
 return {create,fraction,speed}
})()

export {levelRules}
