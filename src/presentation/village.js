import {session} from '../application/session.js'
import {buildHouse,paintHouse,readyToBuild,saveVillage,village,villageHearts,villageSaved} from '../application/village.js'
import {goal,nextPlot,paints,perHeart,plots} from '../domain/village.js'
import {gentle} from '../infrastructure/preferences.js'
import {audio,note} from '../infrastructure/settings.js'
import {at,box,end,gold,ink,label,path,pill,star,white} from './core.js'
import {paintVillage,places} from './village-art.js'

const villageDialog=document.querySelector('#village')
villageDialog.querySelector('[data-per-heart]').textContent=perHeart
const map=villageDialog.querySelector('#village-map')
const scenery=map.querySelector('canvas')
const build=villageDialog.querySelector('#construct')
const paint=villageDialog.querySelector('#paint-house')
let selected=0,frame=0,lastPaint=0,sparkle=-Infinity
function drawVillageButton({village:x,y,scale}){
 at(x,y,0,scale)
 pill(0,0,183,47,'#ad355f')
 box(-73,-4,22,17,4,white,ink,2)
 path('M-77 -3 L-62 -16 L-47 -3Z',gold,ink,2)
 box(-65,3,6,10,2,'#ac5274')
 label('Hoppelhome',16,0,21,white)
 if(readyToBuild())star(83,-18,1.02)
 end()
}
function repaint(now){
 paintVillage(scenery,selected,gentle?0:now/1000,gentle?1:(now-sparkle)/750)
}
scenery.addEventListener('contextrestored',()=>{
 if(villageDialog.open)repaint(performance.now())
})
function animate(now){
 if(!villageDialog.open)return
 if(now-lastPaint>=40){repaint(now);lastPaint=now}
 if(!gentle)frame=requestAnimationFrame(animate)
}
const buttons=places.map(([x,y],i)=>{
 const button=document.createElement('button')
 button.type='button'
 button.style.left=x/9+'%'
 button.style.top=(y+14)/3.8+'%'
 button.onclick=()=>{selected=i;sparkle=-Infinity;refresh()}
 map.append(button)
 return button
})
function refresh(){
 const balance=villageHearts(),target=goal(village,selected)
 const {stage,paint:color}=village.houses[selected]
 const action=stage?'Upgrade':'Build'
 buttons.forEach((button,i)=>{
  const ready=balance>=goal(village,i)
  button.setAttribute('aria-label',plots[i].name+(ready?' · Ready':''))
  button.setAttribute('aria-pressed',String(i===selected))
 })
 villageDialog.querySelector('output').textContent='♥ '+balance+' · '+village.houses.filter(h=>h.stage).length+'/'+plots.length+' homes'
 villageDialog.querySelector('strong').textContent=plots[selected].name
 const hint=stage===2?'Fully upgraded':balance>=target?action+' now!':(target-balance)+' more ♥ to '+action.toLowerCase()
 const complete=village.houses.every(h=>h.stage===2)
 const left=perHeart-village.pickups%perHeart
 const progress=complete?'Village complete! Every home shines.':hint+' · '+left+' pickup'+(left===1?'':'s')+' to next ♥'
 villageDialog.querySelector('small').textContent=progress+(villageSaved?'':' · Session only')
 paint.hidden=!stage
 paint.textContent='Paint · '+paints[color]
 build.hidden=stage===2
 build.disabled=balance<target
 build.textContent=stage===2?'':action+' · '+target+' ♥'
 repaint(performance.now())
}
paint.onclick=()=>{
 paintHouse(selected)
 audio();note(740,.12)
 refresh()
}
build.onclick=()=>{
 if(!buildHouse(selected))return
 audio()
 ;[523,659,784,1047].forEach((f,i)=>note(f,.23,f,.05,i*.085))
 sparkle=performance.now()
 refresh()
 paint.focus()
}
function openVillage(){
 session.idleTime=0
 selected=nextPlot(village)
 sparkle=-Infinity
 saveVillage()
 if(scenery.width!==1800){scenery.width=1800;scenery.height=760}
 villageDialog.showModal()
 refresh()
 cancelAnimationFrame(frame)
 if(!gentle)frame=requestAnimationFrame(animate)
}
villageDialog.onclose=()=>{
 if(villageDialog.open)return
 cancelAnimationFrame(frame)
 // Drop the 1800 x 760 backing store while the village is closed.
 scenery.width=scenery.height=0
 session.idleTime=0
}
export {villageDialog,openVillage,drawVillageButton}
