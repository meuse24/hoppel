import {changeScarf,journal,openJournal} from '../application/goals.js'
import {attract,waitingForCoin} from '../application/play.js'
import {scoreState,session} from '../application/session.js'
import {ui} from '../infrastructure/preferences.js'
import {updating} from '../infrastructure/pwa.js'
import {board,nameField,nextTable,publishScore,showScores} from '../infrastructure/scores.js'
import {H,S,W,Y,benchmark,canvas,hud,isFull,mid,mobile,panel,portrait,splitScores,tableScale,winter} from '../presentation/core.js'
import {openAlbum} from '../presentation/buddies.js'
import {partyTap} from '../presentation/party.js'
import {byeScale} from '../presentation/display-view.js'
import {rowSpacing,settingsRows} from '../presentation/options.js'
import {homeLayout} from '../presentation/home-layout.js'
import {openLooks} from '../presentation/wardrobe.js'
import {openVillage} from '../presentation/village.js'
import {pause,restoreDisplay} from './display.js'
import {action,exitGame,menu,switchSeason,toggle} from './commands.js'
import {activeDialog} from './dialogs.js'

// Touch and pen grant fullscreen activation on release. Keep jumps on press.

canvas.onpointercancel=()=>{ui.coinPointer=ui.displayPointer=null}
canvas.onpointerup=e=>{
 if(activeDialog()){
  ui.coinPointer=ui.displayPointer=null
  return
 }
 if(ui.displayPointer===e.pointerId){
  ui.displayPointer=null
  if(portrait())restoreDisplay()
  else if(!ui.settings&&!board&&session.mode!=='play')action()
  return
 }
 if(ui.coinPointer!==e.pointerId)return
 ui.coinPointer=null
 if(!portrait()&&!ui.settings&&!board&&waitingForCoin())action()
}
canvas.onpointerdown=e=>{
 if(benchmark||updating||activeDialog()||e.button!==0||!e.isPrimary)return
 const rect=canvas.getBoundingClientRect()
 const x=(e.clientX-rect.left)/S,y=(e.clientY-rect.top)/S
 const dx=x-mid(),dy=y-H/2,right=(W-x)/hud,top=y/hud
 if(session.mode==='bye'){
  if(Math.abs(dx)<165*byeScale()&&Math.abs(dy/byeScale()-284)<48)attract()
  return
 }
 if(portrait()){ui.displayPointer=e.pointerId;return}
 if(journal){
  if(Math.abs(dy/panel-162)<32&&Math.abs(dx)<180*panel)changeScarf()
  else if(dy>212*panel||Math.abs(dx)>275*panel||dy< -274*panel)openJournal()
  return
 }
 if(board){
  const half=splitScores?534:282,height=splitScores?272:364
  if(Math.abs(dy/tableScale+height-100)<25){nextTable();return}
  if(dy>(height-107)*tableScale||Math.abs(dx)>half*tableScale||dy< -height*tableScale)showScores()
  return
 }
 if(ui.settings){
  if(Math.abs(dx/panel-129)<96&&Math.abs(dy/panel+205)<27)return openLooks()
  const i=Math.round((dy/panel+144)/rowSpacing())
  if(Math.abs(dx)<226*panel&&i>=0&&i<settingsRows()){ui.row=i;toggle(i,i===6&&winter&&dx/panel>=48&&dx/panel<100?-1:1)}
  else if(dy>150*panel||dy< -250*panel||Math.abs(dx)>265*panel)menu()
  return
 }
 if(session.mode==='scores'){
  if(e.pointerType==='mouse')action()
  else ui.coinPointer=e.pointerId
  return
 }
 if(session.mode==='home'){
  const target=homeLayout(W,H,Y,hud).actionAt(x,y,session.credit)
  if(target==='friends')return openAlbum()
  if(target==='village')return openVillage()
  if(target==='exit')return exitGame()
  if(target==='goals')return openJournal()
  if(partyTap(x,y))return
  if(target==='world')return switchSeason()
  if(target==='scores')return showScores()
  if(target==='outfit')return openLooks()
 }
 if(session.mode==='over'){
  if(top<95&&right<95&&Math.abs(dx)>265*panel)return menu()
  if(Math.abs(dx)<(scoreState.submission?235:146)*panel&&Math.abs(dy/panel-93)<34){
   if(scoreState.submission&&dx<0)publishScore()
   else showScores()
  }
  else if(Math.abs(dx)<238*panel&&Math.abs(dy/panel-191)<45){
   if(dx< -82*panel){nameField.blur();attract()}
   else if(dx<58*panel)exitGame()
   else action()
  }
  return
 }
 if(top<95&&right<95)menu()
 else if(mobile&&!isFull()&&(session.mode==='pause'||session.credit))ui.displayPointer=e.pointerId
 else if(top<95&&Math.abs(right-209)<38&&['pause','play'].includes(session.mode))pause()
 else if(e.pointerType!=='mouse'&&waitingForCoin())ui.coinPointer=e.pointerId
 else action()
}
canvas.onpointermove=e=>canvas.style.cursor=(ui.settings||session.mode!=='play'||e.offsetY/S<95*hud&&e.offsetX/S>W-247*hud)?'pointer':'default'
