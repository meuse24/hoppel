// Stored preferences, music and sound effects.
const song=new Audio()
song.preload='none'
song.src=theme.music
song.loop=true
song.volume=.34
const snowNames=['Full','Light','Off']
let snowLevel=0,starsOn=true,petalsOn=true
// Preserve the previous combined preference until each control is changed.
if(!benchmark)try{
 const legacy=localStorage.skyEffects==='off'
 const saved=snowNames.indexOf(localStorage.popSnow)
 snowLevel=saved>=0?saved:legacy?2:0
 starsOn=(localStorage.popStars??localStorage.skyEffects)!=='off'
 petalsOn=(localStorage.popPetals??localStorage.skyEffects)!=='off'
}catch{}
let music=true,showFPS=false,fps=0,frameCount=0,sample=performance.now()
let settings=false,row=0,credit=false,idleTime=0,unlocked=false,fullError=false
try{music=localStorage.music!=='off';showFPS=localStorage.fps==='on'}catch{}
function soundtrack(){
 if(!music||document.hidden||mode==='pause')song.pause()
 else if(unlocked&&song.paused)song.play().catch(()=>{})
}
document.addEventListener('visibilitychange',soundtrack)
function audio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 if(mute||!AudioEngine)return
 try{
  ctx??=new AudioEngine()
  if(ctx.state==='suspended')ctx.resume()?.catch(()=>{})
 }catch{ctx=null}
}
function note(freq,d=.13,to=freq,vol=.065,delay=0,type='sine'){
 if(!ctx||mute||mode==='demo')return
 const o=ctx.createOscillator(),g=ctx.createGain(),a=ctx.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(to,a+d)
 g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+d)
}
