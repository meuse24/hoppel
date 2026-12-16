const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const p=await b.newPage({hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3000)
  const file=process.argv[2]||'index.html'
  await p.goto(/^https?:/.test(file)?file:pathToFileURL(require('node:path').resolve(file)).href,{timeout:30000})
  await p.evaluate(()=>document.fonts.ready)
  const current=()=>p.locator('#guide [aria-selected=true]').textContent()
  const overflow=[]
  for(const [width,height] of [[636,234],[568,320],[320,568],[667,375],[844,390],[390,844],[1366,768],[640,300],[600,360],[360,640],[768,1024],[1024,520]]){
   await p.setViewportSize({width,height})
   await p.tap('#info')
   assert.equal(await current(),'Play')
   for(const id of ['play','items','levels','worlds','friends','keys','info','credits']){
    await p.tap('#tab-'+id)
    assert(await p.locator('#help-'+id).isVisible())
    const delta=await p.locator('#guide').evaluate(g=>[g.scrollWidth-g.clientWidth,g.scrollHeight-g.clientHeight])
    if(delta.some(n=>n>1))overflow.push({width,id,delta})
    if([636,568,320,1366].includes(width))await p.screenshot({path:'test/output/guide-'+id+width+'.png'})
   }
   await p.keyboard.press('ArrowRight')
   assert.equal(await current(),'Play')
   await p.keyboard.press('ArrowLeft')
   assert.equal(await current(),'Credits')
   await p.keyboard.press('Escape')
   assert(await p.locator('#guide').isHidden())
  }
  assert.equal(await p.locator('.world-list [data-state=next]').textContent(),'ChristmasClear Level 1')
  assert.match(await p.locator('#guide-look').textContent(),/Mint.*0 of 100/)
  assert.equal(await p.locator('#guide-friends').textContent(),'0 of 6 friends · Egg in 20 m')
  await p.evaluate(()=>Object.assign(localStorage,{hoppelLevels:JSON.stringify({highest:5}),popTotal:350}))
  await p.reload({timeout:30000})
  await p.waitForSelector('#info',{state:'visible'})
  for(const name of ['Christmas','Dreamland','Cherry Blossom','Velvet Doom','Classic']){
   await p.keyboard.press('c')
   await p.keyboard.press('i')
   await p.click('#tab-levels')
   assert.equal(await p.locator('.world-list [data-state=open]').count(),4)
   assert.match(await p.locator('#guide-look').textContent(),/Golden Bunny.*Level 10/)
   assert.equal(await p.locator('#guide figcaption').textContent(),name)
   await p.keyboard.press('Escape')
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(overflow,[])
  console.log('Guide touch, keyboard and layout OK')
 }finally{await b.close()}
})()
