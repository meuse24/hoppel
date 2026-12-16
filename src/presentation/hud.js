import {visibleScore} from '../application/level-progress.js'
import {player} from '../application/player.js'
import {toast} from '../application/rewards.js'
import {run,session} from '../application/session.js'
import {rewardRules} from '../domain/reward-rules.js'
import {gentle,prefs,stats} from '../infrastructure/preferences.js'
import {collectible} from './collectibles.js'
import {PI,W,anchored,at,box,c,end,gold,hud,hudCanvas,hudCtx,ink,label,oval,path,pill,pink,renderCache,screenCtx,sprite,useContext,white} from './core.js'
import {levelMeter,wideLevelHud} from './level-view.js'

function paintGear(){
 pill(0,0,56,56)
 for(let i=0;i<8;i++){c.rotate(PI/4);box(-3,-18,6,9,2,ink)}
 oval(0,0,14,14,ink);oval(0,0,6,6,white)
}
function cachedScore(m){
 const value=visibleScore()
 if(!renderCache.scoreImage||renderCache.scoreValue!==value){
  if(!renderCache.scoreImage){
   renderCache.scoreImage=document.createElement('canvas')
   renderCache.scoreImage.addEventListener('contextrestored',()=>{renderCache.scoreValue=undefined})
   renderCache.scoreImage.width=960;renderCache.scoreImage.height=180
  }
  const previous=c
  useContext(renderCache.scoreImage.getContext('2d'))
  c.setTransform(3,0,0,3,0,0);c.lineJoin='round'
  c.clearRect(0,0,320,60)
  try{label(value,160,30,47,ink,white,9)}finally{useContext(previous)}
  renderCache.scoreValue=value
 }
 c.drawImage(renderCache.scoreImage,m-160,28,320,60)
}
const heartShape='M0 19 C-39 -7 -12 -27 0 -12 C12 -27 39 -7 0 19'
function heartSlot(slot){
 at(60+slot*46,56,0,.84)
}
function drawLostHeart({slot,time}){
 const grow=Math.min(1,time/.16)
 const split=Math.max(0,(time-.16)/.56)
 const size=gentle?1:1+.45*grow*(2-grow)-.25*split
 anchored(0,0,hud)
 heartSlot(slot)
 c.scale(size,size)
 if(!split)path(heartShape,pink)
 else{
  c.globalAlpha=1-split*split
  const gap=gentle?3:12*split
  const drop=gentle?0:18*split*split
  const tilt=gentle?0:.38*split
  const crack=' L-3 -3 L3 1 L-2 7 L0 19Z'
  at(-gap,drop,-tilt)
  path('M0 19 C-39 -7 -12 -27 0 -12'+crack,pink)
  end()
  at(gap,drop,tilt)
  path('M0 19 C39 -7 12 -27 0 -12'+crack,pink)
  end()
 }
 end();end()
}
function scoreHud(m,skipScore=false){
 anchored(0,0,hud)
 pill(106,56,162,52)
 for(let i=0;i<rewardRules.maxLife;i++){heartSlot(i);path(heartShape,i<player.life?pink:'#dbcbd7');end()}
 end();anchored(m,0,Math.min(1.65,hud))
 if(!skipScore)label(visibleScore(),m,58,47,ink,white,9)
 if(session.mode==='demo'){
  collectible(m-25,109,.72);label(session.count,m+14,109,26,ink,white)
 }else{
  at(wideLevelHud()?-113:0,49)
  pill(m,122,216,62)
  collectible(m-82,115,.65)
  const interval=rewardRules.bonusInterval
  const progressCount=session.count%interval
  const target=interval-progressCount
  const bonus=rewardRules.bonusFor(player.life,session.count+target)
  label(target+' left',m-22,114,21)
  label(bonus.hearts?'+1 heart':'+'+bonus.points,m+62,114,18,pink)
  box(m-91,135,182,9,5,'#eedcea')
  if(progressCount)box(m-91,135,182*progressCount/interval,9,5,pink)
  end()
 }
 end()
}
function hudControls(home,cached=false){
 anchored(W,0,hud)
 at(W-57,57)
 sprite('gear',-34,-34,68,72,paintGear)
 end()
 if(session.mode==='play'||session.mode==='pause'){
  at(W-209,57);pill(0,0,56,56)
  if(session.mode==='pause')path('M-8 -13 L13 0 L-8 13Z',ink)
  else for(let j of [-1,1])box(j*7-4,-12,8,24,3,ink)
  end()
 }
 if(!cached&&prefs.showFPS)label(stats.fps+' FPS',W-72,home?177:114,22,ink,white)
 end()
}

function gameHud(m,cacheHud){
 if(cacheHud){
  // The score changes every frame and is drawn from its own small cache.
  const key=session.mode+'-'+player.life+'-'+session.count+'-'+!!run.chain
  if(renderCache.hudKey!==key){
   useContext(hudCtx)
   try{
    c.clearRect(0,0,W,210*hud)
    scoreHud(m,true)
    hudControls(false,true)
    renderCache.hudKey=key
   }finally{useContext(screenCtx)}
  }
  c.save();c.resetTransform();c.drawImage(hudCanvas,0,0);c.restore()
  if(prefs.showFPS){anchored(W,0,hud);label(stats.fps+' FPS',W-72,114,22,ink,white);end()}
  anchored(m,0,Math.min(1.65,hud))
  cachedScore(m);end()
 }else scoreHud(m)
 if(session.mode!=='demo'){
  anchored(m,0,Math.min(1.65,hud))
  if(!run.finish)levelMeter(m)
  if(run.chain&&!run.finish){
   const comboX=wideLevelHud()?m+113:m
   const y=wideLevelHud()?170:230
   pill(comboX,y,212,42,run.fever?'#8443af':'#542e60')
   label((run.fever?'FEVER ×'+run.mult:'×'+run.mult+'  •  '+run.chain)+'    '+(Math.ceil(run.remaining*10)/10).toFixed(1)+'s',comboX,y-3,20,white)
   box(comboX-86,y+10,172*run.remaining/rewardRules.duration(run.fever),5,3,gold)
  }
  if(session.toastTime>0&&session.mode==='play'&&!run.finish){
   c.save();c.globalAlpha=Math.min(1,session.toastTime*4)
   if(run.level.finish-player.dist<1100&&W/hud>=940){
    const edge=W/(2*Math.min(hud,1.65))
    label(toast,m+edge-128,155,Math.min(24,365/toast.length),'#882563',white,7)
   }else label(toast,m,run.chain&&!wideLevelHud()?275:232,27,'#882563',white,8);end()
  }
  end()
 }
}

export {gameHud,hudControls,drawLostHeart}
