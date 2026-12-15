import {journal} from '../application/goals.js'
import {session} from '../application/session.js'
import {benchmark,portrait,theme} from '../presentation/core.js'
import {guide} from '../presentation/guide.js'
import {ui} from './preferences.js'
import {board} from './scores.js'

const installButton=document.querySelector('#install')
let installPrompt,waitingWorker,newController=false,updating=false
function appButton(){
 const visible=!benchmark&&session.mode!=='bye'&&(session.mode==='home'||portrait())&&!guide.open&&!ui.settings&&!journal&&!board&&session.mode!=='play'&&session.mode!=='pause'&&session.mode!=='over'
 const ready=!!waitingWorker||newController
 const hide=!visible||(!ready&&!installPrompt)
 if(installButton.hidden!==hide)installButton.hidden=hide
 if(!hide){
  const text=updating?'Updating...':ready?'Update now':'Install app'
  if(installButton.textContent!==text)installButton.textContent=text
 }
}
addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installPrompt=event
})
addEventListener('appinstalled',()=>{installPrompt=null})
installButton.onclick=async()=>{
 if(updating||session.mode==='play'||session.mode==='pause')return
 if(newController)return location.reload()
 if(waitingWorker){
  updating=true
  waitingWorker.postMessage('apply-update')
  setTimeout(()=>{updating=false},7000)
 }else if(installPrompt){
  const prompt=installPrompt
  installPrompt=null
  await prompt.prompt()
 }
}
if('serviceWorker' in navigator&&document.querySelector('meta[name=release]')&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 let controlled=!!sw.controller
 sw.addEventListener('controllerchange',()=>{
  if(updating)return location.reload()
  if(controlled)newController=true
  controlled=true
 })
 // Leave the connection to the visible world until the first frame is ready.
 addEventListener('load',()=>requestAnimationFrame(registerGameWorker),{once:true})
 async function registerGameWorker(){
  const reg=await sw.register('./sw.js',{updateViaCache:'none'}).catch(()=>null)
  if(!reg)return
  function inspect(){
   if(reg.waiting&&sw.controller)waitingWorker=reg.waiting
  }
  function watch(){
   const worker=reg.installing
   if(worker){
    worker.addEventListener('statechange',inspect)
    worker.postMessage({type:'first-world',files:[theme.image,theme.gate,theme.music]})
   }
   inspect()
  }
  reg.addEventListener('updatefound',watch)
  watch()
  function check(){
   if(!document.hidden&&navigator.onLine&&!reg.installing)reg.update().catch(()=>{})
  }
  document.addEventListener('visibilitychange',check)
  addEventListener('online',check)
  setInterval(check,300000)
 }
}

export {appButton,installButton,updating}
