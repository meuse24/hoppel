import {book} from '../application/buddies.js'
import {outfits,owned,total} from '../application/rewards.js'
import {session} from '../application/session.js'
import {worldCount,worlds} from '../application/worlds.js'
import {rewardRules} from '../domain/reward-rules.js'
import {pause} from '../input/display.js'
import {badge} from './art.js'
import {egg,journey,portraitBuddy} from './buddies.js'
import {bunny,enemy} from './characters.js'
import {collectible,pickup} from './collectibles.js'
import {at,bg,box,c,end,gateImage,gold,ink,label,oval,star,theme,useContext,white} from './core.js'
import {baby} from './friends-view.js'

// The guide uses the selected world's artwork without advancing the run.
const infoButton=document.querySelector('#info'),guide=document.querySelector('#guide')
const guideTabs=Array.from(guide.querySelectorAll('[role=tab]'))
const guideArt=guide.querySelector('canvas')
const guideWorlds=worlds.slice(1).map((world,i)=>{
 const row=document.createElement('div'),name=document.createElement('strong'),status=document.createElement('span')
 name.textContent=world.name
 row.append(name,status)
 guide.querySelector('.world-list').append(row)
 return {row,status,level:i+1}
})
function showGuideProgress(){
 guide.querySelector('#guide-friends').textContent=book.count+' of '+book.bond.length+' friends · '+journey()
 for(const {row,status,level} of guideWorlds){
  const open=level<worldCount()
  row.dataset.state=open?'open':level===worldCount()?'next':'locked'
  status.textContent=open?'Unlocked':'Clear Level '+level
 }
 const next=outfits.find(o=>!owned.has(o.id))
 const title=document.createElement('b')
 title.textContent=next?'Next outfit · '+next.name:'All six outfits unlocked!'
 const goal=next?.id===1?total+' of '+rewardRules.mintGoal+' pickups across runs':next?.goal
 guide.querySelector('#guide-look').replaceChildren(title,...(next?[document.createElement('br'),goal]:[]))
}
let topic=0
function openInfo(){
 if(session.mode==='play')pause()
 session.idleTime=0
 showGuideProgress()
 guide.showModal()
 selectTopic(0)
}
function selectTopic(index){
 topic=index
 guideTabs.forEach((tab,i)=>{
  const active=i===index
  tab.setAttribute('aria-selected',String(active))
  tab.tabIndex=active?0:-1
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!active
 })
 guide.scrollTop=0
 paintGuide()
}
function guideKey(e){
 const key=e.code
 if(key==='KeyI'||key==='Escape'){
  e.preventDefault();guide.close()
 }else if(['ArrowRight','ArrowLeft','Home','End'].includes(key)){
  e.preventDefault()
  const n=guideTabs.length
  selectTopic(key==='Home'?0:key==='End'?n-1:(topic+n+(key==='ArrowRight'?1:-1))%n)
  guideTabs[topic].focus()
 }
}
function paintGuide(){
 if(!guide.open)return
 for(const el of guide.querySelectorAll('[data-pickup]'))el.textContent=pickup()[el.dataset.pickup]
 guide.querySelector('figure').style.backgroundImage='url("'+bg.src+'")'
 guide.querySelector('figcaption').textContent=theme.name
 const previous=c
 useContext(guideArt.getContext('2d'))
 c.save()
 try{
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,300,260)
  c.lineJoin=c.lineCap='round'
  const tab=guideTabs[topic].id
  if(tab==='tab-worlds'){
   for(let i=0;i<worlds.length;i++){
    const x=42+i*54,y=82-12*(2-Math.abs(2-i))
    oval(x,y,24,24,i<worldCount()?worlds[i].color:'#523762',white,3)
    if(i<worldCount())star(x,y,1.22,gold)
    else label(i,x,y,23,white)
   }
   bunny(150,243,.94,true)
  }else if(tab==='tab-levels'){
   if(gateImage.complete&&gateImage.naturalWidth){
    const w=234*gateImage.naturalWidth/gateImage.naturalHeight
    c.drawImage(gateImage,150-w/2,24,w,234)
   }
   for(let i=-1;i<=1;i++)star(150+i*39,149+9*Math.abs(i),1.58)
   bunny(150,252,.56,true)
   for(const x of [44,81,118])baby(x,250,.75,theme.id,0,true,true)
   at(207,252,0,-1,1);baby(0,0,1.3,theme.id,0,true,true);end()
  }else if(tab==='tab-friends'){
   at(58,77,-.18,1.35);egg(.85);end()
   star(130,53,1.25,gold)
   at(211,82,.12,1.35);portraitBuddy(0,0);end()
   at(75,191,-.1,1.55);portraitBuddy(1,1);end()
   at(207,195,.08,1.45);portraitBuddy(2,2);end()
  }else if(tab==='tab-items'){
   oval(150,150,86,86,'#72f4ff4a','#65efff',5)
   bunny(150,218,1.04,true)
   badge('magnet',57,94,1.1);badge('shield',243,94,1.1)
   for(let i=-1;i<=1;i++)collectible(150+i*52,34+14*Math.abs(i),.9,i*.26)
  }else if(tab==='tab-play'){
   enemy(230,235)
   c.beginPath();c.moveTo(20,216);c.quadraticCurveTo(124,-72,229,182)
   c.setLineDash([3,11]);c.lineWidth=5;c.strokeStyle=white;c.stroke();c.setLineDash([])
   bunny(105,166,.91,true)
   baby(53,182,.76,theme.id,0,false,true)
   collectible(168,59,.79);collectible(207,96,.86);collectible(228,145,.8)
  }else{
   star(60,106,1.7,gold,-.3);star(240,63,2.1,gold,.3)
   bunny(150,242,1.38,true)
   if(tab==='tab-keys'){
    box(56,206,188,47,18,white,ink,4)
    label('Space',150,227,29)
   }else collectible(237,174,1.05,.2)
  }
 }finally{c.restore();useContext(previous)}
}
guideTabs.forEach((tab,i)=>tab.onclick=()=>selectTopic(i))
gateImage.addEventListener('load',paintGuide)
guideArt.addEventListener('contextrestored',paintGuide)
infoButton.onclick=openInfo
guide.onclose=()=>{infoButton.blur();session.idleTime=0}

export {guide,guideKey,infoButton,openInfo}
