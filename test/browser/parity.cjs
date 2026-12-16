// Deterministic render snapshots of the production game. Record before a
// refactor, compare afterwards: node test/browser/parity.cjs record | node test/browser/parity.cjs check
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto')
const file='test/parity-baseline.json',mode=process.argv[2]||'check'
const url=process.argv[3]||'http://127.0.0.1:5217/'
const devices={
 desktop:{viewport:{width:1280,height:720}},
 tv:{viewport:{width:1920,height:1080},userAgent:'Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/4.0 Chrome/76.0.3809.146 TV Safari/537.36'},
 phone:{viewport:{width:844,height:390},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 14; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'}
}
;(async()=>{
 // Software raster keeps anti-aliasing reproducible between runs.
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--disable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
 const shots={}
 try{
  for(const [device,options] of Object.entries(devices))for(const world of ['christmas','classic','blossom','dream','velvet']){
   const p=await b.newPage(options),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(world=>{
    let s=12345;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
    let clock=1000;performance.now=()=>clock;window.setClock=ms=>{clock=ms}
    window.requestAnimationFrame=()=>0
    localStorage.hoppelLevels=JSON.stringify({highest:5})
    localStorage.hoppelSeason=world
   },world)
   await p.goto(url)
   await p.evaluate(()=>Promise.all([document.fonts.ready,document.fonts.load('700 36px Pop'),...[...document.images].map(i=>i.decode().catch(()=>{}))]))
   await p.evaluate(()=>new Promise(r=>setTimeout(r,300)))
   const snap=async name=>{
    const data=await p.evaluate(()=>{
     const state=JSON.parse(render_game_to_text());delete state.fps
     const sky=document.querySelector('#sky-layer')
     return {png:document.querySelector('canvas').toDataURL(),state,sky:sky&&[sky.style.transform,sky.style.width,sky.style.height,sky.getAttribute('src').replace(/^assets\//,'')]}
    })
    shots[device+'/'+world+'/'+name]=crypto.createHash('sha256').update(data.png+JSON.stringify(data.state)+JSON.stringify(data.sky)).digest('hex').slice(0,16)+' '+data.state.mode+(data.state.settings?'+settings':'')+(data.state.board?'+board':'')
   }
   const step=async(ms,n=1)=>{for(let i=0;i<n;i++)await p.evaluate(ms=>{setClock(performance.now()+ms);advanceTime(ms)},ms)}
   await step(16,5);await snap('home')
   await p.keyboard.press('KeyE');await step(16);await snap('settings')
   await p.keyboard.press('KeyE')
   await p.keyboard.press('KeyH');await step(16);await snap('scores')
   await p.keyboard.press('KeyH')
   await step(16,60);await snap('home-later')
   await p.keyboard.press('Space');await step(16,3)
   await p.keyboard.press('Space');await step(16,30);await snap('play-start')
   for(let i=0;i<8;i++){await p.keyboard.press('Space');await step(16,20)}
   await snap('play-jumps')
   await p.keyboard.press('KeyP');await step(16);await snap('pause')
   await p.keyboard.press('KeyP')
   await step(16,700);await snap('play-long')
   await step(50,600);await snap('end')
   if(errors.length)throw Error(device+'/'+world+': '+errors.join(' | '))
   await p.close()
  }
 }finally{await b.close()}
 if(mode==='record'){fs.writeFileSync(file,JSON.stringify(shots,null,1));console.log('Recorded',Object.keys(shots).length,'snapshots')}
 else{
  const base=JSON.parse(fs.readFileSync(file,'utf8'))
  const diff=Object.keys({...base,...shots}).filter(k=>base[k]!==shots[k])
  if(diff.length){console.log('DIFFERENT',diff.length+'/'+Object.keys(base).length);for(const k of diff)console.log(' ',k,base[k],'->',shots[k]);process.exitCode=1}
  else console.log('Identical',Object.keys(base).length,'snapshots')
 }
})()
