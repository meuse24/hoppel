import {player} from './player.js'

// Mutable state shared across a run. Replacing run drops all level-local data.
const session={mode:'home',t:0,points:0,count:0,items:[],lands:[],deadAt:0,credit:false,idleTime:0,toastTime:0}
let run
function createRun(seed,day){
 run={seed,seconds:0,safe:0,dailySafe:0,day,longest:0,smile:0,flip:0,trail:[]}
}
const scoreState={lastRun:null,submission:null,useLocal:false}

function score(){return Math.floor(player.dist/40)+session.points}

export {createRun,run,score,scoreState,session}
