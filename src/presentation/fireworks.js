import {PI,W,at,c,cos,end,oval,sin,star,tableScale,white} from './core.js'

const colors=['#ff397c','#ffad17','#21c2b9','#9953ef','#ff7160']
function burst(x,y,size,t,index){
 if(t<0||t>1.18)return
 at(x,y,0,size)
 const color=colors[index]
 if(t<.25){
  const rise=1-t*4
  for(let i=0;i<7;i++){
   c.globalAlpha=1-i/7
   oval(-12*rise,86*rise*rise+i*4,4-i*.45,5-i*.45,color)
  }
  star(-12*rise,86*rise*rise,.76,color,t*7)
 }else{
  const age=(t-.25)/.93
  const spread=1-(1-age)**3
  for(let i=0;i<20;i++){
   const angle=i*PI/10+index*.47
   const radius=(i%2?54:89)+9*sin(i*8)
   const dx=cos(angle)*radius,dy=sin(angle)*radius
   const fill=i%3?color:colors[(index+1+i%4)%colors.length]
   for(let j=3;j>=0;j--){
    const r=spread*(1-j*.064)
    const px=dx*r,py=dy*r+age*age*42
    c.globalAlpha=Math.min(1,(1-age)*2)*(1-j*.22)
    if(!j&&i%4===0)star(px,py,.82-age*.37,fill,angle+age*2)
    else oval(px,py,4-j*.65,4-j*.65,fill,j?null:white,1)
   }
  }
 }
 end()
}

// Keep the bursts in the margins, or in the free ends of the wide header.
function scoreFireworks(t,m,top,half){
 if(t>2.25)return
 const gap=W/(2*tableScale)-half
 const wide=half>300
 for(const side of [-1,1]){
  const delay=side<0?0:.22
  if(!wide&&gap>=195){
   const offset=half+Math.min(190,gap*.48)
   burst(m+side*offset,top+192,1.15,t-delay,side<0?0:2)
   burst(m+side*(offset+32),top+356,.8,t-delay-.52,side<0?3:4)
  }else if(wide)burst(m+side*310,top+69,.55,t-delay,side<0?0:3)
  const start=wide||gap>=195?.78:.05
  burst(m+side*(wide?410:212),top+52,wide?.67:.52,t-start-delay,side<0?2:0)
 }
}
export {scoreFireworks}
