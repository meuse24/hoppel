function simulationBlocked(){
 return updating||guide.open||wardrobe.open||journal||portrait()||board||settings||document.activeElement===nameField
}
// Pause, full screen, settings toggles, pointer and keyboard input.
function pause(){
 if(mode==='play')enterMode('pause')
 else if(mode==='pause'){if(restoreDisplay())return;enterMode('play')}
 soundtrack()
}
function menu(){
 if(mode==='play')pause()
 settings=!settings;row=0;fullError=false;idleTime=0
}
function sound(){
 mute=!mute;try{localStorage.popMute=mute}catch{}
 audio();note(740)
}
async function lockLandscape(){
 if(!mobile||lockState==='pending')return
 lockState='pending'
 try{
  await screen.orientation.lock('landscape')
  lockState='locked'
 }catch{lockState='manual'}
}
async function full(){
 if(entering)return
 entering=true;fullError=false
 try{
  if(!isFull()){
   const root=document.documentElement
   const request=root.requestFullscreen||root.webkitRequestFullscreen
   if(!request)throw Error('Fullscreen unavailable')
   await request.call(root,{navigationUI:'hide'})
  }else if(!mobile){
   await document.exitFullscreen()
  }
 }catch{fullError=true}
 finally{entering=false}
 if(mobile)lockLandscape()
}
function displayChanged(){
 if(!mobile||isFull())return
 lockState='idle'
 if(mode==='play')pause()
}
document.addEventListener('fullscreenchange',displayChanged)
document.addEventListener('webkitfullscreenchange',displayChanged)
function restoreDisplay(){
 if(portrait()){
  if(!isFull()&&!fullError)full()
  return true
 }
 if(mobile&&!isFull()&&!fullError)full()
 return false
}
function toggle(i,direction=1){
 if(i===0){music=!music;soundtrack()}
 if(i===1)sound()
 if(i===2)showFPS=!showFPS
 if(i===3)full()
 if(i===4)switchSeason()
 if(i===5){starsOn=!starsOn;try{localStorage.popStars=starsOn?'on':'off'}catch{}}
 if(i===6&&winter){
  snowLevel=(snowLevel+direction+snowNames.length)%snowNames.length
  try{localStorage.popSnow=snowNames[snowLevel]}catch{}
 }
 if(i===6&&blossom){petalsOn=!petalsOn;try{localStorage.popPetals=petalsOn?'on':'off'}catch{}}
 try{localStorage.music=music?'on':'off';localStorage.fps=showFPS?'on':'off'}catch{}
}
function action(){
 if(mode==='over'&&performance.now()-deadAt<450)return
 audio()
 if(waitingForCoin()){
  attract();credit=true
  unlocked=true;music=true;soundtrack()
  if(!isFull()||mobile)full()
  note(988,.11);note(1480,.32,1480,.085,.09)
 }else if(mode==='pause')pause()
 else if(mode==='play')jump()
 else{if(restoreDisplay()||!enterMode('play'))return;reset();credit=false;note(520,.18,850)}
}
// Touch and pen grant fullscreen activation on release. Keep jumps on press.
let coinPointer=null
canvas.onpointercancel=()=>{coinPointer=displayPointer=null}
canvas.onpointerup=e=>{
 if(displayPointer===e.pointerId){
  displayPointer=null
  if(portrait())restoreDisplay()
  else if(!settings&&!board&&mode!=='play')action()
  return
 }
 if(coinPointer!==e.pointerId)return
 coinPointer=null
 if(!portrait()&&!settings&&!board&&waitingForCoin())action()
}
canvas.onpointerdown=e=>{
 if(benchmark||updating||e.button!==0||!e.isPrimary)return
 const rect=canvas.getBoundingClientRect()
 const x=(e.clientX-rect.left)/S,y=(e.clientY-rect.top)/S
 const dx=x-mid(),dy=y-H/2,right=(W-x)/hud,top=y/hud
 if(mode==='bye'){
  if(Math.abs(dx)<165*byeScale()&&Math.abs(dy/byeScale()-284)<48)attract()
  return
 }
 if(portrait()){displayPointer=e.pointerId;return}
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
 if(settings){
  if(Math.abs(dx/panel-129)<96&&Math.abs(dy/panel+205)<27)return openLooks()
  const i=Math.round((dy/panel+144)/rowSpacing())
  if(Math.abs(dx)<226*panel&&i>=0&&i<settingsRows()){row=i;toggle(i,i===6&&winter&&dx/panel>=48&&dx/panel<100?-1:1)}
  else if(dy>150*panel||dy< -250*panel||Math.abs(dx)>265*panel)menu()
  return
 }
 if(mode==='scores'){
  if(e.pointerType==='mouse')action()
  else coinPointer=e.pointerId
  return
 }
 if(mode==='home'&&partyTap(x,y))return
 if(mode==='home'&&credit&&W-x<200*Math.min(hud,W/660)&&Math.abs(y-Y-(H-Y)*.33)<31*hud)return exitGame()
 if(mode==='home'&&x<240*Math.min(hud,W/660)&&Math.abs(y-Y-(H-Y)*.33)<31*hud)return openJournal()
 if(mode==='home'&&Math.abs(right-137)<112&&top>=95&&top<160)return switchSeason()
 if(mode==='home'&&top<95&&(x<224*hud||Math.abs(right-278)<105))return showScores()
 if(mode==='over'){
  if(top<95&&right<95&&Math.abs(dx)>265*panel)return menu()
  if(Math.abs(dx)<(submission?235:146)*panel&&Math.abs(dy/panel-93)<34){
   if(submission&&dx<0)publishScore()
   else showScores()
  }
  else if(Math.abs(dx)<238*panel&&Math.abs(dy/panel-191)<45){
   if(dx< -82*panel){nameField.blur();attract()}
   else if(dx<58*panel)exitGame()
   else action()
  }
  return
 }
 if(mode==='home'&&x<260*hud&&top>=95&&top<186)openLooks()
 else if(top<95&&right<95)menu()
 else if(mobile&&!isFull()&&(mode==='pause'||credit))displayPointer=e.pointerId
 else if(top<95&&Math.abs(right-209)<38&&['pause','play'].includes(mode))pause()
 else if(e.pointerType!=='mouse'&&waitingForCoin())coinPointer=e.pointerId
 else action()
}
canvas.onpointermove=e=>canvas.style.cursor=(settings||mode!=='play'||e.offsetY/S<95*hud&&e.offsetX/S>W-247*hud)?'pointer':'default'
onkeydown=e=>{
 if(benchmark)return
 if(updating||e.repeat||e.target===installButton)return
 const key=e.code
 if(wardrobe.open)return
 if(mode==='bye'){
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
 if(!board&&!settings&&mode==='home')partyKey(key)
 if(!board&&!settings&&mode==='home'&&key==='KeyD')return openJournal()
 if(board){
  if(['ArrowLeft','ArrowRight'].includes(key))nextTable()
  if(['KeyH','Space','Enter','Escape'].includes(key))showScores()
  return
 }
 if(mode==='scores'){
  if(key==='Escape')attract()
  else if(key==='KeyH'){attract();showScores()}
  else if(['Space','Enter','KeyW','ArrowUp'].includes(key))action()
  return
 }
 if(!settings&&(mode==='over'||mode==='home'&&credit)&&key==='KeyX')return exitGame()
 if(!settings&&mode==='over'&&key==='Escape')return attract()
 if(!settings&&mode==='over'&&key==='KeyS')return publishScore()
 if(!settings&&key==='KeyH'&&(mode==='home'||mode==='over'))return showScores()
 if(key==='KeyE'||(settings&&key==='Escape'))return menu()
 if(key==='KeyM')return toggle(0)
 if(key==='KeyF')return full()
 if(settings&&key==='KeyO')return openLooks()
 if(settings){
  const n=settingsRows()
  if(key==='ArrowUp')row=(row+n-1)%n
  if(key==='ArrowDown')row=(row+1)%n
  if(['Space','Enter','ArrowLeft','ArrowRight'].includes(key))toggle(row,key==='ArrowLeft'?-1:1)
  return
 }
 if(key==='KeyC')return switchSeason()
 if(key==='KeyO'&&mode==='home')return changeLook()
 if(['Space','ArrowUp','KeyW','Enter'].includes(key)){e.preventDefault();action()}
 if(key==='KeyP'||key==='Escape')pause()
}
onblur=()=>{if(!benchmark&&mode==='play')pause()}
