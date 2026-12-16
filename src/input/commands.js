import {attract,enterMode,jump,reset,waitingForCoin} from '../application/play.js'
import {session} from '../application/session.js'
import {worldCount} from '../application/worlds.js'
import {prefs,ui} from '../infrastructure/preferences.js'
import {nameField} from '../infrastructure/scores.js'
import {audio,note,snowNames,song,soundtrack} from '../infrastructure/settings.js'
import {blossom,isFull,mobile,nextSeason,theme,winter} from '../presentation/core.js'
import {full,pause,restoreDisplay} from './display.js'
import {player} from '../application/player.js'
import {party,stopParty} from '../presentation/party.js'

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
async function exitGame(){
 nameField.blur()
 if(!enterMode('bye'))return
 prefs.music=ui.unlocked=session.credit=false
 if(party)stopParty()
 song.pause()
 try{song.currentTime=0}catch{}
 if(prefs.ctx){
  try{prefs.ctx.close()?.catch(()=>{})}catch{}
  prefs.ctx=null
 }
 player.hit=player.inv=player.v=0
 ui.coinPointer=ui.displayPointer=null
 try{screen.orientation?.unlock?.()}catch{}
 ui.lockState='idle'
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.webkitFullscreenElement)await document.webkitExitFullscreen()
 }catch{}
}

export {action,exitGame,menu,switchSeason,toggle}
