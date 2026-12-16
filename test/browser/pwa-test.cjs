const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {assets:releaseAssets}=require('../../tools/assets.cjs')
let changed=false,broken=false
const upgrade=['1','2'].includes(process.env.UPGRADE)
const previous=process.env.UPGRADE==='2'?'archive/backup-loops/dist/':'archive/backup-1x/release/'
const server=http.createServer((req,res)=>{
 let file=req.url.split('?')[0].replace(/^\/game\//,'')||'index.html'
 const dir=upgrade&&!changed?previous:'dist/'
 if(!/^[a-z0-9.-]+$/.test(file)||!fs.existsSync(dir+file)||file.endsWith('.php')){res.writeHead(404);res.end();return}
 let data=fs.readFileSync(dir+file)
 if(broken&&file==='dream.mp3'){res.writeHead(503);res.end();return}
 if(broken&&file==='sw.js')data=Buffer.from(data.toString().replace('VERSION="','VERSION="broken-'))
 if(!upgrade&&changed&&file==='sw.js')data=Buffer.from(data.toString().replace('VERSION="','VERSION="test-'))
 if(!upgrade&&changed&&file==='index.html')data=Buffer.from(data.toString().replace('<title>','<title>Updated '))
 const type={js:'text/javascript',html:'text/html',png:'image/png',jpg:'image/jpeg',webp:'image/webp',webmanifest:'application/manifest+json',mp3:'audio/mpeg',ttf:'font/ttf'}[file.split('.').pop()]
 res.writeHead(200,{'Content-Type':type});res.end(data)
})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/game/'
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.Audio=new Proxy(Audio,{construct(target,args){
   const el=new target(...args)
   if(!window.gameAudio)window.gameAudio=el
   return el
  }})
 })
 await p.goto(url)
 await p.waitForFunction(()=>navigator.serviceWorker.controller)
 const release=()=>p.locator('meta[name=release]').getAttribute('content')
 const initial=await release()
 const saved={popBest2:'711',popScores2:'[{"name":"Sky","points":711}]',popTotal:'350',popLook:'1',hoppelSeason:'classic'}
 await p.evaluate(saved=>Object.assign(localStorage,saved,{hoppelLevels:JSON.stringify({highest:5})}),saved)
 const session=await p.context().newCDPSession(p)
 console.log(await session.send('Page.getInstallabilityErrors'))
 await p.waitForTimeout(600)
 await p.screenshot({path:'test/output/pwa.png'})
 await p.context().setOffline(true)
 await p.reload()
 assert.equal(await p.title(),'m24 Hoppelpop')
 async function checkOffline(){
 const paths=await p.evaluate(async()=>{
  const cache=await caches.open((await caches.keys())[0])
  return (await cache.keys()).map(req=>new URL(req.url).pathname.split('/').pop())
 })
 await p.evaluate(async()=>{
  const read=range=>fetch('./party.mp3',{headers:{Range:range}})
  const end=await read('bytes=-32')
  if(end.status!==206||(await end.arrayBuffer()).byteLength!==32)throw Error('offline suffix')
  const beyond=await read('bytes=999999999-')
  if(beyond.status!==416||!beyond.headers.has('content-range'))throw Error('unsatisfied range')
  const invalid=await read('bytes=-')
  if(invalid.status!==200)throw Error('malformed range')
 })
 const assets=['index.html','game.js',...releaseAssets]
 assert.deepEqual(paths.sort(),assets.sort())
 await p.keyboard.press('Space')
 for(const id of ['christmas','dream','blossom','velvet','classic']){
  await p.keyboard.press('c')
  assert.equal(await p.evaluate(()=>localStorage.hoppelSeason),id)
  const audio={christmas:'snow',classic:'sky',velvet:'velvet-doom'}[id]||id
  await p.evaluate(async audio=>{
   const url='./'+audio+'.mp3'
   const response=await fetch(url,{headers:{Range:'bytes=0-127'}})
   if(response.status!==206||(await response.arrayBuffer()).byteLength!==128)throw Error('audio range')
   if(!gameAudio.loop||gameAudio.src!==new URL(url,location.href).href)throw Error('wrong soundtrack')
  },audio)
  await p.waitForFunction(()=>!gameAudio.paused&&gameAudio.currentTime>.1&&Number.isFinite(gameAudio.duration))
  await p.evaluate(()=>{gameAudio.currentTime=gameAudio.duration-.3})
  await p.waitForFunction(()=>gameAudio.currentTime<3&&gameAudio.currentTime>.05&&!gameAudio.paused)
  await p.evaluate(async audio=>{
   if(gameAudio.error)throw Error(audio+' playback failed')
  },audio)
  await p.screenshot({path:'test/output/offline-'+id+'.png'})
 }
 console.log('Offline worlds, range requests and audio OK')
 }
 if(!upgrade)await checkOffline()
 else await p.keyboard.press('Space')
 await p.waitForTimeout(500);await p.keyboard.press('Space')
 await p.waitForTimeout(450);await p.screenshot({path:'test/output/offline.png'})
 assert.deepEqual(errors,[])
 if(process.argv[2])return
 changed=true
 await p.context().setOffline(false)
 await p.evaluate(async()=> (await navigator.serviceWorker.ready).update())
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting)
 assert(await p.locator('#install').isHidden())
 assert.equal(await p.title(),'m24 Hoppelpop')
 await p.reload()
 await p.getByText('Update now').waitFor()
 await p.screenshot({path:'test/output/update.png'})
 await p.getByText('Update now').click()
 if(upgrade){
  await p.waitForFunction(old=>document.querySelector('meta[name=release]')?.content!==old,initial)
  assert.notEqual(await release(),initial)
  await p.context().setOffline(true)
  await p.reload()
  await checkOffline()
 }else await p.waitForFunction(()=>document.title==='Updated m24 Hoppelpop')
 for(const [key,value] of Object.entries(saved)){
  const actual=await p.evaluate(k=>localStorage[k],key)
  if(key==='popTotal')assert(+actual>=+value)
  else assert.equal(actual,value)
 }
 assert.equal(await p.evaluate(async()=>(await caches.keys()).length),1)
 if(!upgrade){
  // Fail a late batch after the new cache has already received the app files.
  broken=true
  const state=await p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const outcome=new Promise(resolve=>reg.addEventListener('updatefound',()=>{
    const worker=reg.installing
    worker.addEventListener('statechange',()=>{if(worker.state!=='installing')resolve(worker.state)})
   },{once:true}))
   await reg.update()
   return Promise.race([outcome,new Promise(resolve=>setTimeout(()=>resolve('timeout'),10000))])
  })
  assert.equal(state,'redundant')
  assert.equal(await p.evaluate(async()=>(await caches.keys()).length),1)
  await p.context().setOffline(true)
  await p.reload()
  assert.equal(await p.title(),'Updated m24 Hoppelpop')
  console.log('Failed update removed, previous version still offline')
 }
 assert.deepEqual(errors,[])
 console.log('Update OK')
 }finally{await b.close();server.close()}
})()
