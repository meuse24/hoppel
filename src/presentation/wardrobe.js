import {outfit,outfits,owned,resetLooks,total,wearOutfit} from '../application/rewards.js'
import {session} from '../application/session.js'
import {saveVillage} from '../application/village.js'
import {rewardRules} from '../domain/reward-rules.js'

// A single outfit list for the title screen and settings.
const wardrobe=document.querySelector('#wardrobe')
const lookList=document.querySelector('#look-list'),confirmLooks=document.querySelector('#confirm-looks')
const lookCount=document.querySelector('#look-count')
const resetButton=document.querySelector('#reset-looks'),cancelLooks=document.querySelector('#cancel-looks')
const lookButtons=outfits.map(o=>{
 const button=document.createElement('button')
 button.type='button'
 const swatch=document.createElement('i'),state=document.createElement('small'),goal=document.createElement('span')
 swatch.style.backgroundColor=o.color
 button.append(swatch,o.name,state,goal)
 button.onclick=()=>{
  showLooks(wearOutfit(o.id))
 }
 document.querySelector('#looks').append(button)
 return {button,state,goal}
})
function showLooks(saved=true){
 confirmLooks.hidden=true
 lookList.hidden=false
 for(const {id,goal} of outfits){
  const row=lookButtons[id]
  row.button.disabled=!owned.has(id)
  row.button.setAttribute('aria-pressed',String(outfit===id))
  row.state.textContent=outfit===id?'Wearing':row.button.disabled?'Locked':'Wear'
  row.goal.textContent=id===1&&row.button.disabled?goal+' · '+total+'/'+rewardRules.mintGoal:goal
 }
 lookCount.textContent=saved?owned.size+' / '+outfits.length+' unlocked':'Storage unavailable · this session only'
 resetButton.disabled=!total&&owned.size===1
}
function openLooks(){
 session.idleTime=0
 showLooks()
 wardrobe.showModal()
 wardrobe.scrollTop=0
}
resetButton.onclick=()=>{
 lookList.hidden=true
 confirmLooks.hidden=false
 cancelLooks.focus()
}
cancelLooks.onclick=()=>{
 showLooks()
 resetButton.focus()
}
document.querySelector('#erase-looks').onclick=()=>{
 saveVillage()
 showLooks(resetLooks())
 lookButtons[0].button.focus()
}
wardrobe.onclose=()=>{session.idleTime=0}

export {openLooks,wardrobe}
