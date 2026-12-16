import {book,chooseBuddy,notice,saved} from '../application/buddies.js'
import {session,run} from '../application/session.js'
import {names,bowDistance,crownDistance,bondLevel,searchDistance,hatchDistance} from '../domain/buddies.js'
import {gentle} from '../infrastructure/preferences.js'
import {at,end,c,oval,path,star,pill,label,ink,white,pink,gold,sin,cos,useContext,benchmark,X,Y,H,W,hud} from './core.js'

const colors=['#ffdb54','#fffbf6','#ff975c','#5263aa','#71e1cf','#fffaff']
const accents=['#ff923f','#504267','#fff1d6','#fffaff','#ffe888','#d2aff2']
function portraitBuddy(id,level,t=0){
 const fur=colors[id],trim=accents[id],wave=sin(t*8)
 const chick=id===0,panda=id===1,fox=id===2,bird=id===3,dragon=id===4,sheep=id===5
 const nap=panda&&t%7>5.5
 if(dragon)for(const k of [-1,1]){
  at(22*k,3,wave*.3,k,1)
  path('M0 0 Q8 -18 19 -16 L17 0 Q9 -4 5 7Z','#c7a5ff',ink,2)
  end()
 }
 for(const k of [-1,1]){
  oval(k*11,21+k*wave*2,8,5,chick||bird?'#ff9b40':panda?trim:fur,ink,2)
  at(k*15,-14,0,k,1)
  if(fox||dragon){
   path('M-12 -3 Q9 -30 11 -17 L10 8Z',dragon?trim:fur,ink,2.5)
   if(fox)path('M-6 -4 L6 -15 L7 3Z','#ffcad1')
  }
  if(panda)oval(4,-6,9,9,trim,ink,2)
  if(sheep)oval(11,7,10,6,trim,ink,2,.4)
  end()
 }
 oval(0,0,27,24,fur,ink,2.6)
 if(sheep){
  for(let i=0;i<12;i++)oval(23*cos(i*.524),20*sin(i*.524),8,8,fur,ink,2)
  oval(0,0,26,23,fur)
  oval(0,3,21,17,trim)
 }
 if(chick)path('M-6 -22 Q-14 -36 1 -28 Q14 -36 6 -22',fur,ink,2)
 if(fox||bird)for(const k of [-1,1])oval(k*9,6,13,16,trim,null,0,k*.46)
 if(dragon)oval(0,11,15,9,trim)
 for(const k of [-1,1]){
  if(panda)oval(k*11,-1,8,10,trim,null,0,-k*.45)
  oval(k*16,7,5,3,'#ff93ad')
  if(nap||t%4>3.86){
   at(k*10,0)
   path('M-4 0 Q0 4 4 0',null,panda?white:ink,2)
   end()
  }else{
   oval(k*10,-1,4,5,ink)
   oval(k*10-1,-3,1.65,1.65,white)
  }
 }
 if(chick||bird)path('M-6 5 Q0 0 6 5 Q0 14 -6 5Z','#ffa037',ink,1.6)
 else{
  oval(0,4,3,2,ink)
  path('M-5 7 Q-2 11 0 6 Q2 11 5 7',null,ink,1.6)
 }
 if(fox){
  at(-20,17,t%6>5?1.05:wave*.14)
  path('M0 0 Q-25 5 -19 -32 Q3 -25 0 0Z',fur,ink,2)
  path('M-18 -30 Q-19 -22 -17 -16 L-12 -19 L-8 -17 L-7 -23Z',trim)
  end()
 }
 if(nap)label('z',29,-22,17,ink,white,3)
 if(dragon&&t%5>4)for(let i=0;i<3;i++)star(30+i*7,8-i*8,.55,[pink,gold,'#70bcff'][i])
 if(level){
  path('M0 22 Q-17 10 -13 29 L0 24 Q17 34 13 16Z',pink,ink,1.7)
  oval(0,23,4,4,gold,ink,1.6)
 }
 if(level===2){
  path('M-11 -22 L-15 -36 L-5 -31 L0 -41 L6 -31 L15 -36 L11 -22Z',gold,ink,2)
  oval(0,-29,3,3,pink)
 }
}
function egg(progress){
 path('M0 -28 C20 -28 35 26 0 26 C-35 26 -20 -28 0 -28Z','#fff2c7',ink,2.8)
 oval(-10,9,6,7,'#ff83ae')
 oval(10,14,4,4,'#a780e9')
 oval(5,-13,5,5,'#61d6c6')
 if(progress>.45)path('M-17 -6 L-8 -1 L-4 -6 L1 0'+(progress>.77?' L7 -4 L12 1 L19 -3':''),null,ink,2.4)
}
function drawCompanion(hop){
 if(benchmark||!['play','pause'].includes(session.mode)||run.finish||run.rescue?.sky)return
 const t=gentle?0:session.t,id=book.active
 const ahead=(searchDistance(book.count)-book.meters)*40
 if(book.count<names.length&&ahead>0&&ahead<W-X+30){
  const approach=Math.max(0,1-ahead/300)
  at(X+ahead,Y-155-approach*(hop-65)+6*sin(t*5),.15*sin(t*6),.86)
  egg(0);star(24,-20,.8,gold,t);end()
 }
 if(id===null)return
 const level=bondLevel(book.bond[id]),slide=id===3&&!run.level.friends&&hop===0
 const bob=sin(t*6),round=id===5&&hop>0?1.15:1
 at(X-92,Y-hop-(slide?26:115)+bob*7,slide?.45:id===0?.26*bob:.08*bob,.83*round)
 portraitBuddy(id,level,t)
 if(level===2&&t%3<1){
  at(-30,-25-t%3*18,0,.43)
  path('M0 19 C-39 -7 -12 -27 0 -12 C12 -27 39 -7 0 19',pink,white,3);end()
 }
 end()
}
function journey(){
 const search=searchDistance(book.count)
 if(book.count===names.length)return 'All friends found!'
 if(book.meters<search)return 'Egg in '+Math.ceil(search-book.meters)+' m'
 return 'Hatch in '+Math.ceil(search+hatchDistance(book.count)-book.meters)+' m'
}
function buddyHud(){
 if(benchmark||session.mode!=='play'||run.finish||run.rescue?.sky)return
 const elapsed=notice?session.t-notice.start:3
 const hatch=elapsed<2.6&&notice.kind==='hatch'
 const progress=(book.meters-searchDistance(book.count))/hatchDistance(book.count)
 if(!hatch&&elapsed>=2.6&&(progress<0||book.count===names.length))return
 const bond=elapsed<2.6&&notice.kind==='bond'
 const text=hatch?'Hi, '+names[notice.id]+'!':bond?(bondLevel(book.bond[notice.id])===2?'Best friends!':'Bow earned!'):elapsed<1.5?'Egg found!':journey()
 const scale=Math.min(hud,1.4)
 at(W-126*scale,H-40*scale,0,scale)
 pill(0,0,214,51,'#583378')
 const t=gentle?0:session.t
 at(-78,hatch&&!gentle?-16*Math.abs(sin(elapsed*6)):0,.14*sin(t*13),hatch?1.05:.77)
 if(hatch||bond){
  portraitBuddy(notice.id,bondLevel(book.bond[notice.id]),t)
  for(const k of [-1,1])star(k*26,-24,.72,gold,t)
  if(hatch&&!gentle&&elapsed<.62){
   at(0,elapsed*65,elapsed,.95)
   path('M-23 0 L-12 6 L-4 -3 L6 5 L20 -2 Q18 28 0 28 Q-22 26 -23 0Z','#fff2c7',ink,2)
   end()
  }
 }else egg(progress)
 end()
 label(text,23,0,21,white)
 end()
}
for(const label of document.querySelectorAll('[data-bow]'))label.textContent=bowDistance
for(const label of document.querySelectorAll('[data-crown]'))label.textContent=crownDistance
const album=document.querySelector('#buddies')
const cards=names.map((name,id)=>{
 const button=document.createElement('button'),image=document.createElement('canvas')
 image.width=200;image.height=180
 image.setAttribute('aria-hidden','true')
 image.addEventListener('contextrestored',()=>{if(album.open)refreshAlbum()})
 const title=document.createElement('strong'),detail=document.createElement('span')
 button.type='button'
 button.append(image,title,detail)
 button.onclick=()=>{chooseBuddy(id);refreshAlbum()}
 album.querySelector('section').append(button)
 return {button,image,title,detail}
})
function refreshAlbum(){
 album.querySelector('output').textContent=book.count+' / '+names.length+'   ·   '+journey()+(saved?'':' · Session only')
 cards.forEach(({button,image,title,detail},id)=>{
  const m=book.bond[id],locked=m===null,level=bondLevel(m)
  button.disabled=locked
  button.setAttribute('aria-pressed',String(id===book.active))
  title.textContent=locked?'???':names[id]+(id===book.active?' ✓':'')
  detail.textContent=locked?'Unhatched':level===2?'Best friends':Math.floor(m)+' / '+(level?crownDistance:bowDistance)+' m'
  const previous=c
  useContext(image.getContext('2d'))
  try{
   c.clearRect(0,0,200,180)
   at(100,105,0,2.35)
   c.lineJoin='round'
   portraitBuddy(id,level)
   if(locked){
    c.globalCompositeOperation='source-in'
    c.fillStyle='#a393bc';c.fillRect(-50,-50,100,100)
   }
   end()
  }finally{useContext(previous)}
 })
}
function openAlbum(){
 session.idleTime=0
 refreshAlbum()
 album.showModal()
 album.scrollTop=0
}
album.onclose=()=>{session.idleTime=0}
export {album,openAlbum,drawCompanion,buddyHud,egg,journey,portraitBuddy}
