import {flushBook} from './application/buddies.js'
import {journal} from './application/goals.js'
import {enterMode,reset} from './application/play.js'
import {connectGame} from './application/runtime.js'
import {session} from './application/session.js'
import {tick} from './application/simulation.js'
import {generator} from './domain/random.js'
import {gentle,stats,ui} from './infrastructure/preferences.js'
import {addScore,best,board,refreshScores} from './infrastructure/scores.js'
import {simulationBlocked} from './input/input.js'
import {W,X,Y,adaptResolution,benchmark,bg,bitmapSnow,canvas,portrait,quality,resetResolution,resize,theme} from './presentation/core.js'
import {browserFeedback} from './presentation/feedback.js'
import {guide} from './presentation/guide.js'
import {setEffectsRandom} from './presentation/particles.js'
import {draw,rotateNotice} from './presentation/screens.js'
import {frozen} from './presentation/sky.js'
import './presentation/card.js'

// Bind browser adapters once. Layout and user settings can change during a run.
connectGame({
 benchmark,blocked:simulationBlocked,addScore,refreshScores,
 get best(){return best},
 get gentle(){return gentle},
 get width(){return W},
 get playerX(){return X},
 get groundY(){return Y},
 get theme(){return theme}
},browserFeedback)

window.addEventListener('pagehide',flushBook)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushBook()})
let acc=0,last=performance.now()
function advance(ms){
 acc+=ms/1000
 while(acc>=1/120){tick(1/120);acc-=1/120}
 draw()
}

// ?bench measures the regular game for 30 s on a fixed route with autoplay.
// Only visible, uninterrupted runs count.
function startBenchmark(){
 const status=document.createElement('div'),report=document.querySelector('#report')
 status.id='perf';status.style.top='12%';document.body.append(status)
 const duration=30000,snow=bitmapSnow?'Bitmap snow':'Path snow'
 let warm,start,previous,steps,elapsed,finished=false
 let drawTotal,drawCount,lowestWidth,period=1000/60
 const gaps=[],seconds=new Array(30)
 const resetTimer=()=>{warm=start=undefined}
 function resetRun(){
  if(session.mode!=='play')enterMode('play')
  reset(20261213);session.t=0;steps=0
  setEffectsRandom(generator(73))
 }
 function renderUntil(ms){
  const target=Math.min(3600,Math.floor(ms*.12))
  while(steps<target){tick(1/120);steps++}
  const before=performance.now()
  draw()
  if(start!==undefined){drawTotal+=performance.now()-before;drawCount++}
 }
 function finish(){
  finished=true
  gaps.sort((a,b)=>a-b)
  const late=gaps.filter(g=>g>period*1.5).length
  const values=[
   (gaps.length*1000/elapsed).toFixed(1),Math.min(...seconds),
   gaps[Math.ceil(gaps.length*.95)-1].toFixed(1)+' ms',
   (100*late/gaps.length).toFixed(1)+' %',
   (drawTotal/drawCount).toFixed(2)+' ms',
   lowestWidth+' / '+canvas.width
  ]
  report.querySelector('h2').textContent=snow+'  ·  ~'+Math.round(1000/period)+' Hz'
  report.querySelectorAll('dd').forEach((el,i)=>el.textContent=values[i])
  status.hidden=true;report.hidden=false
  report.querySelector('button').focus()
 }
 function measure(now){
  if(finished)return
  if(document.hidden||portrait()){
   resetTimer()
   if(portrait())rotateNotice()
   requestAnimationFrame(measure);return
  }
  if(warm===undefined){
   warm=now;resetRun()
   status.textContent=snow+'   Warming up…'
  }
  if(now-warm<2000)renderUntil(now-warm)
  else{
   if(start===undefined){
    start=previous=now;gaps.length=0;seconds.fill(0);resetRun()
    drawTotal=drawCount=0
    const resized=quality!==1
    resetResolution()
    if(resized)resize()
    lowestWidth=canvas.width
   }else{
    adaptResolution(now-previous,true)
    lowestWidth=Math.min(lowestWidth,canvas.width)
    gaps.push(now-previous)
    previous=now
    const bucket=Math.ceil((now-start)/1000)-1
    if(bucket>=0&&bucket<30)seconds[bucket]++
   }
   elapsed=now-start
   renderUntil(elapsed)
   if(elapsed>=duration){finish();return}
   const text=snow+'   Test   '+Math.ceil((duration-elapsed)/1000)+' s'
   if(status.textContent!==text)status.textContent=text
  }
  requestAnimationFrame(measure)
 }
 document.addEventListener('visibilitychange',resetTimer)
 addEventListener('resize',resetTimer)
 report.querySelector('button').onclick=()=>location.reload()
 // Sample the browser cadence without game rendering before counting late frames.
 const calibration=[]
 function calibrate(now){
  if(document.hidden){calibration.length=0;previous=undefined}
  else if(previous!==undefined)calibration.push(now-previous)
  previous=now
  if(calibration.length<24)return requestAnimationFrame(calibrate)
  period=calibration.sort((a,b)=>a-b)[12]||1000/60
  requestAnimationFrame(measure)
 }
 Promise.all([document.fonts.ready,bg.decode(),frozen]).then(()=>requestAnimationFrame(calibrate)).catch(()=>{
  status.textContent='Load failed. Please reload.'
 })
}
function frame(now){
 stats.frameCount++
 if(now-stats.sample>=500){
  stats.fps=Math.round(stats.frameCount*1000/(now-stats.sample))
  stats.sample=now;stats.frameCount=0
 }
 adaptResolution(now-last,(session.mode==='play'||session.mode==='demo')&&!document.hidden&&!ui.settings&&!journal&&!board&&!guide.open&&!portrait())
 advance(Math.min(60,now-last));last=now;requestAnimationFrame(frame)}
reset()
if(benchmark)startBenchmark()
else requestAnimationFrame(frame)

export {advance}
