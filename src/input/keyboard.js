import {changeScarf,journal,openJournal} from '../application/goals.js'
import {attract} from '../application/play.js'
import {changeLook} from '../application/rewards.js'
import {session} from '../application/session.js'
import {ui} from '../infrastructure/preferences.js'
import {installButton,updating} from '../infrastructure/pwa.js'
import {board,nameField,nextTable,publishScore,showScores} from '../infrastructure/scores.js'
import {benchmark,portrait} from '../presentation/core.js'
import {infoButton,openInfo} from '../presentation/guide.js'
import {partyKey} from '../presentation/party.js'
import {settingsRows} from '../presentation/options.js'
import {openLooks} from '../presentation/wardrobe.js'
import {full,pause,restoreDisplay} from './display.js'
import {action,exitGame,menu,switchSeason,toggle} from './commands.js'
import {handleDialogKey,openHomeDialog} from './dialogs.js'

window.onkeydown=e=>{
 if(benchmark)return
 if(updating||e.repeat||e.target===installButton)return
 const key=e.code
 if(handleDialogKey(e))return
 if(session.mode==='bye'){
  if(['Escape','Enter','Space'].includes(key))attract()
  return
 }
 if(key==='KeyI'&&!infoButton.hidden){openInfo();return}
 if(e.target===infoButton&&(key==='Enter'||key==='Space'))return
 if(portrait()){if(['Space','Enter','KeyF'].includes(key))restoreDisplay();return}
 if(e.target===nameField){
  if(key==='Enter'||key==='Escape'){e.preventDefault();nameField.blur()}
  return
 }
 if(journal){
  if(['ArrowRight','ArrowLeft'].includes(key))changeScarf()
  else if(['KeyD','Enter','Escape','Space'].includes(key))openJournal()
  return
 }
 if(!board&&!ui.settings&&session.mode==='home'){
  if(openHomeDialog(key))return
  partyKey(e.key)
  if(key==='KeyD')return openJournal()
 }
 if(board){
  if(['ArrowLeft','ArrowRight'].includes(key))nextTable()
  if(['KeyH','Space','Enter','Escape'].includes(key))showScores()
  return
 }
 if(session.mode==='scores'){
  if(key==='Escape')attract()
  else if(key==='KeyH'){attract();showScores()}
  else if(['Space','Enter','KeyW','ArrowUp'].includes(key))action()
  return
 }
 if(!ui.settings&&(session.mode==='over'||session.mode==='home'&&session.credit)&&key==='KeyX')return exitGame()
 if(!ui.settings&&session.mode==='over'&&key==='Escape')return attract()
 if(!ui.settings&&session.mode==='over'&&key==='KeyS')return publishScore()
 if(!ui.settings&&key==='KeyH'&&(session.mode==='home'||session.mode==='over'))return showScores()
 if(key==='KeyE'||(ui.settings&&key==='Escape'))return menu()
 if(key==='KeyM')return toggle(0)
 if(key==='KeyF')return full()
 if(ui.settings&&key==='KeyO')return openLooks()
 if(ui.settings){
  const n=settingsRows()
  if(key==='ArrowUp')ui.row=(ui.row+n-1)%n
  if(key==='ArrowDown')ui.row=(ui.row+1)%n
  if(['Space','Enter','ArrowLeft','ArrowRight'].includes(key))toggle(ui.row,key==='ArrowLeft'?-1:1)
  return
 }
 if(key==='KeyC')return switchSeason()
 if(key==='KeyO'&&session.mode==='home')return changeLook()
 if(['Space','ArrowUp','KeyW','Enter'].includes(key)){e.preventDefault();action()}
 if(key==='KeyP'||key==='Escape')pause()
}
