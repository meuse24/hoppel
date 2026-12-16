const plots=[
 {name:'Bunny Cottage',build:0,upgrade:4},
 {name:'Berry Bakery',build:2,upgrade:10},
 {name:'Clover Mill',build:6,upgrade:17},
 {name:'Petal Florist',build:12,upgrade:26},
 {name:'Star Observatory',build:20,upgrade:35}
]
const paints=['Berry','Honey','Mint','Rose','Lilac']
const perHeart=25
function restoreVillage(data,total){
 const pickups=Number.isSafeInteger(data?.pickups)&&data.pickups>=0?data.pickups:total
 const houses=plots.map((_,i)=>{
  const house=data?.houses?.[i]
  const stage=[1,2].includes(house?.stage)?house.stage:i===0?1:0
  const paint=Number.isInteger(house?.paint)&&paints[house.paint]?house.paint:i
  return {stage,paint}
 })
 return {pickups,houses}
}
function hearts(pickups,stars,friends,rescued){
 return Math.floor(pickups/perHeart)+stars+friends+Object.values(rescued).reduce((a,b)=>a+b,0)
}
function goal(village,i){
 const stage=village.houses[i].stage
 return stage===2?Infinity:stage?plots[i].upgrade:plots[i].build
}
function nextPlot(village){
 return plots.reduce((best,_,i)=>goal(village,i)<goal(village,best)?i:best,0)
}
function improve(village,i,balance){
 if(balance<goal(village,i))return false
 village.houses[i].stage++
 return true
}
export {plots,paints,perHeart,restoreVillage,hearts,goal,nextPlot,improve}
