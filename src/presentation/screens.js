import {journal} from '../application/goals.js'
import {lookGoal} from '../application/rewards.js'
import {run,score,scoreState,session} from '../application/session.js'
import {ui} from '../infrastructure/preferences.js'
import {appButton} from '../infrastructure/pwa.js'
import {best,board,nameField} from '../infrastructure/scores.js'
import {world} from './art.js'
import {buddyHud} from './buddies.js'
import {collectible,pickupCount} from './collectibles.js'
import {H,W,Y,anchored,benchmark,box,c,end,hud,label,mid,panel,pink,portrait,screenCtx,useContext,white} from './core.js'
import {infoButton} from './guide.js'
import {journalView} from './journal-view.js'
import {drawFinish} from './level-view.js'
import {button} from './button.js'
import {homeLayout} from './home-layout.js'
import {homeHeader,arcade} from './home.js'
import {scoreTable,results} from './scores-view.js'
import {goodbye,rotateNotice} from './display-view.js'
import {options} from './options.js'
import {gameHud,hudControls,drawLostHeart} from './hud.js'

function draw(){
 try{drawScene()}finally{useContext(screenCtx)}
}
function drawScene(){
 const cacheHud=!portrait()&&!ui.settings&&!board&&!journal&&(session.mode==='play'||session.mode==='demo')
 appButton()
 const hideInfo=benchmark||session.mode==='bye'||portrait()||ui.settings||board||journal||session.mode==='scores'||session.mode==='over'
 if(infoButton.hidden!==hideInfo)infoButton.hidden=hideInfo
 const hide=portrait()||session.mode!=='over'||(!scoreState.lastRun&&!scoreState.submission)||ui.settings||board
 if(!hide)nameField.readOnly=!!(scoreState.submission?.sending||scoreState.submission?.done)
 if(nameField.hidden!==hide)nameField.hidden=hide
 if(session.mode==='bye')return goodbye()
 if(portrait())return rotateNotice()
 world()
 if(journal)return journalView()
 if(board||session.mode==='scores')return scoreTable()
 const m=mid(),home=session.mode==='home'
 const layout=home?homeLayout(W,H,Y,hud):null
 if(home)homeHeader(layout)
 else gameHud(m,cacheHud)
 if(!cacheHud)hudControls(home)
 if(ui.settings)return options()
 if(session.mode==='over')results()
 buddyHud()
 if(run.lostHeart)drawLostHeart(run.lostHeart)
 if(session.mode==='play')return run.finish?drawFinish():undefined
 if(home||session.mode==='demo')return arcade(home,layout)
 if(session.mode==='over')return
 c.fillStyle='#45204f65';c.fillRect(0,0,W,H)
 anchored(m,H*.49,panel)
 box(m-246,H*.49-196,492,390,50,white,'#ffb3c8',8)
 label('Paused',m,H*.49-135,56,pink)
 label(score()+(score()===1?' point':' points')+'   •   '+pickupCount(session.count),m,H*.49-74,28)
 label('Best: '+best,m,H*.49-28,25)
 collectible(m-137,H*.49+28,.66);label(lookGoal(),m+15,H*.49+28,24)
 button(m,H*.49+113,'Resume');end()
}

export {draw}
