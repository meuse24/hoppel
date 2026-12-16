import {changeScarf,journal,openJournal} from '../application/goals.js'
import {attract,enterMode,jump,reset,waitingForCoin} from '../application/play.js'
import {changeLook} from '../application/rewards.js'
import {scoreState,session} from '../application/session.js'
import {worldCount} from '../application/worlds.js'
import {prefs,ui} from '../infrastructure/preferences.js'
import {installButton,updating} from '../infrastructure/pwa.js'
import {board,nameField,nextTable,publishScore,showScores} from '../infrastructure/scores.js'
import {audio,note,snowNames,song,soundtrack} from '../infrastructure/settings.js'
import {H,S,W,Y,benchmark,blossom,canvas,hud,isFull,mid,mobile,nextSeason,panel,portrait,resetResolution,resize,splitScores,tableScale,theme,winter} from '../presentation/core.js'
import {album,openAlbum} from '../presentation/buddies.js'
import {guide,guideKey,infoButton,openInfo} from '../presentation/guide.js'
import {partyKey,partyTap} from '../presentation/party.js'
import {byeScale,exitGame,rowSpacing,settingsRows} from '../presentation/screens.js'
import {openLooks,wardrobe} from '../presentation/wardrobe.js'
import {homeScale,openVillage,villageDialog} from '../presentation/village.js'
import {full,pause,restoreDisplay} from './display.js'

function refreshLayout(){
 resetResolution()
 resize()
 if(!benchmark&&portrait()&&session.mode==='play')pause()
}
window.onresize=refreshLayout
new ResizeObserver(refreshLayout).observe(canvas)
function switchSeason(){
 if(worldCount()===1)return
 const previous=theme
 nextSeason()
 session.idleTime=0
 if(previous.music!==theme.music){
  song.pause();song.src=theme.music;soundtrack()
 }
 audio();note(784,.18);note(winter?1175:659,.3,undefined,.1)
}
function simulationBlocked(){
 return updating||album.open||villageDialog.open||guide.open||wardrobe.open||journal||portrait()||board||ui.settings||document.activeElement===nameField
}
// Pause, full screen, settings toggles, pointer and keyboard input.
function menu(){
 if(session.mode==='play')pause()
 ui.settings=!ui.settings;ui.row=0;ui.fullError=false;session.idleTime=0
}
function sound(){
 prefs.mute=!prefs.mute;try{localStorage.popMute=prefs.mute}catch{}
 audio();note(740)
}
function toggle(i,direction=1){
 if(i===0){prefs.music=!prefs.music;soundtrack()}
 if(i===1)sound()
 if(i===2)prefs.showFPS=!prefs.showFPS
 if(i===3)full()
 if(i===4)switchSeason()
 if(i===5){prefs.starsOn=!prefs.starsOn;try{localStorage.popStars=prefs.starsOn?'on':'off'}catch{}}
 if(i===6&&winter){
  prefs.snowLevel=(prefs.snowLevel+direction+snowNames.length)%snowNames.length
  try{localStorage.popSnow=snowNames[prefs.snowLevel]}catch{}
 }
 if(i===6&&blossom){prefs.petalsOn=!prefs.petalsOn;try{localStorage.popPetals=prefs.petalsOn?'on':'off'}catch{}}
 try{localStorage.music=prefs.music?'on':'off';localStorage.fps=prefs.showFPS?'on':'off'}catch{}
}
function action(){
 if(session.mode==='over'&&performance.now()-session.deadAt<450)return
 audio()
 if(waitingForCoin()){
  attract();session.credit=true
  ui.unlocked=true;prefs.music=true;soundtrack()
  if(!isFull()||mobile)full()
  note(988,.11);note(1480,.32,1480,.085,.09)
 }else if(session.mode==='pause')pause()
 else if(session.mode==='play')jump()
 else{if(restoreDisplay()||!enterMode('play'))return;reset();session.credit=false;note(520,.18,850)}
}
// Touch and pen grant fullscreen activation on release. Keep jumps on press.

canvas.onpointercancel=()=>{ui.coinPointer=ui.displayPointer=null}
canvas.onpointerup=e=>{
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
 if(benchmark||updating||e.button!==0||!e.isPrimary)return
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
 if(session.mode==='home'&&Math.abs(y-Y-(H-Y)*.33)<31*hud){
  const scale=homeScale()
  if(Math.abs(dx/scale+101)<96)return openAlbum()
  if(Math.abs(dx/scale-101)<96)return openVillage()
  if(session.credit&&W-x<200*scale)return exitGame()
  if(x<240*scale)return openJournal()
 }
 if(session.mode==='home'&&partyTap(x,y))return
 if(session.mode==='home'&&Math.abs(right-137)<112&&top>=95&&top<160)return switchSeason()
 if(session.mode==='home'&&top<95&&(x<224*hud||Math.abs(right-278)<105))return showScores()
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
 if(session.mode==='home'&&x<260*hud&&top>=95&&top<186)openLooks()
 else if(top<95&&right<95)menu()
 else if(mobile&&!isFull()&&(session.mode==='pause'||session.credit))ui.displayPointer=e.pointerId
 else if(top<95&&Math.abs(right-209)<38&&['pause','play'].includes(session.mode))pause()
 else if(e.pointerType!=='mouse'&&waitingForCoin())ui.coinPointer=e.pointerId
 else action()
}
canvas.onpointermove=e=>canvas.style.cursor=(ui.settings||session.mode!=='play'||e.offsetY/S<95*hud&&e.offsetX/S>W-247*hud)?'pointer':'default'
window.onkeydown=e=>{
 if(benchmark)return
 if(updating||e.repeat||e.target===installButton)return
 const key=e.code
 if(villageDialog.open){if(key==='KeyV')villageDialog.close();return}
 if(album.open){if(key==='KeyA')album.close();return}
 if(wardrobe.open)return
 if(session.mode==='bye'){
  if(['Escape','Enter','Space'].includes(key))attract()
  return
 }
 if(guide.open)return guideKey(e)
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
 if(!board&&!ui.settings&&session.mode==='home'&&key==='KeyA')return openAlbum()
 if(!board&&!ui.settings&&session.mode==='home'&&key==='KeyV')return openVillage()
 if(!board&&!ui.settings&&session.mode==='home')partyKey(e.key)
 if(!board&&!ui.settings&&session.mode==='home'&&key==='KeyD')return openJournal()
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
window.onblur=()=>{if(!benchmark&&session.mode==='play')pause()}

export {action,simulationBlocked}
