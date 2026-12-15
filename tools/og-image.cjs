// Renders the link preview (WhatsApp, Open Graph) from the Christmas title screen.
// Only the world and the logo are drawn, without buttons or HUD.
// $env:CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe'; node tools/og-image.cjs
const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1})
  await page.addInitScript(()=>{
   localStorage.hoppelLevels=JSON.stringify({highest:2})
   localStorage.hoppelSeason='christmas'
   window.requestAnimationFrame=()=>0
  })
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.evaluate(async()=>{
   await document.fonts.ready
   await document.querySelector('#sky-layer').decode()
  })
  await page.waitForTimeout(300)
  await page.evaluate(()=>{
   document.querySelector('#info').style.visibility='hidden'
   advanceTime(1200)
   c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.restore()
   world();logo()
  })
  const out='assets/og-christmas.jpg'
  await page.screenshot({path:out,type:'jpeg',quality:86})
  console.log(out,fs.statSync(out).size,'bytes')
 }finally{await browser.close()}
})()
