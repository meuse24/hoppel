// Domain rules. Inputs are read-only and results contain only game data.
const rewardRules=(()=>{
 const mintGoal=100
 const bonusInterval=25
 const heartMilestones=[50,125,225]
 const maxLife=3
 const emptyCombo=Object.freeze({chain:0,remaining:0,mult:1,fever:false})

 function duration(fever){
  return fever?10:2.5
 }

 function remainingAfter(remaining,dt){
  const next=remaining-dt
  // At 120 Hz a full timer can leave a tiny floating-point remainder.
  return next<1e-8?0:next
 }

 function nextCombo(previous){
  const chain=previous.chain+1
  const mult=chain>=30?8:chain>=20?5:chain>=10?3:chain>=5?2:1
  const fever=mult===8
  // Berries refresh a normal chain, but fever has a fixed end time.
  const remaining=previous.fever?previous.remaining:duration(fever)
  return {chain,remaining,mult,fever}
 }

 const heartBonus=Object.freeze({hearts:1,points:0})
 const pointBonus=Object.freeze({hearts:0,points:100})
 function bonusFor(life,berryCount){
  return life<maxLife&&heartMilestones.includes(berryCount)?heartBonus:pointBonus
 }

 function collectBerry({combo,longest,count,life,total,earnProgress}){
  const next=nextCombo(combo)
  const berryPoints=10*next.mult
  const nextCount=count+1
  const nextTotal=earnProgress?total+1:total
  const bonus=earnProgress&&nextCount%bonusInterval===0?bonusFor(life,nextCount):null
  return {
   combo:next,
   longest:Math.max(longest,next.chain),
   multiplierChanged:next.mult!==combo.mult,
   berryPoints,
   count:nextCount,
   total:nextTotal,
   bonus,
   unlockedOutfit:earnProgress&&nextTotal===mintGoal?1:-1
  }
 }

 return {mintGoal,bonusInterval,maxLife,emptyCombo,duration,remainingAfter,bonusFor,collectBerry}
})()

export {rewardRules}
