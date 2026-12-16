import {session} from '../application/session.js'
import {benchmark,canvas,portrait,resetResolution,resize} from '../presentation/core.js'
import {pause} from './display.js'

import './keyboard.js'
import './pointer.js'

function refreshLayout(){
 resetResolution()
 resize()
 if(!benchmark&&portrait()&&session.mode==='play')pause()
}
window.onresize=refreshLayout
new ResizeObserver(refreshLayout).observe(canvas)
window.onblur=()=>{if(!benchmark&&session.mode==='play')pause()}
