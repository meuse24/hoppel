const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const url=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve('dist/index.html')).href
 if(process.env.SLOW)await p.route('**/welt.webp',async route=>{
  await new Promise(resolve=>setTimeout(resolve,2400))
  await route.continue()
 })
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.title(),'m24 Hoppelpop')
 const {version}=require('../../package.json')
 assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),version)
 assert.equal(await p.locator('#help-credits h2').textContent(),'Credits · '+version)
 await p.keyboard.press('Space')
 await p.waitForTimeout(500)
 await p.keyboard.press('Space')
 await p.waitForTimeout(700)
 await p.keyboard.press('Space')
 await p.waitForTimeout(450)
 if(process.env.SLOW)await p.screenshot({path:'test/output/loading.png'})
 await p.waitForLoadState('load')
 await p.waitForTimeout(300)
 if(process.argv[2])assert(await p.evaluate(()=>{
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
  const sky=document.querySelector('#sky-layer')
  return sky?.naturalWidth>0&&sky.getBoundingClientRect().width>=innerWidth&&
   getComputedStyle(sky).visibility==='visible'&&ctx.getImageData(5,5,1,1).data[3]===0
 }))
 await p.screenshot({path:process.argv[2]?'test/output/live.png':'test/output/release.png'})
 assert.deepEqual(errors,[])
 assert(await p.evaluate(()=>!!document.fullscreenElement&&!window.advanceTime))
 console.log('OK',p.url())
 }finally{await b.close()}
})()
