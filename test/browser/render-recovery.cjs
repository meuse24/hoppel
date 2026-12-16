const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 // Software raster keeps anti-aliasing stable when pixels are read back.
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--disable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>1)
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.evaluate(()=>document.fonts.ready)
  const results=await page.evaluate(()=>{
   levelRecords.highest=worlds.length
   mode='play';reset(42);outfit=1;shield=true
   // Simulate a browser discarding the pixels of a retained canvas.
   function lose(img){
    img.setAttribute('width',String(img.width))
    img.dispatchEvent(new Event('contextlost'))
    img.dispatchEvent(new Event('contextrestored'))
   }
   function face(){
    c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)
    bunny(100,160,1);c.restore()
    return c.getImageData(100,90,1,1).data[3]
   }
   const heads=[]
   const original=document.createElement.bind(document),buffers=[]
   document.createElement=(tag,...args)=>{
    const el=original(tag,...args)
    if(tag==='canvas')buffers.push(el)
    return el
   }
   for(const [clock,smile] of [[1,0],[.05,0],[2,1]]){
    t=clock;run.smile=smile
    face()
    buffers.splice(0).forEach(lose)
    heads.push(face())
   }
   for(const bird of [false,true]){
    const body=()=>{
     c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)
     enemy(100,160,bird);c.restore()
     return c.getImageData(100,130,1,1).data[3]
    }
    body();buffers.splice(0).forEach(lose)
    heads.push(body())
   }
   document.createElement=original
   function snapshot(){
    draw()
    return c.getImageData(0,0,canvas.width,canvas.height).data
   }
   function check(before,name){
    const after=snapshot()
    const index=after.findIndex((value,i)=>value!==before[i])
    if(index!==-1)throw Error(name+' changed pixel '+Math.floor(index/4))
   }
   for(let i=0;i<5;i++){
    reset(42);shield=true;magnet=5;points=500
    // A wing or hat touching the texture edge can be clipped in reflections.
    const clock=t
    for(const wave of [false,true])for(let phase=-6;phase<=6;phase++){
     t=Math.asin(phase/6)/12
     baby(0,0,.9,theme.id,0,false,wave)
    }
    t=clock
    for(const [key,img] of sprites){
     if(!key.startsWith('kid-'))continue
     const {width:w,height:h}=img
     const pixels=img.getContext('2d').getImageData(0,0,w,h).data
     for(let j=0;j<w*h;j++){
      if((j<w||j>=w*(h-1)||j%w===0||j%w===w-1)&&pixels[4*j+3])throw Error('Clipped '+key)
     }
    }
    const before=snapshot()
    for(const img of [...sprites.values(),...tiles.values(),hudCanvas,scoreImage])lose(img)
    check(before,'cache '+theme.id)
    lose(canvas)
    check(before,'screen '+theme.id)
    switchSeason()
   }
   points=500;z=-130;die();draw()
   return heads
  })
  await page.screenshot({path:'test/output/recovery-over.png'})
  assert.deepEqual(results,[255,255,255,255,255])
  await page.evaluate(()=>{
   mode='play';reset(42)
   saveLook=journalEvent=()=>{}
   for(let i=0;i<120*600;i++){
    demoJump();tick(1/120)
    if(mode!=='play')throw Error('run interrupted')
    if(i%60===0)draw()
    if(i%2400===0)canvas.dispatchEvent(new Event('contextrestored'))
   }
   if(run.level.number<=10)throw Error('endless mode not reached')
   if(routeBerries.size>4||run.trail.length>42||dust.length+unusedDust.length>60)throw Error('run buffers grew')
   if(session.items.length>500||clouds.length>100||session.lands.length>100)throw Error('route retained old objects')
  })
  await page.evaluate(async()=>{
   const owner={}
   await prepareWorldPreview(owner,theme)
   const image=owner.thumbnail
   if(!image?.width)throw Error('missing world preview')
   browserFeedback.levelStart()
   if(image.width||owner.thumbnail||owner.preview)throw Error('preview not released')
   const stale={}
   const loading=prepareWorldPreview(stale,theme)
   browserFeedback.levelStart()
   await loading
   if(stale.thumbnail||stale.preview)throw Error('late preview retained')
  })
  console.log('Face, both enemies, five worlds and 600 simulated seconds OK')
 }finally{await browser.close()}
})()
