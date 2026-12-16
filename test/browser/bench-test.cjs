// ?bench drives the regular game on a fixed route. Step frames by hand and
// check the report, the final game state and that nothing is stored.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:5217/'
const tv='Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0) SamsungBrowser/4.0 TV Safari/537.36'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const phone='Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36'
  for(const [query,userAgent,snow] of [['?bench',undefined,'Bitmap snow'],['?bench',phone,'Path snow'],['?bench',tv,'Bitmap snow'],['?bench&snow=bitmap',phone,'Bitmap snow'],['?bench&snow=path',tv,'Path snow']]){
   const p=await b.newPage({viewport:{width:960,height:540},userAgent}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{window.requestAnimationFrame=cb=>{window.step=cb;return 1}})
   await p.goto(url+query)
   await p.waitForFunction(()=>window.step,null,{polling:100})
   const result=await p.evaluate(()=>{
    let now=0
    for(let i=0;i<30;i++)step(now+=16.7)
    step(now+=2000)
    for(let i=1;i<=700;i++)step(now+=50)
    return {
     state:[mode,Math.round(dist*1000)/1000,Math.round(run.seconds*1000)/1000,score(),life,count,run.longest],
     title:document.querySelector('#report h2').textContent,
     stats:Array.from(document.querySelectorAll('#report dd'),e=>e.textContent),
     report:!document.querySelector('#report').hidden,store:Object.keys(localStorage)
    }
   })
   console.log(query,userAgent?'TV':'desktop',JSON.stringify(result))
   // The first gate now includes the 4.5-second Hoppel Express introduction.
   assert.deepEqual(result.state,['play',9085.526,25.5,6367,3,85,62])
   assert.equal(result.report,true)
   assert(result.title.startsWith(snow),result.title)
   assert.deepEqual(result.stats.slice(0,4),['20.0','20','50.0 ms','100.0 %'])
   assert.deepEqual(result.store,[])
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('Benchmark OK')
 }finally{await b.close()}
})()
