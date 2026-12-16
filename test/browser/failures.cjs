const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')

;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--disable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
 try{
  const p=await b.newPage({reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  await p.addInitScript(()=>{
   localStorage.popScores2='[null,{"points":50,"name":"Sky","berries":{}}]'
   localStorage.popTotal='NaN'
   window.AudioContext=class{
    createOscillator(){throw Error('audio unavailable')}
   }
   HTMLMediaElement.prototype.play=()=>{throw Error('play unavailable')}
   window.requestAnimationFrame=()=>1
  })
  await p.goto(pathToFileURL(resolve('index.html')).href)
  const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()))
  assert.equal((await state()).total,0)
  assert.deepEqual((await state()).scores,[{points:50,name:'Sky',berries:null}])
  for(const [key,selector] of [['a','#buddies canvas'],['v','#village canvas']]){
   await p.keyboard.press(key)
   const restored=await p.locator(selector).first().evaluate(canvas=>{
    const before=canvas.toDataURL()
    canvas.setAttribute('width',String(canvas.width))
    const blank=canvas.toDataURL()
    canvas.dispatchEvent(new Event('contextrestored'))
    return before!==blank&&canvas.toDataURL()===before
   })
   assert(restored,selector)
   await p.keyboard.press(key)
  }
  await p.waitForFunction(()=>document.querySelector('#village canvas').width===0,null,{polling:50})
  await p.keyboard.press('v')
  assert.equal(await p.locator('#village canvas').evaluate(el=>el.width),1800)
  await p.keyboard.press('v')
  await p.keyboard.type('bunny')
  assert((await state()).party>0)
  await p.evaluate(()=>{
   Object.defineProperties(disco,{currentTime:{value:1,writable:true},paused:{value:false},duration:{value:20}})
   advanceTime(20500)
  })
  assert.equal((await state()).party,0)
  await p.keyboard.press('Space')
  await p.keyboard.press('Space')
  await p.evaluate(()=>advanceTime(150))
  assert.equal((await state()).mode,'play')
  assert.deepEqual(errors,[])
  console.log('Damaged saves, dialog graphics, unavailable audio and stalled music OK')
 }finally{await b.close()}
})()
