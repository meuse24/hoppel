import {session} from '../application/session.js'
import {at,box,cos,end,grad,hud,label,oval,pill,sin,star,white} from './core.js'

function button(x,y,text,coin=false){
 at(x,y,0,((coin&&session.mode!=='scores')||text==='START'?Math.min(1.37,hud):1)*(1+.012*sin(session.t*4)))
 pill(0,0,320,78,'#b52a53')
 box(-157,-39,314,69,35,grad(-39,'#ff7493','#ff336a',69))
 if(coin){
  at(-114,-5,0,.24+.76*Math.abs(cos(session.t*3)),1)
  oval(0,0,23,23,'#ffa52c','#ffed95',4);star(0,0,1.35);end()
 }
 label(text,coin?27:0,-5,coin?33:36,white)
 end()
}

export {button}
