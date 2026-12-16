import {session} from '../application/session.js'
import {benchmark,theme} from '../presentation/core.js'
import {prefs,ui} from './preferences.js'

// Stored preferences, music and sound effects.
const song=new Audio()
song.preload='none'
song.src=theme.music
song.loop=true
song.volume=.34
const disco=new Audio()
disco.preload='none'
disco.src='assets/party.mp3'
disco.volume=song.volume
let partyActive=false
const snowNames=['Full','Light','Off']
try{prefs.mute=localStorage.popMute==='true'}catch{}
// Preserve the previous combined preference until each control is changed.
if(!benchmark)try{
 const legacy=localStorage.skyEffects==='off'
 const saved=snowNames.indexOf(localStorage.popSnow)
 prefs.snowLevel=saved>=0?saved:legacy?2:0
 prefs.starsOn=(localStorage.popStars??localStorage.skyEffects)!=='off'
 prefs.petalsOn=(localStorage.popPetals??localStorage.skyEffects)!=='off'
}catch{}
try{prefs.music=localStorage.music!=='off';prefs.showFPS=localStorage.fps==='on'}catch{}
function soundtrack(){
 const track=partyActive?disco:song
 if(!prefs.music||document.hidden||session.mode==='pause')track.pause()
 else if((partyActive||ui.unlocked)&&track.paused){
  // Some TVs throw synchronously or return no play promise.
  try{track.play()?.catch(()=>{})}catch{}
 }
}
function partyMusic(active){
 partyActive=active
 if(active)song.pause()
 else disco.pause()
 try{disco.currentTime=0}catch{}
 soundtrack()
}
document.addEventListener('visibilitychange',soundtrack)
function audio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 if(prefs.mute||!AudioEngine)return
 try{
  if(!prefs.ctx||prefs.ctx.state==='closed')prefs.ctx=new AudioEngine()
  if(prefs.ctx.state==='suspended')prefs.ctx.resume()?.catch(()=>{})
 }catch{prefs.ctx=null}
}
function note(freq,d=.13,to=freq,vol=.065,delay=0,type='sine'){
 const ctx=prefs.ctx
 if(!ctx||ctx.state==='closed'||prefs.mute||session.mode==='demo')return
 let o,g
 function release(){
  o?.disconnect()
  g?.disconnect()
 }
 try{
  o=ctx.createOscillator()
  g=ctx.createGain()
  const a=ctx.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(to,a+d)
  g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d)
  o.onended=release
  o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+d)
 }catch{
  // Audio resources may be unavailable while the device switches output.
  release()
 }
}

export {audio,disco,note,partyMusic,snowNames,song,soundtrack}
