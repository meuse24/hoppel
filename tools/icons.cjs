const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 const p=await b.newPage()
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 for(const [name,size,mask] of [['icon-192',192],['icon-512',512],['apple-touch-icon',180],['maskable',512,true]]){
 const data=await p.evaluate(({size,mask})=>{
  const icon=document.createElement('canvas')
  icon.width=icon.height=size
  const previous=c
  c=icon.getContext('2d')
  c.scale(size/512,size/512)
  c.lineCap=c.lineJoin='round'
  box(0,0,512,512,0,grad(0,'#4952ce','#f7aedd',470))
  for(let i=0;i<7;i++)oval(i*86,519,83,60+27*cos(i*2),white)
  star(81,132,2.4,gold,-.3);star(426,212,2.8,gold,.3)
  star(378,62,1.3,white);star(53,296,1.3,white)
  t=.6
  bunny(256,mask?429:493,mask?2.38:3.04)
  c=previous
  return icon.toDataURL().split(',')[1]
 },{size,mask})
 fs.writeFileSync('assets/'+name+'.png',Buffer.from(data,'base64'))
 }
 await b.close()
})()
