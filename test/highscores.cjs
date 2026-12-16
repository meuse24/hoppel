// Run only a disposable copy of the PHP endpoint, with no production data.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {setTimeout:delay}=require('node:timers/promises')
const local=path.join(process.env.LOCALAPPDATA||'','Programs','php-8.4','php.exe')
const php=process.env.PHP_BINARY||(fs.existsSync(local)?local:'php')

async function check(){
 const server=require('node:net').createServer()
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const address='127.0.0.1:'+server.address().port
 await new Promise(resolve=>server.close(resolve))
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hoppel-scores-'))
 fs.copyFileSync('highscores.php',path.join(dir,'highscores.php'))
 const child=spawn(php,['-n','-S',address],{cwd:dir,windowsHide:true,stdio:'ignore'})
 try{
  await once(child,'spawn')
  const url='http://'+address+'/highscores.php'
  const post=body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const entry=n=>({name:'Lumi',id:String(n).padStart(32,'0'),points:100+n,berries:5})
  for(let i=0;i<60;i++){
   try{if((await fetch(url)).ok)break}catch{}
   await delay(50)
  }
  assert.deepEqual((await (await fetch(url)).json()).scores,[])
  assert.equal((await post({...entry(1),berries:100})).status,422)
  assert.equal((await post({...entry(1),extra:'x'.repeat(1024)})).status,413)
  for(let i=1;i<=12;i++){
   const result=await (await post(entry(i))).json()
   assert.equal(result.rank,1)
   assert.equal(result.scores.length,Math.min(i,10))
   assert.equal(result.scores[0].id,undefined)
  }
  assert.equal((await post(entry(13))).status,429)
  assert.equal((await post(entry(12))).status,200)
  assert.equal((await post({...entry(12),points:777})).status,409)
  const rate=path.join(dir,'.hoppel-rate-v1.php')
  const data=fs.readFileSync(rate,'utf8')
  assert(!data.includes('127.0.0.1'))
  fs.writeFileSync(rate,data.replace(/\b\d{10}\b/g,'1'))
  assert.equal((await post(entry(13))).status,200)
  const file=path.join(dir,'.hoppel-scores-v2.php')
  const broken='<?php exit; ?>\n[null]'
  fs.writeFileSync(file,broken)
  assert.equal((await post(entry(14))).status,500)
  assert.equal(fs.readFileSync(file,'utf8'),broken)
  console.log('Local PHP scores, limits, retries, expiry and damaged data OK')
 }finally{
  if(child.pid&&child.exitCode===null){child.kill();await once(child,'exit')}
  fs.rmSync(dir,{recursive:true,force:true})
 }
}
check().catch(error=>{console.error(error);process.exitCode=1})
