import {book,notice} from './application/buddies.js'
import {player} from './application/player.js'
import {outfit,toast,total} from './application/rewards.js'
import {clouds} from './application/route.js'
import {run,score,scoreState,session} from './application/session.js'
import {village,villageHearts} from './application/village.js'
import {worldCount,worldGoal} from './application/worlds.js'
import {prefs,stats,ui} from './infrastructure/preferences.js'
import {best,board,scores} from './infrastructure/scores.js'
import {snowNames} from './infrastructure/settings.js'
import {advance} from './main.js'
import {W,X,bitmapSnow,isFull,mobile,portrait,renderCache,theme,winter} from './presentation/core.js'
import {guide} from './presentation/guide.js'
import {party} from './presentation/party.js'

// Only the local browser tests use legacy names to inspect and seed the simulation.
for(const group of [player,session,ui,prefs,stats,scoreState,renderCache]){
 for(const key of Object.keys(group)){
  Object.defineProperty(globalThis,key,{
   configurable:true,get:()=>group[key],set:value=>{group[key]=value}
  })
 }
}
window.render_game_to_text=()=>JSON.stringify({village:{...village,hearts:villageHearts(),open:document.querySelector('#village').open},buddies:{...book,notice,album:document.querySelector('#buddies').open},info:guide.open,party,world:theme.id,worldGoal:worldGoal(),unlockedWorlds:worldCount(),run,mode:session.mode,winter,mobile,portrait:portrait(),lockState:ui.lockState,board,scores,rank:scoreState.lastRun?scores.indexOf(scoreState.lastRun)+1:null,total,outfit,queued:player.queued,toast:session.toastTime?toast:'',clouds,shield:player.shield,magnet:player.magnet,settings:ui.settings,credit:session.credit,music:prefs.music,starsOn:prefs.starsOn,petalsOn:prefs.petalsOn,snow:snowNames[prefs.snowLevel],bitmapSnow,showFPS:prefs.showFPS,fps:stats.fps,fullscreen:isFull(),mute:prefs.mute,best,score:score(),count:session.count,life:player.life,speed:player.speed,coordinates:'world px, x right, y up from grass',player:{x:player.dist,y:player.z,v:player.v,jumps:player.jumps,inv:player.inv},lands:session.lands,items:session.items.filter(o=>o.x<player.dist+W-X)})
window.advanceTime=advance
