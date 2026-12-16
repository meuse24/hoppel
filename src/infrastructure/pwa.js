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
  // Exit takes the bottom-right corner on the landscape home screen after the coin.
  &&!(session.mode==='home'&&session.credit&&!portrait())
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
  try{
   waitingWorker.postMessage('apply-update')
   setTimeout(()=>{updating=false},7000)
  }catch{
   waitingWorker=null
   updating=false
  }
 }else if(installPrompt){
  const prompt=installPrompt
  installPrompt=null
  try{await prompt.prompt()}catch{
   // A dismissed or expired browser prompt cannot be reused.
  }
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
  let reg
  try{reg=await sw.register('./sw.js',{updateViaCache:'none'})}catch{return}
  function inspect(){
   waitingWorker=sw.controller?reg.waiting:null
   if(waitingWorker?.state==='redundant')waitingWorker=null
  }
  function watch(){
   const worker=reg.installing
   if(worker){
    worker.addEventListener('statechange',inspect)
    try{worker.postMessage({type:'first-world',files:[theme.image,theme.gate,theme.music]})}catch{
     // Installation can finish before this optional prioritization message.
    }
   }
   inspect()
  }
  reg.addEventListener('updatefound',watch)
  watch()
  let checking=false
  async function check(){
   inspect()
   if(document.hidden||!navigator.onLine||reg.installing||checking)return
   checking=true
   try{await reg.update()}catch{
    // Keep serving the installed release until the next check.
   }finally{checking=false;inspect()}
  }
  document.addEventListener('visibilitychange',check)
  addEventListener('online',check)
  setInterval(check,300000)
 }
}

export {appButton,installButton,updating}
