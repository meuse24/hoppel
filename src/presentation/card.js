import {waitingForCoin} from '../application/play.js'
import {session} from '../application/session.js'
import {action} from '../input/commands.js'
import {benchmark,params} from './core.js'

// ?card shows the Christmas preview as an animated greeting card before the game.
// It plays for a few seconds. A tap, click or key closes it and inserts the coin,
// so the next tap starts the run. Only a user action may start music and full screen.
const card=document.querySelector('#card')
let cardOpen=false
function closeCard(insert=false){
 if(!cardOpen)return
 cardOpen=false
 clearTimeout(card.timer)
 card.classList.add('leaving')
 card.addEventListener('animationend',()=>{card.hidden=true;card.remove()},{once:true})
 setTimeout(()=>{if(card.isConnected){card.hidden=true;card.remove()}},900)
 session.idleTime=0
 if(insert&&waitingForCoin())action()
}
function openCard(){
 cardOpen=true
 card.hidden=false
 card.timer=setTimeout(closeCard,7200)
 card.addEventListener('pointerdown',e=>e.preventDefault())
 // Touch grants full screen on release, as for the coin on the title screen.
 card.addEventListener('pointerup',e=>{if(e.isPrimary)closeCard(true)})
 addEventListener('keydown',e=>{
  if(!cardOpen)return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)closeCard(true)
 },true)
}
if(params.has('card')&&!benchmark)openCard()
else card.remove()
