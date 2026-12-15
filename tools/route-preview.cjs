const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage({viewport:{width:1080,height:1392}})
 await p.addInitScript(()=>window.requestAnimationFrame=()=>1)
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.evaluate(async()=>{
  await bg.decode(); await document.fonts.ready
  const sheet=document.createElement('canvas')
  sheet.width=1080;sheet.height=1392
  const preview=sheet.getContext('2d')
  canvas.style.width='1850px';canvas.style.height='800px'
  resize()
  mode='play'
  patterns.forEach((section,id)=>{
   reset(42);items=[];clouds=[];lands=[[-500,50]]
   appendSection(id)
   X=20;dist=-15;z=0
   if(!section.gap)lands[0][0]=-1000
   world()
   const x=id%2*540,y=Math.floor(id/2)*232
   preview.drawImage(canvas,x,y,540,232)
   preview.fillStyle='white';preview.font='700 18px Pop'
   preview.fillText(id+1,x+15,y+25)
  })
  document.body.replaceChildren(sheet)
 })
 await p.screenshot({path:'test/output/routes.png'})
 }finally{await b.close()}
})()
