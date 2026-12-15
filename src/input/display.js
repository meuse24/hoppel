import {enterMode} from '../application/play.js'
import {session} from '../application/session.js'
import {ui} from '../infrastructure/preferences.js'
import {soundtrack} from '../infrastructure/settings.js'
import {isFull,mobile,portrait} from '../presentation/core.js'

function pause(){
 if(session.mode==='play')enterMode('pause')
 else if(session.mode==='pause'){if(restoreDisplay())return;enterMode('play')}
 soundtrack()
}
async function lockLandscape(){
 if(!mobile||ui.lockState==='pending')return
 ui.lockState='pending'
 try{
  await screen.orientation.lock('landscape')
  ui.lockState='locked'
 }catch{ui.lockState='manual'}
}
async function full(){
 if(ui.entering)return
 ui.entering=true;ui.fullError=false
 try{
  if(!isFull()){
   const root=document.documentElement
   const request=root.requestFullscreen||root.webkitRequestFullscreen
   if(!request)throw Error('Fullscreen unavailable')
   await request.call(root,{navigationUI:'hide'})
  }else if(!mobile){
   await document.exitFullscreen()
  }
 }catch{ui.fullError=true}
 finally{ui.entering=false}
 if(mobile)lockLandscape()
}
function displayChanged(){
 if(!mobile||isFull())return
 ui.lockState='idle'
 if(session.mode==='play')pause()
}
document.addEventListener('fullscreenchange',displayChanged)
document.addEventListener('webkitfullscreenchange',displayChanged)
function restoreDisplay(){
 if(portrait()){
  if(!isFull()&&!ui.fullError)full()
  return true
 }
 if(mobile&&!isFull()&&!ui.fullError)full()
 return false
}

export {full,pause,restoreDisplay}
