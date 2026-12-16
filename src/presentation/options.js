import {worldCount} from '../application/worlds.js'
import {prefs,ui} from '../infrastructure/preferences.js'
import {snowNames} from '../infrastructure/settings.js'
import {H,W,anchored,blossom,box,c,end,ink,isFull,label,mid,mobile,oval,panel,pill,pink,theme,white,winter} from './core.js'
import {button} from './button.js'

const settingsRows=()=>winter||blossom?7:6
const rowSpacing=()=>settingsRows()===7?48:52
function options(){
 const m=mid(),h=H/2
 c.fillStyle='#45204f80';c.fillRect(0,0,W,H)
 anchored(m,h,panel)
 box(m-265,h-260,530,536,48,white,'#ffb3c8',8)
 label('Settings',m-84,h-205,41,pink)
 pill(m+129,h-205,184,47,'#8544ae')
 label('Outfits  >',m+129,h-205,25,white)
 const flags=[prefs.music,!prefs.mute,prefs.showFPS,isFull(),false,prefs.starsOn,prefs.petalsOn]
 const names=['Music','Sound effects','Show FPS',ui.fullError?'Full screen unavailable':'Full screen','World','Stars']
 if(winter||blossom)names.push(winter?'Snow':'Petals')
 names.forEach((name,i)=>{
  const y=h-144+i*rowSpacing()
  box(m-225,y-22,450,44,20,ui.row===i?'#ffe2ec':'#f6eef1')
  c.save();c.translate(m-201,y);c.font=ui.fullError&&i===3?'700 22px Pop':'700 27px Pop';c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle';c.fillText(name,0,0);end()
  if(i===4){
   box(m-39,y-22,250,44,22,theme.color)
   label(theme.name+(worldCount()>1?'  >':''),m+86,y,23,white)
   return
  }
  if(i===6&&winter){
   box(m+48,y-20,163,40,20,prefs.snowLevel===2?'#886580':'#087e71')
   label('<   '+snowNames[prefs.snowLevel]+'   >',m+130,y,23,white)
   return
  }
  const on=flags[i]
  box(m+105,y-21,106,42,21,on?'#128575':'#886580')
  oval(m+(on?190:126),y,15,15,white)
  label(i===3&&mobile?'AUTO':on?'ON':'OFF',m+(on?143:172),y,i===3&&mobile?16:19,white)
 })
 button(m,h+217,'Back');end()
}

export {rowSpacing,settingsRows,options}
