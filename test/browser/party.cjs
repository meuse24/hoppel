const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const p=await b.newPage({hasTouch:true,viewport:{width:1366,height:768}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3000)
  const url=pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href
  const state=async()=>JSON.parse(await p.evaluate(()=>render_game_to_text()))
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal((await state()).party,0)
  // Typing the word starts the party without inserting a coin.
  await p.keyboard.type('bunny')
  let s=await state()
  assert(s.party>19,'party starts from keyboard')
  await p.waitForFunction(()=>disco.currentTime>0&&song.paused)
  assert.equal(s.mode,'home');assert.equal(s.credit,false)
  await p.evaluate(()=>advanceTime(700))
  await p.screenshot({path:'test/output/party1366.png'})
  // The party keeps the demo away and then ends.
  await p.evaluate(()=>{disco.currentTime=19.5})
  await p.waitForFunction(()=>JSON.parse(render_game_to_text()).party===0)
  s=await state()
  assert.equal(s.party,0);assert.equal(s.mode,'home')
  // On QWERTZ, Y is on the physical KeyZ position.
  await p.keyboard.type('BuNn')
  await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'y',code:'KeyZ'})))
  assert((await state()).party>19,'party starts on QWERTZ')
  await p.waitForFunction(()=>disco.currentTime>0&&song.paused)
  // Five quick taps on the m24 badge start it on touch screens.
  for(const [width,height] of [[1366,768],[844,390]]){
   await p.setViewportSize({width,height})
   await p.goto(url)
   await p.evaluate(()=>document.fonts.ready)
   const badge=await p.evaluate(()=>{
    const b=partyBadge(),r=canvas.getBoundingClientRect()
    return {x:r.left+b.x*S,y:r.top+b.y*S}
   })
   for(let i=0;i<5;i++)await p.touchscreen.tap(badge.x,badge.y)
   s=await state()
   assert(s.party>19,'party starts from taps at '+width)
   await p.waitForFunction(()=>disco.currentTime>0&&song.paused)
   assert.equal(s.credit,false)
   await p.evaluate(()=>advanceTime(400))
   if(width===844)await p.screenshot({path:'test/output/party844.png'})
  }
  // Starting a run ends the party.
  await p.keyboard.press('Space');await p.keyboard.press('Space')
  await p.evaluate(()=>advanceTime(50))
  s=await state()
  assert.equal(s.mode,'play');assert.equal(s.party,0)
  await p.waitForFunction(()=>disco.paused&&!song.paused)
  assert.deepEqual(errors,[])
  console.log('Party easter egg OK')
 }finally{await b.close()}
})()
