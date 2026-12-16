import {book} from '../application/buddies.js'
import {rescued} from '../application/friends.js'
import {village,villageHearts} from '../application/village.js'
import {bondLevel} from '../domain/buddies.js'
import {goal} from '../domain/village.js'
import {portraitBuddy} from './buddies.js'
import {bunny} from './characters.js'
import {at,box,c,cos,end,gold,grad,ink,oval,path,pink,PI,sin,star,useContext,white} from './core.js'
import {baby} from './friends-view.js'

const places=[[450,166],[171,188],[737,183],[286,330],[623,330]]
const roofs=['#ed4266','#ff9835','#17af99','#f574ad','#9960dc']
function flower(x,y,color,s=1){
 at(x,y,0,s)
 for(let i=0;i<5;i++)oval(5*cos(i*1.257),5*sin(i*1.257),4,4,color)
 oval(0,0,3.8,3.8,gold)
 end()
}
function tree(x,y,s){
 at(x,y,0,s)
 box(-9,-70,18,70,6,'#ad6245','#794451',3)
 for(const [a,b,r] of [[-19,-60,29],[17,-64,30],[0,-89,29]]){
  oval(a,b,r,r,'#36ac79','#237e69',3)
  oval(a,b-6,r-2,r-5,'#8bd64f')
  oval(a-7,b-13,9,5,'#c8ee72',null,0,-.45)
 }
 for(const k of [-1,0,1])oval(k*22,k?-56:-87,6,7,'#ff5770','#a64254',2)
 end()
}
function meadow(t){
 box(0,0,900,380,0,grad(0,'#68dafa','#fff1c4',156))
 oval(630,54,38,38,'#fff093','#fff8c5',7)
 for(let i=0;i<5;i++){
  at((i*213+36+6*t)%1065-80,38+i%3*19,0,.8)
  box(-65,-6,130,22,12,white)
  oval(-25,-5,20,20,white);oval(9,-11,32,28,white);end()
 }
 for(let i=0;i<7;i++)oval(i*155,167,122,87+i%3*12,'#69ccac','#9ce5c0',6)
 path('M0 133 Q155 86 377 129 T900 115 V380 H0Z',grad(116,'#c9ee79','#75d86a',265))
 for(let i=0;i<120;i++){
  const x=i*157%900,y=142+i*83%238
  oval(x,y,4+i%6,2,i%2?'#75c966':'#def78d')
 }
 path('M315 385 Q474 303 450 158 M287 313 Q432 260 630 315 M166 175 Q450 271 740 171',null,'#e1ae6d',46)
 path('M315 385 Q474 303 450 158 M287 313 Q432 260 630 315 M166 175 Q450 271 740 171',null,'#ffdf9a',40)
 for(let i=0;i<9;i++)oval(430+sin(i*3)*12,183+i*17,8,3,'#fff0c1')
 for(const x of [30,271,347,549,839]){
  for(const y of [125,136])box(x,y,72,6,2,'#ffe4b2','#b87959',1.5)
  for(let i=0;i<4;i++)box(x+i*23,115,8,30,4,white,'#b87959',1.5)
 }
 for(const [x,y,s] of [[23,161,1.3],[81,144,.88],[301,137,.78],[575,146,.92],[851,161,1.18],[897,170,.94],[63,282,1.2],[848,273,1.32]])tree(x,y,s)
 oval(52,360,114,58,'#4abbb8','#ecf595',9)
 oval(52,357,109,48,'#70e1ed')
 for(let i=0;i<5;i++)oval(29+i*24,342+sin(t+i)*11,13,2,white)
 oval(60,347,22,10,'#45b878');flower(60,341,'#ff9cca',1.4)
 for(let i=0;i<44;i++)flower(i*127%900,346+i*19%48,[white,'#ff79ac','#b48dff'][i%3],.65+i%4*.19)
}
function windowPane(x,y){
 oval(x,y,13,13,'#fff899',ink,3)
 path('M'+(x-12)+' '+y+'h24 M'+x+' '+(y-12)+'v24',null,'#b47155',2)
}
function house(i,stage,color,t){
 const roof=roofs[color]
 box(-64,-84,128,84,17,grad(-82,'#fffce2','#ffcc92',84),ink,4)
 box(-68,-12,136,14,7,'#d6785b',ink,3)
 box(-17,-47,34,48,15,roof,ink,3)
 oval(8,-21,4,4,gold,ink,1.6)
 for(const k of [-1,1])windowPane(42*k,-35)
 if(i===4){
  at(17,-108,-.59)
  box(0,-10,58,20,6,'#ffbb48',ink,3);box(49,-15,12,30,5,'#6cdfff',ink,3);end()
  path('M-73 -66 Q-65 -134 0 -134 Q65 -134 73 -66Z',roof,ink)
  star(0,-98,1.55)
 }else if(i===1||i===3){
  box(-64,-104,128,45,12,roof,ink)
  for(let k=-4;k<=4;k++)box(k*16-8,-74,16,23,8,k%2?white:roof,ink,2)
  if(i===1){
   oval(0,-101,31,15,'#ffa541',ink,3,-.15)
   for(let k=-1;k<=1;k++){at(k*13,-104-k*2,.4);box(-2,-6,5,12,2,white);end()}
  }else flower(0,-101,white,2.1)
 }else{
  if(!i)for(const k of [-1,1]){
   oval(k*24,-117,12,28,white,ink,3,k*.18)
   oval(k*24,-117,6,20,'#ffb3bb',null,0,k*.18)
  }
  path('M-78 -67 Q-70 -107 0 -130 Q70 -107 78 -67 Q77 -50 52 -61 Q34 -52 18 -61 Q0 -53 -18 -61 Q-34 -52 -52 -61 Q-77 -50 -78 -67Z',roof,ink)
  path('M-60 -82 Q-48 -99 -20 -109',null,'#ffffff82',6)
  if(!i)path('M0 -77 C-40 -95 -9 -115 0 -97 C9 -115 40 -95 0 -77Z',white,ink,2)
  else{
   for(let k=0;k<4;k++){
    at(0,-86,t*.58+k*PI/2)
    box(-3,-65,7,65,3,'#985333',ink,2);box(-17,-68,18,46,5,white,ink,2)
    end()
   }
   oval(0,-86,10,10,gold,ink,3)
  }
 }
 if(stage===2){
  for(let k=-3;k<=3;k++)oval(k*20,-61+cos(k)*3,5,6,k%2?'#fff28d':'#fff8df',ink,1.5)
  for(const k of [-1,1]){
   oval(k*49,-9,25,11,'#45995b',ink,2)
   for(let j=-1;j<=1;j++)flower(k*49+j*14,-15+Math.abs(j)*4,j?white:pink,.86)
  }
  star(0,-34,.65)
 }
}
function plot(i,x,y,selected,t,burst){
 const {stage,paint}=village.houses[i],ready=villageHearts()>=goal(village,i)
 at(x,y)
 oval(0,0,91,21,'#357b564a',selected?white:null,5)
 if(stage)house(i,stage,paint,t)
 else{
  c.setLineDash([9,7]);oval(0,-5,75,22,'#ffebae96',white,3);c.setLineDash([])
  for(const k of [-1,1])flower(k*56,-7,k===1?'#ff8dac':white,1.4)
  box(-6,-46,12,43,4,'#de935c',ink,3)
  box(-34,-68,68,44,10,'#ffd289',ink,3)
 }
 if(!stage||ready){
  at(stage?64:0,(stage?-86:-47)+(ready?3*sin(4*t):0))
  oval(0,0,19,19,ready?'#089573':'#765287',white,3)
  if(ready)path('M0 -9V9 M-9 0H9',null,white,5)
  else{box(-6,-10,12,16,6,null,white,3);box(-10,-2,20,13,3,white);oval(0,4,2,3,ink)}
  end()
 }
 if(burst<1){
  c.globalAlpha=1-burst
  for(let k=0;k<10;k++)star(100*cos(k*2.51)*burst,-64+77*sin(k*2.51)*burst-33*burst,1.1,gold,k+burst)
 }
 end()
}
function paintVillage(canvas,selected,t,burst){
 const previous=c
 useContext(canvas.getContext('2d'));c.save()
 try{
  c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
  meadow(t)
  places.forEach(([x,y],i)=>plot(i,x,y,i===selected,t,i===selected?burst:1))
  bunny(450,305-5*Math.abs(sin(t*2)),.72,true)
  let n=0
  for(const [id,count] of Object.entries(rescued)){
   if(!count)continue
   baby(236+n*105,207+sin(n+t*2)*4,.78,id,0,false,true)
   n++
  }
  book.bond.forEach((m,i)=>{
   if(m===null)return
   at([388,515,131,771,211,695][i],(i<2?285:i<4?241:350)+4*sin(t*3+i),.08*sin(t*2+i),.85)
   portraitBuddy(i,bondLevel(m),t);end()
  })
 }finally{c.restore();useContext(previous)}
}
export {paintVillage,places}
