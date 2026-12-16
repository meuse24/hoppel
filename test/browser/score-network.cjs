const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const p=await b.newPage({viewport:{width:844,height:390}})
  await p.route('http://localhost:9200/**',route=>{
   const name=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(!/^(?:(?:src|assets)\/)?[a-z0-9.-]+$/.test(name)||!require('fs').existsSync(name))return route.abort()
   return route.fulfill({path:name})
  })
  let attempts=[],reply={scores:[{name:'Player',points:610,berries:0}],rank:1}
  await p.route('**/highscores.php',route=>{
   const req=route.request()
   if(req.method()==='POST'){
    attempts.push([req.url(),req.postDataJSON().id])
    if(attempts.length===1)return route.abort()
    if(attempts.length===2)return route.fulfill({status:429,json:{error:true}})
   }
   return route.fulfill({json:reply})
  })
  await p.goto('http://localhost:9200/')
  await p.evaluate(()=>{attract('play');points=610;die();draw()})
  await p.screenshot({path:'test/output/post-small.png'})
  assert.equal(attempts.length,0)
  await p.evaluate(()=>publishScore())
  assert.equal(await p.evaluate(()=>submission.status),'Retry post')
  assert.equal(await p.evaluate(()=>localStorage.popBest2),'610')
  await p.evaluate(()=>Promise.all([publishScore(),publishScore()]))
  assert.equal(attempts.length,2)
  assert.equal(await p.evaluate(()=>submission.status),'Try in 1 min')
  assert.equal(await p.evaluate(()=>localStorage.popBest2),'610')
  await p.evaluate(()=>publishScore())
  assert.equal(await p.evaluate(()=>submission.status),'Online rank 1')
  assert.deepEqual(attempts[1],attempts[2])
  assert.deepEqual(attempts[0],attempts[1])
  assert(attempts[0][0].endsWith('/highscores.php'))
  await p.evaluate(()=>advanceTime(4200))
  assert(await p.evaluate(()=>mode==='home'&&!credit))
  await p.reload()
  await p.evaluate(()=>showScores())
  await p.waitForFunction(()=>online!==null)
  const heading=()=>p.evaluate(()=>{
   const original=label,labels=[]
   label=(text,...args)=>{labels.push(text);original(text,...args)}
   try{draw()}finally{label=original}
   return labels[labels.indexOf('High Scores')+1]
  })
  assert.equal(await heading(),'Online Top 10   >')
  await p.keyboard.press('ArrowRight')
  assert.equal(await heading(),'On this device   >')
  assert.equal(await p.evaluate(()=>scores[0].points),610)
  await p.keyboard.press('ArrowRight')
  assert.equal(await heading(),'Online Top 10   >')
  for(const scores of [[null],[{name:'Lumi',points:4,berries:8}],Array(11).fill({points:15,name:'Lumi',berries:0})]){
   reply={scores,rank:null}
   await p.evaluate(()=>refreshScores())
   assert.equal(await heading(),'On this device')
  }
  await p.context().setOffline(true)
  await p.evaluate(()=>refreshScores())
  assert.equal(await heading(),'On this device')
  console.log('Retry, stable ID, online, device and offline scores OK')
 }finally{await b.close()}
})()
