const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage()
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const result=await p.evaluate(()=>{
 const seed=42,inputs=[84,190,276,388,476,632,752,968],hits=[],times=[]
 let q=seed
 Math.random=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296)
 action();action();reset(seed)
 let i=0
 for(;i<7200&&mode==='play';i++){
  if(inputs.includes(i))jump()
  const lives=life
  tick(1/120)
  if(life<lives)hits.push([i,run.cause])
  if(i%2===0){const start=performance.now();draw();times.push(performance.now()-start)}
 }
 return {seed,inputs,hits,seconds:i/120,count,points:score(),drawMs:times}
 })
 if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(result))
 assert.deepEqual(result.hits,[[970,'spike'],[1170,'blob'],[1603,'gap']])
 assert.equal(result.count,40)
 assert.equal(result.points,1338)
 delete result.drawMs;console.log(result)
 }finally{await b.close()}
})()
