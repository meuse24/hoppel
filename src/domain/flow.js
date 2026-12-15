// Only top-level modes are stored. Derive the active run phase from its data
// so pausing a ride or a finish cannot discard its progress.
const transitions={
 home:['home','play','demo','bye'],
 demo:['scores','home'],
 scores:['home'],
 play:['pause','over','home'],
 pause:['play','home'],
 over:['play','home','bye'],
 bye:['home']
}
function canEnter(current,next){
 return transitions[current].includes(next)
}
function runPhase(state){
 if(state.finish)return 'finish'
 if(state.rescue)return state.rescue.sky?'farewell':'rescue'
 return 'running'
}

export {canEnter,runPhase}
