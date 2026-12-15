// Test hooks, the frame loop and the ?bench measurement.
window.render_game_to_text=()=>JSON.stringify({info:guide.open,party,world:theme.id,worldGoal:worldGoal(),unlockedWorlds:worldCount(),run,mode,winter,mobile,portrait:portrait(),lockState,board,scores,rank:lastRun?scores.indexOf(lastRun)+1:null,total,outfit,queued:player.queued,toast:toastTime?toast:'',clouds,shield:player.shield,magnet:player.magnet,settings,credit,music,starsOn,petalsOn,snow:snowNames[snowLevel],bitmapSnow,showFPS,fps,fullscreen:isFull(),mute,best,score:score(),count,life:player.life,speed:player.speed,coordinates:'world px, x right, y up from grass',player:{x:player.dist,y:player.z,v:player.v,jumps:player.jumps,inv:player.inv},lands,items:items.filter(o=>o.x<player.dist+W-X)})
let acc=0,last=performance.now()
function advance(ms){
 acc+=ms/1000
 while(acc>=1/120){tick(1/120);acc-=1/120}
 draw()
}
window.advanceTime=advance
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
  if(mode!=='play')enterMode('play')
  reset(20261213);t=0;steps=0
  effectsRandom=generator(73)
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
    if(quality!==1){quality=1;resize()}
    lowestWidth=canvas.width;chooseResolution=resolutionPolicy()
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
 frameCount++
 if(now-sample>=500){
  fps=Math.round(frameCount*1000/(now-sample))
  sample=now;frameCount=0
 }
 adaptResolution(now-last,(mode==='play'||mode==='demo')&&!document.hidden&&!settings&&!journal&&!board&&!guide.open&&!portrait())
 advance(Math.min(60,now-last));last=now;requestAnimationFrame(frame)}
if(benchmark)startBenchmark()
else requestAnimationFrame(frame)
