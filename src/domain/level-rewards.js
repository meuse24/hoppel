// Only hearts lost count as damage. Healing never restores a perfect run.
function levelReward({berries,available,damage,combo,friends=0,friendGoal=5},hearts){
 const collected=available>0&&berries*5>=available*3
 const stars=collected?(damage?2:3):1
 const fruit=berries*10,health=hearts*50,perfect=damage?0:300,chain=combo*10
 const family=100*friends+(friendGoal&&friends===friendGoal?500:0)
 return {stars,fruit,health,perfect,chain,family,total:fruit+health+perfect+chain+family}
}

export {levelReward}
