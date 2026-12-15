import {H,at,box,end,grad,oval,path,white} from './core.js'

// Velvet Doom uses the same collision bounds and animation timing as the other worlds.
function batWing(side,angle){
 at(24*side,-30,side*angle,side,1)
 path('M0 0 Q10 -24 39 -23 Q29 -13 35 -3 Q24 -8 19 6 Q11 1 4 14Z','#281636','#e7b4ff',2.6)
 path('M4 5 Q15 -10 28 -15 M19 1 L22 -10',null,'#ae66de',2)
 end()
}
function velvetBow(x,y,angle,size=1,trim='#ff579e'){
 at(x,y,angle,size)
 for(const k of [-1,1]){
  at(0,0,0,k,1)
  path('M1 0 Q11 -16 24 -13 Q18 -5 23 3 Q13 1 13 10 L1 5Z','#271531',trim,2.5)
  end()
 }
 oval(0,0,10,9,white,'#311733',2)
 box(-5,4,10,8,2,white)
 for(const k of [-1,1])oval(k*4,0,2.7,3,'#301331')
 end()
}
function velvetCollar(){
 path('M-21 -38 Q0 -29 23 -38 L22 -28 Q0 -18 -21 -28Z','#21152e','#54244b',2)
 for(const k of [-16,-9,12,19])oval(k,-29-k*k*.011,2,2,white)
 at(2,-26)
 path('M0 8 C-18 -3 -5 -11 0 -5 C5 -11 18 -3 0 8Z','#ec1859','#fff1d2',2)
 end()
}
function velvetEnemy(bird){
 if(bird){
  for(const k of [-1,1]){
   at(k*19,-43,0,k,1)
   path('M-10 0 Q0 -21 14 -24 L11 4Z','#281631','#eac3ff',3)
   path('M-2 0 L10 -17 L7 0Z','#ff599c')
   end()
  }
 }else{
  path('M-22 -45 L-33 -63 L-19 -58 L-26 -73 L-9 -64 L-10 -81 L6 -65 L9 -76 L23 -49Z',grad(-80,'#ffb3cb','#f40053',30),'#ffe1ef',3)
 }
 box(-35,-51,70,48,22,grad(-51,'#663f92','#20162e',46),'#eac3ff',3)
 for(const k of [-1,1]){
  oval(k*14-3,-31,7,9,white)
  oval(k*14-5,-30,4,5,'#251232')
  oval(k*14-6,-32,1.5,2,white)
  oval(k*24-3,-19,5,3,'#ff669c')
 }
 path('M-14 -19 Q-4 -9 6 -19',null,'#ff83a8',2.4)
 path('M-13 -19 L-8 -18 L-11 -12Z M0 -18 L5 -19 L3 -12Z',white)
}
function velvetFloor(w){
 box(1,5,w-2,H,18,grad(10,'#4d245c','#150f28',115),'#160e23',4)
 for(let i=46;i<w-40;i+=90){
  at(i,44)
  path('M-32 160 V55 Q-32 24 0 4 Q32 24 32 55 V160Z','#180f2b','#764177',5)
  path('M-20 142 V55 Q-20 35 0 20 Q20 35 20 55 V142Z',grad(25,'#d72c73','#361442',95),'#0c0b21',4)
  path('M0 30 V144 M-20 63 H20 M-19 97 H20',null,'#2d173a',5)
  oval(0,50,10,10,'#ff6894','#391438',4)
  end()
 }
 box(-4,-4,w+8,40,14,grad(0,'#74256c','#21132d',37),'#130b24',4)
 box(-3,-6,w+6,15,7,grad(-6,'#fff5ff','#ff428c',14),'#ffb3db',2)
 for(let i=17;i<w-6;i+=32){
  oval(i,23,5,5,'#b098ca','#190d2b',2)
  oval(i-1,21,2.5,2,white)
 }
 for(let i=12;i+144<w;i+=144){
  for(let j=0;j<=16;j++){
   const u=j/16
   oval(i+144*u,36+114*u*(1-u),6,3,null,j%2?'#966baf':'#e0c3ef',2,.65-1.3*u)
  }
  at(i+72,67,0,1.6)
  path('M0 8 C-18 -3 -5 -11 0 -5 C5 -11 18 -3 0 8Z','#e9185d','#ff95bb',1.5)
  end()
 }
}
function velvetCloud(w){
 box(0,0,w,36,16,'#3b214e','#ebadff',3)
 for(let i=20;i<w-10;i+=31)oval(i,27,17,13,'#713c95','#f2bbff',2)
 box(0,-2,w,29,14,grad(-2,'#fff7ff','#d9a5ff',29))
 for(const k of [-1,1])oval(w/2+k*18,16,5,2,'#ff73a7')
 path('M12 5 H44 M56 5 H64',null,white,3)
}

export {batWing,velvetBow,velvetCloud,velvetCollar,velvetEnemy,velvetFloor}
